-- ════════════════════════════════════════════════════════════════════
-- Attack & Defend Academy · Migration 001: accounts and saved progress
--
-- Run in Supabase: Dashboard → SQL Editor → New query → paste this whole
-- file → Run. Safe to run more than once.
--
-- What it never does:
--   • drop or recreate a table, or delete any row
--   • touch public.missions or its policies
--   • replace your own functions, triggers or policies (everything this
--     file creates is prefixed "ada")
--
-- It runs as one transaction: if a safety check fails, it stops with a
-- message and nothing is changed.
-- ════════════════════════════════════════════════════════════════════

begin;

/* ───────── 0. Safety checks against what already exists ───────── */

do $$
declare
  id_type   text;
  role_type text;
  id_unique boolean;
begin
  if to_regclass('public.profiles') is not null then
    select data_type into id_type
    from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'id';

    if id_type is distinct from 'uuid' then
      raise exception 'Stopped, nothing changed: public.profiles needs a uuid column "id" holding the auth user id (found: %).',
        coalesce(id_type, 'no id column');
    end if;

    select exists (
      select 1
      from pg_index i
      join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
      where i.indrelid = 'public.profiles'::regclass
        and (i.indisprimary or i.indisunique)
        and i.indnatts = 1
        and a.attname = 'id'
    ) into id_unique;

    if not id_unique then
      raise exception 'Stopped, nothing changed: public.profiles.id must be the primary key or unique.';
    end if;

    select data_type into role_type
    from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role';

    if role_type is not null and role_type not in ('text', 'character varying') then
      raise exception 'Stopped, nothing changed: public.profiles.role is type %, this app expects text.', role_type;
    end if;
  end if;

  if to_regclass('public.mission_attempts') is not null and (
    select count(*)
    from information_schema.columns
    where table_schema = 'public' and table_name = 'mission_attempts'
      and column_name in ('id', 'user_id', 'mission_id', 'team', 'correct', 'total', 'stars', 'xp_earned', 'created_at')
  ) < 9 then
    raise exception 'Stopped, nothing changed: a different public.mission_attempts table already exists.';
  end if;
end $$;

/* ───────── 1. Profiles: create if missing, otherwise only add columns ───────── */

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text not null default 'student',
  created_at timestamptz not null default now()
);

-- Existing table: add only what is missing. Existing columns and values are kept.
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists role text not null default 'student';
alter table public.profiles add column if not exists created_at timestamptz not null default now();

-- Fill blank display names from sign-up details (never overwrites a name already set).
update public.profiles p
set display_name = coalesce(
  nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
  nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
  nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
  'Cadet'
)
from auth.users u
where u.id = p.id
  and (p.display_name is null or trim(p.display_name) = '');

-- Students start without a role value only if the column existed with nulls.
update public.profiles set role = 'student' where role is null;

/* ───────── 2. Mission attempts: one row per finished mission ───────── */

create table if not exists public.mission_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mission_id text not null,
  team text not null check (team in ('red', 'blue')),
  correct integer not null check (correct >= 0),
  total integer not null check (total > 0 and correct <= total),
  stars integer not null check (stars between 1 and 3),
  xp_earned integer not null check (xp_earned >= 0),
  created_at timestamptz not null default now()
);

create index if not exists ada_mission_attempts_user_created_idx
  on public.mission_attempts (user_id, created_at desc);

-- Link attempts to your missions table when missions.id is a unique text key.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'ada_mission_attempts_mission_fk')
    and exists (
      select 1
      from information_schema.columns
      where table_schema = 'public' and table_name = 'missions'
        and column_name = 'id' and data_type in ('text', 'character varying')
    )
    and exists (
      select 1
      from pg_index i
      join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
      where i.indrelid = 'public.missions'::regclass
        and (i.indisprimary or i.indisunique)
        and i.indnatts = 1
        and a.attname = 'id'
    )
  then
    alter table public.mission_attempts
      add constraint ada_mission_attempts_mission_fk
      foreign key (mission_id) references public.missions (id);
  end if;
end $$;

/* ───────── 3. Helper: is the signed-in user a teacher? ───────── */
-- security definer so the check is not blocked by RLS on profiles (no recursion).

create or replace function public.ada_is_teacher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

/* ───────── 4. Profile for every new account ───────── */
-- Works alongside any sign-up trigger you already have: the "zz_" name makes it
-- run after yours, it never fails a sign-up, and it only fills a blank name.

create or replace function public.ada_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    insert into public.profiles (id, display_name)
    values (
      new.id,
      coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Cadet')
    )
    on conflict (id) do update
      set display_name = excluded.display_name
      where public.profiles.display_name is null or trim(public.profiles.display_name) = '';
  exception when others then
    raise warning 'ada_handle_new_user: profile not created for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;

create or replace trigger zz_ada_on_auth_user_created
  after insert on auth.users
  for each row execute function public.ada_handle_new_user();

-- Accounts created before this migration get a profile if they have none.
do $$
begin
  insert into public.profiles (id, display_name)
  select u.id, coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), 'Cadet')
  from auth.users u
  where not exists (select 1 from public.profiles p where p.id = u.id)
  on conflict (id) do nothing;
exception when others then
  raise warning 'Backfill skipped: %', sqlerrm;
end $$;

/* ───────── 5. Row Level Security ───────── */
-- Only policies named "ada: …" are created or replaced. Your own policies stay.

alter table public.profiles enable row level security;
alter table public.mission_attempts enable row level security;

drop policy if exists "ada: read own profile or teacher" on public.profiles;
create policy "ada: read own profile or teacher" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.ada_is_teacher());

drop policy if exists "ada: update own profile" on public.profiles;
create policy "ada: update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "ada: read own attempts or teacher" on public.mission_attempts;
create policy "ada: read own attempts or teacher" on public.mission_attempts
  for select to authenticated
  using (user_id = (select auth.uid()) or public.ada_is_teacher());

drop policy if exists "ada: insert own attempts" on public.mission_attempts;
create policy "ada: insert own attempts" on public.mission_attempts
  for insert to authenticated
  with check (user_id = (select auth.uid()));

/* ───────── 6. Table privileges ───────── */
-- Signed-out visitors cannot read profiles or attempts.
-- Signed-in users may change only their display name, so nobody can make
-- themselves a teacher. Profiles are created by the trigger above.

revoke all on public.profiles from anon;
revoke insert, update, delete, truncate on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

revoke all on public.mission_attempts from anon;
revoke update, delete, truncate on public.mission_attempts from authenticated;
grant select, insert on public.mission_attempts to authenticated;

commit;

/* ───────── 7. Report (read-only) ───────── */

select 'Accounts without a profile' as check_item,
       count(*)::text as result
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
union all
select 'Profiles', count(*)::text from public.profiles
union all
select 'Teachers', count(*)::text from public.profiles where role = 'teacher'
union all
select 'Saved mission attempts', count(*)::text from public.mission_attempts
union all
select 'Attempts linked to missions table',
       case when exists (select 1 from pg_constraint where conname = 'ada_mission_attempts_mission_fk') then 'yes' else 'no' end
union all
select 'Your other policies on profiles (review)',
       coalesce(string_agg(policyname || ' [' || cmd || ']', ', '), 'none')
from pg_policies
where schemaname = 'public' and tablename = 'profiles' and policyname not like 'ada:%'
union all
select 'Your other triggers on auth.users',
       coalesce(string_agg(tgname, ', '), 'none')
from pg_trigger
where tgrelid = 'auth.users'::regclass and not tgisinternal and tgname <> 'zz_ada_on_auth_user_created';

/* ───────── Make someone a teacher (run on its own, with their email) ─────────
update public.profiles set role = 'teacher'
where id = (select id from auth.users where email = 'teacher@example.com');
*/
