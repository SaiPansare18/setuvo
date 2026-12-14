-- ============================================================
-- SETUVO — Supabase schema
-- Run this in the Supabase SQL editor after creating a project.
-- Then set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
-- in .env.local and restart the dev server.
-- ============================================================

-- 1. Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('organizer', 'sponsor')),
  organization text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "public read profiles"
  on public.profiles for select using (true);

create policy "users insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "users update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, role, organization)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Unnamed'),
    coalesce(new.raw_user_meta_data->>'role', 'sponsor'),
    new.raw_user_meta_data->>'organization'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null check (category in
    ('music','tech','sports','cultural','business','food')),
  city text not null,
  venue text,
  event_date date not null,
  end_date date,
  audience int not null check (audience > 0),
  description text not null,
  image_url text,
  status text not null default 'draft' check (status in
    ('draft','pending','funding','upcoming','completed')),
  funding_goal numeric(14,2) not null check (funding_goal > 0),
  funding_raised numeric(14,2) not null default 0,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;

create policy "anyone can read reviewed events"
  on public.events for select
  using (status in ('funding','upcoming','completed'));

create policy "organizers manage own events"
  on public.events for all
  using (auth.uid() = organizer_id);

-- 3. Sponsorship tiers
create table public.tiers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  price numeric(14,2) not null check (price >= 0),
  currency text not null default 'INR',
  perks text[] not null default '{}',
  slots int not null check (slots > 0),
  slots_taken int not null default 0,
  sort_order int not null default 0
);

alter table public.tiers enable row level security;

create policy "anyone can read tiers"
  on public.tiers for select using (true);

create policy "organizers manage tiers of own events"
  on public.tiers for all
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  );

-- 4. Enquiries
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  tier_id uuid references public.tiers(id) on delete set null,
  sponsor_id uuid references public.profiles(id) on delete set null,
  name text not null,
  company text not null,
  email text not null,
  message text not null,
  status text not null default 'new' check (status in ('new','replied','closed')),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

create policy "anyone can submit enquiry"
  on public.enquiries for insert with check (true);

create policy "organizers read enquiries for own events"
  on public.enquiries for select
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = auth.uid()
    )
  );

create policy "sponsors read own enquiries"
  on public.enquiries for select
  using (auth.uid() = sponsor_id);

-- 5. Event intake submissions (pre-review)
create table public.event_intake (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references public.profiles(id) on delete set null,
  organizer_name text not null,
  organizer_email text not null,
  organization text not null,
  event_name text not null,
  category text not null check (category in
    ('music','tech','sports','cultural','business','food')),
  city text not null,
  event_date date not null,
  audience int not null check (audience > 0),
  funding_goal numeric(14,2) not null check (funding_goal > 0),
  message text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table public.event_intake enable row level security;

create policy "users read own intake"
  on public.event_intake for select using (auth.uid() = organizer_id);

create policy "anyone can submit intake"
  on public.event_intake for insert with check (true);

-- 6. Storage bucket for event images
insert into storage.buckets (id, name, public) values ('event-images', 'event-images', true);

create policy "public read event images"
  on storage.objects for select using (bucket_id = 'event-images');

create policy "authenticated users upload event images"
  on storage.objects for insert
  with check (bucket_id = 'event-images' and auth.role() = 'authenticated');
