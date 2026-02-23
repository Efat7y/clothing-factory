type OrderLookupQuery = {
  phone?: string;
  email?: string;
};

const normalize = (value?: string) => value?.trim() || "";
const normalizeEmail = (value?: string) => normalize(value).toLowerCase();

export default defineEventHandler(async (event) => {
  const query = getQuery(event) as OrderLookupQuery;
  const phone = normalizePhone(query.phone);
  const lookupPhones = phoneCandidates(query.phone);
  const lookupDigits = phone.replace(/\D/g, "");
  const email = normalizeEmail(query.email);
  const requestIp = getClientIp(event);

  if (!phone || !lookupPhones.length) {
    throw createError({
      statusCode: 400,
      statusMessage: "Phone is required.",
    });
  }

  enforceRateLimit(event, `orders:lookup:${requestIp}:${phone}`, {
    windowMs: 60_000,
    max: 30,
  });

  const supabase = getServerSupabaseClientStrict();

  let request = supabase
    .from("orders")
    .select("*")
    .in("phone", lookupPhones)
    .order("created_at", { ascending: false });

  if (email) {
    request = request.eq("email", email);
  }

  const { data, error } = await request;

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: error.message,
    });
  }

  let resolvedData = (data ?? []) as Record<string, unknown>[];

  // Phone-first fallback: if email filter produced no rows, retry by phone only.
  if (!resolvedData.length && email) {
    const { data: phoneOnlyData, error: phoneOnlyError } = await supabase
      .from("orders")
      .select("*")
      .in("phone", lookupPhones)
      .order("created_at", { ascending: false });

    if (phoneOnlyError) {
      throw createError({
        statusCode: 500,
        statusMessage: phoneOnlyError.message,
      });
    }

    resolvedData = (phoneOnlyData ?? []) as Record<string, unknown>[];
  }

  // Fallback for legacy phone formats (spaces/dashes/country prefix variants).
  if (!resolvedData.length && lookupDigits.length >= 8) {
    const tail = lookupDigits.length >= 10 ? lookupDigits.slice(-10) : lookupDigits.slice(-8);

    let fallbackRequest = supabase
      .from("orders")
      .select("*")
      .ilike("phone", `%${tail}%`)
      .order("created_at", { ascending: false });

    if (email) {
      fallbackRequest = fallbackRequest.eq("email", email);
    }

    const { data: fallbackData, error: fallbackError } = await fallbackRequest;

    if (fallbackError) {
      throw createError({
        statusCode: 500,
        statusMessage: fallbackError.message,
      });
    }

    resolvedData = ((fallbackData ?? []) as Record<string, unknown>[]).filter((order) => {
      const orderPhone = String(order.phone ?? "");
      return normalizePhone(orderPhone) === phone;
    });

    if (!resolvedData.length && email) {
      const { data: fallbackPhoneOnlyData, error: fallbackPhoneOnlyError } = await supabase
        .from("orders")
        .select("*")
        .ilike("phone", `%${tail}%`)
        .order("created_at", { ascending: false });

      if (fallbackPhoneOnlyError) {
        throw createError({
          statusCode: 500,
          statusMessage: fallbackPhoneOnlyError.message,
        });
      }

      resolvedData = ((fallbackPhoneOnlyData ?? []) as Record<string, unknown>[]).filter((order) => {
        const orderPhone = String(order.phone ?? "");
        return normalizePhone(orderPhone) === phone;
      });
    }
  }

  // Last-resort compatibility fallback:
  // pull recent rows and match by normalized phone in server code.
  if (!resolvedData.length) {
    const { data: recentRows, error: recentRowsError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);

    if (recentRowsError) {
      throw createError({
        statusCode: 500,
        statusMessage: recentRowsError.message,
      });
    }

    const normalizedMatches = ((recentRows ?? []) as Record<string, unknown>[]).filter((order) => {
      const orderPhone = normalizePhone(String(order.phone ?? ""));
      return orderPhone === phone;
    });

    if (!email) {
      resolvedData = normalizedMatches;
    } else {
      const emailMatches = normalizedMatches.filter((order) => {
        const orderEmail = normalizeEmail(String(order.email ?? ""));
        return orderEmail === email;
      });

      // Keep phone-first behavior: if email does not match, return phone matches.
      resolvedData = emailMatches.length ? emailMatches : normalizedMatches;
    }
  }

  await writeOrderAuditLog({
    action: "order_lookup",
    actorPhone: phone,
    actorEmail: email || undefined,
    requestIp,
    details: {
      count: resolvedData.length,
    },
  });

  return resolvedData;
});
