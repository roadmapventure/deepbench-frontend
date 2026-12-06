-- DeepBench v7.0.1189 | docs/design/agr-01-knowledge-training-seed.sql | AGR-01 -- the knowledge-training Capability, its label-suggesting Intent, their link and the holder row.
-- AGR-01, cycle 26a2b70f-b78f-4887-8bc8-c9bc461215cb, P8 - Determinism Removal, cap_waived 3527c264-15d9-4aea-ab2d-ec73aecf0c2c.
-- THE MIRROR, NOT THE APPLY. This file is written by the build; it is applied over the Supabase connector by the cycle, in ONE
-- transaction, VERBATIM. Inserts only -- there is no DDL here and so no migration down to capture: the undo is the decision handle
-- the block mints, `select * from public.reverse_decision('<handle>', '<who>', '<why>');`, which the four `runner_before_images`
-- rows below (row_data NULL, the SES-89 insert convention) make whole.
-- Rule AGENT-ROW-AGREED-TICKET (.claude/rules/agent-roster-inert.md): AGR-01 carries unreversed `runner_decisions` rows naming
-- both the ticket and this change (placement 95a7f00e, cap ruling 3527c264), so the four rows are build work under one decision
-- handle with a before-image each -- never an approval card. NOTHING FLIPS `agents.is_active`: susan is already active, and this
-- block only grants her an existing-agent capability row. No row below names another agent (Rule #1); the holder is roster data,
-- so the Capability's own description names nobody.
-- The success flag proves nothing (.claude/rules/supabase-column-grants.md): the trailing block RAISEs unless each of the four
-- tables holds its one row, the holder reads `is_active`, and the decision carries exactly four images.

do $agr01$
declare
  d              uuid;
  v_cap_id       uuid;
  v_skill_id     uuid;
  v_link_id      uuid;
  v_holder_id    uuid;
begin
  -- The DOWN first: the decision, then one before-image per inserted row under it.
  d := public.record_decision(
    '26a2b70f-b78f-4887-8bc8-c9bc461215cb'::uuid, NULL, 'agent-row', 'AGR-01',
    $sum$knowledge-training: the Trainer capability a taught item's write is credited to, and its label-suggesting Intent$sum$,
    $why$AGR-01 (P8 - Determinism Removal, cap_waived 3527c264-15d9-4aea-ab2d-ec73aecf0c2c). ARCHITECTURE.md 19e registers writes to an agent's own personnel file as The Trainer's alone and recorded the broker as "Not built"; every one of the 276 knowledge-write log rows therefore named the taught agent, so the platform could not say who did the teaching. The capability is the data the attribution reads: lib/knowledge-write.js resolveTrainingHolder() looks the holder up live and credits the embedding row to it, best-effort -- no active holder means the row is logged with no agent and the write still proceeds (a fail-closed lookup reddens 11 arms across four regression tests, measured this cycle). The label suggestion stops being a free-text /api/brief call as the page's own agent and becomes one structured Intent under this capability. Roster data, not code: the holder is a row, never a literal (pattern:2, pattern:11), and the write's own attribution is live model-free judgment, never a pre-wired destination (pattern:6, pattern:9). Attribution is best-effort by ruling (pattern:105): a missing holder never blocks or errors the product path.$why$,
    public.ladder_work_class('P8 - Determinism Removal'));

  -- 1/4 -- the Capability. `deterministic`: the write itself is the platform's, never a model call.
  insert into public.capabilities (slug, name, description, execution_type, tenant_id, display_phrase, default_intent_slug)
  values ('knowledge-training', 'Knowledge Training',
    $d$Holds a taught item's training write. Whoever holds this capability is the agent a taught item's embedding is credited to: the platform looks the holder up live at the moment of the write and logs the call against it. Its Skill suggests one training document's labels from the document itself, so the labels on the form are a structured suggestion rather than free text. The write is the platform's own and names no agent in code.$d$,
    'deterministic', 'global', 'a training write', NULL)
  returning id into v_cap_id;

  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values ('26a2b70f-b78f-4887-8bc8-c9bc461215cb'::uuid, NULL, 'capabilities', v_cap_id::text, NULL, d);

  -- 2/4 -- the Intent: one piece of work, one structured answer.
  insert into public.skill_profiles (slug, name, skill_type_slug, objective, traits, technical_services, execution_type, llm_model, max_tokens)
  values ('knowledge-training-metadata-intent', 'Suggest Document Labels', 'intent',
    $o$Suggest one training document's labels: title, category (one of allowed_categories), jurisdiction (one of allowed_jurisdictions), priority (0-100, 50 if unsure) and triggers (those of allowed_triggers the document is about), using only filename and document_text.$o$,
    $j${"schema":{"type":"object","required":["title","category","jurisdiction","priority","triggers"],"properties":{"title":{"type":"string"},"category":{"type":"string"},"jurisdiction":{"type":"string"},"priority":{"type":"integer"},"triggers":{"type":"array","items":{"type":"string"}}}}}$j$::jsonb,
    '["structured-output"]'::jsonb, 'ai', 'claude-haiku-4-5-20251001', 400)
  returning id into v_skill_id;

  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values ('26a2b70f-b78f-4887-8bc8-c9bc461215cb'::uuid, NULL, 'skill_profiles', v_skill_id::text, NULL, d);

  -- 3/4 -- the link.
  insert into public.capability_skill_profiles (capability_slug, skill_profile_slug, level, is_required, display_order)
  values ('knowledge-training', 'knowledge-training-metadata-intent', 2, true, 1)
  returning id into v_link_id;

  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values ('26a2b70f-b78f-4887-8bc8-c9bc461215cb'::uuid, NULL, 'capability_skill_profiles', v_link_id::text, NULL, d);

  -- 4/4 -- the holder: roster data, read live by resolveTrainingHolder(). No `is_active` is touched.
  insert into public.agent_capability_assignments (tenant_id, agent_id, capability_slug)
  values ('global', 'susan', 'knowledge-training')
  returning id into v_holder_id;

  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values ('26a2b70f-b78f-4887-8bc8-c9bc461215cb'::uuid, NULL, 'agent_capability_assignments', v_holder_id::text, NULL, d);

  raise notice 'AGR-01: decision %, capability %, skill %, link %, holder %', d, v_cap_id, v_skill_id, v_link_id, v_holder_id;
end $agr01$;

-- The gate. Both directions of the holder lookup are asserted: the row exists AND the agent it names reads active, which is
-- exactly the pair resolveTrainingHolder() returns an agent id for.
do $gate$
declare
  n      integer;
  v_live boolean;
  v_d    uuid;
begin
  select count(*) into n from public.capabilities where slug = 'knowledge-training';
  if n <> 1 then raise exception 'AGR-01 gate: capabilities holds % row(s) for knowledge-training, want 1', n; end if;

  select count(*) into n from public.skill_profiles where slug = 'knowledge-training-metadata-intent';
  if n <> 1 then raise exception 'AGR-01 gate: skill_profiles holds % row(s) for the Intent, want 1', n; end if;

  select count(*) into n from public.capability_skill_profiles
   where capability_slug = 'knowledge-training' and skill_profile_slug = 'knowledge-training-metadata-intent';
  if n <> 1 then raise exception 'AGR-01 gate: capability_skill_profiles holds % link row(s), want 1', n; end if;

  select count(*) into n from public.agent_capability_assignments where capability_slug = 'knowledge-training';
  if n <> 1 then raise exception 'AGR-01 gate: agent_capability_assignments holds % holder row(s), want 1', n; end if;

  select a.is_active into v_live
    from public.agent_capability_assignments asg
    join public.agents a on a.id = asg.agent_id
   where asg.capability_slug = 'knowledge-training'
   limit 1;
  if v_live is not true then
    raise exception 'AGR-01 gate: the knowledge-training holder does not read is_active (%), so the live lookup would credit nobody', v_live;
  end if;

  select rd.id into v_d
    from public.runner_decisions rd
   where rd.backlog_id = 'AGR-01' and rd.kind = 'agent-row'
     and rd.cycle_id = '26a2b70f-b78f-4887-8bc8-c9bc461215cb'::uuid
   order by rd.decided_at desc
   limit 1;
  if v_d is null then raise exception 'AGR-01 gate: no agent-row decision was recorded for this cycle'; end if;

  select count(*) into n from public.runner_before_images where decision_id = v_d;
  if n <> 4 then raise exception 'AGR-01 gate: decision % carries % before-image(s), want 4', v_d, n; end if;

  raise notice 'AGR-01 gate: 4 rows, holder active, decision % carries 4 images', v_d;
end $gate$;

-- down
-- select * from public.reverse_decision('<the handle raised above>', '<who>', '<why>');
--   puts the four rows back whole off their own before-images. By hand, in this order, if ever needed:
--   remove public.agent_capability_assignments where capability_slug='knowledge-training';
--   remove public.capability_skill_profiles where capability_slug='knowledge-training';
--   remove public.skill_profiles where slug='knowledge-training-metadata-intent';
--   remove public.capabilities where slug='knowledge-training';
