-- 080 | Hotfix: allow order_checkout action

alter table public.order_audit_logs
drop constraint if exists order_audit_logs_action_check;

alter table public.order_audit_logs
add constraint order_audit_logs_action_check
check (
  action in (
    'order_lookup',
    'order_update',
    'order_cancel',
    'order_checkout',
    'order_update_denied',
    'order_cancel_denied'
  )
);
