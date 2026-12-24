begin;

-- Founder only. Rows are added from the SQL editor.
create table public.super_admins (
  user_id uuid primary key references public.profiles(id) on delete cascade
);

-- Keep any existing super admin before role_grants is dropped
do $$ begin
  if to_regclass('public.role_grants') is not null then
    insert into public.super_admins (user_id)
    select distinct profile_id from public.role_grants
    where role = 'super_admin' and revoked_at is null;
  end if;
end $$;

create table public.sponsor_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email)),
  role text not null default 'sponsor',
  company text not null,
  event_id uuid references public.events(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '15 days',
  activated_at timestamptz,
  user_id uuid references public.profiles(id) on delete cascade
);

-- Event owner stays events.organizer_id; other roles live here
create table public.event_members (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('admin','qr_scanner','food_scanner','volunteer')),
  primary key (event_id, user_id, role)
);

-- A row means the event is on the paid tier
create table public.event_subscriptions (
  event_id uuid primary key references public.events(id) on delete cascade,
  activated_at timestamptz not null default now()
);

create function public.is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from super_admins where user_id = auth.uid());
$$;

create function public.is_active_sponsor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from sponsor_invites
                 where user_id = auth.uid() and activated_at is not null);
$$;

-- Profile only, then activate unexpired invites for a Google sign-in
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  if new.raw_app_meta_data->>'provider' = 'google' then
    update sponsor_invites set user_id = new.id, activated_at = now()
    where email = lower(new.email) and activated_at is null and expires_at > now();
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Remove policies that depend on profiles.role or has_role()
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = id);
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists sponsors_insert_own on public.sponsors;
drop policy if exists sponsors_update_own on public.sponsors;
create policy sponsors_insert_own on public.sponsors
  for insert with check (auth.uid() = user_id and is_active_sponsor());
create policy sponsors_update_own on public.sponsors
  for update using (auth.uid() = user_id and is_active_sponsor())
  with check (auth.uid() = user_id and is_active_sponsor());

drop policy if exists events_insert_organizer on public.events;
drop policy if exists events_update_organizer on public.events;
drop policy if exists events_delete_organizer on public.events;
create policy events_insert_organizer on public.events
  for insert with check (auth.uid() = organizer_id);
create policy events_update_organizer on public.events
  for update using (auth.uid() = organizer_id) with check (auth.uid() = organizer_id);
create policy events_delete_organizer on public.events
  for delete using (auth.uid() = organizer_id);

drop policy if exists tiers_insert_organizer on public.sponsorship_tiers;
drop policy if exists tiers_update_organizer on public.sponsorship_tiers;
drop policy if exists tiers_delete_organizer on public.sponsorship_tiers;
create policy tiers_insert_organizer on public.sponsorship_tiers for insert with check (
  exists (select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()));
create policy tiers_update_organizer on public.sponsorship_tiers for update using (
  exists (select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()));
create policy tiers_delete_organizer on public.sponsorship_tiers for delete using (
  exists (select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()));

drop policy if exists shortlists_select_own on public.sponsor_shortlists;
drop policy if exists shortlists_insert_own on public.sponsor_shortlists;
drop policy if exists shortlists_delete_own on public.sponsor_shortlists;
create policy shortlists_select_own on public.sponsor_shortlists for select using (
  is_active_sponsor() and exists (select 1 from sponsors s where s.id = sponsor_id and s.user_id = auth.uid()));
create policy shortlists_insert_own on public.sponsor_shortlists for insert with check (
  is_active_sponsor() and exists (select 1 from sponsors s where s.id = sponsor_id and s.user_id = auth.uid()));
create policy shortlists_delete_own on public.sponsor_shortlists for delete using (
  is_active_sponsor() and exists (select 1 from sponsors s where s.id = sponsor_id and s.user_id = auth.uid()));

-- Remove the role-request framework and profiles.role
do $$ declare f record; begin
  for f in select oid::regprocedure as sig from pg_proc
    where pronamespace = 'public'::regnamespace
      and proname in ('submit_role_request','decide_role_request','has_role')
  loop execute 'drop function ' || f.sig; end loop;
end $$;
drop table if exists public.role_requests;
drop table if exists public.role_grants;
drop trigger if exists profiles_role_immutable on public.profiles;
drop function if exists public.enforce_role_immutable();
alter table public.profiles drop column if exists role;

-- Access to the new tables
alter table public.super_admins enable row level security;
alter table public.sponsor_invites enable row level security;
alter table public.event_members enable row level security;
alter table public.event_subscriptions enable row level security;

create policy super_admins_select_own on public.super_admins
  for select using (user_id = auth.uid());
create policy invites_admin on public.sponsor_invites
  for all using (is_super_admin()) with check (is_super_admin());
create policy invites_select_own on public.sponsor_invites
  for select using (user_id = auth.uid());
create policy members_select on public.event_members for select using (
  user_id = auth.uid()
  or exists (select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()));
create policy subscriptions_admin on public.event_subscriptions
  for all using (is_super_admin()) with check (is_super_admin());
create policy subscriptions_select_owner on public.event_subscriptions for select using (
  exists (select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()));

revoke all on public.super_admins, public.sponsor_invites,
  public.event_members, public.event_subscriptions from anon, authenticated;
grant select on public.super_admins, public.event_members to authenticated;
grant select, insert, update, delete
  on public.sponsor_invites, public.event_subscriptions to authenticated;
grant all on public.super_admins, public.sponsor_invites,
  public.event_members, public.event_subscriptions to service_role;

commit;
