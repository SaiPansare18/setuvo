begin;

alter table public.sponsorship_requests
  add column if not exists initiator_role text not null default 'organizer';

-- Revocation: the super admin sets revoked_at
alter table public.sponsor_invites add column revoked_at timestamptz;

create or replace function public.is_active_sponsor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from sponsor_invites
    where user_id = auth.uid() and activated_at is not null and revoked_at is null);
$$;

-- An invite for an existing Google account activates at once
create function public.activate_existing_invite() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.email := lower(new.email);
  select p.id into new.user_id from auth.users u join profiles p on p.id = u.id
  where lower(u.email) = new.email and u.raw_app_meta_data->>'provider' = 'google';
  if new.user_id is not null then new.activated_at := now(); end if;
  return new;
end $$;
create trigger sponsor_invite_activate before insert on public.sponsor_invites
  for each row execute function public.activate_existing_invite();

-- Free events: 5 organiser requests. Deleted or rejected ones still count.
create table public.event_request_usage (
  event_id uuid primary key references public.events(id) on delete cascade,
  used int not null
);
alter table public.event_request_usage enable row level security;

insert into public.event_request_usage
select event_id, count(*) from public.sponsorship_requests
where direction = 'organizer_to_sponsor' and event_id is not null group by event_id;

create function public.enforce_request_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare total int;
begin
  if new.direction <> 'organizer_to_sponsor' then return new; end if;
  insert into event_request_usage as u values (new.event_id, 1)
  on conflict (event_id) do update set used = u.used + 1
  returning used into total;
  if total > 5 and not exists (select 1 from event_subscriptions where event_id = new.event_id) then
    raise exception 'Free events can send 5 sponsor requests. Upgrade this event to send more.';
  end if;
  return new;
end $$;
create trigger request_limit after insert on public.sponsorship_requests
  for each row execute function public.enforce_request_limit();

drop policy if exists requests_insert_own on public.sponsorship_requests;
drop policy if exists requests_update_own on public.sponsorship_requests;
drop policy if exists requests_delete_own on public.sponsorship_requests;

create policy requests_insert_own on public.sponsorship_requests for insert with check (
  initiator_id = auth.uid() and status = 'pending' and (
    (direction = 'organizer_to_sponsor' and exists (
      select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()))
    or
    (direction = 'sponsor_to_organizer' and is_active_sponsor() and exists (
      select 1 from sponsors s where s.id = sponsor_id and s.user_id = auth.uid()))));

-- Only the receiving side can answer
create policy requests_answer on public.sponsorship_requests for update using (
  (direction = 'organizer_to_sponsor' and is_active_sponsor() and exists (
    select 1 from sponsors s where s.id = sponsor_id and s.user_id = auth.uid()))
  or
  (direction = 'sponsor_to_organizer' and exists (
    select 1 from events e where e.id = event_id and e.organizer_id = auth.uid())));

create policy requests_super_admin_read on public.sponsorship_requests
  for select using (is_super_admin());

revoke update, delete on public.sponsorship_requests from anon, authenticated;
grant select, insert on public.sponsorship_requests to authenticated;
grant update (status, updated_at) on public.sponsorship_requests to authenticated;

commit;
