# AGR-01 — the whole ticket in one build (v7.0.1189, cycle `26a2b70f-b78f-4887-8bc8-c9bc461215cb`, 2026-12-06, tree `6f80423`)

**Outcome: premise alive; kickoff `docs/kickoffs/v7.0.1189-AGR-01-training-writes-credit-the-trainer.md`, 5 files / 6 tasks against caps 3 / 4 under your waive, decision `3527c264-15d9-4aea-ab2d-ec73aecf0c2c`.** This file replaces the cap-case harvest of the same cycle. Nothing was written to the repository or the database while designing; every query was a read.

## 1. Premise — alive, re-measured this turn

- `docs/ARCHITECTURE.md:1232` still reads "Writes to an agent's own personnel file … | The Trainer (Susan Smith, TR-08) | *new* — none exists yet | ❌ Not built".
- `capabilities`, `skill_profiles`, `capability_skill_profiles`, `agent_capability_assignments` matched on `knowledge-training*`: 0 / 0 / 0 / 0. `susan` (active, lane `product`) holds one assignment, `pattern-vocabulary-review`.
- `lib/knowledge-write.js:61` logs every taught-item embedding with `agentId: agent_id || null`, the agent being taught. `ai_activity_log` holds 276 `knowledge-write` rows: 36 with no call source, 172 `script`, 68 `mcp`. 36 + 172 + 68 = 276.
- `src/screens/PersonnelScreen.jsx` posts to `/api/brief` with `agent_id: agentId` and `ai_type: "extraction"` (:278-287, called at :1149) and to `/api/load-entries` with `agent_id: agentId` (:1198). No call to `/api/capabilities/execute` in the file. `ai_activity_log` holds 20 `extraction` rows (14 `susan`, 4 no agent, 1 `marcus`, 1 `chloe`) and 2 `document-parsing` rows that credit nobody.

## 2. What changed since the cap case, and why

| Cap case | This kickoff | Reason |
|---|---|---|
| 6 seed rows: a handler-less deterministic write Intent as the capability's default, plus the metadata Intent | 4 rows: capability, metadata Intent, link, assignment | Found this turn: `lib/project-manager.js` `fetchRoster()` (:55-57) offers every Intent of every active product-lane agent's capabilities to the help broker. Susan is product-lane. A handler-less write Intent would be a delegation target that runs a model turn and writes nothing (the AA-108 shape). With no default Intent and no handler, `api/_lib/mcp.js:292` still drops the capability from every tool list, so nothing is lost. |
| The new test carried a live arm on the seed rows | The test is offline; the live reads are QA 2, run once | pattern:162: a regression test grades the change, not the live roster. A later, legitimate second Skill would have reddened it. It also removes the order problem (the Builder's suite running before the orchestrator's apply). |
| `agt-143-assignments-readers` named as a guard | Not named | With no handler-less Skill seeded, the September failure class cannot occur. That test's arm (e) reports a stranded Skill as NOT RUN since v7.0.1125 anyway. |

Everything else is the cap case's design: one seam in `embedEntryText()`, best-effort, the metadata call through `execute.js`, `/api/extract` untouched.

## 3. Calls made (mine, reversible)

- **D1 One seam.** `embedEntryText()` is the one place a taught-item text is embedded and logged; it is called from the save (:155), each piece (:119) and the edit (:282). The lookup goes there, so the Training tab, the typed note, the edit, the pieces and the MCP Teach tool are all covered. The stored item keeps the taught agent (`knowledge-write.js:167`).
- **D2 Best-effort, not fail-closed.** No active holder, a refused read or a thrown read: the row is logged with no agent and the write proceeds (pattern:105, pattern:34). Re-measured on a scratch copy this turn: the fail-closed form (throw when no holder, as the v7.0.719 kickoff ordered) reddens 4 arms of `agt-343-typed-note-and-edit`, 1 of `agt-345-taught-embeddings`, 4 of `agt-354-taught-pieces`, 2 of `agt-390-teach-tool` — 11 arms in four tests. The best-effort form leaves all four and `training-how-it-works` at exit 0.
- **D3 The write does not go through `execute.js`.** That file never reads `execution_type` (0 matches) and always makes a model call; it is also gated (`.claude/rules/capabilities-are-data.md`). Routing an embedding through it would buy a model turn for nothing (pattern:9). The ticket's sentence "rewired to route through `api/capabilities/execute.js` instead of calling extraction/embedding directly" is met in goal for the write (attribution falls out of capability data) and in letter only for the metadata call. You will want that on the record when the ticket settles (pattern:95).
- **D4 The metadata call runs as the holder's Intent**, type `intent` because it names one piece of work and its output contract (pattern:136), on `claude-haiku-4-5-20251001` (27 live intents use it; a `model_assignments` model). The prompt typed into the screen leaves the screen (pattern:12). The form's own option lists (`categories`, `JURISDICTIONS`, `FLAG_TRIGGERS`) travel in `task_context`, so the Skill holds no copy of them and the suggestion can only name an option the form offers. Today the prompt offers all 17 categories to every agent while the form offers 9 to every agent but one.
- **D5 The capability is `deterministic` with no default Intent**, so it is no MCP tool. An `ai` capability would publish a new tool at every address that lists Susan. Precedent for a deterministic capability carrying an `ai` Skill: `brittany-teach`.
- **D6 The screen reads the holder itself** (`agent_capability_assignments`, which the file already reads at :118; `anon` holds SELECT on it, RLS off) because `/api/capabilities/execute` requires `agent_id` from its caller and that file is not to be edited. No name in code: the slug is the only literal.
- **D7 The screen diff deletes lines.** `.claude/rules/autonomous-surface-changes.md` calls a deleting diff in `src/screens/` "flagged or gated, never shipped bare". My call: this is §19v's second limb, "only makes an approved surface do what it was already supposed to do": the same five fields are prefilled, the same two toasts fire. The kickoff flags it in the risk block and has the Builder report the numstat (my prototype: 22 added, 18 deleted). Ships v7.0.1079 and v7.0.1080 deleted 12 and 2 lines from the same file.
- **D8 The reconciliation is inside the build.** `ARCHITECTURE.md:1150` says taught items are written "through a Trainer agent only"; the Teach tool (§19u, AGT-390) writes through the taught agent's own `<id>-teach` capability. After T2 the embedding row of a Teach-tool write names the holder of `knowledge-training`, and the tool's own `agent-teach` row (196 so far) keeps naming the taught agent. T5 writes that into :1150 and turns the §19e row to built, for taught items only: the row's own parenthesis (training stats, scores, counts) still has no broker, and the status cell says "taught items only" rather than claim the rest.
- **D9 The seed is one `agent-row` decision.** `governance_rules.AGENT-ROW-AGREED-TICKET` needs an unreversed decision naming the ticket and the change; your ruling `3527c264` names AGR-01 built whole, and the ticket text names the three rows. All four tables are in `reversible_tables()`. No trigger sits on any of the four (read from `pg_trigger`). The September seed's reversal reported "0 restored, 3 restored-unverified, 1 refused", and all four tables read 0 today.

## 4. What I proved, and what I did not

Proved on a scratch copy of tree `6f80423` (the clone untouched; `git status` clean after):
- The whole change built as the kickoff words it: `npm run build` green; T6's own command selects 31 tests and they pass 31 of 31, uncredentialed.
- The full suite, uncredentialed, on the unchanged copy and on the changed copy: 569 of 574 and 570 of 575, the same five failing tests both times (`SES-248-freshdev-blindness`, `agt-133-run-tail-review`, `agt-136-design-ruling`, `agt-245-regrade-cohort`, `agt-725-laura-fixed-reads`). Those ran in a scratch repository with no `origin`, so read them as that environment's, not the clone's.
- The new test discriminates. My prototype of it (one seam arm, four controls, one static arm; the kickoff orders three controls): with the write reverted, 6 arms red; with the screen alone reverted, 1 arm red; changed tree, exit 0.
- The baseline, uncredentialed, with `scripts/baseline-red-set.js`: 0 red of the 29 tests `scripts/related-tests.js` selects for the three existing files, and 0 of 2 for `agt-345-taught-embeddings` and `agt-143-assignments-readers`.
- `node scripts/migration-statements.js` on my draft of the seed: `"asked": 0`, exit 0.
- `node scripts/verifier.js --check-kickoff`: 8,160 bytes, 5 of 5 anchors resolve, risk 6 of 6, no pins needed, no coupled file.

Not proved:
- **The metadata Intent has never run.** That `runCapability()` returns the five fields rests on reading `db-assembly.js` (:895-900 the fired-Intent filter, :396-420 the schema becoming a JSON contract), `request-receivable.js` (:1170 handler `store`) and `execute.js` (:2415-2440 the body it accepts), not on a call. QA 3 is that call. If it fails, the form already shows "Could not auto-generate metadata — fill in manually", so the failure is visible and not harmful, but the ticket is then not done.
- **The seed SQL has never executed.** I checked its columns against `information_schema.columns`, the `record_decision` signature against `pg_proc`, the `runner_before_images` columns and its one trigger, and the JSON literals with a parser. Its own gate and the single `do` block make a wrong apply land nothing.
- **Credentialed arms of the 30 baseline tests.** I ran them without credentials so that nothing could write to the shared database. Step 7 measures them.

## 5. For the orchestrator

- **Baseline.** T6 adds `agt-345-taught-embeddings.test.mjs` by `--include` (it exercises the edit path through `api/load-entries.js` and is not selected by path). Pass the same `--include=agt-345-taught-embeddings.test.mjs` to `scripts/pre-build-baseline.js`, or 7a's graded set will hold a name the baseline never measured.
- **Apply.** The Builder writes `docs/design/agr-01-knowledge-training-seed.sql` and does not apply it. It is one statement, inserts only; there is no database object, so `capture_migration_down()` has nothing to capture (it raises on an empty list) and the undo is `reverse_decision()` on the handle. QA 2 and QA 3 need the rows.
- **Susan's page and the roster.** After the apply, her Personnel page lists one more capability and the help broker's roster offers `knowledge-training` with its one Intent. A stray delegation to it returns label suggestions, which is honest.
- **Per-piece lookups.** A long document embeds in pieces, 16 at a time; each piece makes the two holder reads. A 100,000-character document is about 28 pieces, 56 extra reads. I left it, because resolving once per save means threading a value through three callers; say so if you see it in latency.

## 6. Found, not built (yours to route)

- `api/brief.js`'s `extraction` branch and the `document-metadata-generation` slug (`shared/ai-patterns.js`, `src/hooks/useAIActivity.js`) lose their only caller.
- `src/screens/PersonnelScreen.jsx:1125` still reads `agentId === "brent"` to choose the category list: a hardcoded agent id in code, outside this ticket's three sentences but inside John's 2026-07-15 rule.
- `lib/pattern-vocabulary.js` still writes `reviewed_by: 'susan'` / `promoted_by: 'susan'` by hand.
- The §19e row's parenthesis (training stats, skill and situational scores, counts): `agents.skill_score` is written straight from the Personnel screen (AGT-415), by no broker.
- **AGT-290** (open): its "the gate goes red the day AGR-01's seed lands" is stale since v7.0.1125, and this design seeds no handler-less Skill at all.
- **AGR-01's own text**: "line 1219" is :1232; "16 `*-teach` / `*-knowledge` rows across 6 agents" is 22 across 11; "each carrying `agent_id`" is wrong for `/api/extract`, whose body is `{ fileData, fileType, fileName }`. `kickoff_link` still points at the v7.0.719 kickoff.
- The 276 old `knowledge-write` rows and the 20 old `extraction` rows are left as they are: a log records who was credited at the time.

## 7. The seed as I drafted it (reference; the kickoff's section 4 governs)

```sql
do $agr01$
declare
  c_cycle constant uuid := '26a2b70f-b78f-4887-8bc8-c9bc461215cb';
  d  uuid;
  v  uuid;
  n  integer;
begin
  d := public.record_decision(
    c_cycle, NULL, 'agent-row', 'AGR-01',
    'AGR-01: knowledge-training capability, its metadata Intent, their link, and its holder',
    $why$ARCHITECTURE.md 19e gives writes to an agent's personnel file to the Trainer, and no capability represented training: all 276 knowledge-write log rows credit the taught agent. Four rows the platform already reads make the holder data (pattern:2, pattern:8, pattern:17): a deterministic capability (no default Intent and no handler, so it is no MCP tool), one ai Skill of type intent that suggests a document's labels -- the prompt the screen used to type (pattern:12); intent because it names one piece of work and its output contract (pattern:136) -- their link, and one assignment. Built whole under cap ruling 3527c264-15d9-4aea-ab2d-ec73aecf0c2c.$why$,
    public.ladder_work_class('P8 - Determinism Removal'));

  insert into public.capabilities (slug, name, description, execution_type, tenant_id, display_phrase, default_intent_slug)
  values ('knowledge-training', 'Knowledge Training',
    'The Trainer''s work. Every taught item written to an agent''s personnel file is credited to whoever holds this capability, and its Intent suggests the labels for a new training document.',
    'deterministic', 'global', 'a training write', NULL)
  returning id into v;
  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values (c_cycle, NULL, 'capabilities', v::text, NULL, d);

  insert into public.skill_profiles (slug, name, skill_type_slug, objective, traits, technical_services, execution_type, llm_model, max_tokens)
  values ('knowledge-training-metadata-intent', 'Suggest Document Labels', 'intent',
    'Suggest one training document''s labels: title, category (one of allowed_categories), jurisdiction (one of allowed_jurisdictions), priority (0-100, 50 if unsure) and triggers (those of allowed_triggers the document is about), using only filename and document_text.',
    '{"schema":{"type":"object","required":["title","category","jurisdiction","priority","triggers"],"properties":{"title":{"type":"string"},"category":{"type":"string"},"jurisdiction":{"type":"string"},"priority":{"type":"integer"},"triggers":{"type":"array","items":{"type":"string"}}}}}'::jsonb,
    '["structured-output"]'::jsonb, 'ai', 'claude-haiku-4-5-20251001', 400)
  returning id into v;
  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values (c_cycle, NULL, 'skill_profiles', v::text, NULL, d);

  insert into public.capability_skill_profiles (capability_slug, skill_profile_slug, level, is_required, display_order)
  values ('knowledge-training', 'knowledge-training-metadata-intent', 2, true, 1)
  returning id into v;
  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values (c_cycle, NULL, 'capability_skill_profiles', v::text, NULL, d);

  insert into public.agent_capability_assignments (tenant_id, agent_id, capability_slug)
  values ('global', 'susan', 'knowledge-training')
  returning id into v;
  insert into public.runner_before_images (cycle_id, session_name, table_name, pk_value, row_data, decision_id)
  values (c_cycle, NULL, 'agent_capability_assignments', v::text, NULL, d);

  -- The gate: both directions, never the success flag.
  select count(*) into n from public.capabilities where slug = 'knowledge-training' and execution_type = 'deterministic' and default_intent_slug is null;
  if n <> 1 then raise exception 'AGR-01: knowledge-training capability rows: % (expected 1)', n; end if;
  select count(*) into n from public.skill_profiles where slug like 'knowledge-training%';
  if n <> 1 then raise exception 'AGR-01: knowledge-training Skills: % (expected 1)', n; end if;
  select count(*) into n from public.skill_profiles where slug = 'knowledge-training-metadata-intent'
     and skill_type_slug = 'intent' and execution_type = 'ai' and llm_model = 'claude-haiku-4-5-20251001' and not (traits ? 'handler');
  if n <> 1 then raise exception 'AGR-01: the metadata Intent is not the row designed'; end if;
  select count(*) into n from public.capability_skill_profiles where capability_slug = 'knowledge-training';
  if n <> 1 then raise exception 'AGR-01: links: % (expected 1)', n; end if;
  select count(*) into n from public.agent_capability_assignments a join public.agents g on g.id = a.agent_id
   where a.capability_slug = 'knowledge-training' and g.is_active;
  if n <> 1 then raise exception 'AGR-01: active holders: % (expected 1)', n; end if;
  select count(*) into n from public.runner_before_images where decision_id = d and row_data is null;
  if n <> 4 then raise exception 'AGR-01: before-images on the handle: % (expected 4)', n; end if;
end
$agr01$;
```

## 8. Sources opened

The ticket row and its 29 decisions (the 2026-09-29 `agent-row` decision `7535a7bd` and its reversal `5a5dd3b1`; `21e50737`; `e73616cc`; your ruling `3527c264`); `/tmp/agr-01-cap-ruling.json`; the cap-case answer; `docs/kickoffs/v7.0.719-AGR-01-knowledge-training-capability.md`, `v7.0.1181-AGT-622`, `v7.0.1173-AGT-380`, `v7.0.1136-AGT-497`, `v7.0.448-SES-368`; `lib/knowledge-write.js`; `lib/activity-log.js`; `lib/project-manager.js` (:37-130); `api/load-entries.js`; `api/brief.js`; `api/capabilities/execute.js` (:559-590, :1793-1935, :2330-2474); `api/prompt/db-assembly.js` (:350-425, :800-915, :990-1048); `api/prompt/ai-enrichment.js` (:447-510); `api/prompt/request-receivable.js` (:132, :1150-1215); `api/_lib/mcp.js` (:240-300); `src/screens/PersonnelScreen.jsx` (:34-55, :105-135, :236-300, :1105-1215); `src/screens/MarketIntelligenceScreen.jsx` (`callCapability`); `src/data/agents.js` (:434-455); `src/config.js`; `docs/ARCHITECTURE.md` (:1-6, :1150, :1205-1250, §19v :2670-2700); `.claude/rules/agent-roster-inert.md`, `autonomous-surface-changes.md`, `capabilities-are-data.md`, `capability-logging.md`; `docs/design/chi-83-vocabulary-guardrail.sql`, `agt-808-bill-seed.sql`, `agt-862-replacement-pair.sql`, `agt-618-skill-rules.sql`; `tests/regression/agt-143-assignments-readers.test.mjs`, `agt-345-taught-embeddings.test.mjs`, `_lib/self-run.js`; `scripts/verifier.js` (the kickoff clauses), `related-tests.js`, `pre-build-baseline.js`, `baseline-red-set.js`, `migration-statements.js`, `check-deploy-serving.js`; live reads of `capabilities`, `skill_profiles`, `capability_skill_profiles`, `agent_capability_assignments`, `agents`, `agent_configs`, `skill_levels`, `skill_types`, `model_assignments`, `runner_model_lanes`, `runner_decisions`, `governance_rules`, `ai_activity_log`, `knowledge_entries`, `information_schema`, `pg_trigger`, `pg_constraint`, `pg_proc`, `reversible_tables()`, `ladder_work_class()`.

Patterns applied: 2, 8, 9, 12, 17, 32, 34, 94, 95, 102, 105, 135, 136, 162, 164, 168, 172.
