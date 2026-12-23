-- Make profiles.role nullable and drop check constraint
-- ================================================================
-- Step 1: Copy any existing profiles.role values into role_grants
-- only where no matching active grant exists for that profile.
-- The role value is limited to 'organizer' or 'sponsor' by the check constraint.
--
drop trigger if exists profiles_role_immutable on profiles;

-- Copy existing profile roles into role_grants (idempotent: only where no active grant exists)
insert into public.role_grants (profile_id, role, granted_at)
select id, role, now()
from public.profiles
where role is not null
  and not exists (
    select 1 from public.role_grants rg
    where rg.profile_id = profiles.id
      and rg.role = profiles.role
      and rg.revoked_at is null
  );

-- Step 2: Drop the role check constraint from profiles (keeps column but makes it nullable)
alter table public.profiles drop constraint if exists profiles_role_check;

-- Step 3: Make the role column nullable (remove NOT NULL constraint)
alter table public.profiles alter column role drop not null;

-- Step 4: Update handle_new_user trigger to not set role (already done in 20261223100400)
-- The trigger now only inserts id and full_name, leaving role out entirely.

-- Step 5: Verify the profiles table structure
select column_name, data_type, is_nullable
from information_schema.columns
where table_name = 'profiles'
order by ordinal_position;