-- ════════════════════════════════════════════════════════════════════
-- Attack & Defend Academy · Migration 002: leaderboard
--
-- Run AFTER 001_accounts_and_progress.sql, in Supabase → SQL Editor.
-- Safe to run more than once. Creates one function; changes no tables or rows.
--
-- Students can only read their own rows (RLS), so the leaderboard comes from a
-- security definer function that returns just rank, display name, XP and
-- missions completed — never emails, ids or individual answers.
-- ════════════════════════════════════════════════════════════════════

begin;

do $$
begin
  if to_regclass('public.mission_attempts') is null then
    raise exception 'Stopped, nothing changed: run 001_accounts_and_progress.sql first.';
  end if;
end $$;

create or replace function public.ada_leaderboard(max_rows integer default 10)
returns table (
  rank bigint,
  display_name text,
  total_xp bigint,
  missions_completed bigint,
  is_me boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    rank() over (order by sum(a.xp_earned) desc) as rank,
    coalesce(nullif(trim(p.display_name), ''), 'Cadet') as display_name,
    sum(a.xp_earned) as total_xp,
    count(distinct a.mission_id) as missions_completed,
    p.id = auth.uid() as is_me
  from public.mission_attempts a
  join public.profiles p on p.id = a.user_id
  where coalesce(p.role, 'student') <> 'teacher'
  group by p.id, p.display_name
  order by total_xp desc, display_name
  limit least(greatest(coalesce(max_rows, 10), 1), 50);
$$;

-- Signed-in players only.
revoke all on function public.ada_leaderboard(integer) from public, anon;
grant execute on function public.ada_leaderboard(integer) to authenticated;

commit;

-- Report (read-only)
select 'Leaderboard function ready' as check_item,
       case when to_regprocedure('public.ada_leaderboard(integer)') is not null then 'yes' else 'no' end as result;
