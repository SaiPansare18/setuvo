-- Patch 01: RLS + schema fixes for Setuvo
-- Run this in the Supabase Dashboard -> SQL Editor (on top of the already-applied schema.sql)

-- 1) Sponsors should be publicly readable (the sponsor directory is a public page),
--    but only the owning user can create/update their sponsor profile.
drop policy if exists "sponsors_select_own" on public.sponsors;
drop policy if exists "sponsors_insert_own" on public.sponsors;
drop policy if exists "sponsors_update_own" on public.sponsors;

create policy "sponsors_select_public"
  on public.sponsors for select
  using (true);

create policy "sponsors_insert_own"
  on public.sponsors for insert
  with check (auth.uid() = user_id);

create policy "sponsors_update_own"
  on public.sponsors for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2) Profiles need a public read so event cards / request threads can display
--    organizer and initiator names. Email and role stay visible for now; tighten
--    later with a view if needed.
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;

create policy "profiles_select_public"
  on public.profiles for select
  using (true);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3) Shortlist policies were comparing auth.uid() = sponsor_id, but sponsor_id
--    is a sponsors-table id, not an auth uid. Route permission through
--    sponsors.user_id instead.
drop policy if exists "shortlists_select_own" on public.sponsor_shortlists;
drop policy if exists "shortlists_insert_own" on public.sponsor_shortlists;
drop policy if exists "shortlists_delete_own" on public.sponsor_shortlists;

create policy "shortlists_select_own"
  on public.sponsor_shortlists for select
  using (
    exists (
      select 1 from public.sponsors s
      where s.id = sponsor_id and s.user_id = auth.uid()
    )
  );

create policy "shortlists_insert_own"
  on public.sponsor_shortlists for insert
  with check (
    exists (
      select 1 from public.sponsors s
      where s.id = sponsor_id and s.user_id = auth.uid()
    )
  );

create policy "shortlists_delete_own"
  on public.sponsor_shortlists for delete
  using (
    exists (
      select 1 from public.sponsors s
      where s.id = sponsor_id and s.user_id = auth.uid()
    )
  );

-- 4) Tags for events (the events UI filters/displays tags).
alter table public.events
  add column if not exists tags text[] not null default '{}';

-- 5) Initiator role on requests (organizer vs sponsor) so threads can label
--    the counterpart without a join.
alter table public.sponsorship_requests
  add column if not exists initiator_role text not null default 'organizer';

-- 6) Sponsorship tiers are publicly readable already, but make sure the
--    organizer policies exist and work via the event join (idempotent reset).
drop policy if exists "tiers_insert_organizer" on public.sponsorship_tiers;
create policy "tiers_insert_organizer"
  on public.sponsorship_tiers for insert
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  );

drop policy if exists "tiers_update_organizer" on public.sponsorship_tiers;
create policy "tiers_update_organizer"
  on public.sponsorship_tiers for update
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  );

drop policy if exists "tiers_delete_organizer" on public.sponsorship_tiers;
create policy "tiers_delete_organizer"
  on public.sponsorship_tiers for delete
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  );

-- 7) Keep realtime working with the new/changed tables.
-- Note: these will error if tables already in publication; that's fine, just continue.
do $$ begin
  alter publication supabase_realtime add table public.events;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.sponsorship_tiers;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.sponsorship_requests;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.sponsor_shortlists;
exception when duplicate_object then null; end $$;