-- DeepBench v7.0.1174 | docs/design/agt-380-writer-registered.sql | AGT-380 -- the findings writer registers in BOTH maps:
-- apply_requirement_verdict() names its own family and check_slug at insert, and finding_routes carries a row for each of
-- the three live sources that had none (victoria, orchestrator, runner-cycle).
--
-- Migration agt380_writer_registered. ONE transaction (apply_migration's own); the trailing DO gate asserts the change in
-- both directions and leaves zero rows, so a failed assertion rolls the whole migration back. The capture of the down is the
-- FIRST statement here, so it reads the PRE-change definition -- captured after the apply it would restore the bug.
-- Shaped on docs/design/agt-553-ledger-shape-guard.sql.
--
-- THE DEFECT, measured live 2026-12-05 on this tree (AGT-380, P9 - Bug Fixes). AGT-239 maps a finding to a family by its
-- found_by, from the patterns in runner_settings.finding_families; apply_requirement_verdict() became a writer of
-- audit_findings without being added to that map, so public.finding_family('victoria') answers 'other' and every verdict row
-- it writes lands family 'other' / check_slug NULL -- the only record of a refusal, with nothing to group or fingerprint it
-- by. One layer up, finding_routes held TWELVE rows and none for victoria (232 findings), orchestrator (4) or runner-cycle
-- (7), so those findings reach a review with no route at all and the review has to pick their project for them.
--
-- THE FIX IS DATA AND A NAMED VALUE, NOT A MAP LOOKUP (pattern:2, pattern:10, ARCHITECTURE.md §19b). The ticket offers two
-- forms and prefers the second: a 'victoria%' pair in finding_families, OR the writer naming family and an explicit
-- check_slug at insert. The second ships here -- the writer already knows what it wrote, so no map may be put in charge of a
-- value that exists deterministically at the insert. The 'victoria%' pair was weighed and NOT added: it would classify
-- rows the writer can classify itself, and it matches ZERO rows the writer does not already name.
-- (JOHN-0925-DESIGNER-DECIDES, reversible, the designer's call.)

-- (0) THE DOWN, CAPTURED FIRST -- before anything below touches the function.
select * from public.capture_migration_down(
  '8b16c944-09ae-413e-8159-9869aeb75031'::uuid,
  'agt380_writer_registered',
  '[{"kind":"function","identity":"public.apply_requirement_verdict(uuid, text, jsonb)"}]'::jsonb);

-- (1) THE DECISION. An agreed ticket's agent-row write is build work with a recorded decision, never a card
--     (AGENT-ROW-AGREED-TICKET).
select public.record_decision(
  '8b16c944-09ae-413e-8159-9869aeb75031'::uuid, NULL, 'agent-row', 'AGT-380',
  'AGT-380: the findings writer registers in both maps -- apply_requirement_verdict() names family paperwork and check_slug requirement-citation-refused at insert, and finding_routes gains a row for victoria, orchestrator and runner-cycle',
  'Measured live on this tree: finding_family(''victoria'') answers ''other'', so every not-needed verdict row landed family ''other'' / check_slug NULL, and finding_routes carried 12 rows with none for victoria (232 findings), orchestrator (4) or runner-cycle (7). The writer knows what it wrote, so it names its own family and check at insert rather than a pattern map deciding for it (pattern:10); the three route rows stop a review having to pick a project for a source the platform already knows. A ''victoria%'' finding_families pair was weighed and not added -- it would duplicate a value the writer now states and matches no row the writer does not name.',
  'bug_fix');

-- (2) THE THREE ROUTE ROWS. precedence 30, finding_type '*', the manager's capture list -- the same shape every
--     no-standing-home source already takes (decision ccab94da, John 2026-09-29). No before-image: these rows did not exist.
insert into public.finding_routes (precedence, source, finding_type, project_slug, note) values
  (30, 'victoria', '*', 'dev-mgr-findings',
   'AGT-380 (v7.0.1174): found_by victoria:<...> -- apply_requirement_verdict()''s own findings, 232 live and none routable before this row. Files under the capture list; only Victoria promotes (AGT-480).'),
  (30, 'orchestrator', '*', 'dev-mgr-findings',
   'AGT-380 (v7.0.1174): found_by orchestrator:<...> -- a runner orchestrator''s finding, 4 live and none routable before this row. Files under the capture list, as every source with no standing home does.'),
  (30, 'runner-cycle', '*', 'dev-mgr-findings',
   'AGT-380 (v7.0.1174): found_by runner-cycle:<cycle id> -- a cycle''s manual observation, 7 live and none routable before this row. Files under the capture list; the review no longer picks its project for it.');

-- (3) THE WRITER NAMES ITS OWN FAMILY AND CHECK. The body is RE-READ with pg_get_functiondef inside this transaction and
--     patched by two exact fragments, each asserted to occur exactly ONCE before either replacement lands -- a fragment that
--     drifted RAISEs here instead of patching the wrong line. Identity arguments are untouched, so no second overload is
--     created (.claude/rules/supabase-function-signature.md).
do $patch$
declare
  v_def  text;
  v_a_from text := $a$'other', 'other', 'proposal', 'listed', 'high',$a$;
  v_a_to   text := $a$'other', 'paperwork', 'requirement-citation-refused', 'proposal', 'listed', 'high',$a$;
  v_b_from text := $b$kind, family, finding_type, status, confidence, locations,$b$;
  v_b_to   text := $b$kind, family, check_slug, finding_type, status, confidence, locations,$b$;
  v_n    int;
begin
  v_def := pg_get_functiondef('public.apply_requirement_verdict(uuid, text, jsonb)'::regprocedure);

  v_n := (length(v_def) - length(replace(v_def, v_a_from, ''))) / length(v_a_from);
  if v_n <> 1 then
    raise exception 'AGT-380: fragment A (the not-needed VALUES list) occurs % time(s) in the live body, expected exactly 1 -- the body drifted, so nothing is patched', v_n;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_b_from, ''))) / length(v_b_from);
  if v_n <> 1 then
    raise exception 'AGT-380: fragment B (the not-needed column list) occurs % time(s) in the live body, expected exactly 1 -- the body drifted, so nothing is patched', v_n;
  end if;

  v_def := replace(v_def, v_a_from, v_a_to);
  v_def := replace(v_def, v_b_from, v_b_to);
  execute v_def;
end
$patch$;

-- (4) BOTH DIRECTIONS, ASSERTED HERE, ZERO ROWS LEFT. The ticket's own words: "Then assert it" -- never the migration's
--     success flag (.claude/rules/supabase-column-grants.md). The not-needed probe runs in its own sub-block and is undone by
--     raising P0380 inside it, which rolls that sub-block back; audit_findings refuses a DELETE (AGT-70), so a probe that
--     stayed would be permanent. Its proposal text is AGT-380's own, never agt-280's fixture text, whose 2026-W49 row is
--     already on the board and immutable -- a probe reusing it would get THAT row back and assert nothing.
do $qa$
declare
  v_n0   bigint;
  v_n1   bigint;
  v_id   uuid;
  v_row  record;
  v_def  text;
  v_cnt  int;
begin
  select count(*) into v_n0 from public.audit_findings;

  -- (a) the three rows are live, once each, and the table reads fifteen.
  select count(*) into v_cnt from public.finding_routes;
  if v_cnt <> 15 then
    raise exception 'AGT380 gate: finding_routes reads % row(s), expected 15 (12 before + 3)', v_cnt;
  end if;
  for v_row in select unnest(array['victoria', 'orchestrator', 'runner-cycle']) as src loop
    select count(*) into v_cnt from public.finding_routes r
     where r.source = v_row.src and r.finding_type = '*'
       and r.precedence = 30 and r.project_slug = 'dev-mgr-findings';
    if v_cnt <> 1 then
      raise exception 'AGT380 gate: source % has % matching route row(s), expected exactly 1', v_row.src, v_cnt;
    end if;
  end loop;

  -- (b) the patched body: the new values once each, the old fragment gone, and ONE overload.
  v_def := pg_get_functiondef('public.apply_requirement_verdict(uuid, text, jsonb)'::regprocedure);
  v_cnt := (length(v_def) - length(replace(v_def, 'paperwork', ''))) / length('paperwork');
  if v_cnt <> 1 then raise exception 'AGT380 gate: the body names paperwork % time(s), expected 1', v_cnt; end if;
  v_cnt := (length(v_def) - length(replace(v_def, 'check_slug', ''))) / length('check_slug');
  if v_cnt <> 1 then raise exception 'AGT380 gate: the body names check_slug % time(s), expected 1', v_cnt; end if;
  if position($a$'other', 'other', 'proposal', 'listed', 'high',$a$ in v_def) <> 0 then
    raise exception 'AGT380 gate: the pre-change VALUES list is still in the body -- the patch did not land';
  end if;
  select count(*) into v_cnt from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'apply_requirement_verdict';
  if v_cnt <> 1 then raise exception 'AGT380 gate: apply_requirement_verdict has % overload(s), expected 1', v_cnt; end if;

  -- (c) the writer itself: a not-needed verdict returns a uuid, and the row it appended carries the family and the check.
  begin
    v_id := public.apply_requirement_verdict(null, 'agt-380-migration', jsonb_build_object(
      'verdict', 'not-needed',
      'proposal', 'AGT-380 migration probe -- refused on purpose, rolled back',
      'reason', 'migration probe (AGT-380): the writer names its own family and check'));
    if v_id is null then
      raise exception 'AGT380 gate: the not-needed door returned no handle';
    end if;
    select f.family, f.check_slug, f.kind, f.finding_type, f.status, f.found_by
      into v_row from public.audit_findings f where f.id = v_id;
    if v_row.family is distinct from 'paperwork' then
      raise exception 'AGT380 gate: the probe row reads family %, expected paperwork', coalesce(v_row.family, '(null)');
    end if;
    if v_row.check_slug is distinct from 'requirement-citation-refused' then
      raise exception 'AGT380 gate: the probe row reads check_slug %, expected requirement-citation-refused', coalesce(v_row.check_slug, '(null)');
    end if;
    if v_row.kind is distinct from 'other' then
      raise exception 'AGT380 gate: the probe row reads kind %, expected other (unchanged by this ticket)', coalesce(v_row.kind, '(null)');
    end if;
    -- and it is routable now, which is the other half of the ticket.
    select count(*) into v_cnt from public.finding_routes r
     where (r.source = split_part(v_row.found_by, ':', 1) or r.source = '*') and (r.finding_type = v_row.finding_type or r.finding_type = '*');
    if v_cnt < 1 then
      raise exception 'AGT380 gate: the probe row''s source % still matches no finding_routes row', v_row.found_by;
    end if;
    raise exception using errcode = 'P0380', message = 'agt-380 probe rollback';
  exception when sqlstate 'P0380' then null;
  end;

  select count(*) into v_n1 from public.audit_findings;
  if v_n1 <> v_n0 then raise exception 'AGT380 gate: the probe left % row(s)', v_n1 - v_n0; end if;

  -- (d) the function stays closed to the public roles (.claude/rules/supabase-column-grants.md, SES-315 addendum):
  --     CREATE OR REPLACE keeps the existing ACL, so this asserts it rather than re-granting.
  if has_function_privilege('anon', 'public.apply_requirement_verdict(uuid, text, jsonb)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.apply_requirement_verdict(uuid, text, jsonb)', 'EXECUTE') then
    raise exception 'AGT380 gate: apply_requirement_verdict() became executable by a public role';
  end if;
end
$qa$;

-- down
-- The function's down is the capture at (0) above (runner_migration_downs.up_name = 'agt380_writer_registered').
-- The three rows are a hand-kept undo: public.finding_routes is not in reversible_tables(), so no Reverse reaches them.
-- delete from public.finding_routes where finding_type = '*' and source in ('victoria','orchestrator','runner-cycle');
