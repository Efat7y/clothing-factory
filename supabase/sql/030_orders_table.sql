-- 030 | Orders Table + Constraints + Indexes + FK

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  product_id text,
  product_name text,
  price numeric,
  size text,
  quantity integer default 1,
  customer text,
  phone text,
  email text,
  notes text,
  addons text[] default '{}',
  addon_selections text[] default '{}',
  status text default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.orders add column if not exists product_id text;
alter table public.orders add column if not exists product_name text;
alter table public.orders add column if not exists price numeric;
alter table public.orders add column if not exists size text;
alter table public.orders add column if not exists quantity integer default 1;
alter table public.orders add column if not exists customer text;
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists email text;
alter table public.orders add column if not exists notes text;
alter table public.orders add column if not exists addons text[] default '{}';
alter table public.orders add column if not exists addon_selections text[] default '{}';
alter table public.orders add column if not exists status text default 'pending';
alter table public.orders add column if not exists created_at timestamptz default now();
alter table public.orders add column if not exists updated_at timestamptz default now();

alter table public.orders alter column addons set default '{}';
alter table public.orders alter column addon_selections set default '{}';
update public.orders set addons = coalesce(addons, '{}');
update public.orders set addon_selections = coalesce(addon_selections, '{}');
update public.orders set updated_at = coalesce(updated_at, created_at, now());

alter table public.orders
drop constraint if exists orders_status_check;

alter table public.orders
add constraint orders_status_check
check (status in ('pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'));

create index if not exists idx_orders_phone on public.orders(phone);
create index if not exists idx_orders_email on public.orders(email);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- FK orders.product_id -> products.id (bigint OR uuid safe)
do $$
declare
  products_id_type text;
begin
  select data_type
  into products_id_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'products'
    and column_name = 'id';

  alter table public.orders
    drop constraint if exists orders_product_id_fkey;

  if products_id_type = 'bigint' then
    execute $sql$
      alter table public.orders
      alter column product_id type bigint
      using (
        case
          when product_id is null then null
          when product_id::text ~ '^[0-9]+$' then product_id::bigint
          else null
        end
      )
    $sql$;
  elsif products_id_type = 'uuid' then
    execute $sql$
      alter table public.orders
      alter column product_id type uuid
      using (
        case
          when product_id is null then null
          when product_id::text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
            then product_id::uuid
          else null
        end
      )
    $sql$;
  end if;

  execute '
    alter table public.orders
    add constraint orders_product_id_fkey
    foreign key (product_id)
    references public.products(id)
    on delete set null
  ';
end $$;
