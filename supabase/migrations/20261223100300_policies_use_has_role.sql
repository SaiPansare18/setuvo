-- Replace RLS policies that reference profiles.role with has_role()
-- ================================================================

-- 1. profiles_select_own - already uses auth.uid() = id, no role subquery, keep as-is
-- (No change needed - it just checks auth.uid() = id)

-- 2. profiles_insert_own - checks role in VALUES, not from profiles table subquery
-- (No change needed - it checks role in ('organizer', 'sponsor') from insert values)

-- 3. profiles_update_own - references profiles.role via subquery
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and has_role('organizer')
  );

-- 4. sponsors_select_own - no profiles.role subquery, uses auth.uid() = user_id
-- (No change needed)

-- 5. sponsors_insert_own - references profiles.role via subquery
drop policy if exists "sponsors_insert_own" on sponsors;
create policy "sponsors_insert_own" on sponsors
  for insert with check (
    auth.uid() = user_id
    and has_role('sponsor')
  );

-- 6. sponsors_update_own - references profiles.role via subquery (two places)
drop policy if exists "sponsors_update_own" on sponsors;
create policy "sponsors_update_own" on sponsors
  for update using (
    auth.uid() = user_id
    and has_role('sponsor')
  )
  with check (
    auth.uid() = user_id
    and has_role('sponsor')
  );

-- 7. events_insert_organizer - references profiles.role via subquery
drop policy if exists "events_insert_organizer" on events;
create policy "events_insert_organizer" on events
  for insert with check (
    auth.uid() = organizer_id
    and has_role('organizer')
  );

-- 8. events_update_organizer - references profiles.role via subquery (two places)
drop policy if exists "events_update_organizer" on events;
create policy "events_update_organizer" on events
  for update using (
    auth.uid() = organizer_id
    and has_role('organizer')
  )
  with check (
    auth.uid() = organizer_id
    and has_role('organizer')
  );

-- 9. events_delete_organizer - references profiles.role via subquery
drop policy if exists "events_delete_organizer" on events;
create policy "events_delete_organizer" on events
  for delete using (
    auth.uid() = organizer_id
    and has_role('organizer')
  );

-- 10. tiers_insert_organizer - references profiles.role via subquery
drop policy if exists "tiers_insert_organizer" on sponsorship_tiers;
create policy "tiers_insert_organizer" on sponsorship_tiers
  for insert with check (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and has_role('organizer')
    )
  );

-- 11. tiers_update_organizer - references profiles.role via subquery (two places)
drop policy if exists "tiers_update_organizer" on sponsorship_tiers;
create policy "tiers_update_organizer" on sponsorship_tiers
  for update using (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and has_role('organizer')
    )
  )
  with check (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and has_role('organizer')
    )
  );

-- 12. tiers_delete_organizer - references profiles.role via subquery
drop policy if exists "tiers_delete_organizer" on sponsorship_tiers;
create policy "tiers_delete_organizer" on sponsorship_tiers
  for delete using (
    exists (
      select 1 from events e
      where e.id = sponsorship_tiers.event_id
      and auth.uid() = e.organizer_id
      and has_role('organizer')
    )
  );

-- 13. shortlists_select_own - references profiles.role via subquery
drop policy if exists "shortlists_select_own" on sponsor_shortlists;
create policy "shortlists_select_own" on sponsor_shortlists
  for select using (
    auth.uid() = (
      select user_id from sponsors where id = sponsor_shortlists.sponsor_id
    )
    and has_role('sponsor')
  );

-- 14. shortlists_insert_own - references profiles.role via subquery
drop policy if exists "shortlists_insert_own" on sponsor_shortlists;
create policy "shortlists_insert_own" on sponsor_shortlists
  for insert with check (
    auth.uid() = (
      select user_id from sponsors where id = sponsor_shortlists.sponsor_id
    )
    and has_role('sponsor')
  );

-- 15. shortlists_delete_own - references profiles.role via subquery
drop policy if exists "shortlists_delete_own" on sponsor_shortlists;
create policy "shortlists_delete_own" on sponsor_shortlists
  for delete using (
    auth.uid() = (
      select user_id from sponsors where id = sponsor_shortlists.sponsor_id
    )
    and has_role('sponsor')
  );