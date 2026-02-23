type CheckoutItem = {
  id?: string;
  name?: string;
  price?: number;
  quantity?: number;
  size?: string | null;
};

type CheckoutBody = {
  customer?: string;
  phone?: string;
  email?: string | null;
  items?: CheckoutItem[];
};

const normalize = (value?: string | null) => value?.trim() || "";
const normalizeEmail = (value?: string | null) => normalize(value).toLowerCase();

export default defineEventHandler(async (event) => {
  const body = await readBody<CheckoutBody>(event);
  const customer = normalize(body.customer);
  const normalizedPhone = normalizePhone(body.phone);
  const email = normalizeEmail(body.email) || null;
  const requestIp = getClientIp(event);

  if (!customer || !normalizedPhone) {
    throw createError({
      statusCode: 400,
      statusMessage: "Customer name and phone are required.",
    });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items = rawItems.filter((item) => {
    return Boolean(item?.id && item?.name && Number(item?.price) > 0 && Number(item?.quantity) > 0);
  });

  if (!items.length) {
    throw createError({
      statusCode: 400,
      statusMessage: "Cart is empty.",
    });
  }

  enforceRateLimit(event, `orders:checkout:${requestIp}:${normalizedPhone}`, {
    windowMs: 60_000,
    max: 10,
  });

  const supabase = getServerSupabaseClientStrict();
  const now = new Date().toISOString();

  const payload = items.map((item) => ({
    product_id: String(item.id),
    product_name: String(item.name),
    price: Number(item.price),
    size: normalize(item.size) || null,
    quantity: Math.max(1, Number(item.quantity || 1)),
    customer,
    phone: normalizedPhone,
    email,
    status: "pending",
    created_at: now,
  }));

  const { data, error } = await supabase
    .from("orders")
    .insert(payload)
    .select("id");

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: error.message,
    });
  }

  await writeOrderAuditLog({
    action: "order_checkout",
    actorPhone: normalizedPhone,
    actorEmail: email || undefined,
    requestIp,
    details: {
      count: payload.length,
    },
  });

  return {
    success: true,
    count: payload.length,
    orderIds: (data ?? []).map((row) => String((row as { id?: string }).id || "")),
  };
});
