-- 060 | RLS Policies - Orders

alter table public.orders enable row level security;

drop policy if exists "orders_insert_public" on public.orders;
drop policy if exists "orders_select_public" on public.orders;
drop policy if exists "orders_select_none" on public.orders;
drop policy if exists "orders_select_admin" on public.orders;
drop policy if exists "orders_update_admin" on public.orders;
drop policy if exists "orders_delete_admin" on public.orders;

create policy "orders_insert_public"
on public.orders
for insert
to public
with check (
  coalesce(length(trim(customer)), 0) > 0
  and coalesce(length(trim(phone)), 0) > 0
  and coalesce(status, 'pending') = 'pending'
);

create policy "orders_select_none"
on public.orders
for select
to anon, authenticated
using (false);

create policy "orders_select_admin"
on public.orders
for select
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "orders_update_admin"
on public.orders
for update
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com')
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "orders_delete_admin"
on public.orders
for delete
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');
