-- ════════════════════════════════════════════════════════════════════
-- Attack & Defend Academy · Migration 003: classes and join codes
--
-- Run AFTER 001 and 002, in Supabase → SQL Editor. Safe to run more than once.
-- Creates two new tables and helper functions; changes no existing tables or rows.
--
-- Teachers create classes, each with a short join code. Students join with
-- the code (through ada_join_class, so codes can't be listed or guessed in bulk).
-- ════════════════════════════════════════════════════════════════════

begin;

do $$
begin
  if to_regprocedure('public.ada_is_teacher()') is null then
    raise exception 'Stopped, nothing changed: run 001_accounts_and_progress.sql first.';
  end if;
end $$;

/* ───────── Tables ───────── */

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 40),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6}$'),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists ada_classes_teacher_idx on public.classes (teacher_id);

create table if not exists public.class_members (
  class_id uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

create index if not exists ada_class_members_user_idx on public.class_members (user_id);

/* ───────── Helpers (security definer, so policies don't loop into each other) ───────── */

create or replace function public.ada_owns_class(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.classes where id = target and teacher_id = auth.uid());
$$;

create or replace function public.ada_is_class_member(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.class_members where class_id = target and user_id = auth.uid());
$$;

-- Join a class by code. Returns the class, or no row if the code is wrong.
create or replace function public.ada_join_class(code text)
returns table (class_id uuid, class_name text)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  found_id uuid;
  found_name text;
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  select c.id, c.name into found_id, found_name
  from public.classes c
  where c.join_code = upper(trim(code));

  if found_id is null then
    return;
  end if;

  insert into public.class_members (class_id, user_id)
  values (found_id, auth.uid())
  on conflict do nothing;

  return query select found_id, found_name;
end;
$$;

/* ───────── Row Level Security ───────── */

alter table public.classes enable row level security;
alter table public.class_members enable row level security;

drop policy if exists "ada: read own or joined classes" on public.classes;
create policy "ada: read own or joined classes" on public.classes
  for select to authenticated
  using (teacher_id = (select auth.uid()) or public.ada_is_class_member(id));

drop policy if exists "ada: teachers create classes" on public.classes;
create policy "ada: teachers create classes" on public.classes
  for insert to authenticated
  with check (teacher_id = (select auth.uid()) and public.ada_is_teacher());

drop policy if exists "ada: teachers rename own classes" on public.classes;
create policy "ada: teachers rename own classes" on public.classes
  for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));

drop policy if exists "ada: teachers delete own classes" on public.classes;
create policy "ada: teachers delete own classes" on public.classes
  for delete to authenticated
  using (teacher_id = (select auth.uid()));

drop policy if exists "ada: read own membership or own class" on public.class_members;
create policy "ada: read own membership or own class" on public.class_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.ada_owns_class(class_id));

drop policy if exists "ada: leave class or remove student" on public.class_members;
create policy "ada: leave class or remove student" on public.class_members
  for delete to authenticated
  using (user_id = (select auth.uid()) or public.ada_owns_class(class_id));

/* ───────── Privileges ───────── */

revoke all on public.classes from anon;
revoke all on public.classes from authenticated;
grant select, insert, delete on public.classes to authenticated;
grant update (name) on public.classes to authenticated;

revoke all on public.class_members from anon;
revoke all on public.class_members from authenticated;
grant select, delete on public.class_members to authenticated;  -- joining goes through ada_join_class

revoke all on function public.ada_owns_class(uuid) from public, anon;
revoke all on function public.ada_is_class_member(uuid) from public, anon;
revoke all on function public.ada_join_class(text) from public, anon;
grant execute on function public.ada_owns_class(uuid) to authenticated;
grant execute on function public.ada_is_class_member(uuid) to authenticated;
grant execute on function public.ada_join_class(text) to authenticated;

commit;

-- Report (read-only)
select 'Classes' as check_item, count(*)::text as result from public.classes
union all
select 'Class memberships', count(*)::text from public.class_members;
