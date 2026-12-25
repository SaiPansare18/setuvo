begin;
create table public.messages (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.sponsorship_requests(id),
  sender_id uuid not null references public.profiles(id),
  body text not null check (length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create table public.agreements (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.sponsorship_requests(id),
  amount bigint not null check (amount >= 0),
  terms text not null check (length(trim(terms)) > 0),
  content_hash text not null,
  proposed_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  organizer_name text, organizer_signed_at timestamptz,
  sponsor_name text, sponsor_signed_at timestamptz
);

-- 'organizer', 'sponsor' or null for the signed-in user
create function public.request_side(rid uuid) returns text
language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from events e where e.id = r.event_id and e.organizer_id = auth.uid()) then 'organizer'
    when is_active_sponsor() and exists (select 1 from sponsors s where s.id = r.sponsor_id and s.user_id = auth.uid()) then 'sponsor'
  end from sponsorship_requests r where r.id = rid;
$$;

create function public.propose_agreement(rid uuid, p_amount bigint, p_terms text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from sponsorship_requests where id = rid and status = 'accepted' for update;
  if not found or request_side(rid) is null then raise exception 'Not allowed'; end if;
  if exists (select 1 from agreements where request_id = rid
             and organizer_signed_at is not null and sponsor_signed_at is not null) then
    raise exception 'This agreement is already signed by both sides';
  end if;
  insert into agreements (request_id, amount, terms, content_hash, proposed_by)
  values (rid, p_amount, p_terms,
    encode(sha256(convert_to(rid::text || '|' || p_amount || '|' || p_terms, 'UTF8')), 'hex'), auth.uid());
end $$;

create function public.sign_agreement(aid bigint, p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare rid uuid; side text;
begin
  select request_id into rid from agreements where id = aid;
  perform 1 from sponsorship_requests where id = rid for update;
  side := request_side(rid);
  if side is null or length(trim(p_name)) < 3 then raise exception 'Not allowed'; end if;
  if aid <> (select max(id) from agreements where request_id = rid) then
    raise exception 'The terms changed. Reload and review the latest version';
  end if;
  if side = 'organizer' then
    update agreements set organizer_name = trim(p_name), organizer_signed_at = now()
    where id = aid and organizer_signed_at is null;
  else
    update agreements set sponsor_name = trim(p_name), sponsor_signed_at = now()
    where id = aid and sponsor_signed_at is null;
  end if;
end $$;

-- Records are permanent: no deletes, no edits to messages or agreed terms
create function public.keep_record() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and tg_table_name = 'agreements' then
    if (new.request_id, new.amount, new.terms, new.content_hash)
       is not distinct from (old.request_id, old.amount, old.terms, old.content_hash)
       and not (old.organizer_signed_at is not null and old.sponsor_signed_at is not null) then
      return new;
    end if;
  end if;
  raise exception 'Legal records cannot be changed or deleted';
end $$;
create trigger messages_keep before update or delete on public.messages
  for each row execute function public.keep_record();
create trigger agreements_keep before update or delete on public.agreements
  for each row execute function public.keep_record();

alter table public.messages enable row level security;
alter table public.agreements enable row level security;
create policy messages_read on public.messages for select
  using (request_side(request_id) is not null or is_super_admin());
create policy messages_send on public.messages for insert with check (
  sender_id = auth.uid() and request_side(request_id) is not null
  and exists (select 1 from sponsorship_requests r where r.id = request_id and r.status <> 'rejected'));
create policy agreements_read on public.agreements for select
  using (request_side(request_id) is not null or is_super_admin());

revoke all on public.messages, public.agreements from anon, authenticated;
grant select on public.messages, public.agreements to authenticated;
grant insert (request_id, sender_id, body) on public.messages to authenticated;
commit;
