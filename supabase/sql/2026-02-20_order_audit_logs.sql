-- Order audit logs table
-- Run this script in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.order_audit_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid null,
  action text not null check (
    action in (
      'order_lookup',
      'order_update',
      'order_cancel',
      'order_update_denied',
      'order_cancel_denied'
    )
  ),
  actor_phone text null,
  actor_email text null,
  request_ip text null,
  details jsonb null,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_audit_logs_order_id
  on public.order_audit_logs(order_id);

create index if not exists idx_order_audit_logs_action
  on public.order_audit_logs(action);

create index if not exists idx_order_audit_logs_created_at
  on public.order_audit_logs(created_at desc);

alter table public.order_audit_logs enable row level security;

-- Block client reads by default.
drop policy if exists "order_audit_logs_select_none" on public.order_audit_logs;
create policy "order_audit_logs_select_none"
on public.order_audit_logs
for select
to anon, authenticated
using (false);

-- Allow inserts (used by API layer with current anon-key server client).
drop policy if exists "order_audit_logs_insert_api" on public.order_audit_logs;
create policy "order_audit_logs_insert_api"
on public.order_audit_logs
for insert
to anon, authenticated
with check (true);

-- Block client updates/deletes.
drop policy if exists "order_audit_logs_update_none" on public.order_audit_logs;
create policy "order_audit_logs_update_none"
on public.order_audit_logs
for update
to anon, authenticated
using (false)
with check (false);

drop policy if exists "order_audit_logs_delete_none" on public.order_audit_logs;
create policy "order_audit_logs_delete_none"
on public.order_audit_logs
for delete
to anon, authenticated
using (false);

