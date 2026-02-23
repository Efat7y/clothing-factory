type OrderAuditAction =
  | "order_lookup"
  | "order_update"
  | "order_cancel"
  | "order_checkout"
  | "order_update_denied"
  | "order_cancel_denied";

type OrderAuditPayload = {
  orderId?: string;
  action: OrderAuditAction;
  actorPhone?: string;
  actorEmail?: string;
  requestIp?: string;
  details?: Record<string, unknown>;
};

export const writeOrderAuditLog = async (payload: OrderAuditPayload) => {
  const supabase = getServerSupabaseClient();

  const { error } = await supabase.from("order_audit_logs").insert({
    order_id: payload.orderId || null,
    action: payload.action,
    actor_phone: payload.actorPhone || null,
    actor_email: payload.actorEmail || null,
    request_ip: payload.requestIp || null,
    details: payload.details || null,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.warn("[order_audit_logs] insert failed:", error.message);
  }
};
