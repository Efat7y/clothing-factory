-- 010 | Storage Bucket + Policies (products)

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

drop policy if exists "products_images_select" on storage.objects;
drop policy if exists "products_images_insert_auth" on storage.objects;
drop policy if exists "products_images_update_owner" on storage.objects;
drop policy if exists "products_images_delete_owner" on storage.objects;

create policy "products_images_select"
on storage.objects
for select
to public
using (bucket_id = 'products');

create policy "products_images_insert_auth"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'products');

create policy "products_images_update_owner"
on storage.objects
for update
to authenticated
using (bucket_id = 'products' and owner = auth.uid())
with check (bucket_id = 'products' and owner = auth.uid());

create policy "products_images_delete_owner"
on storage.objects
for delete
to authenticated
using (bucket_id = 'products' and owner = auth.uid());
