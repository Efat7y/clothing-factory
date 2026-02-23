type UpdateOrderBody = {
  lookupPhone?: string;
  lookupEmail?: string;
  customer?: string;
  phone?: string;
  email?: string | null;
  size?: string | null;
  quantity?: number;
  notes?: string | null;
  addons?: string[];
};

const normalize = (value?: string | null) => value?.trim() || "";
const normalizeEmail = (value?: string | null) => normalize(value).toLowerCase();

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const body = await readBody<UpdateOrderBody>(event);

  const lookupPhone = normalizePhone(body.lookupPhone);
  const lookupPhones = phoneCandidates(body.lookupPhone);
  const lookupEmail = normalizeEmail(body.lookupEmail);
  const requestIp = getClientIp(event);

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Order id is required." });
  }

  if (!lookupPhone || !lookupPhones.length) {
    throw createError({ statusCode: 400, statusMessage: "Phone is required for verification." });
  }

  enforceRateLimit(event, `orders:update:${requestIp}:${lookupPhone}`, {
    windowMs: 60_000,
    max: 12,
  });

  const customer = normalize(body.customer);
  const phone = normalize(body.phone);

  if (!customer || !phone) {
    throw createError({ statusCode: 400, statusMessage: "Name and phone are required." });
  }

  const supabase = getServerSupabaseClientStrict();

  let ownerQuery = supabase
    .from("orders")
    .select("id, status, phone")
    .eq("id", id);

  if (lookupEmail) {
    ownerQuery = ownerQuery.eq("email", lookupEmail);
  }

  const { data: ownerOrder, error: ownerError } = await ownerQuery.single();

  if (ownerError || !ownerOrder) {
    await writeOrderAuditLog({
      orderId: id,
      action: "order_update_denied",
      actorPhone: lookupPhone,
      actorEmail: lookupEmail || undefined,
      requestIp,
      details: { reason: "not_found_or_not_owner" },
    });
    throw createError({ statusCode: 404, statusMessage: "Order not found." });
  }

  const ownerPhoneNormalized = normalizePhone((ownerOrder as { phone?: string | null }).phone);
  const isOwnerByPhone = lookupPhones.some((candidate) => normalizePhone(candidate) === ownerPhoneNormalized);

  if (!isOwnerByPhone) {
    await writeOrderAuditLog({
      orderId: id,
      action: "order_update_denied",
      actorPhone: lookupPhone,
      actorEmail: lookupEmail || undefined,
      requestIp,
      details: { reason: "phone_mismatch" },
    });
    throw createError({ statusCode: 404, statusMessage: "Order not found." });
  }

  if ((ownerOrder.status ?? "pending") !== "pending") {
    await writeOrderAuditLog({
      orderId: id,
      action: "order_update_denied",
      actorPhone: lookupPhone,
      actorEmail: lookupEmail || undefined,
      requestIp,
      details: { reason: "not_pending" },
    });
    throw createError({ statusCode: 409, statusMessage: "Only pending orders can be updated." });
  }

  const payloads: Record<string, unknown>[] = [
    {
      customer,
      phone,
      email: normalizeEmail(body.email) || null,
      size: normalize(body.size) || null,
      quantity: Math.max(1, Number(body.quantity ?? 1)),
      notes: normalize(body.notes) || null,
      addons: Array.isArray(body.addons) ? body.addons : [],
      addon_selections: Array.isArray(body.addons) ? body.addons : [],
      updated_at: new Date().toISOString(),
    },
    {
      customer,
      phone,
      email: normalizeEmail(body.email) || null,
      size: normalize(body.size) || null,
      quantity: Math.max(1, Number(body.quantity ?? 1)),
      notes: normalize(body.notes) || null,
      updated_at: new Date().toISOString(),
    },
    {
      customer,
      phone,
      email: normalizeEmail(body.email) || null,
      size: normalize(body.size) || null,
      quantity: Math.max(1, Number(body.quantity ?? 1)),
      updated_at: new Date().toISOString(),
    },
    {
      customer,
      phone,
      email: normalizeEmail(body.email) || null,
      size: normalize(body.size) || null,
      quantity: Math.max(1, Number(body.quantity ?? 1)),
    },
  ];

  let lastError = "Failed to update order.";

  for (const payload of payloads) {
    const { data, error } = await supabase
      .from("orders")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (!error && data) {
      await writeOrderAuditLog({
        orderId: id,
        action: "order_update",
        actorPhone: lookupPhone,
        actorEmail: lookupEmail || undefined,
        requestIp,
      });
      return data;
    }

    if (error) {
      lastError = error.message;
    }
  }

  throw createError({ statusCode: 500, statusMessage: lastError });
});
