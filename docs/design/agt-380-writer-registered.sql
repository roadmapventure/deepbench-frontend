-- DeepBench v7.0.1173 | docs/design/agt-380-writer-registered.sql | AGT-380 -- the findings writer registers in both maps
--
-- Migration `agt380_writer_registered`. ONE transaction (apply_migration's own); the trailing DO block
-- asserts both directions and leaves zero rows, so a failed assertion rolls the whole migration back.
-- Apply: orchestrator over the Supabase connector, down captured FIRST by the statement at (0).
--
-- WHAT IS WRONG TODAY, measured live this cycle (kickoff v7.0.1173-AGT-380 section 2, read-only, this
-- clone, 2026-12-05):
--   * `finding_routes` holds 12 rows, PK (source, finding_type), and carries NO row for `victoria`,
--     `orchestrator` or `runner-cycle` -- three sources that DO file findings (`found_by='victoria'`:
--     232 rows, newest 2026-11-30; `runner-cycle` filed again today at 11:10Z). Nothing is red right
--     now (0 open/carried rows whose source has no route), so the stop is LATENT, not theoretical:
--     the moment one of them files an open finding, `finding_group_epic()` RAISEs on the unmapped
--     source and the whole Development Manager review stops. AGT-424 (v7.0.887) named this hole open
--     and its refusal text cites AGT-380 by name.
--   * `apply_requirement_verdict(uuid, text, jsonb)` (1 overload) is the one tracked writer of those
--     `victoria` findings, and it passes family `'other'` EXPLICITLY in its single
--     `insert into public.audit_findings`. The BEFORE INSERT `audit_findings_family()` does
--     `coalesce(NEW.family, public.finding_family(NEW.found_by))`, so an explicit value means the
--     coalesce never classifies the row -- which is why a `victoria%` pair in `finding_families`
--     would change ZERO rows and is deliberately NOT added (weighed, not overlooked). Live: 232
--     `victoria` rows, 224 of them family `other`, all 232 `check_slug` NULL; `check_slug` and
--     `paperwork` appear 0 times in that body.
--
-- THE CHANGE, in the order below:
--   (1) three `finding_routes` rows -- precedence 30, finding_type `*`, project_slug
--       `dev-mgr-findings`: the holding list, where only Victoria promotes (AGT-480). Routing is DATA
--       (ARCHITECTURE section 19b, pattern:2), so this is rows and not code.
--   (2) the writer stamps its OWN family (`paperwork`) and its own `check_slug`
--       (`requirement-citation-refused`) -- the ticket's "or better", and the narrowest layer that
--       works (pattern:8): the value comes from the writer that knows what it wrote, not from a
--       pattern table that cannot reach this row at all. No reusable helper: one writer, one call site.
--       Two measured exact-fragment replacements on the body RE-READ with `pg_get_functiondef` in
--       this transaction -- never on a copy pasted out of a design doc -- with the identity argument
--       list untouched (.claude/rules/supabase-function-signature.md: a changed argument list leaves a
--       second overload behind and PostgREST answers the ambiguity as an EMPTY RESULT, not a crash).
--
-- THE DOWN NO `reverse_decision()` REACHES. `finding_routes` is outside `reversible_tables()`, so the
-- three rows carry NO before-image and their undo is card-only -- stated here and on the card so a
-- cold session rolling a range back can read it rather than author one from memory:
--   delete from public.finding_routes where finding_type = '*' and source in ('victoria','orchestrator','runner-cycle');
-- It is repeated verbatim below the `-- down` marker at the foot of this file, which is the only text
-- `scripts/migration-statements.js` excludes from the up it grades. The function body's own undo is
-- the capture at (0), taken BEFORE anything here runs.

-- =====================================================================================================
-- (0) THE DOWN CAPTURE -- FIRST, in the call immediately before the up, never after it. Run after, it
--     captures the body the up just wrote, which is a down that restores the new behaviour.
--     One object: the one function this migration rewrites.
-- =====================================================================================================
select * from public.capture_migration_down(
  'b2dd18cb-7ebe-43ed-8eda-5dbfdf6d241a', 'agt380_writer_registered',
  '[{"kind":"function","identity":"public.apply_requirement_verdict(uuid, text, jsonb)"}]'::jsonb);

-- =====================================================================================================
-- (1) + (2) THE UP.
-- =====================================================================================================
do $mig$
declare
  v_cycle uuid := 'b2dd18cb-7ebe-43ed-8eda-5dbfdf6d241a';
  v_dec   uuid;
  v_def   text;
  v_ident text;
  v_n     int;
  -- The two fragments, byte for byte as the kickoff measured them against the LIVE body this cycle.
  a_from  text := $a$'other', 'other', 'proposal', 'listed', 'high',$a$;
  a_to    text := $a$'other', 'paperwork', 'requirement-citation-refused', 'proposal', 'listed', 'high',$a$;
  b_from  text := 'kind, family, finding_type, status, confidence, locations,';
  b_to    text := 'kind, family, check_slug, finding_type, status, confidence, locations,';
begin
  -- -------------------------------------------------------------------------------------------------
  -- 0. THE HANDLE. One `agent-row` decision; every reader of this ship hangs off it. There is no
  --    before-image under it: the three route rows are INSERTs into a table outside
  --    `reversible_tables()` (card-only, above), and the function body's undo is the capture at (0).
  -- -------------------------------------------------------------------------------------------------
  v_dec := public.record_decision(v_cycle, NULL, 'agent-row', 'AGT-380',
    'the findings writer registers in both maps',
    $r$Measured live this cycle, not recalled: finding_routes held 12 rows and none for victoria, orchestrator or runner-cycle, while found_by='victoria' alone carries 232 audit_findings rows and runner-cycle filed again today -- 0 of them open/carried, so finding_group_epic()'s RAISE on an unmapped source is a LATENT stop on the whole Development Manager review, which is exactly the hole AGT-424 left open and named AGT-380 for. This registers the three sources on the holding list (precedence 30, finding_type *, dev-mgr-findings, where only Victoria promotes -- AGT-480) as DATA, not code (section 19b, pattern:2). Second half, the ticket's "or better": apply_requirement_verdict() is the ONE tracked writer of those rows and passes family 'other' explicitly, so audit_findings_family()'s coalesce never classifies them -- a finding_families pair for victoria% would change ZERO rows and is deliberately not added. The writer stamps its own family (paperwork) and check_slug (requirement-citation-refused) instead: the narrowest layer that actually works (pattern:8), at the one site that knows what it wrote, with no helper for a single call site. Both halves are two measured exact fragments on the body re-read with pg_get_functiondef in this transaction, identity argument list untouched, and the trailing gate asserts both directions -- the new values present, the pre-change fragment gone, one overload, and a live not-needed verdict still returning a uuid whose row reads paperwork / requirement-citation-refused -- then rolls its own probe back and proves audit_findings is unchanged (AGT-70 append-only). Undo: the capture for the function, and the card-only DELETE for the three rows (finding_routes is outside reversible_tables()). JOHN-0925-DESIGNER-DECIDES, reversible, not John's.$r$,
    'bug_fix');

  -- -------------------------------------------------------------------------------------------------
  -- 1. THE THREE ROUTE ROWS. Each note names AGT-380 and the live count that earned the row, so the
  --    next reader of the table sees why it is there without opening this file.
  -- -------------------------------------------------------------------------------------------------
  insert into public.finding_routes (precedence, source, finding_type, project_slug, note)
  values
    (30, 'victoria', '*', 'dev-mgr-findings',
     'AGT-380: 232 live audit_findings rows read found_by victoria (apply_requirement_verdict''s not-needed door). The holding list -- only Victoria promotes from it (AGT-480).'),
    (30, 'orchestrator', '*', 'dev-mgr-findings',
     'AGT-380: 4 live audit_findings rows read found_by orchestrator. The holding list -- only Victoria promotes from it (AGT-480).'),
    (30, 'runner-cycle', '*', 'dev-mgr-findings',
     'AGT-380: 7 live audit_findings rows read found_by runner-cycle, the newest filed 2026-12-05. The holding list -- only Victoria promotes from it (AGT-480).');

  -- -------------------------------------------------------------------------------------------------
  -- 2. THE WRITER'S OWN STAMP. The body is READ HERE, in this transaction, and each fragment must
  --    occur EXACTLY ONCE -- a count of 0 or 2 means the body moved since this cycle measured it, and
  --    a replace over a moved body is the blind fix the rules forbid (pattern:22). `pg_get_functiondef`
  --    returns a CREATE OR REPLACE whose identity argument list is the live one, so executing it
  --    replaces the function rather than adding an overload.
  -- -------------------------------------------------------------------------------------------------
  -- The overload census comes BEFORE the read, so a body is never chosen from two candidates, and the
  -- identity list is ASSERTED rather than used as the lookup key -- a mismatch then reports the
  -- identity it found instead of presenting as "the function is not there".
  select count(*) into v_n
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'apply_requirement_verdict';
  if v_n <> 1 then
    raise exception 'AGT-380: public.apply_requirement_verdict holds % overload(s) before the edit, expected 1 -- re-measure; a replace over one of two bodies is a blind fix', v_n;
  end if;

  select pg_get_functiondef(p.oid), pg_get_function_identity_arguments(p.oid)
    into v_def, v_ident
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'apply_requirement_verdict';
  if v_def is null then
    raise exception 'AGT-380: public.apply_requirement_verdict is not there to edit';
  end if;
  if v_ident is distinct from 'uuid, text, jsonb' then
    raise exception 'AGT-380: the one apply_requirement_verdict takes (%), not (uuid, text, jsonb) -- the down at (0) was captured over that identity, so stop rather than edit a different function', coalesce(v_ident, '(none)');
  end if;

  v_n := (length(v_def) - length(replace(v_def, a_from, ''))) / length(a_from);
  if v_n <> 1 then
    raise exception 'AGT-380: fragment A occurs % time(s) in the live body, expected exactly 1 -- the body moved since this cycle measured it; re-measure before applying', v_n;
  end if;
  v_n := (length(v_def) - length(replace(v_def, b_from, ''))) / length(b_from);
  if v_n <> 1 then
    raise exception 'AGT-380: fragment B occurs % time(s) in the live body, expected exactly 1 -- the body moved since this cycle measured it; re-measure before applying', v_n;
  end if;

  v_def := replace(v_def, a_from, a_to);
  v_def := replace(v_def, b_from, b_to);
  execute v_def;
end
$mig$;

-- =====================================================================================================
-- (3) THE GATE. BOTH DIRECTIONS, ASSERTED HERE, ZERO ROWS LEFT -- this IS the ticket's "assert it", and
--     it never reads the migration's success flag (.claude/rules/supabase-column-grants.md: a migration
--     that reports success and changed nothing is the recorded failure mode). It runs in the SAME
--     transaction, so any RAISE below rolls (1) and (2) back together. The behavioural probe appends to
--     an append-only table (AGT-70), so it lives in a sub-block undone BY CONSTRUCTION by its own
--     P0380, and the row count is re-read on both sides to prove it.
-- =====================================================================================================
do $gate$
declare
  v_def   text;
  v_n     int;
  v_n0    bigint;
  v_n1    bigint;
  v_id    uuid;
  v_fam   text;
  v_slug  text;
  a_from  text := $a$'other', 'other', 'proposal', 'listed', 'high',$a$;
  v_paper text := $p$'paperwork'$p$;
begin
  -- (i) THE MAP. Twelve rows plus the three this migration registers.
  select count(*) into v_n from public.finding_routes;
  if v_n <> 15 then
    raise exception 'AGT380 gate: finding_routes holds % rows, expected 15 (the 12 measured this cycle + the three registered here)', v_n;
  end if;

  select count(*) into v_n
    from (select r.source
            from public.finding_routes r
           where r.source in ('victoria', 'orchestrator', 'runner-cycle')
             and r.finding_type = '*'
             and r.precedence = 30
             and r.project_slug = 'dev-mgr-findings'
             and r.note like '%AGT-380%'
           group by r.source
          having count(*) = 1) s;
  if v_n <> 3 then
    raise exception 'AGT380 gate: % of 3 sources (victoria, orchestrator, runner-cycle) hold exactly one precedence-30 `*` route row on dev-mgr-findings whose note names AGT-380', v_n;
  end if;

  -- (ii) ONE OVERLOAD, then the body itself -- both directions on the same text.
  select count(*) into v_n
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'apply_requirement_verdict';
  if v_n <> 1 then
    raise exception 'AGT380 gate: apply_requirement_verdict holds % overload(s), expected 1 -- a second one makes every unqualified call answer an ambiguity error as an empty result (supabase-function-signature.md)', v_n;
  end if;

  select pg_get_functiondef(p.oid) into v_def
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'apply_requirement_verdict';

  v_n := (length(v_def) - length(replace(v_def, v_paper, ''))) / length(v_paper);
  if v_n <> 1 then
    raise exception 'AGT380 gate: the body carries ''paperwork'' % time(s), expected exactly 1', v_n;
  end if;
  v_n := (length(v_def) - length(replace(v_def, 'check_slug', ''))) / length('check_slug');
  if v_n <> 1 then
    raise exception 'AGT380 gate: the body carries check_slug % time(s), expected exactly 1', v_n;
  end if;
  if position(a_from in v_def) <> 0 then
    raise exception 'AGT380 gate: the pre-change fragment A is STILL in the body -- the replace did not land, whatever the migration reported';
  end if;

  -- CREATE OR REPLACE preserves a function's ACL where a DROP + CREATE would hand it back to the
  -- by-name defaults in pg_default_acl (.claude/rules/supabase-column-grants.md, SES-315 addendum:
  -- anon, authenticated and service_role are granted EXECUTE BY NAME the instant a function is
  -- created, and `REVOKE ... FROM PUBLIC` does not touch those). Asserted, not assumed -- this door
  -- writes audit_findings, and the browser key must not be able to knock on it.
  if has_function_privilege('anon', 'public.apply_requirement_verdict(uuid, text, jsonb)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.apply_requirement_verdict(uuid, text, jsonb)', 'EXECUTE') then
    raise exception 'AGT380 gate: apply_requirement_verdict became executable by a public role -- the replace handed back the by-name defaults';
  end if;

  -- (iii) THE BEHAVIOURAL DIRECTION. A not-needed verdict still answers with a uuid, and the row it
  --       wrote reads the new family and the new check_slug. The proposal text is this migration's
  --       own, so the (fingerprint, iso_week) key cannot collide with a row written before this
  --       change and hand the probe an old row to pass on.
  select count(*) into v_n0 from public.audit_findings;
  begin
    v_id := public.apply_requirement_verdict(null, 'agt-380-migration',
      jsonb_build_object(
        'verdict', 'not-needed',
        'proposal', 'AGT-380 migration probe (cycle b2dd18cb) -- refused on purpose',
        'reason', 'migration probe'));
    if v_id is null then
      raise exception 'AGT380 gate: a not-needed verdict returned no uuid -- the one handle its caller prints';
    end if;
    select f.family, f.check_slug into v_fam, v_slug
      from public.audit_findings f where f.id = v_id;
    if v_fam is distinct from 'paperwork' or v_slug is distinct from 'requirement-citation-refused' then
      raise exception 'AGT380 gate: the not-needed door wrote family % / check_slug %, expected paperwork / requirement-citation-refused',
        coalesce(v_fam, '(null)'), coalesce(v_slug, '(null)');
    end if;
    raise exception using errcode = 'P0380', message = 'agt-380 probe rollback';
  exception when sqlstate 'P0380' then null;
  end;
  select count(*) into v_n1 from public.audit_findings;
  if v_n1 <> v_n0 then
    raise exception 'AGT380 gate: the probe left % row(s) behind in an append-only table', v_n1 - v_n0;
  end if;
end
$gate$;

-- down
-- Card-only, and card-only for a reason: public.finding_routes is outside reversible_tables(), so no
-- before-image was written and no reverse_decision() reaches these rows. The function body's undo is
-- the capture_migration_down() at (0) of this file, taken before the up.
delete from public.finding_routes where finding_type = '*' and source in ('victoria','orchestrator','runner-cycle');
