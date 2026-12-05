-- DeepBench v7.0.1163 | AGT-631 | migration `agt631_ship_ladder_asks_verdict`
-- Mirror of the applied migration, byte-identical above the `-- down` marker. Cycle
-- 2fc05742-ff76-4649-8118-10ff834d7a68. Applied by the orchestrator over the Supabase connector,
-- down captured FIRST (runner-cycle.md step 6) for
-- [{"kind":"function","identity":"public.record_ship_decision(uuid, text, text, text, uuid)"}].
--
-- WHY. `record_ship_decision()` sets `v_wc := public.ladder_work_class(v_class)` off the TICKET's
-- priority_class and never reads the verdict's own `ladder_applied_at`, though it holds the whole
-- verdict row in `v_verdict`. `sweep_decision_windows()` then promotes any open decision still
-- carrying `ladder_applied_at is null` when its window closes -- so a ship whose verdict was
-- ALREADY paid (stamped), or which is a re-grade of an earlier verdict (AGT-609 / AGT-245), is
-- promoted a second time off the same piece of judgment. Measured live on the unchanged tree:
-- 6 open ship rows are classed and unstamped on a verdict that is itself stamped, one of them
-- (AGT-281) already past its window.
--
-- THE CLASS STAYS, AND THAT IS THE DESIGN DECISION HERE. `reverse_decision()` demotes off
-- `ladder_work_class` alone, so passing NULL as record_decision()'s 7th argument -- the obvious
-- "just do not class it" fix -- would silence the DEMOTE that M6-07 promises on a reversal. The
-- STAMP suppresses instead: `sweep_decision_windows()` guards its promote with
-- `r.ladder_work_class is not null and r.ladder_applied_at is null`, and its `if r.kind = 'ship'`
-- close sits OUTSIDE that guard, so SES-320's auto-done exit still fires on a stamped row.
-- Governing: docs/ARCHITECTURE.md 19v; .claude/rules/supabase-function-signature.md (one overload,
-- identical identity argument list, so CREATE OR REPLACE replaces rather than overloads).
--
-- ONE TRANSACTION, deliberately: the function replaced while those 6 rows stay unstamped is a
-- worse middle state than either end, so (a) and (b) land together or not at all. The migration is
-- sent as one statement batch and the connector wraps it in a single transaction; no explicit
-- BEGIN/COMMIT, which the QA block's own subtransactions depend on.

-- ---- (a) THE SHIP DECISION ASKS THE VERDICT. -------------------------------------------------
-- The whole live body (read this session from pg_get_functiondef, not recalled), comments kept,
-- with ONE block added where `v_dec := public.record_decision(` ends and before the before-image
-- adoption. No before-image for the row it writes: record_decision() INSERTed that row here, so
-- there is no prior state to restore (19v is about rows that existed before the cycle touched them).

CREATE OR REPLACE FUNCTION public.record_ship_decision(p_cycle_id uuid, p_backlog_id text, p_version text, p_push_sha text, p_verdict_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
AS $function$
declare
  v_verdict  public.runner_verdicts%rowtype;
  v_class    text;
  v_wc       text;
  v_existing uuid;
  v_dec      uuid;
  v_imgs     integer := 0;
begin
  -- ATTRIBUTION IS A CYCLE, and that is why there is no p_session_name. record_decision() raises
  -- unless exactly one of cycle/session is set (ck_decision_attribution), and a ship is a CYCLE's
  -- delivery -- runner_decisions.cycle_id also FKs runner_cycles, which is what lets the reversal
  -- below read the version and sha it must name in the revert-forward instruction.
  if p_cycle_id is null then
    raise exception 'record_ship_decision: p_cycle_id is required -- a ship is a cycle''s delivery, and the reversal reads that row for the version and sha it must hand the next cycle';
  end if;
  if p_backlog_id is null or length(btrim(p_backlog_id)) = 0 then
    raise exception 'record_ship_decision: p_backlog_id is required -- the handle has to name the ticket whose Reverse it is';
  end if;
  if p_verdict_id is null then
    raise exception 'record_ship_decision: p_verdict_id is required -- the verdict IS the reasoning this row records (M6-06), and a ship with no verdict behind it has nothing to record';
  end if;

  select * into v_verdict from public.runner_verdicts v where v.id = p_verdict_id;
  if not found then
    raise exception 'record_ship_decision: no runner_verdicts row % -- the handle would point at reasoning nobody can read', p_verdict_id;
  end if;

  -- THE FIRST REFUSAL: a blocked ship is not a decision. On exit 1 the close-out writes
  -- `delivered` and cards John -- there is no accepted delivery to undo, no rung to demote, and a
  -- ship decision recorded for it would hand somebody a Reverse for work nobody accepted.
  if v_verdict.verdict is distinct from 'approve' then
    raise exception 'record_ship_decision: verdict % is %, not approve -- a block writes `delivered` and cards John, so there is nothing for a Reverse to undo and no rung to demote',
      p_verdict_id, coalesce(v_verdict.verdict, '(null)');
  end if;

  -- THE SECOND REFUSAL, and UNKNOWN IS NOT INNOCENT HERE EITHER. A verdict naming ANOTHER ticket
  -- would attach this ship's undo set to somebody else's reasoning; a verdict naming NO ticket is
  -- not evidence for this one. Both fail closed, with different messages, because they are
  -- different mistakes.
  if v_verdict.backlog_id is null then
    raise exception 'record_ship_decision: verdict % names no ticket, so it is not evidence for %. Re-run the verifier with --ticket, or record the decision by hand through record_decision()',
      p_verdict_id, p_backlog_id;
  end if;
  if v_verdict.backlog_id <> p_backlog_id then
    raise exception 'record_ship_decision: verdict % is the verdict on %, not on % -- one ship, one verdict, and a handle pointing at another ticket''s reasoning is worse than no handle',
      p_verdict_id, v_verdict.backlog_id, p_backlog_id;
  end if;

  -- IDEMPOTENT PER (CYCLE, TICKET), and this is a correctness guard rather than a convenience.
  -- The image adoption below is `decision_id IS NULL`, so a SECOND call would record a second
  -- ship decision and adopt NOTHING -- a handle whose Reverse restores nothing while reporting
  -- itself applied. Returning the existing id instead means a re-run of step 7 is safe, the same
  -- direction attach_before_images() takes by never re-pointing an image at a second decision.
  -- A REVERSED ship is deliberately not matched: re-shipping after a reversal is a new delivery.
  select d.id into v_existing
    from public.runner_decisions d
   where d.cycle_id = p_cycle_id
     and d.kind = 'ship'
     and d.backlog_id = p_backlog_id
     and d.status <> 'reversed'
   order by d.decided_at asc
   limit 1;
  if v_existing is not null then
    raise notice 'record_ship_decision: cycle % already recorded ship decision % for % -- returning it, nothing written twice',
      p_cycle_id, v_existing, p_backlog_id;
    return v_existing;
  end if;

  -- THE CLASS COMES OFF THE BOARD AND THROUGH ladder_work_class(), never from a CASE here
  -- (SES-122a removed exactly that duplicate from apply_ladder_decision). NULL for a class the
  -- ladder does not track, which record_decision() accepts and which then finalises without
  -- moving any rung -- and, on a reversal, demotes nothing.
  select b.priority_class into v_class
    from public.backlog_items b
   where b.backlog_id = p_backlog_id
   order by b.id
   limit 1;

  v_wc := public.ladder_work_class(v_class);

  v_dec := public.record_decision(
    p_cycle_id, NULL,
    'ship',
    p_backlog_id,
    format('%s shipped at %s (%s) on verdict %s',
           p_backlog_id,
           coalesce(p_version, '(no version claimed)'),
           coalesce(p_push_sha, '(no sha recorded)'),
           p_verdict_id),
    v_verdict.reasoning,
    v_wc
  );

  -- AGT-631: THE DECISION ASKS THE VERDICT WHETHER THIS JUDGMENT WAS ALREADY PAID, and the class
  -- is left exactly as record_decision() recorded it. A stamped `ladder_applied_at` carries over
  -- verbatim -- the rung moved on THAT stamp, and re-dating it would make a second payment look
  -- like a first. A re-grade (AGT-609 under current rules, AGT-245 on the delivered delta) is paid
  -- judgment that was never stamped on this row, so it is stamped at now(). The two patterns are
  -- the exported REGRADE_PREFIX literals of scripts/regrade-current.js and
  -- scripts/regrade-delivered.js; tests/regression/agt-631-ship-ladder-asks-verdict.test.mjs
  -- asserts they still equal those exports plus `%` rather than letting them drift apart.
  -- WHY A STAMP AND NOT A NULL CLASS: sweep_decision_windows() guards its promote with
  -- `ladder_applied_at is null` and closes the ticket OUTSIDE that guard, so the stamp suppresses
  -- the double promote and keeps SES-320's exit; a NULL `v_wc` would instead silence
  -- reverse_decision()'s demote, which reads ladder_work_class alone.
  if v_wc is not null and (v_verdict.ladder_applied_at is not null
    or v_verdict.reasoning like 'AGT-609 re-grade under current rules of %'
    or v_verdict.reasoning like 'AGT-245 delta re-grade of %') then
    update public.runner_decisions d
      set ladder_applied_at = coalesce(v_verdict.ladder_applied_at, now())
    where d.id = v_dec;
  end if;

  -- THE SHIP'S OWN BEFORE-IMAGES ARE THE DECISION'S IMAGES -- no second copy, which is the design
  -- rule for this ticket. Every write the cycle made under Section 19v already left a row here;
  -- adopting them is what turns "the cycle wrote things" into "this decision can be undone".
  -- ONLY where decision_id is still NULL: an image already claimed by an earlier decision of the
  -- same cycle (a 7b judgment write) stays with that decision.
  -- Ledger tables ARE adopted and that is intended: reverse_decision()'s allowlist is the filter
  -- for what may be replayed, so a runner_cycles or runner_ladder image is counted `refused` and
  -- never written back -- the honest report, rather than an undo set that quietly omits rows.
  update public.runner_before_images bi
     set decision_id = v_dec
   where bi.cycle_id = p_cycle_id
     and bi.decision_id is null;
  get diagnostics v_imgs = row_count;

  raise notice 'record_ship_decision: decision % records % shipped at % (%); % before-image(s) adopted; work class %',
    v_dec, p_backlog_id, coalesce(p_version, '(none)'), coalesce(p_push_sha, '(none)'),
    v_imgs, coalesce(v_wc, '(untracked -- no rung will move)');

  return v_dec;
end;
$function$;

-- ---- (b) THE ROWS ALREADY STANDING, FORWARD ONLY. --------------------------------------------
-- (a) fixes every LATER ship. The 6 open ship rows that are already classed and unstamped on a
-- paid verdict would still be promoted a second time when their windows close, so they are
-- stamped here. FORWARD ONLY: nothing already counted is rewound -- the 82 promotes already paid
-- and the 25 re-grade promotes stay exactly as they are (AGT-793 holds the third double-count).
--
-- A SECTION 19v BEFORE-IMAGE PER ROW FIRST, then the stamp. This cycle is the actor; `decision_id`
-- is left NULL so this cycle's own ship decision adopts these images and one Reverse undoes the
-- stamp with the delivery.
--
-- THE TWO STATEMENTS CARRY THE IDENTICAL PREDICATE, and the update additionally requires that an
-- image for the row exists: a row that only became eligible BETWEEN the two statements has no
-- image, so it is left for a later cycle rather than stamped with no way back. The verdict is
-- named by `substring(d.summary from 'on verdict ([0-9a-f-]{36})')` -- the shape
-- record_ship_decision()'s own format() writes -- and compared against `v.id::text` rather than
-- cast to uuid, so a summary whose 36 characters are not a uuid is skipped instead of aborting the
-- migration. A summary naming no verdict yields NULL and matches nothing, which is the skip.

insert into public.runner_before_images (cycle_id, table_name, pk_value, row_data)
select '2fc05742-ff76-4649-8118-10ff834d7a68'::uuid, 'runner_decisions', d.id::text, to_jsonb(d)
  from public.runner_decisions d
 where d.kind = 'ship'
   and d.status = 'open'
   and d.ladder_work_class is not null
   and d.ladder_applied_at is null
   and exists (
     select 1
       from public.runner_verdicts v
      where v.id::text = substring(d.summary from 'on verdict ([0-9a-f-]{36})')
        and (v.ladder_applied_at is not null
             or v.reasoning like 'AGT-609 re-grade under current rules of %'
             or v.reasoning like 'AGT-245 delta re-grade of %')
   );

update public.runner_decisions d
   set ladder_applied_at = now()
 where d.kind = 'ship'
   and d.status = 'open'
   and d.ladder_work_class is not null
   and d.ladder_applied_at is null
   and exists (
     select 1
       from public.runner_verdicts v
      where v.id::text = substring(d.summary from 'on verdict ([0-9a-f-]{36})')
        and (v.ladder_applied_at is not null
             or v.reasoning like 'AGT-609 re-grade under current rules of %'
             or v.reasoning like 'AGT-245 delta re-grade of %')
   )
   and exists (
     select 1
       from public.runner_before_images bi
      where bi.cycle_id = '2fc05742-ff76-4649-8118-10ff834d7a68'::uuid
        and bi.table_name = 'runner_decisions'
        and bi.pk_value = d.id::text
   );

-- ---- SELF-QA. Kickoff Section 6 QA 1 -- THE DISCRIMINATOR, as a gate that RAISES. ------------
-- THREE FIXTURE VERDICTS ON ONE `P9 - Bug Fixes` TICKET (AGT-631 itself, work class bug_fix),
-- each inside its own `begin ... exception` and each undone by `raise exception 'AGT631_UNDO'`,
-- so the fixture rows roll back with their subtransaction while (a) and (b) above stay committed.
-- PL/pgSQL locals SURVIVE a subtransaction rollback (plpgsql "Trapping Errors"), which is what
-- lets the closing notice report what each arm read after its rows are gone -- the same mechanism
-- sweep_decision_windows() counts its rows with.
--
--   (a) approve, verdict stamped            -> class 'bug_fix' AND the decision carries THAT stamp
--   (b) approve, stamp NULL, AGT-609 prefix -> class 'bug_fix' AND stamp NOT NULL
--   (c) THE CONTROL: approve, stamp NULL, neither prefix -> class 'bug_fix' AND stamp NULL
--
-- On origin/dev (a) and (b) BOTH read NULL, so this gate fails if nothing changed; (c) is M6-07's
-- untouched input and fails if the stamp has widened past the ticket. `runner_ladder.bug_fix` is
-- read before and after and must be identical -- nothing here may move a rung.
do $$
declare
  c_cycle   constant uuid        := '2fc05742-ff76-4649-8118-10ff834d7a68';
  c_ticket  constant text        := 'AGT-631';
  c_paid    constant timestamptz := '2026-12-04 12:00:00+00';
  c_r609    constant text        := 'AGT-609 re-grade under current rules of ';
  v_held    integer;
  v_rung_b  integer;  v_streak_b integer;
  v_rung_a  integer;  v_streak_a integer;
  v_vid     uuid;
  v_dec     uuid;
  v_wc      text;
  v_at_a    timestamptz;
  v_at_b    timestamptz;
  v_at_c    timestamptz;
  v_c_null  boolean := false;
  v_resid   integer;
  v_unpaid  integer;
begin
  -- THE GATE REFUSES TO GRADE NOTHING. record_ship_decision() is idempotent per (cycle, ticket):
  -- if this cycle already holds a ship decision for the ticket, every fixture call would return
  -- that row instead of recording one, and all three arms would read the same committed row.
  select count(*) into v_held
    from public.runner_decisions d
   where d.cycle_id = c_cycle and d.kind = 'ship' and d.backlog_id = c_ticket
     and d.status <> 'reversed';
  if v_held > 0 then
    raise exception 'AGT-631 QA1: cycle % already holds a ship decision for % -- the fixtures would read that committed row instead of recording their own, so this gate would grade nothing. Apply this migration before the cycle records its ship decision.',
      c_cycle, c_ticket;
  end if;

  select rung, streak into v_rung_b, v_streak_b
    from public.runner_ladder where work_class = 'bug_fix';
  if v_rung_b is null then
    raise exception 'AGT-631 QA1: runner_ladder has no bug_fix row, so "unchanged" cannot be asserted';
  end if;

  -- ---- (a) A STAMPED VERDICT: the decision carries the verdict's own stamp, never now(). -----
  begin
    insert into public.runner_verdicts
      (cycle_id, backlog_id, version, verdict, gate_build, gate_regression, gate_hygiene,
       reasoning, auto_done_eligible, ladder_applied_at)
    values
      (c_cycle, c_ticket, 'v7.0.1163', 'approve', 'green', 'green', 'green',
       'AGT-631 QA1(a) fixture: an already-paid verdict. Rolled back by AGT631_UNDO.', false, c_paid)
    returning id into v_vid;

    v_dec := public.record_ship_decision(c_cycle, c_ticket, 'v7.0.1163', 'f84f101', v_vid);

    select d.ladder_work_class, d.ladder_applied_at into v_wc, v_at_a
      from public.runner_decisions d where d.id = v_dec;
    if v_wc is distinct from 'bug_fix' then
      raise exception 'AGT-631 QA1(a): ladder_work_class is %, not bug_fix -- the class must STAY, or reverse_decision() has nothing to demote',
        coalesce(v_wc, '(null)');
    end if;
    if v_at_a is distinct from c_paid then
      raise exception 'AGT-631 QA1(a): ladder_applied_at is %, not the verdict''s own stamp % -- a re-dated stamp makes a second payment look like a first (origin/dev reads null here)',
        coalesce(v_at_a::text, '(null)'), c_paid;
    end if;
    raise exception 'AGT631_UNDO';
  exception when others then
    if sqlerrm <> 'AGT631_UNDO' then raise; end if;
  end;

  -- ---- (b) A RE-GRADE: paid judgment never stamped on this row, so stamped at now(). ---------
  begin
    insert into public.runner_verdicts
      (cycle_id, backlog_id, version, verdict, gate_build, gate_regression, gate_hygiene,
       reasoning, auto_done_eligible, ladder_applied_at)
    values
      (c_cycle, c_ticket, 'v7.0.1163', 'approve', 'green', 'green', 'green',
       c_r609 || c_ticket || ': prior fixture verdict. Rolled back by AGT631_UNDO.', false, null)
    returning id into v_vid;

    v_dec := public.record_ship_decision(c_cycle, c_ticket, 'v7.0.1163', 'f84f101', v_vid);

    select d.ladder_work_class, d.ladder_applied_at into v_wc, v_at_b
      from public.runner_decisions d where d.id = v_dec;
    if v_wc is distinct from 'bug_fix' then
      raise exception 'AGT-631 QA1(b): ladder_work_class is %, not bug_fix', coalesce(v_wc, '(null)');
    end if;
    if v_at_b is null then
      raise exception 'AGT-631 QA1(b): ladder_applied_at is null on a verdict whose reasoning opens with the re-grade prefix scripts/regrade-current.js exports -- the sweep would promote this rung a second time off a re-grade (origin/dev reads null here)';
    end if;
    raise exception 'AGT631_UNDO';
  exception when others then
    if sqlerrm <> 'AGT631_UNDO' then raise; end if;
  end;

  -- ---- (c) THE CONTROL: neither stamped nor re-graded -- M6-07's untouched input. ------------
  begin
    insert into public.runner_verdicts
      (cycle_id, backlog_id, version, verdict, gate_build, gate_regression, gate_hygiene,
       reasoning, auto_done_eligible, ladder_applied_at)
    values
      (c_cycle, c_ticket, 'v7.0.1163', 'approve', 'green', 'green', 'green',
       'AGT-631 QA1(c) control fixture: first judgment, neither stamped nor a re-grade. Rolled back by AGT631_UNDO.',
       false, null)
    returning id into v_vid;

    v_dec := public.record_ship_decision(c_cycle, c_ticket, 'v7.0.1163', 'f84f101', v_vid);

    select d.ladder_work_class, d.ladder_applied_at into v_wc, v_at_c
      from public.runner_decisions d where d.id = v_dec;
    if v_wc is distinct from 'bug_fix' then
      raise exception 'AGT-631 QA1(c): ladder_work_class is %, not bug_fix', coalesce(v_wc, '(null)');
    end if;
    if v_at_c is not null then
      raise exception 'AGT-631 QA1(c): ladder_applied_at is % on a first, unstamped, un-re-graded judgment -- the stamp has widened past the verdict and M6-07''s promote is silenced',
        v_at_c;
    end if;
    v_c_null := true;
    raise exception 'AGT631_UNDO';
  exception when others then
    if sqlerrm <> 'AGT631_UNDO' then raise; end if;
  end;

  if not v_c_null then
    raise exception 'AGT-631 QA1(c): the control never reached its own assertion, so its null is not evidence';
  end if;

  -- NO FIXTURE SURVIVES, asserted rather than assumed -- a gate that commits its fixtures leaves
  -- residue the next reader has to recognise.
  select count(*) into v_resid
    from public.runner_verdicts v
   where v.cycle_id = c_cycle and v.reasoning like '%Rolled back by AGT631_UNDO.%';
  if v_resid <> 0 then
    raise exception 'AGT-631 QA1: % fixture verdict(s) survived the rollback', v_resid;
  end if;
  select count(*) into v_resid
    from public.runner_decisions d
   where d.cycle_id = c_cycle and d.kind = 'ship' and d.backlog_id = c_ticket;
  if v_resid <> 0 then
    raise exception 'AGT-631 QA1: % fixture ship decision(s) survived the rollback', v_resid;
  end if;

  -- NOTHING HERE MOVES A RUNG. record_decision() writes no ladder row -- only the sweep's
  -- ladder_apply_signal() does -- and this asserts it rather than trusting it.
  select rung, streak into v_rung_a, v_streak_a
    from public.runner_ladder where work_class = 'bug_fix';
  if (v_rung_a, v_streak_a) is distinct from (v_rung_b, v_streak_b) then
    raise exception 'AGT-631 QA1: runner_ladder.bug_fix moved from rung %/streak % to rung %/streak % -- this migration may not pay a rung',
      v_rung_b, v_streak_b, v_rung_a, v_streak_a;
  end if;

  -- (b)'s OTHER DIRECTION: after the stamp above, no open classed ship row on a paid verdict is
  -- left unstamped. Zero, or the forward-only pass missed a row it named.
  select count(*) into v_unpaid
    from public.runner_decisions d
   where d.kind = 'ship' and d.status = 'open'
     and d.ladder_work_class is not null and d.ladder_applied_at is null
     and exists (
       select 1 from public.runner_verdicts v
        where v.id::text = substring(d.summary from 'on verdict ([0-9a-f-]{36})')
          and (v.ladder_applied_at is not null
               or v.reasoning like 'AGT-609 re-grade under current rules of %'
               or v.reasoning like 'AGT-245 delta re-grade of %')
     );
  if v_unpaid <> 0 then
    raise exception 'AGT-631 QA1: % open classed ship row(s) still unstamped on a paid verdict after (b)', v_unpaid;
  end if;

  raise notice 'AGT-631 QA1: 3/3 arms pass. (a) stamp % carried from the verdict, (b) stamp % written at now(), (c) control null = %. runner_ladder.bug_fix unchanged at rung %/streak %. No fixture survived. 0 open classed ship rows unstamped on a paid verdict.',
    v_at_a, v_at_b, (v_at_c is null), v_rung_a, v_streak_a;
end
$$;

-- down
-- THE AUTHORITATIVE DOWN IS THE CAPTURED ONE. `capture_migration_down()` is called by the
-- orchestrator immediately BEFORE the apply for
-- [{"kind":"function","identity":"public.record_ship_decision(uuid, text, text, text, uuid)"}],
-- and derives the function's reversal from its live prior state plus the stale-overload drop and
-- the count(*) assertion .claude/rules/supabase-function-signature.md requires. This section is
-- the mirror of that undo plus the one half the capture cannot derive -- (b)'s DATA write, whose
-- reversal is its Section 19v before-images, replayed here by the same rule
-- `reverse_decision()` would use. Nothing below the `-- down` marker is applied:
-- scripts/migration-statements.js upText() cuts the file here, and the migration sent to the
-- connector is everything ABOVE this line.
--
-- 1. The function, restored to the body read live this session before the change: the same text
--    as (a) with the AGT-631 block removed. Take it from runner_migration_downs.down_sql for
--    up_name = 'agt631_ship_ladder_asks_verdict' -- the captured definition, not a re-typed one
--    (a hand-authored body is the "authored from memory" runner-cycle.md step 6 forbids).
--
-- 2. (b)'s rows, un-stamped from their own before-images rather than from a list of ids this file
--    would have to keep current. Restoring the image's value (always NULL for these 6, asserted
--    by the last clause) rather than writing NULL blindly, so the statement is a replay of the
--    prior state and not a second guess at it:

update public.runner_decisions d
   set ladder_applied_at = (bi.row_data->>'ladder_applied_at')::timestamptz
  from public.runner_before_images bi
 where bi.cycle_id = '2fc05742-ff76-4649-8118-10ff834d7a68'::uuid
   and bi.table_name = 'runner_decisions'
   and bi.pk_value = d.id::text
   and d.kind = 'ship'
   and d.ladder_applied_at is not null
   and bi.row_data->>'ladder_applied_at' is null;

-- Measured before the apply, so the reader knows what the undo should restore: 6 rows --
-- AGT-281 (tooling, window expired 2026-10-05), AGT-511, AGT-599, AGT-461, AGT-857, AGT-755 --
-- each on a verdict whose own ladder_applied_at is already set.
