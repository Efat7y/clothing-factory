-- 100 | RLS Policies - Home Marketing + Tracking

alter table public.promotions enable row level security;
alter table public.testimonials enable row level security;
alter table public.home_events enable row level security;

drop policy if exists "promotions_select_public" on public.promotions;
drop policy if exists "promotions_insert_admin" on public.promotions;
drop policy if exists "promotions_update_admin" on public.promotions;
drop policy if exists "promotions_delete_admin" on public.promotions;

create policy "promotions_select_public"
on public.promotions
for select
to public
using (true);

create policy "promotions_insert_admin"
on public.promotions
for insert
to authenticated
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "promotions_update_admin"
on public.promotions
for update
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com')
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "promotions_delete_admin"
on public.promotions
for delete
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');

drop policy if exists "testimonials_select_public" on public.testimonials;
drop policy if exists "testimonials_insert_admin" on public.testimonials;
drop policy if exists "testimonials_update_admin" on public.testimonials;
drop policy if exists "testimonials_delete_admin" on public.testimonials;

create policy "testimonials_select_public"
on public.testimonials
for select
to public
using (true);

create policy "testimonials_insert_admin"
on public.testimonials
for insert
to authenticated
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "testimonials_update_admin"
on public.testimonials
for update
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com')
with check (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "testimonials_delete_admin"
on public.testimonials
for delete
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');

drop policy if exists "home_events_insert_public" on public.home_events;
drop policy if exists "home_events_select_admin" on public.home_events;
drop policy if exists "home_events_delete_admin" on public.home_events;

create policy "home_events_insert_public"
on public.home_events
for insert
to public
with check (
  coalesce(length(trim(event_name)), 0) > 0
  and coalesce(length(trim(session_id)), 0) > 0
);

create policy "home_events_select_admin"
on public.home_events
for select
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');

create policy "home_events_delete_admin"
on public.home_events
for delete
to authenticated
using (auth.jwt() ->> 'email' = 'admin@site.com');
