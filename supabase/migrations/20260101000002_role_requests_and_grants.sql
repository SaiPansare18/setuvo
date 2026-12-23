-- Setuvo: role_requests and role_grants tables

-- role_requests: users can request organizer or sponsor role
create table role_requests (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete cascade not null,
  requested_role text not null check (requested_role in ('organizer','sponsor')),
  status text not null default 'submitted'
    check (status in ('submitted','under_review','needs_info','approved','rejected','revoked')),
  reason text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- role_grants: granted roles (populated later by super admin)
create table role_grants (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references profiles(id) on delete cascade not null,
  role text not null check (role in ('organizer','sponsor','super_admin')),
  granted_at timestamp with time zone not null default now(),
  revoked_at timestamp with time zone
);

-- Enable RLS
alter table role_requests enable row level security;
alter table role_grants enable row level security;

-- RLS Policies

-- role_requests: users can insert their own and select their own
create policy "role_requests_select_own" on role_requests for select using (auth.uid() = profile_id);
create policy "role_requests_insert_own" on role_requests for insert with check (auth.uid() = profile_id);

-- role_grants: users can select their own grant; no insert/update/delete via RLS (handled by admin)
create policy "role_grants_select_own" on role_grants for select using (auth.uid() = profile_id);