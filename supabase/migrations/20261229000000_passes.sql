begin;
-- One record and one secret code per person
create table public.passes (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  email text not null,
  code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  checked_in_at timestamptz,
  unique (registration_id, email)
);

create function public.sync_passes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status <> 'approved' then
    delete from passes where registration_id = new.id;
    return new;
  end if;
  insert into passes (registration_id, event_id, name, email)
  select new.id, new.event_id, p.name, lower(trim(p.email))
  from (select new.name as name, new.email as email
        union all
        select m->>'name', m->>'email' from jsonb_array_elements(new.members) m) p
  where coalesce(p.email, '') <> '' and coalesce(p.name, '') <> ''
  on conflict do nothing;
  return new;
end $$;
create trigger registration_passes after update of status on public.registrations
  for each row execute function public.sync_passes();

-- Passes for registrations approved before today
update public.registrations set status = status where status = 'approved';

create function public.my_email() returns text
language sql stable security definer set search_path = public as $$
  select lower(email) from auth.users where id = auth.uid();
$$;
alter table public.passes enable row level security;
create policy passes_read on public.passes for select
  using (email = my_email() or event_staff(event_id) or is_super_admin());
revoke all on public.passes from anon, authenticated;
grant select on public.passes to authenticated;
commit;
