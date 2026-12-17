-- Auth Rebuild: RLS Hardening + Triggers
-- Migration: 20260101000001_auth_rebuild_rls.sql

-- ============================================
-- 1. TRIGGER: Enforce role immutability on profiles
-- ============================================

create or replace function enforce_role_immutable()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Prevent any change to the role column after initial creation
  if old.role is distinct from new.role then
    raise exception 'Role cannot be changed after account creation. Contact support if you need to change roles.';
  end if;
  return new;
end;
$$;

-- Drop existing trigger if it exists
drop trigger if exists profiles_role_immutable on profiles;

-- Create trigger to enforce role immutability
create trigger profiles_role_immutable
  before update on profiles
  for each row
  execute function enforce_role_immutable();

-- ============================================
-- 2. TRIGGER: Auto-create profile on user signup
-- ============================================

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, full_name, role, company, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    -- Allow NULL role for Google OAuth users (they'll choose on onboarding)
    case
      when new.raw_user_meta_data->>'role' is not null
      then new.raw_user_meta_data->>'role'
      else null
    end,
    new.raw_user_meta_data->>'company',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing; -- Handle case where profile might already exist
  return new;
end;
$$;

-- Drop existing trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create trigger to auto-create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function handle_new_user();

-- ============================================
-- 3. RLS POLICIES: PROFILES - Replace all
-- ============================================

-- Drop existing policies
drop policy if exists "profiles_select_own" on profiles;
drop policy if exists "profiles_insert_own" on profiles;
drop policy if exists "profiles_update_own" on profiles;

-- Recreate with stricter controls
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);

create policy "profiles_insert_own" on profiles
  for insert with check (
    auth.uid() = id
    and role in ('organizer', 'sponsor')
  );

-- Update: only allow non-role fields to be updated (role is immutable via trigger)
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from profiles where id = auth.uid()) -- role unchanged
  );

-- ============================================
-- 4. RLS POLICIES: SPONSORS - Add role checks
-- ============================================

drop policy if exists "sponsors_select_own" on sponsors;
drop policy if exists "sponsors_insert_own" on sponsors;
drop policy if exists "sponsors_update_own" on sponsors;

create policy "sponsors_select_own" on sponsors
  for select using (auth.uid() = user_id);

create policy "sponsors_insert_own" on sponsors
  for insert with check (
    auth.uid() = user_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
  );

create policy "sponsors_update_own" on sponsors
  for update using (
    auth.uid() = user_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
  )
  with check (
    auth.uid() = user_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
  );

-- ============================================
-- 5. RLS POLICIES: EVENTS - Add role checks
-- ============================================

drop policy if exists "events_insert_organizer" on events;
drop policy if exists "events_update_organizer" on events;
drop policy if exists "events_delete_organizer" on events;

-- Keep events_select_public (public read)

create policy "events_insert_organizer" on events
  for insert with check (
    auth.uid() = organizer_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
  );

create policy "events_update_organizer" on events
  for update using (
    auth.uid() = organizer_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
  )
  with check (
    auth.uid() = organizer_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
  );

create policy "events_delete_organizer" on events
  for delete using (
    auth.uid() = organizer_id
    and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
  );

-- ============================================
-- 6. RLS POLICIES: SPONSORSHIP TIERS - Add role checks
-- ============================================

drop policy if exists "tiers_insert_organizer" on sponsorship_tiers;
drop policy if exists "tiers_update_organizer" on sponsorship_tiers;
drop policy if exists "tiers_delete_organizer" on sponsorship_tiers;

-- Keep tiers_select_public (public read)

create policy "tiers_insert_organizer" on sponsorship_tiers
  for insert with check (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
    )
  );

create policy "tiers_update_organizer" on sponsorship_tiers
  for update using (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
    )
  )
  with check (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
    )
  );

create policy "tiers_delete_organizer" on sponsorship_tiers
  for delete using (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
    )
  );

-- ============================================
-- 7. RLS POLICIES: SPONSORSHIP REQUESTS - Keep existing (workflow preserved)
-- ============================================
-- No changes - two-way workflow already correctly implemented

-- ============================================
-- 8. RLS POLICIES: SPONSOR SHORTLISTS - Add role checks
-- ============================================

drop policy if exists "shortlists_select_own" on sponsor_shortlists;
drop policy if exists "shortlists_insert_own" on sponsor_shortlists;
drop policy if exists "shortlists_delete_own" on sponsor_shortlists;

create policy "shortlists_select_own" on sponsor_shortlists
  for select using (
    auth.uid() = (
      select user_id from sponsors where id = sponsor_shortlists.sponsor_id
    )
    and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
  );

create policy "shortlists_insert_own" on sponsor_shortlists
  for insert with check (
    auth.uid() = (
      select user_id from sponsors where id = sponsor_shortlists.sponsor_id
    )
    and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
  );

create policy "shortlists_delete_own" on sponsor_shortlists
  for delete using (
    auth.uid() = (
      select user_id from sponsors where id = sponsor_shortlists.sponsor_id
    )
    and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
  );

-- ============================================
-- 9. Grant permissions for anon/authenticated roles
-- ============================================

grant usage on schema public to anon, authenticated;
grant select on profiles to anon, authenticated;
grant select on sponsors to anon, authenticated;
grant select on events to anon, authenticated;
grant select on sponsorship_tiers to anon, authenticated;
grant select on sponsorship_requests to anon, authenticated;
grant select on sponsor_shortlists to anon, authenticated;