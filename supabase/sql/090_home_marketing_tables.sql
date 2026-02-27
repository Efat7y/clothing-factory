-- 090 | Home Marketing + Tracking Tables

create extension if not exists "pgcrypto";

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  discount_percent numeric default 0,
  cta_label text default 'Explore Deals',
  cta_link text default '/products',
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.promotions add column if not exists title text;
alter table public.promotions add column if not exists subtitle text;
alter table public.promotions add column if not exists discount_percent numeric default 0;
alter table public.promotions add column if not exists cta_label text default 'Explore Deals';
alter table public.promotions add column if not exists cta_link text default '/products';
alter table public.promotions add column if not exists starts_at timestamptz;
alter table public.promotions add column if not exists ends_at timestamptz;
alter table public.promotions add column if not exists is_active boolean default true;
alter table public.promotions add column if not exists created_at timestamptz default now();
alter table public.promotions add column if not exists updated_at timestamptz default now();

create index if not exists idx_promotions_active on public.promotions(is_active);
create index if not exists idx_promotions_created_at on public.promotions(created_at desc);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  quote text not null,
  rating integer default 5,
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.testimonials add column if not exists customer_name text;
alter table public.testimonials add column if not exists quote text;
alter table public.testimonials add column if not exists rating integer default 5;
alter table public.testimonials add column if not exists is_published boolean default true;
alter table public.testimonials add column if not exists created_at timestamptz default now();
alter table public.testimonials add column if not exists updated_at timestamptz default now();

alter table public.testimonials
drop constraint if exists testimonials_rating_check;

alter table public.testimonials
add constraint testimonials_rating_check
check (rating between 1 and 5);

create index if not exists idx_testimonials_published on public.testimonials(is_published);
create index if not exists idx_testimonials_created_at on public.testimonials(created_at desc);

create table if not exists public.home_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  target text,
  session_id text not null,
  product_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.home_events add column if not exists event_name text;
alter table public.home_events add column if not exists target text;
alter table public.home_events add column if not exists session_id text;
alter table public.home_events add column if not exists product_id text;
alter table public.home_events add column if not exists metadata jsonb default '{}'::jsonb;
alter table public.home_events add column if not exists created_at timestamptz default now();

create index if not exists idx_home_events_created_at on public.home_events(created_at desc);
create index if not exists idx_home_events_event_name on public.home_events(event_name);
