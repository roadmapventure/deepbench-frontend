-- DeepBench v7.0.1172 | docs/design/agt-862-replacement-pair.sql | AGT-862, migration `agt862_replacement_pair`
-- THE CHECKLIST EDIT IS ONE REPLACEMENT PAIR, NOT THE WHOLE FIELD.
--
-- APPLIED as `agt862_replacement_pair` through apply_migration; this file is its text.
--
-- THE SYMPTOM, read live 2026-12-05 in this clone. The contract both review-intent rows state asks the
-- manager for `new_text (the WHOLE field as it should read after the edit, never a fragment)`, and the
-- schema caps that string at 12,000 characters (`checklist_edits.items.properties.new_text.maxLength`,
-- byte-identical in exactly two of 243 skill_profiles rows: ga-review-intent and dm-audit-review-intent).
-- `au-behavior.method` is 12,119 characters -- 119 over the cap -- so NO edit to the one checklist row the
-- audit's own checks live in is submittable at all, this week's earned `db-pressure-red` tightening
-- included. A pair (old_text, new_text) states the same edit in a few hundred characters.
--
-- THE CALL (JOHN-0925-DESIGNER-DECIDES, reversible, mine and not John's): the ticket's option (b) -- the
-- pair is spliced in the CLIENT (scripts/audit-review.js), and `public.apply_audit_review()` is NOT
-- changed. It keeps reading `e ->> 'new_text'` and keeps writing the whole field, verified live this
-- cycle from its own body. Why not (a), raising the cap: a bigger cap moves the wall without removing it
-- and keeps asking a model to re-emit 12,099 characters it did not change, which is the error surface the
-- pair eliminates (pattern:1 -- eliminate the problem, don't bound it; pattern:9 -- no model call where a
-- mechanism serves; pattern:8 -- the narrowest layer that actually works, Supabase content plus the one
-- client, never the shared function).
--
-- AGENT-ROW-AGREED-TICKET: AGT-862 is an agreed, designed ticket whose own text names this contract
-- change, so these two row edits are BUILD work with a before-image -- not a card for John to decide.
--
-- WHY THE BEFORE-IMAGES ARE THIS MIGRATION'S DOWN, and not capture_migration_down().
-- public.capture_migration_down() RAISES on an empty object array -- asserted against the live function
-- body this cycle: `if p_objects is null or jsonb_typeof(p_objects) <> 'array' or
-- jsonb_array_length(p_objects) = 0 then raise exception` -- and this migration creates and changes NO
-- database object (no table, no view, no function), so it has nothing to capture. The undo is the pair
-- below, taken BEFORE each UPDATE and in this order: one public.record_decision() of kind `agent-row`
-- under AGT-862, then a FULL-ROW public.runner_before_images insert carrying to_jsonb(sp) under that
-- decision's id, cycle_id set and session_name NULL -- never both (the CHECK). `pk_value` is the row's own
-- uuid and `skill_profiles` is in public.reversible_tables() (read live this cycle), so the promise is
-- keepable (pattern:169): two rows, two decisions, two images, two INDEPENDENT undos --
-- `select * from public.reverse_decision('<decision id>', 'John', '<why>');` puts either row back whole.
-- Same shape as AGT-618 (v7.0.1082) and AGT-424 (v7.0.887).
--
-- THE GATE. The trailing `do $gate$` RAISEs unless, in EACH row, F sits ZERO times and T sits EXACTLY
-- ONCE, `items.required` reads the five keys in order, `items.properties.old_text.maxLength` is 12000,
-- and this cycle carries exactly two AGT-862 `agent-row` decisions and exactly two skill_profiles
-- before-images under them. Exactly once, never "contains": a second apply would read as a pass on an
-- .includes() check. A migration's own success flag proves nothing
-- (.claude/rules/supabase-column-grants.md).

do $$
declare
  c_cycle constant uuid := 'b4444d43-b5c5-4381-8161-b6db1bfcb2d5';
  c_ga    constant uuid := '84c096ec-0c5a-41a7-abef-e51ee440a4d9';
  c_dm    constant uuid := 'a6d3568f-3a39-44ff-a2b9-0aa62035281e';
  c_f     constant text := $f$new_text (the WHOLE field as it should read after the edit, never a fragment)$f$;
  c_t     constant text := $t$old_text (the exact passage as that field reads today; it must occur exactly once), new_text (what replaces it)$t$;
  c_desc  constant text := $d$Edits to the audit checklist rows the manager owns; au-identity and au-guardrails are John's and are refused. Each edit is ONE replacement pair -- old_text, the exact passage as that field reads today, which must occur exactly once in it, and new_text, what replaces it -- never the whole field: au-behavior.method alone is over the 12,000-character cap new_text carries. Each edit is imaged and reversible under this review's decision.$d$;
  c_old   constant jsonb := '{"type":"string","maxLength":12000,"minLength":1}'::jsonb;
  c_req   constant jsonb := '["skill_slug","field","old_text","new_text","reason"]'::jsonb;
  c_cle   constant text[] := array['schema', 'properties', 'checklist_edits'];
  c_items constant text[] := array['schema', 'properties', 'checklist_edits', 'items'];
  v_id    uuid;
  v_slug  text;
  v_m     text;
  v_t     jsonb;
  v_n     integer;
  d       uuid;
begin
  foreach v_id in array array[c_ga, c_dm] loop
    select sp.slug, sp.method, sp.traits into v_slug, v_m, v_t
    from public.skill_profiles sp where sp.id = v_id;
    if v_slug is null then
      raise exception 'AGT-862: no skill_profiles row reads id %', v_id;
    end if;

    -- THE STOP LINE: the sentence this migration replaces must read EXACTLY ONCE in the row. Zero means
    -- somebody already edited it (or this migration already ran) and a blind replace() would be a no-op
    -- reported as success; two would leave one behind.
    v_n := (length(v_m) - length(replace(v_m, c_f, ''))) / length(c_f);
    if v_n <> 1 then
      raise exception 'AGT-862: row % must hold the whole-field clause exactly once; holds % time(s) -- refusing to edit a row somebody else changed', v_slug, v_n;
    end if;
    if (v_t #> c_items) is null or jsonb_typeof(v_t #> c_items) <> 'object' then
      raise exception 'AGT-862: row % traits has no object at {schema,properties,checklist_edits,items} -- refusing to invent the path', v_slug;
    end if;

    d := public.record_decision(
      c_cycle, NULL, 'agent-row', 'AGT-862',
      v_slug || ': the checklist edit is one replacement pair, not the whole field',
      $why$AGT-862 (agreed, designed): this row asked the manager for new_text as THE WHOLE FIELD and capped it at 12,000 characters, so the one checklist row the audit's checks live in -- au-behavior.method, 12,119 characters live -- could not be edited at all; every tighten or promote the scorecard earned was unsubmittable, silently. The contract now names a pair: old_text, the exact passage as the field reads today and occurring exactly once in it, and new_text, what replaces it; the schema gains old_text with the same 12,000 cap and lists it in required between field and new_text; the description says the edit is one pair. public.apply_audit_review() is deliberately NOT changed -- it still takes the whole field, and scripts/audit-review.js splices the pair against the same context checklist text old_text was quoted from (the ticket's option (b)). Raising the cap instead (option (a)) moves the wall without removing it and keeps a model re-emitting 12,099 characters it did not change: pattern:1 (eliminate, don't bound), pattern:9 (no model call where a mechanism serves), pattern:8 (the narrowest layer -- content plus one client, never the shared function), pattern:163 (one change, every home it has: both rows carry this contract byte-identically and both move in this migration).$why$,
      public.ladder_work_class('P10 - Tooling'));

    insert into public.runner_before_images
      (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
    select c_cycle, NULL, 'skill_profiles', sp.id::text, to_jsonb(sp), d
    from public.skill_profiles sp where sp.id = v_id;

    update public.skill_profiles sp
    set method = replace(sp.method, c_f, c_t),
        traits = jsonb_set(
          jsonb_set(
            jsonb_set(sp.traits, c_items || array['properties', 'old_text'], c_old, true),
            c_items || array['required'], c_req, true),
          c_cle || array['description'], to_jsonb(c_desc), true),
        updated_at = now()
    where sp.id = v_id;

    raise notice 'AGT-862: % decision %, before-image taken, pair clause spliced, items gained old_text', v_slug, d;
  end loop;
end $$;

do $gate$
declare
  c_cycle constant uuid := 'b4444d43-b5c5-4381-8161-b6db1bfcb2d5';
  c_ga    constant uuid := '84c096ec-0c5a-41a7-abef-e51ee440a4d9';
  c_dm    constant uuid := 'a6d3568f-3a39-44ff-a2b9-0aa62035281e';
  c_f     constant text := $f$new_text (the WHOLE field as it should read after the edit, never a fragment)$f$;
  c_t     constant text := $t$old_text (the exact passage as that field reads today; it must occur exactly once), new_text (what replaces it)$t$;
  c_req   constant jsonb := '["skill_slug","field","old_text","new_text","reason"]'::jsonb;
  c_items constant text[] := array['schema', 'properties', 'checklist_edits', 'items'];
  v_id    uuid;
  v_slug  text;
  v_m     text;
  v_t     jsonb;
  v_f     integer;
  v_pair  integer;
  v_decs  integer;
  v_imgs  integer;
begin
  foreach v_id in array array[c_ga, c_dm] loop
    select sp.slug, sp.method, sp.traits into v_slug, v_m, v_t
    from public.skill_profiles sp where sp.id = v_id;
    if v_slug is null then
      raise exception 'AGT-862 gate: skill_profiles row % is missing', v_id;
    end if;
    v_f := (length(v_m) - length(replace(v_m, c_f, ''))) / length(c_f);
    v_pair := (length(v_m) - length(replace(v_m, c_t, ''))) / length(c_t);
    if v_f <> 0 then
      raise exception 'AGT-862 gate: the whole-field clause must be GONE from %; sits % time(s)', v_slug, v_f;
    end if;
    if v_pair <> 1 then
      raise exception 'AGT-862 gate: the pair clause must sit exactly once in %; sits % time(s)', v_slug, v_pair;
    end if;
    if (v_t #> (c_items || array['required'])) <> c_req then
      raise exception 'AGT-862 gate: %.items.required must read the five keys in order; reads %', v_slug, (v_t #> (c_items || array['required']));
    end if;
    if (v_t #> (c_items || array['properties', 'old_text', 'maxLength'])) <> '12000'::jsonb then
      raise exception 'AGT-862 gate: %.items.properties.old_text.maxLength must be 12000; reads %', v_slug, (v_t #> (c_items || array['properties', 'old_text', 'maxLength']));
    end if;
  end loop;

  select count(*) into v_decs
  from public.runner_decisions d
  where d.cycle_id = c_cycle and d.kind = 'agent-row' and d.backlog_id = 'AGT-862';
  if v_decs <> 2 then
    raise exception 'AGT-862 gate: exactly TWO agent-row decisions under AGT-862 for this cycle; found %', v_decs;
  end if;

  select count(*) into v_imgs
  from public.runner_before_images i
  join public.runner_decisions d on d.id = i.decision_id
  where i.cycle_id = c_cycle and i.table_name = 'skill_profiles'
    and d.kind = 'agent-row' and d.backlog_id = 'AGT-862'
    and i.pk_value in (c_ga::text, c_dm::text);
  if v_imgs <> 2 then
    raise exception 'AGT-862 gate: exactly TWO skill_profiles before-images under those decisions; found %', v_imgs;
  end if;

  raise notice 'AGT862_OK: whole-field clause 0 and pair clause 1 in both rows, items.required five keys, old_text maxLength 12000, % decisions, % before-images', v_decs, v_imgs;
end $gate$;
