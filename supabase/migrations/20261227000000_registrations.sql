begin;
alter table public.events
  add column reg_mode text not null default 'individual' check (reg_mode in ('individual','team')),
  add column max_team int not null default 4 check (max_team between 2 and 20);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  name text not null, email text not null, phone text not null, college text not null,
  team_name text,
  members jsonb not null default '[]' check (jsonb_typeof(members) = 'array'),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  seq int not null default 0,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);
create table public.registration_counters (
  event_id uuid primary key references public.events(id) on delete cascade,
  used int not null
);
alter table public.registrations enable row level security;
alter table public.registration_counters enable row level security;

create function public.prepare_registration() returns trigger
language plpgsql security definer set search_path = public as $$
declare e events;
begin
  select * into e from events where id = new.event_id and status = 'live';
  if not found then raise exception 'Registration is not open'; end if;
  if e.reg_mode = 'individual' then
    new.team_name := null; new.members := '[]';
  elsif coalesce(trim(new.team_name), '') = '' or jsonb_array_length(new.members) + 1 > e.max_team then
    raise exception 'Enter a team name and at most % people', e.max_team;
  end if;
  new.status := 'pending';
  insert into registration_counters as c values (new.event_id, 1)
  on conflict (event_id) do update set used = c.used + 1
  returning used into new.seq;
  return new;
end $$;
create trigger registration_prepare before insert on public.registrations
  for each row execute function public.prepare_registration();

-- Who may look after an event's registrations
create function public.event_staff(eid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from events where id = eid and organizer_id = auth.uid())
      or exists (select 1 from event_members where event_id = eid and user_id = auth.uid()
                 and role in ('admin','volunteer'));
$$;
create function public.is_unlocked(eid uuid, n int) returns boolean
language sql stable security definer set search_path = public as $$
  select n <= 50 or exists (select 1 from event_subscriptions where event_id = eid);
$$;
create function public.waiting_count(eid uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when event_staff(eid) or is_super_admin()
    then (select count(*)::int from registrations r where r.event_id = eid and not is_unlocked(eid, r.seq))
    else 0 end;
$$;

create policy registrations_insert on public.registrations for insert
  with check (user_id = auth.uid());
create policy registrations_read on public.registrations for select using (
  user_id = auth.uid() or is_super_admin()
  or (event_staff(event_id) and is_unlocked(event_id, seq)));
create policy registrations_decide on public.registrations for update using (
  is_unlocked(event_id, seq) and exists (
    select 1 from events e where e.id = event_id and e.organizer_id = auth.uid()));

revoke all on public.registrations, public.registration_counters from anon, authenticated;
grant select, insert on public.registrations to authenticated;
grant update (status) on public.registrations to authenticated;
commit;
