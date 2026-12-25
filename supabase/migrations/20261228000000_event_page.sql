begin;
alter table public.events
  add column subtitle text not null default '',
  add column start_time time not null default '09:00',
  add column deadline timestamptz,
  add column faq jsonb not null default '[]',
  add column questions jsonb not null default '[]';
alter table public.registrations add column answers jsonb not null default '{}';

create function public.check_answers() returns trigger
language plpgsql security definer set search_path = public as $$
declare e events; q jsonb;
begin
  select * into e from events where id = new.event_id;
  if e.deadline < now() then raise exception 'Registration has closed'; end if;
  for q in select * from jsonb_array_elements(e.questions) loop
    if (q->>'required')::boolean and coalesce(trim(new.answers->>(q->>'label')), '') = '' then
      raise exception 'Please answer: %', q->>'label';
    end if;
  end loop;
  return new;
end $$;
create trigger registration_answers before insert on public.registrations
  for each row execute function public.check_answers();
commit;
