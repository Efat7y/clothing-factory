-- 050 | RLS Policies - Products

alter table public.products enable row level security;

drop policy if exists "products_select_public" on public.products;
drop policy if exists "products_insert_admin" on public.products;
drop policy if exists "products_update_admin" on public.products;
drop policy if exists "products_delete_admin" on public.products;

create policy "products_select_public"
on public.products
for select
to public
using (true);

create policy "products_insert_admin"
on public.products
for insert
to authenticated
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "products_update_admin"
on public.products
for update
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com')
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "products_delete_admin"
on public.products
for delete
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');
