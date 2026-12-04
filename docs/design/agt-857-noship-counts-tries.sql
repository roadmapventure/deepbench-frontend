-- DeepBench v7.0.1159 | docs/design/agt-857-noship-counts-tries.sql | AGT-857 -- the counted set is the cycles that tried.
--
-- THE MIRROR of migration `agt857_noship_counts_tries`. Everything below the VERBATIM marker is the
-- migration as designed (kickoff docs/kickoffs/v7.0.1159-AGT-857-noship-counts-tries.md).
--
-- WHY. public.noship_streaks() (AGT-167, v7.0.1109) counted every row whose outcome `is distinct
-- from 'shipped'`, with no caller predicate and no outcome filter. Two things that are not no-ships
-- were counted: (a) a cycle's OWN still-open row (outcome NULL) -- recording the pick is what
-- disqualified the pick; (b) did_not_run and gated_before_build, which live rule M6-11 says never
-- count toward a ticket's stuck count. Measured live 2026-12-04 by cycle c99bc054:
-- ticket_noship_cycles('AGT-857') read 1 from this cycle's own open row, and all three capped
-- open/partial rows -- AGT-237 (7), AGT-471 (4), AGT-558 (4) against cap 4 -- were capped by 13
-- gated_before_build and 2 did_not_run cycles with 0 failed and 0 reverted among them.
--
-- WHAT CHANGES: one WHERE clause in public.noship_streaks(). Same identity (no arguments), so this
-- REPLACES the one overload and no DROP is needed (.claude/rules/supabase-function-signature.md).
-- NOT TOUCHED: pick_exclusions(), ticket_noship_cycles(text), drain_epic_next(uuid),
-- drain_chain_gate(uuid), every table and row.
--
-- REACH: the two readers of this one home, pick_exclusions() (hence prime_directive_queue(),
-- project_blockers and every other reader of its reasons) and ticket_noship_cycles(text). Measured
-- live at design: of the 139 rows counted board-wide, 34 stay countable (33 failed, 1 reverted) and
-- 105 drop out (81 gated_before_build, 13 outcome NULL, 11 did_not_run).
--
-- DOWN: public.capture_migration_down(<cycle>, 'agt857_noship_counts_tries', the one identity
-- 'public.noship_streaks()') BEFORE the apply; the down restores the v7.0.1109 body.
-- Guard: tests/regression/agt-167-noship-pick-fence.test.mjs (ARM A's oracle, B2/B6/B7, new B8).
-- Governing: docs/ARCHITECTURE.md section 19v; governance_rules M6-11 (live, selfbuild-m6-register).
--
-- ---- THE MIGRATION, VERBATIM ---
CREATE OR REPLACE FUNCTION public.noship_streaks()
 RETURNS TABLE(backlog_id text, noship integer)
 LANGUAGE sql
 STABLE
AS $function$
  -- AGT-167 (v7.0.1109). THE ONE HOME of the no-ship streak: for every ticket with at least one,
  -- its non-shipping cycles since its last ship. A ticket with none has no row -- read it as 0.
  -- AGT-857 (v7.0.1159): THE COUNTED SET IS THE CYCLES THAT TRIED AND DID NOT SHIP. A row counts
  -- only once its outcome is WRITTEN -- which drops the calling cycle's own open row, so recording
  -- a pick no longer disqualifies it -- and only when that outcome is neither 'shipped' nor one of
  -- M6-11's rule-filtered outcomes ('did_not_run', 'gated_before_build'), leaving 'failed' and
  -- 'reverted'. runner_cycles_outcome_check closes the outcome domain to those five values, so this
  -- NOT IN list and the pair ('failed','reverted') are the same set today: a sixth outcome added to
  -- that CHECK is classified in THIS clause, in the same migration that adds it.
  with mine as (
    select coalesce(b.backlog_id, c.item_id) as backlog_id, c.started_at, c.outcome
      from public.runner_cycles c
      left join public.backlog_items b on b.id = c.backlog_item_id
     where coalesce(b.backlog_id, c.item_id) is not null
  )
  select m.backlog_id, count(*)::int as noship
    from mine m
    left join (select s.backlog_id, max(s.started_at) as last_ship
                 from mine s
                where s.outcome = 'shipped'
                group by s.backlog_id) ls on ls.backlog_id = m.backlog_id
   where m.outcome is not null
     and m.outcome not in ('shipped', 'did_not_run', 'gated_before_build')
     and m.started_at > coalesce(ls.last_ship, '-infinity'::timestamptz)
   group by m.backlog_id;
$function$;

-- CREATE OR REPLACE keeps the existing ACL, and this re-asserts it rather than trusting that:
-- pg_default_acl grants EXECUTE to anon, authenticated and service_role BY NAME, and a PUBLIC-only
-- revoke leaves the named grants standing (.claude/rules/supabase-column-grants.md, SES-315).
REVOKE ALL ON FUNCTION public.noship_streaks() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.noship_streaks() TO service_role;

-- THE GATE. Read-only: no row is written and no fixture is built. A raise applies nothing.
DO $gate$
declare
  v_bad int; v_tries int; v_filtered int; v_open int; v_n int;
  v_a bool; v_b bool; v_c bool;
begin
  -- 1. THE COUNTED SET, BOTH DIRECTIONS, for every ticket any cycle names: the function must equal
  --    an oracle written the OTHER way round -- the outcomes that DO count, named positively.
  with mine as (
    select coalesce(b.backlog_id, c.item_id) as backlog_id, c.started_at, c.outcome
      from public.runner_cycles c
      left join public.backlog_items b on b.id = c.backlog_item_id
     where coalesce(b.backlog_id, c.item_id) is not null
  ), ls as (
    select s.backlog_id, max(s.started_at) as last_ship from mine s where s.outcome = 'shipped' group by s.backlog_id
  ), oracle as (
    select m.backlog_id, count(*)::int as n
      from mine m left join ls on ls.backlog_id = m.backlog_id
     where m.outcome in ('failed', 'reverted')
       and m.started_at > coalesce(ls.last_ship, '-infinity'::timestamptz)
     group by m.backlog_id
  ), ids as (select distinct backlog_id from mine)
  select count(*)::int into v_bad
    from ids i
    left join public.noship_streaks() ns on ns.backlog_id = i.backlog_id
    left join oracle o on o.backlog_id = i.backlog_id
   where coalesce(ns.noship, 0) is distinct from coalesce(o.n, 0);
  if v_bad <> 0 then
    raise exception 'AGT-857 GATE 1: noship_streaks() disagrees with the failed-or-reverted oracle on % ticket(s)', v_bad;
  end if;

  -- 2. NOT VACUOUS, in both directions: the board holds rows the new clause KEEPS and rows it
  --    DROPS, so arm 1 compared something and the change is observable rather than a no-op.
  with mine as (
    select coalesce(b.backlog_id, c.item_id) as backlog_id, c.started_at, c.outcome
      from public.runner_cycles c
      left join public.backlog_items b on b.id = c.backlog_item_id
     where coalesce(b.backlog_id, c.item_id) is not null
  ), ls as (
    select s.backlog_id, max(s.started_at) as last_ship from mine s where s.outcome = 'shipped' group by s.backlog_id
  ), win as (
    select m.outcome from mine m left join ls on ls.backlog_id = m.backlog_id
     where m.started_at > coalesce(ls.last_ship, '-infinity'::timestamptz)
  )
  select count(*) filter (where outcome in ('failed','reverted'))::int,
         count(*) filter (where outcome in ('did_not_run','gated_before_build'))::int,
         count(*) filter (where outcome is null)::int
    into v_tries, v_filtered, v_open
    from win;
  if v_tries = 0 or v_filtered = 0 or v_open = 0 then
    raise exception 'AGT-857 GATE 2: the board cannot show the change (kept %, rule-filtered %, still-open %) -- one of the three is 0, so arm 1 graded a stopped clock', v_tries, v_filtered, v_open;
  end if;
  raise notice 'AGT-857 GATE measured: % countable (failed/reverted), % rule-filtered and % still-open rows no longer counted', v_tries, v_filtered, v_open;

  -- 3. ONE OVERLOAD, closed to the browser's keys, open to service_role.
  select count(*)::int into v_n
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prokind = 'f' and p.proname = 'noship_streaks';
  if v_n <> 1 then
    raise exception 'AGT-857 GATE 3: pg_proc holds % overloads of public.noship_streaks(), expected exactly 1 (.claude/rules/supabase-function-signature.md)', v_n;
  end if;
  select has_function_privilege('anon', 'public.noship_streaks()', 'EXECUTE'),
         has_function_privilege('authenticated', 'public.noship_streaks()', 'EXECUTE'),
         has_function_privilege('service_role', 'public.noship_streaks()', 'EXECUTE')
    into v_a, v_b, v_c;
  if v_a or v_b or not v_c then
    raise exception 'AGT-857 GATE 3: EXECUTE on public.noship_streaks() reads anon=% authenticated=% service_role=%, expected false/false/true (SES-315)', v_a, v_b, v_c;
  end if;
end
$gate$;

NOTIFY pgrst, 'reload schema';
