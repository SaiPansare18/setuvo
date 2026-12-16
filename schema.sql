-- Setuvo database schema with Row Level Security

-- Custom types
create type event_category as enum ('music','tech','sports','cultural','business','food');
create type event_status as enum ('draft','live','closed');
create type request_status as enum ('pending','in_discussion','accepted','rejected');
create type request_direction as enum ('organizer_to_sponsor','sponsor_to_organizer');

-- Profiles extend auth.users with a role and display info
create table profiles (
  id uuid primary key references auth.users not null,
  full_name text not null,
  role text not null check (role in ('organizer','sponsor')),
  company text,
  avatar_url text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Sponsors
create table sponsors (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  slug text not null unique,
  name text not null,
  tagline text,
  industry text,
  description text,
  opportunities jsonb,
  focus_categories event_category[],
  min_audience int,
  typical_ticket_size text,
  criteria jsonb,
  tags text[],
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Events
create table events (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  title text not null,
  organizer_id uuid references profiles(id) not null,
  category event_category not null,
  city text not null,
  venue text not null,
  date date not null,
  end_date date,
  audience int not null default 0,
  description text not null,
  image text,
  status event_status not null default 'draft',
  funding_goal bigint not null default 0,
  funding_raised bigint not null default 0,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Tiers belong to events
create table sponsorship_tiers (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid references events(id) on delete cascade not null,
  name text not null,
  price numeric not null,
  currency text not null default 'INR',
  perks jsonb not null,
  slots int not null default 0,
  slots_taken int not null default 0,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Sponsorship requests between organizers and sponsors
create table sponsorship_requests (
  id uuid primary key default uuid_generate_v4(),
  direction request_direction not null,
  initiator_id uuid references profiles(id) not null,
  initiator_name text not null,
  initiator_email text not null,
  sponsor_id uuid references sponsors(id),
  sponsor_name text not null,
  event_id uuid references events(id),
  event_name text not null,
  organizer_name text not null,
  proposed_amount bigint,
  requirements text,
  tier_name text,
  message text not null,
  status request_status not null default 'pending',
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Shortlisted events for sponsors
create table sponsor_shortlists (
  id uuid primary key default uuid_generate_v4(),
  sponsor_id uuid references sponsors(id) on delete cascade not null,
  event_id uuid references events(id) on delete cascade not null,
  created_at timestamp with time zone not null default now(),
  unique (sponsor_id, event_id)
);

-- Enable RLS
alter table profiles enable row level security;
alter table sponsors enable row level security;
alter table events enable row level security;
alter table sponsorship_tiers enable row level security;
alter table sponsorship_requests enable row level security;
alter table sponsor_shortlists enable row level security;

-- RLS Policies

-- Profiles: read own profile, create own profile (on signup), update own.
-- Role can never change after insert (trigger below) — blocks privilege escalation.
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create function enforce_role_immutable() returns trigger as $$
begin
  if new.role is distinct from old.role then
    raise exception 'role cannot be changed after signup';
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger profiles_enforce_role_immutable
  before update on profiles
  for each row execute function enforce_role_immutable();

-- Sponsors: read own sponsor profile; only actual sponsors may create/update one
create policy "sponsors_select_own" on sponsors for select using (auth.uid() = user_id);
create policy "sponsors_insert_own" on sponsors for insert with check (
  auth.uid() = user_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
);
create policy "sponsors_update_own" on sponsors for update using (
  auth.uid() = user_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
) with check (
  auth.uid() = user_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'sponsor')
);

-- Events: organizers CRUD their own; public can read all events (for browsing)
create policy "events_select_public" on events for select using (true);
create policy "events_insert_organizer" on events for insert with check (
  auth.uid() = organizer_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
);
create policy "events_update_organizer" on events for update using (
  auth.uid() = organizer_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
) with check (
  auth.uid() = organizer_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
);
create policy "events_delete_organizer" on events for delete using (
  auth.uid() = organizer_id
  and exists (select 1 from profiles where id = auth.uid() and role = 'organizer')
);

-- Tiers: event organizer CRUD; public can read tiers of live events
create policy "tiers_select_public" on sponsorship_tiers for select using (true);
create policy "tiers_insert_organizer" on sponsorship_tiers for insert with check (
  exists (select 1 from events e join profiles p on p.id = auth.uid()
    where e.id = sponsorship_tiers.event_id and auth.uid() = e.organizer_id and p.role = 'organizer')
);
create policy "tiers_update_organizer" on sponsorship_tiers for update using (
  exists (select 1 from events e join profiles p on p.id = auth.uid()
    where e.id = sponsorship_tiers.event_id and auth.uid() = e.organizer_id and p.role = 'organizer')
) with check (
  exists (select 1 from events e join profiles p on p.id = auth.uid()
    where e.id = sponsorship_tiers.event_id and auth.uid() = e.organizer_id and p.role = 'organizer')
);
create policy "tiers_delete_organizer" on sponsorship_tiers for delete using (
  exists (select 1 from events e join profiles p on p.id = auth.uid()
    where e.id = sponsorship_tiers.event_id and auth.uid() = e.organizer_id and p.role = 'organizer')
);

-- Requests: initiator can CRUD own; organizers/sponsors can read related requests
create policy "requests_select_related" on sponsorship_requests for select using (
  auth.uid() = initiator_id
  or
  -- sponsors can see requests to them
  exists (
    select 1 from sponsors s where s.id = sponsorship_requests.sponsor_id and s.user_id = auth.uid()
  )
  or
  -- organizers can see requests about their events
  exists (
    select 1 from events e where e.id = sponsorship_requests.event_id and e.organizer_id = auth.uid()
  )
);

create policy "requests_insert_own" on sponsorship_requests for insert with check (auth.uid() = initiator_id);
create policy "requests_update_own" on sponsorship_requests for update using (auth.uid() = initiator_id);
create policy "requests_delete_own" on sponsorship_requests for delete using (auth.uid() = initiator_id);

-- Shortlists: sponsor CRUD own shortlist
create policy "shortlists_select_own" on sponsor_shortlists for select using (auth.uid() = sponsor_id);
create policy "shortlists_insert_own" on sponsor_shortlists for insert with check (auth.uid() = sponsor_id);
create policy "shortlists_delete_own" on sponsor_shortlists for delete using (auth.uid() = sponsor_id);

-- Real-time
alter publication supabase_realtime add table sponsorship_requests;
alter publication supabase_realtime add table sponsorship_tiers;
alter publication supabase_realtime add table events;
alter publication supabase_realtime add table sponsor_shortlists;