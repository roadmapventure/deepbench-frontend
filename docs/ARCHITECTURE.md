# DeepBench — Architecture North Star
# Version: v6.0.0 | Last updated: 2026-07-02 | Session: S-ARCH-OWNERSHIP-01-design — Resource Ownership Brokers (§19e), corrects §19d's agent-naming mistake
# Amended v7.0.1190 | 2026-12-06 | AGT-329: §19b -- a session-lane run (`call_source = 'session'`) is not ephemeral and writes no `deliverables` row (that table is readable with the browser key): its output of record is its own capability's private store, and its `ai_activity_log` row carries the four token counts read from the one unclaimed sub-agent transcript that ran the capability, named in `span_id`.
# Amended v7.0.1189 | 2026-12-06 | AGR-01: §19e — the Trainer's write broker exists for taught items: `lib/knowledge-write.js` `resolveTrainingHolder()` reads the live holder of capability `knowledge-training` and credits the embedding's log row to it, best-effort (no holder, no agent on the row, and the write still proceeds); §19c records that the MCP Teach tool's writes are credited the same way.
# Amended v7.0.1171 | 2026-12-05 | cycle-20261205-1021 (runner) — AGT-365: §19v — a health reading is graded a minute after it fires, not five: `db_health_complete()` holds the completing loop `db_health_tick()` carried, the tick calls it, and pg_cron job `db-health-grade` runs it at minutes `1-56/5`; `test_slot_acquire()` issues no new grant while the newest reading is fired but not yet graded (90 s at most). Carries AGT-349's sentence: `test_slot_tune()` moves `test_slot_capacity` by rule.
# Amended v7.0.1112 | 2026-11-23 | AGT-619: §19t -- spend is the stored dollar first: get_ip_stats() and mcp_caller_gate() sum cost_usd and price only rows without one, cache reads at model_pricing.cache_read_per_1k; model_pricing rows carry id, effective_from and retired_at, and each priced ledger row names its rate row in ai_activity_log.pricing_row_id.
# Amended v7.0.1105 | 2026-11-21 | AGT-780: §19t -- the platform budget sums the stored ai_activity_log.cost_usd and skips rows where it is NULL (the platform's not-billable mark), so subscription session work is never counted; the three figures, every address ceiling and every site budget are unchanged.
# Amended v7.0.1098 | 2026-11-20 | AGT-772: §19t -- a platform budget (runner_settings.platform_budget_day/week/month_usd, US Central calendar periods) refuses every outside caller 403 reason budget once a period is spent; build agents keep running and counting.
# Amended v7.0.1097 | 2026-11-20 | AGT-771: §19t -- a known site key may pass the person's address and country; the address rules run on that person; US and CA allowed; caller_ip logs the person, server_ip the site server.
# Amended v7.0.1096 | 2026-11-20 | AGT-770: §19t -- an unknown MCP key is refused 401 unknown_key; a site key at its cap refuses 403 site_cap, a blocked one site_blocked, no ip; a failed lookup still falls to the IP gate.
# Amended v7.0.1077 | 2026-11-20 | cycle-20261120-0236 (runner) — AGT-354: §1, §5, Current tables, §19c, §19f — a taught item over 12,000 characters is also stored as pieces (`knowledge_entry_pieces`) and `queryRAG()` returns the matching piece through `match_knowledge_pieces`.
# Amended v7.0.1049 | 2026-11-17 | cycle-20261117-1241 (runner) — AGT-317: §19v Operations — WHY A ROUTINE RUN TAKES AS LONG AS IT DOES: THE MODEL IS WRITING. `node scripts/measure-routine-turns.js --report` reached its first verdict on 2026-11-17 (21 stored sessions, exit 0): `generation`. Measured that day over 85 transcripts and 3,765 model turns: 55 turns of 60 s or longer, every one of them the model writing, none waiting; 3,215,345 output tokens in 37,181 s of model time, 86.5 a second over every turn, fast or slow. Another session on the account does not slow it: the orchestrator lane (`main claude-opus-5`) wrote 71.1 tokens a second alone (942 turns) and 71.8 with another session live (1,173 turns). A run is long because it writes a great deal, not because anything stalls: the 12 stored runner sessions lasted 32,144 s, 15,153 s of it (47%) the orchestrator's own model turns and 16,993 s (53%) its tool calls, inside which its sub-agents ran for 15,916 s. The report now prints all of this itself: output tokens and writing speed on every line; WRITING SPEED per lane, alone beside with another session live, never one figure across lanes (they write at 72 to 118 tokens a second and the mix differs by arm, pattern:56); WHERE A SESSION'S TIME GOES per routine. A transcript holding a turn of `IDLE_TURN_MS` (one hour) or longer is a session left open, not a model at work — one is stored, 86,795 s, the only `waiting` turn ever recorded — and `verdict()` sets it aside, the report naming it on a SET ASIDE line (pattern:34). A session that chains cycles keeps one cycle id on its rows, so the column that read `ran and stored nothing` (12 on 2026-11-17) is replaced by two stored facts: the cycle ran inside a stored session of its own trigger (7), or outside any (5: four continuation cycles that ended after their session's last sweep, and the cycle then running); making the id itself right is `AGT-697`'s. Startup, re-measured on this cycle: `git fetch origin dev` and the checkout were tool calls 5 and 6, done 69 s in and 11 s of work, so nothing is designed for sourcing the sandbox from `dev`. Not measured, and said so: a runner trigger whose cycles all `did_not_run` (one of four since the first sweep), and the split of output between thinking and answer. No table, write path, routine, cron, switch, model or runbook changed; `MIN_SESSIONS`, `SLOW_TURN_MS`, `WAIT_TOKENS_PER_SEC` untouched. Guard: arm E of `tests/regression/agt-317-routine-turn-timings.test.mjs`.
# Amended v7.0.1043 | 2026-11-16 | cycle-20261116-1341 (runner) — AGT-317: §19v Operations — THE TURN-TIMING REPORT ATTRIBUTES BY WHAT A TRANSCRIPT SAYS. Every `scripts/agent-log.js` call sweeps every transcript of its session, so `routine_turn_timings.swept_by` is the session's LAST caller on all of its rows — measured 2026-11-16: 14 sessions, 57 rows, one `swept_by` per session, the orchestrator's own transcript carrying a sub-agent's label — and it is never read as the agent that ran a transcript. `scripts/measure-routine-turns.js --report` now prints BY LANE as routine | `kind` + the served `model` (both read from the transcript itself, pattern:32); pages every read (PostgREST answers 1,000 rows at most: 1,216 `runner_cycles` rows sat in the 30-day window, and 9 transcripts of 3 cycles past the cap printed as a bare `runner`); and replaces the `LOGGED A TURN BUT STORED NO TIMING` line — which named 8 agents and was supported for none (4 had logged nothing since the first sweep, 3 logged in a cycle that holds stored timing, 1 only outside any cycle) — with counts joined on the cycle id from the first stored sweep on: per runner trigger, cycles started / stored / did not run; logged agent turns in a cycle with stored timing, in one with none, and outside any cycle. Not stored, and said so by the report: which agent a sub-agent transcript served, and any session that ends before an agent turn (a `did_not_run` cycle). No table, write path, routine, cron, switch, model or runbook changed; `MIN_SESSIONS`, `SLOW_TURN_MS`, `WAIT_TOKENS_PER_SEC` untouched; the cycle-less sweep that nulls `cycle_id` stays `AGT-697`'s. Guard: arm D of `tests/regression/agt-317-routine-turn-timings.test.mjs`. `AGT-317` stays `partial`.
# Amended v7.0.1038 | 2026-11-15 | cycle-20261115-1542 (runner) — AGT-317: §19v Operations — A RUN'S MODEL-TURN TIME IS A STORED ROW. The harness transcript is the only place one model turn is timed and it dies with the sandbox, so `scripts/agent-log.js` — the one script every routine already runs after an agent turn — now ends by calling `sweep()` (`scripts/lib/turn-timings.mjs`), which reads this session's main and sub-agent transcripts and upserts one `public.routine_turn_timings` row per transcript on `(session_id, transcript)`: turns, model seconds, tool seconds, and each turn of 60 s or longer classed `generating` (20 or more output tokens per second in it) or `waiting`. Telemetry, so best-effort (pattern:105): stderr only, never agent-log's exit code or printed line; and its own table rather than `ai_activity_log` columns, because a per-run count there is the §19k signature blow-up `LOG-91` measured. `scripts/measure-routine-turns.js --report` reads the rows per routine and per hour, with and without another session live, and names no cause under 20 stored sessions (exit 3). `service_role` only; mirror `docs/design/agt-317-routine-turn-timings.sql`; guard `tests/regression/agt-317-routine-turn-timings.test.mjs`. No runbook, cron, switch or model changed. `AGT-317` stays `partial` until the report reaches a verdict.
# Amended v7.0.1036 | 2026-11-15 | cycle-20261115-1241 (runner) — AGT-495: §19v Operations — A BLOCKED DRAIN PASSES THE PICK AND KEEPS ITS SLOT. `drain_epic_next()` read the single oldest queued drain and returned on `blocked`, so one drain whose members could neither finish nor all be delivered held the pick from every later queued drain. A drain read as blocked is now passed inside the same call: its row is not written, so it is read first again on the next call; a pick handed over from a later drain names what it passed in `blocked_detail`; and when no later drain picks, the oldest blocked drain's own `blocked` row is returned as before. Retirement, the 2026-10-17 delivered exit, the pick predicate, `unscoped` and `pick_exclusions()` are untouched. `public.blocked_drain_probe(uuid)` stands both directions up on rolled-back fixtures; guard `tests/regression/agt-495-blocked-drain-passes.test.mjs`, mirror `docs/design/agt-495-blocked-drain-passes.sql`.
# Amended v7.0.1001 | 2026-11-11 | cycle-20261111-0954 (runner) — AGT-297: §19t — A known `x-deepbench-mcp-key` on an MCP route is gated on that key's own permission, cap and ledger (`mcp_caller_gate()`, `mcp_caller_gates`), never its IP; no key, an unknown key or a failed lookup fall to the IP gate.
# Amended v7.0.981 | 2026-11-09 | cycle-20261109-0741 (runner) — AGT-463: §19v Operations — THE FLOW CHECKS GRADE THE ACT, NOT THE STAMP. `audit_flow_checks()` held `backlog_items.updated_at` four times and counted every `shipped` cycle with no `push_sha` as waste, so three of its readings graded a stamp or a population instead of the act. Arm (a) `flow-ship-not-closed` now ages a delivered ticket from `coalesce(max(runner_decisions.decided_at) WHERE kind='ticket-status', b.updated_at)` through a `CROSS JOIN LATERAL` — the decision row IS the settle, `scripts/settle-ship.js` writes no `updated_at` at all (`SES-316`), and the coalesce keeps an undecided ticket in the report rather than dropping it — and its sentence reads `oldest settled` because the count, the ordering and the ten named ids all read that clock now. Arm (c) `flow-wasted-cycles` excludes a `SCHEDULED-AGENT:` routine run and a cycle a `shipped` `runner_directives` row acted on (`acted_cycle`), both of which leave no commit BY DESIGN, and says so: `shipped with nothing to push (routine runs and directive deliveries excluded)`; AGT-367's `by cause` list is unchanged. Arm (d) `flow-filing-outpaces-closing` grades `executing` projects only, because a `planned` project cannot close a ticket and the ratio fired on an empty denominator. Measured live 2026-11-09 before and after on the same window: `projects/dev-manager-capabilities` read `oldest last updated 2026-09-25 16:26Z; AGT-134, AGT-140, AGT-131`, the oracle's settle reads `2026-09-25 20:20Z; AGT-131, AGT-140, AGT-132`; `4 shipped with no push_sha` — all four `SCHEDULED-AGENT:` routine runs — becomes `0 shipped with nothing to push`; and of 40 projects only `tooling` and `dev-manager-capabilities` are `executing`. No threshold key, vocabulary row, outcome value or finding slug changed, and `backlog_items.updated_at` itself is untouched — this ticket stops the CHECKS depending on it, `SES-316` still owns the writers. Mirror `docs/design/agt-463-flow-checks-read-the-act.sql`; guard `tests/regression/agt-463-flow-checks-read-the-act.test.mjs`. Nothing retired.
# Amended v7.0.890 | 2026-10-23 | cycle-20261023-1441 (runner) — AGT-496: §19v Operations — ONE CHECK ASKS DAILY WHETHER THE PLATFORM PRODUCED ANYTHING. `audit_flow_checks()` gains a fifth arm (e), `check_slug` `flow-nothing-produced`, family `blocked`: the four before it each grade an artefact, so a stalled platform and a quiet one were indistinguishable. It answers four questions from rows — is anything pickable (`runner_should_boot().detail->>'pickable_count'`), can any `drain-epic` directive retire (`delivered`, no `runner_drain_scope` member still `open`/`partial`/`removal proposed`), did any ticket settle `done` this week (`runner_decisions` `kind='ticket-status'`, summary ``settles `done```), and did any builder cycle move a ticket in the 24 h window (`runner_cycles` with a `push_sha`, or a `runner_decisions`/`runner_verdicts` row carrying a `backlog_id`, excluding `SCHEDULED-AGENT:` notes) — and fires on `pick = 0 OR drains > 0 OR done = 0 OR builds = 0`. Every signal is `runner_decisions` / `runner_verdicts` / `push_sha`, never `backlog_items.updated_at` (`AGT-463`, resolved v7.0.981). The Chicago date inside `location` (`runner_cycles/outcome/<YYYY-MM-DD>`) plus `UNIQUE (fingerprint, iso_week)` IS the daily cadence; no threshold key was added. Measured live 2026-10-23 before and after: 0 such elements, then exactly 1 (pick 6, drains 3, done 0, builds 6 of 40 cycles). NOT SHIPPED and not routed around: the ticket's own sentence "Add the slug to the au-*-intent row whose task_context would carry it." is gated by AGENT-ROW-AGREED-TICKET (`verdict` `gated`, `clause` `no-authority`, `scope_origin` `victoria-placed`), so `AGT-496` settles `partial` and the sentence stays on it. Mirror `docs/design/agt-496-outcome-check.sql`; guard `tests/regression/agt-496-outcome-check.test.mjs`. Nothing retired.
# Amended v7.0.884 | 2026-10-23 | cycle-20261023-0641 (runner) — AGT-516: §19v Operations — THE DAILY ARM READS THE STAMP. `victoria_daily_check()` arm 2 gains P9, so a ticket holding a live `fit-stamp` under the current charter fingerprint is not a loose five and the sensor that prompts drops exactly what `AGT-486`'s list door already drops.
# Amended v7.0.870 | 2026-10-20 | cycle-20261020-0841 (runner) — AGT-493: §19v Operations — THE STALE-TICKET VALIDATION. A ticket filed more than 14 days ago is handed to the Governance Architect's new `validate-ticket` capability before Victoria's list door offers it: `needs_validation()` names it, `placement_target()` refuses to place it, `prepareList()` does not offer it, and `apply_ticket_validation()` records `confirmed` (grade stands), `revised` (text changes, grade reopens via `grade_standing()`) or `not-real` (`removal proposed`). John 2026-10-13, d.30.
# Amended v7.0.866 | 2026-10-19 | cycle-20261019-1055 (runner) — AGT-490: §19v Operations — A PARKED 0 NAMES WHERE IT WAITS. `need_score` 0 has been accepted by `ck_backlog_need_score`, `apply_requirement_verdict()` and both of the door's range tests since `v7.0.844`, and no ticket on the board read one: `AGT-383` and `AGT-252` both read 1 against John's own 2026-10-08 ruling, because the answer format had no way to say WHERE a parked ticket waits — `home` reached `placement_target()`, which admits an `executing` project and nothing else. `victoria_parked_homes()` hands the list turn every `paused` and `planned` project as `{slug, name, status}`; `park_target(uuid, text, text)` is the one home of the parking rules (a `john-named` ticket is never moved, exactly one of `home` / `new_project`, a paused-or-planned home resolving to its oldest epic, and a `new_project` creating that PLANNED project — `updated_by 'victoria'`, capture only — with one epic); `apply_requirement_verdict()` sends a `pass` AT 0 that names either through `park_target()` instead of `placement_target()`, refuses a `new_project` above 0, and gains a fourth verdict `park` — the ungraded placement a `no-fit` takes after its stamp, with its own `placement` decision, a full-row image and the same token-wrapped UPDATE. Her three rows carry the rule as DATA (`need_score.minimum` 0, a `new_project` property, and the parked sentence rewritten in `vc-reorganize-intent`, `vc-john-severity-tree` and `vc-prioritization-duty`), each under its own `agent-row` decision and full-row before-image, and `AGT-383` and `AGT-252` are recorded at 0 through that door. Mirror `docs/design/agt-490-parked-home.sql`; guard `tests/regression/agt-490-parked-home.test.mjs`. Nothing retired.
# Amended v7.0.865 | 2026-10-19 | cycle-20261019-0941 (runner) — AGT-489: §19v Operations — THE MOVE DOOR. the list turn now carries `graded` and `parent_home` per proposal and answers `move` (place a graded ticket, never re-grading it) or `hold` (graded, fits, waits) beside `pass` (grade, and place when `home` is named), `not-needed` and `no-fit`; `apply_requirement_verdict()` writes a `move` as its own `placement` decision with a full-row image and the same token-wrapped UPDATE as a homed pass, and `placement_target()` is the one home of the three rules — a `john-named` ticket is never moved, a blocker goes to its parent's project (`parent_project_of_blockers()`), and the destination is an executing project's oldest epic — while `grade_standing()` says which grades stand (the newest `requirement-check` decision unreversed and its before-image's description unchanged), so a re-run grades nothing already graded and a grade reopens only by a text change or John's reversal (requirements decision 13). Mirror `docs/design/agt-489-move-door.sql`; guard `tests/regression/agt-489-move-door.test.mjs`. Nothing retired.
# Amended v7.0.863 | 2026-10-18 | cycle-20261018-1445 (runner) — AGT-488: §19v Operations — THE FILL RULES REACH HER OWN ROWS. `AGT-481`, `AGT-483` and `AGT-485` built the floor's sensor, the parent lift and the daily check, and `AGT-486` put the charters in front of her — but the two rows she actually reads her duty from still carried the 2026-10-09 wording: ten tickets as a target rather than a floor, no fill order, no `filed_at`, no ordering inside a score, no freshness rule, no statement that only her own grades count, lane A still naming "the mcp server", and both rows telling her to score a parked ticket 1 because "the checker does not accept 0 yet" — which `ck_backlog_need_score`, `apply_requirement_verdict()` and both validators have accepted since `v7.0.826`. Migration `agt488_victoria_fill_rules` replaces five exact substrings across `vc-prioritization-duty` and `vc-john-severity-tree` so the assembled prompt carries John's 2026-10-13 rules: ten is a floor filled 5s then 4s then 3s with a fitting 5 admitted above ten, `filed_at` as the creation date, oldest-first inside 14 days and newest-first beyond it, a ticket older than 14 days validated first (`AGT-493`), only her own `requirement-check` grades counting, a parked ticket scored 0, lane A naming no project, and the duty row winning over the runbook. Decision 31 is deliberately NOT written into either row: it already lives in the two project charters `AGT-486` hands her, and a project slug in an agent's data is a Rule #1 violation. Nothing retired; `docs/runbooks/victoria-reorg.md` and the live routine prompt still carry the stale "score it 1" sentence, which the new precedence sentence resolves and only John re-words. Repo record `docs/design/agt-488-victoria-fill-rules.sql`; generated mirror `docs/design/agt-452-victoria-rows.sql`; guard `tests/regression/agt-488-victoria-fill-rules.test.mjs`.
# Amended v7.0.862 | 2026-10-18 | cycle-20261018-1410 (runner) — AGT-487: §19v Operations — A TICKET'S OWN JOHN SOURCE IS CITABLE ON ITS OWN ROW. The list door handed every ticket the same pool of candidate keys, narrowed by `CANDIDATE_FILTER` to John's unreversed `john-ruling` rows — so AGT-237, carrying `john:runner_decisions:2c38d860-9cf8-40d9-8c05-86e806c32d9c` (`kind='scope'`, `reversed_at` null: John's own scope decision, not a ruling), could satisfy neither the membership rule nor AGT-432's echo rule, and because a refusal sends NOTHING the whole `tooling` list failed on one unanswerable ticket — 2026-10-12 and 10-13, no write either day, while AGT-304's `john-ruling` key passed both days. `--prepare-list` now reads the head of the row behind each listed ticket's OWN `need_source` and hands it over as that proposal's `need_source_head` (its table's `CANDIDATE_HEAD` column cut at `HEAD_CHARS`, read only for a source that is not already a candidate key, an unreadable pair or missing row left null with one stderr line and never a refusal), and `validateListVerdict()` accepts a `pass` whose `need_source` IS the key the ticket already holds. The head travels PER PROPOSAL and is NEVER appended to the shared `candidates` pool (the Designer's call under JOHN-0925-DESIGNER-DECIDES, reversible): appending it would let any ticket cite a non-ruling decision and weaken AGT-432 without John's words (pattern:166). AGT-432's own sentence is byte-unchanged — a `john:` source is still echoed and never replaced — and every other value a ticket could name is still a candidate it was handed. `vc-reorganize-intent.method` gains `3a. A TICKET'S OWN SOURCE IS ALWAYS CITABLE` as DATA (pattern:2), under one `agent-row` decision and a full-row before-image that IS the migration's down. No DDL, no board write: `--apply-list` is Victoria's turn. Mirror `docs/design/agt-487-held-source-echo.sql`; guard `tests/regression/agt-487-held-source-echo.test.mjs`. Nothing retired.
# Amended v7.0.861 | 2026-10-18 | cycle-20261018-1300 (runner) — AGT-486: §19v Operations — CHARTERS REACH VICTORIA. Her list turn ruled every open ticket of a project's epics against the candidate need sources without being told which projects are running or what each of them is FOR: `grep -c -i charter` was 0 in `scripts/requirement-check.js` and 0 in `docs/runbooks/victoria-reorg.md`, and a ticket belonging to no active project had only `pass` (grade it) or `not-needed` (propose its removal) available, neither of which was true of it, every run. `victoria_charter_state()` hands her the charters, their md5 FINGERPRINT and the tickets already stamped under it; a third verdict, `no-fit`, writes ONE `fit-stamp` decision and touches nothing on the ticket; and `--prepare-list` drops every stamped ticket, so a ticket that fits nothing is read once and a charter edit moves the fingerprint and offers them all again.
# Amended v7.0.860 | 2026-10-18 | cycle-20261018-1158 (runner) — AGT-485: §19v Operations — THE DAILY CHECK. The floor had a sensor (AGT-481) and no reader: Victoria ran weekly and on an idle find-work pass that re-scored the manager's list five times in one night, and nothing watched a project that fell under ten between runs. One daily check replaces both, and this slice prepares it — the switches stay John's.
# Amended v7.0.858 | 2026-10-18 | cycle-20261018-0841 (runner) — AGT-483 closing slice: §19v Operations — THE PAIR, ASSERTED EVERY RUN. `v7.0.857` shipped the lift and it is holding — the five functions read their recorded md5s at one overload each, `EXECUTE` closed to `anon` and `authenticated`. What did not survive the apply is the ASSERTION: “both asserted” — a scored-1 blocker ranked, listed, counted and picked as the 5 it stands in front of, AND an unrelated scored-1 ticket still refused — held only as the one-shot trailing gate of migration `agt483_parent_score`, whose NOTICE bodies were never relayed and are quoted nowhere, while the standing guard graded the IDENTITY case alone because the board carries 0 ACTUAL lifts (`effective_need_score(b.id) IS DISTINCT FROM need_score` over open/partial rows: 0). So swapping the lift back out for the raw column left the whole suite GREEN. `public.parent_score_probe(p_cycle_id uuid DEFAULT NULL) RETURNS jsonb` closes that: ONE call writes the four fixtures (`ZFIX-48301` PARENT scored 5 blocked by `ZFIX-48302` CHILD scored 1, `ZFIX-48303` STRANGER scored 1 blocking nobody, `ZFIX-48304` CONTROL scored 4), their two `requirement-check` grades and the exclusive 2020-dated drain naming all four, all in epic `ced3a7d0` (Tooling, `executing`), inside a sub-block that ends in sentinel `P0483` — every fixture write undone before the call returns, pgTAP's transactional-fixture convention expressed as a plpgsql sub-block. Its fixture half is `docs/design/agt-483-parent-score.sql` lines 260-310 SPLICED, not retyped (`c_cycle` → `v_cycle`), so the pair it stands up is the pair the one-shot gate stood up byte for byte. It MEASURES AND NEVER ASSERTS: the four scores, both reason arrays, the floor's tooling ids, the selfbuild lane in `pos` order, the drain outcome and pick, the four residue counts and the cycle id come back as one jsonb row, and `gradePair(j)` — pure, exported from the guard — is the verdict, returning the failed case names in order (`child-reads-5`, `own-scores-hold`, `child-no-score-reason`, `stranger-keeps-own-reason`, `floor-counts-child`, `floor-excludes-stranger-and-parent`, `lane-names-child-and-control`, `lane-excludes-stranger-and-parent`, `child-ahead-of-control`, `drain-picks-child`, `residue-zero`). An unpassed cycle id defaults to the newest `runner_cycles` row, because `runner_before_images.cycle_id` is an FK to `runner_cycles(id)` and `drain_epic_next()` cannot be driven without a cycle that exists. The probe is `service_role` only, revoked from `PUBLIC`, `anon` and `authenticated` BY NAME, and its rollback is `drop function if exists public.parent_score_probe(uuid);` — captured BEFORE the apply, auto-downable, 1 object, 0 refusals, no manual half. Proven live: the probe returns child 5 / parent 5 / stranger 1 / control 4, tooling countable `{AGT-304, ZFIX-48302}`, selfbuild `{ZFIX-48302, ZFIX-48304}`, drain pick `ZFIX-48302`, residue 0/0/0/0, `gradePair()` empty — and under a raw-column `effective_need_score` applied and rolled back inside one statement it returns child 1 and `gradePair()` reads `child-reads-5` first, which is the mutation today's suite could not see. Mirror `docs/design/agt-483-pair-probe.sql`; guard `tests/regression/agt-483-parent-score.test.mjs`. Nothing retired — the gate asserts all five v7.0.857 md5s UNCHANGED.
# Amended v7.0.857 | 2026-10-18 | cycle-20261018-0641 (runner) — AGT-483: §19v Operations — THE PARENT'S SCORE. `AGT-427` made severity the leading key of every pick and the bar for being listed at all, and `AGT-455`, `AGT-481` and `AGT-482` then spread that one column across four readers — every one of which read `b.need_score`, THE ROW'S OWN. So a ticket scored 1 that was the only thing standing between the runner and a ticket scored 5 ranked as a 1, was refused by the 3+ bar with `need_score 1 is below 3`, and went uncounted by `AGT-432`'s floor: the work waiting behind a blocker was invisible at the moment the pick was made. `public.effective_need_score(p_id uuid)` now answers the question the pick actually asks — `GREATEST(` the row's own score, the highest score among the open/partial tickets whose `blocked_by` names it and whose epic's project is `executing` `)` — and the four readers call it in place of the column: `pick_exclusions()`' `AGT-427` CASE HEAD (E1), `prime_directive_queue()`'s `buildable` projection, which carries it into both lanes' leading `6 - need_score` key AND lane (c)'s own `AGT-455` 3+ rule (E2), `drain_epic_next(uuid)`'s ORDER BY (E3) and `countable_tickets_per_project()`'s P2 (E4). Each of the four is ONE spliced line on a body read from the catalog and md5-proven against its pre-apply checksum before the splice, at a byte-unchanged identity argument list, so no overload was added and nothing was dropped. `GREATEST` ignores NULLs, so an UNSCORED blocker inherits its parent's score instead of reading `not yet scored`; the lift is ONE level (it reads the raw `blocked_by`, never another effective score, so a chain does not carry); only an open/partial waiter in an `executing` project lends. DELIBERATELY untouched: the two THEN branches that write the sentence, so the reason still names the ticket's OWN score and `PARKED` is unchanged, and `backlog_items.need_score` itself — nothing is written, the lift is computed at read time. The function is `service_role` only, revoked from `PUBLIC`, `anon` and `authenticated` by name. Live after the apply: 10 open/partial blockers, 0 mismatches against the hand value, 0 ACTUAL lifts today (every waiter on the board is itself unscored) and the floor unmoved at tooling 1 {AGT-304}. Mirror `docs/design/agt-483-parent-score.sql`; guard `tests/regression/agt-483-parent-score.test.mjs`. Nothing retired.
# Amended v7.0.856 | 2026-10-18 | cycle-20261018-0241 (runner) — AGT-482: §19v Operations — THE CLAIM FENCE. The claim had no home and no stop: `runner_settings.claim_stale_hours` (24) was re-derived in four reader clauses, and nothing anywhere knew what `STOPPED-BY-JOHN` meant — AGT-020, AGT-159 and PRO-3 had carried `claimed_by = 'STOPPED-BY-JOHN-2026-09-29'` for 18 days and `pick_exclusions()` gave them NO claim reason at all, held out of the pick only by their project's `planned` status and a standing exclusive drain. `public.claim_exclusion_reason(p_claimed_by text, p_claimed_at timestamptz)` now holds the window, the sentinel and the sentence in one place: it returns the exclusion reason or NULL, takes its 6 hours from `public.countable_claim_hours()` (John's decision 10) rather than declaring a second 6, and tests the `STOPPED-BY-JOHN` prefix BEFORE the age arm, so no amount of elapsed time frees John's stop (decision 23) — only John does. Four readers call it and nothing else changed in them: `pick_exclusions()`' claim element, `drain_epic_next(uuid)`'s pick predicate and peer counter, and `countable_tickets_per_project()`. `backlog_mode()` and `claim_stale_hours` are DELIBERATELY untouched — 24 now paints the `in development` badge alone (OD-08 restated), because pointing the badge at the fence would read `in development` forever on three stopped tickets, a visible change John has not seen. `scripts/run-project.js` carries the driver's half: `CLAIM_TTL_HOURS = 6` and a declared second copy of the sentinel, `STOP_CLAIM_PREFIX`, AND-ed into `claimQueryFor()`'s atomic PATCH as `claimed_by.not.like.STOPPED-BY-JOHN*` because PostgREST cannot call a function inside a filter — a copy the guard round-trips through the rpc every run. Rule B40 and OD-08 rewritten under one reversible decision with before-images. Mirror `docs/design/agt-482-claim-stop-fence.sql`; guard `tests/regression/agt-482-claim-stop-fence.test.mjs`. Nothing retired.
# Amended v7.0.854 | 2026-10-17 | cycle-20261017-2241 (runner) — AGT-481: §19v Operations — THE COUNTABLE-TICKET SENSOR. The floor John set Victoria (ten open tickets scored 3 or greater on each `executing` project, AGT-432) gains the function that counts what it asks about: `public.countable_tickets_per_project()` returns one row per `executing` project — slug, name, the count and the `backlog_ids` — counting an open/partial ticket scored 3+ only when it carries an unreversed `requirement-check` row, no blocker outside `backlog_unblocking_statuses()`, a latest grade reason not beginning `PARKED` (DL-09 keeps PARKED in `runner_decisions.reasoning`), no undecided `gated_before_build` card, no `needs-` design flag and no claim younger than `public.countable_claim_hours()` — 6 hours, John's decision 10, its own home because the pick's `claim_stale_hours` of 24 answers a different question and `AGT-482` reuses this one. Every predicate sits in a LEFT JOIN's ON clause, so a project holding no countable ticket reads 0 and `{}` rather than vanishing from the sensor. Both functions are `service_role` only, revoked from `PUBLIC`, `anon` and `authenticated` by name. `runner_should_boot()`, `pick_exclusions()` and every pick number are byte-unchanged: this reads the board, it does not gate it. Mirror `docs/design/agt-481-countable-tickets.sql`; guard `tests/regression/agt-481-countable-tickets.test.mjs`. Nothing retired.
# Amended v7.0.853 | 2026-10-17 | cycle-20261017-1841 (runner) — AGT-480: §19v Operations — THE VICTORIA-PLACED ORIGIN. `scope_origin` gains a seventh value, `victoria-placed`, which `epic_lock_guard()` admits — but ONLY inside Victoria's move door, a transaction-local token (`deepbench.victoria_door`) that `apply_requirement_verdict()`'s homing UPDATE sets for that one statement. So her `pass` places a scored ticket from ANY source onto an `executing` project's locked list (a `john:` source, and a row already `john-named`, still write `john-named` — AGT-450 unchanged), and every other writer is refused by the new `scope_origin_door()` BEFORE INSERT OR UPDATE OF `scope_origin` trigger, service key included. `projects.accepts_findings` now decides NOTHING about a destination: `scripts/requirement-check.js --prepare --home` and `audit-review.js`'s `homeAccepts(row)` ask only whether the project is `executing`, so neither holds a condition the database does not. `requirement_gate()`, AGT-240's lock sentence, AGT-264's `accepts_findings` branch and the writer's one-epic rule are byte-unchanged. Mirror `docs/design/agt-480-victoria-placed-origin.sql`; guard `tests/regression/agt-480-victoria-placed-origin.test.mjs`. Nothing retired.
# Amended v7.0.848 | 2026-10-11 | cycle-20261011-0900 (runner) — AGT-452: §19v Operations — the repo's RECORD of Victoria's rules (four skill_profiles rows, six requirement-check bindings) is docs/design/agt-452-victoria-rows.sql, generated by scripts/victoria-rows-mirror.js --write, an asserting DO block that writes nothing; guard tests/regression/agt-452-victoria-rows.test.mjs. Nothing retired.
# Amended v7.0.847 | 2026-10-11 | cycle-20261011-0751 (runner) — AGT-455: §19v Operations — a queued drain's named member is exempt from AGT-427's score gate in both homes (none in `drain_epic_next()`; `pick_exclusions()` exempts MEMBER — any queued `drain-epic` naming the row, a NULL score included); the selfbuild lane keeps its own, as lane (c)'s rule beside AGT-173's noship fence, which is what holds the two AGT-427 pins. John's one queued drain named `AGT-452` and `AGT-453` at score 2 and the pick refused both. Mirror `docs/design/agt-455-drain-score-exemption.sql`; guard `tests/regression/agt-455-drain-score-exemption.test.mjs`. Nothing retired.
# Amended v7.0.846 | 2026-10-11 | cycle-20261011-0641 (runner) — AGT-450: §19v Operations — THE JOHN-SOURCE DOOR. A `john:` need source is John himself naming the ticket, so `scripts/requirement-check.js --prepare --home` and `audit-review.js`'s `homeAccepts()` admit ANY `executing` project for it (not only one whose `projects.accepts_findings` is true), and `apply_requirement_verdict()`'s homing UPDATE writes `scope_origin = 'john-named'` alongside `epic_id` — the one statement both BEFORE triggers read, under the one decision and the one before-image, so a single `reverse_decision()` puts the stamp and the move back together. `epic_lock_guard()`, `requirement_gate()`, `projects.accepts_findings`, the writer's one-epic rule and every non-`john:` source are byte-unchanged: a `nathan:market_records` pass onto a locked list is still refused with AGT-240's sentence. Nothing retired.
# Amended v7.0.828 | 2026-10-09 | cycle-20261009-0941 (runner) — AGT-432: §19v Operations — the list door serves Victoria's prioritization duty (John 2026-10-09, directive 0078af4d). John's rulings (`runner_decisions` kind `john-ruling`, unreversed, head `summary`) are candidate need sources — `EXCLUDED_KINDS` is empty — and `validateListVerdict()` refuses a `pass` that would replace an existing `john:` need_source (8 tickets lost theirs to market records on 2026-10-08). The routine `victoria-reorg` is ON with John's VICTORIA-PRIORITIZE prompt (the `executing` projects toward ten open tickets scored 3 or greater each; run dry says so and sends nothing); the runbook block equals it byte for byte; the duty itself is the Knowledge row `vc-prioritization-duty`, untouched by any agent.
# Amended v7.0.792 | 2026-10-05 | design-mcp-teach-1005 — AGT-390: §19u decision 6's narrow precursor gains a second capability per private agent, the Teach tool (<id>-teach, handler agent-teach), and knowledge_entries/agent_configs gain origin + origin_caller (John 2026-10-05: 74843236, 6eafed1b, 0b2bd8e3). Nothing retired.
# Amended v7.0.790 | 2026-10-05 | bench-add-player-1005 — AGT-386: §19u decision 6's narrow precursor gains add_agent_to_team and archive_private_agent (archive = is_active false, nothing deleted; John 2026-10-05). Nothing retired.
# Amended v7.0.774 | 2026-10-03 | design-agent-training-1003 (attended) — DAT-004 slice 1: §1 Scaffold and its Competency paragraph now record that `assemblePrompt()` renders a `taught` section from `lib/read-taught.js` (user-taught items at or under 12,000 characters always given; longer ones named by title; agent-written records stay on similarity search); §19c's `knowledge_entries` bullet names the shared reader. Retired wording: the Competency paragraph's lead, which said the RAG half was not wired in and that only the structured half fed Scaffold, tracked as DAT-004.
# Amended v7.0.767 | 2026-10-03 | design-user-agents-1003 (attended, The Builder) — AGT-337: §19u records John's ruling of 2026-10-03 (decision a828b44f-11f3-4570-a35a-18b28b2d7382). Decision 5 gains an exemption: a private agent a user creates is not a hire, carries no hire card and goes live on creation; an agent on the shared bench still needs John's signature. Decision 6 gains a note: `lib/private-agent-create.js` (v7.0.762) is a narrow precursor that `HAR-39`'s broker absorbs. The ruling is John's; the wording is the session's. No wording was retired. Guard tests/regression/agt-337-hire-exemption.test.mjs.
# Amended v7.0.749 | 2026-10-03 | cycle-20261003-1141 (runner) — AGT-291: §19v Operations — the finish line gets its sensor. AGT-240 measured it and nothing watched it: `runner_should_boot()` carried no `finish_due` key, so a board whose batch was finished still answered `nothing_pickable` and the next-project proposal was only ever noticed by a run that happened to be reviewable. Four calls, mine under JOHN-0925 and all reversible: **D1** finished = no locked member `open` or `partial` (`delivered` is BUILT — this reverses AGT-240 D2's "every member done or removed", which left 16 shipped Auditor Enhancements members holding their batch open); **D2** a `paused` project's batch can finish, not `executing` alone; **D3** the sensor is `review_due` — `proposal_due` AND no claim inside 24 hours — reported on EVERY outcome at `(7e)` and read inside `runner_should_boot()`'s `work_to_find` parenthesis as `detail.finish_due`; **D4** `--prepare` CLAIMS a batch for 24 h through a conditional PATCH of `epics.proposal_attempted_at` (so concurrent fires and the ≤ 3 passes one cycle may run can never spend two turns on one batch), and `pickDue()` filters the sensor, never the state. Mirror docs/design/agt-291-finish-sensor.sql; guard tests/regression/agt-291-finish-sensor.test.mjs.
# Amended v7.0.748 | 2026-10-03 | cycle-20261003-0941 (runner) — AGT-314: §19v Operations — an idle fire finds work instead of refusing. `runner_should_boot()`'s nothing-pickable slot splits a SECOND time, after `AGT-127`'s card branch and after every wall: nothing to build, no card left to rule, and either an open/carried `audit_findings` row or an open/partial ticket in a project named by the new `runner_settings.find_work_lists` (text[], DATA John edits with an UPDATE — pattern:2) answers `work_to_find` with `should_boot = true` and `detail.mode = 'find-work-only'`, and the two counts it decided on travel in `detail.open_findings` / `detail.list_tickets`. Measured before the ship: 8 `nothing_pickable` refusals on 2026-10-02 between 11:41 and 18:51Z while 44 findings were `open` and 133 open/partial tickets sat on `dev-mgr-findings` + `auditor-findings`. Mirror `docs/design/agt-314-find-work-boot.sql`; guard `tests/regression/agt-314-find-work-boot.test.mjs`.
# Amended v7.0.747 | 2026-10-03 | cycle-20261003-0815 (runner) — AGT-312: §19v Operations — a next-project proposal reaches John only when Victoria agrees. Between The Development Manager's `propose-project` turn and the write, Victoria's `review-proposal` capability (intent `vc-proposal-intent`) reads the proposal as a row of her task file (Rule #1) and answers agree or disagree; `finish_project_batch()` refuses any `p_proposal` without `review.verdict = 'agree'` (checked before the due read, so the refusal is provable live with no writes) and records both agreements on the one `proposal` decision; a disagree writes nothing and the batch stays due. John 2026-10-02, decision 6668e1ac. Mirror docs/design/agt-312-proposal-review.sql; guard tests/regression/agt-312-proposal-review.test.mjs.
# Amended v7.0.743 | 2026-10-02 | cycle-20261002-1542 (runner) — AGT-309: §19v Operations — the process-break class reaches the scorer (Victoria's Knowledge), the router (the manager's need_source + home, moved only by apply_requirement_verdict() on her pass) and the gate (requirement_gate refuses a move without her decision; agent-row-gate reads a cited John decision as authority). Mirror docs/design/agt-309-process-break-class.sql; guard tests/regression/agt-309-process-break-class.test.mjs.
# Amended v7.0.741 | 2026-10-02 | cycle-20261002-0742 (runner) — AGT-281: §19v Operations — the requirement gate's door opens on a whole LIST. Victoria rules every open/partial ticket of one project's epics in ONE turn through the sibling Intent `vc-reorganize-intent` on the same `requirement-check` capability (§19b: `scripts/requirement-check.js --prepare-list --project=<slug> [--epic=<uuid>]` assembles through the same `assemblePrompt()` the single-ticket door uses, the intent a MODE CONSTANT and never a flag, with each ticket's `description` cut at 1,500 chars and each candidate need source travelling as a 200-char HEAD, `john:runner_decisions` excluded — a recorded decision is a call already made, not a need); `--apply-list` runs `validateListVerdict()` FIRST and offline — every ticket of the list ruled EXACTLY ONCE, no row ruling a ticket the list did not carry, a `pass` naming one of the candidate keys it was handed — and a refusal sends NOTHING, then a `pass` goes to `apply_requirement_verdict()` and a `not-needed` takes `scripts/ticket-owner.js` step 3b (its own `removal-proposal` decision, a full-row before-image, `status = 'removal proposed'`, never `removed` — SES-113), with ONE `runner_cycles` row per list as the run's whole record. `builder-found-tickets` is in `HELD_LISTS` and exits 1 before any read. Measured before the ship: `need_source` NULL on all 84 open/partial tickets of `dev-mgr-findings` (77) and `auditor-findings` (7), Victoria's `ai_activity_log` rows 0, `runner_cycles notes like 'SCHEDULED-AGENT: victoria%'` 0 — the door AGT-280 built had never been walked through, and walking it one ticket at a time is 84 turns. Playbook and canonical prompt block `docs/runbooks/victoria-reorg.md` (the routine `victoria-reorg`, cron `0 10 * * 2`, is ATTENDED work and does not exist yet, so `ROUTINES["victoria-reorg"].id` is null); `requirement-check` enters `SERVICE_CATALOG`; the standing brief gains `Victoria's lists`. Mirror `docs/design/agt-281-reorganize-intent.sql`; guard `tests/regression/agt-281-victoria-runs.test.mjs`. `AGT-281` stays `partial`.
# Amended v7.0.740 | 2026-09-29 | cycle-20260929-2320 (runner) — AGT-280 slice 2: §19v Operations — the requirement gate gains its door. `scripts/requirement-check.js` is the ONE client of `apply_requirement_verdict()`: `--prepare --ticket=<ID> --source=<who:table:id>` reads the ticket, checks the `who:table` pair against `runner_settings.need_source_kinds` and asks `need_source_is_traceable()` BEFORE it assembles anything — so an untraceable claim costs no model turn — then hands Victoria the cited row's own columns (minus `embedding`) through the same `assemblePrompt()` the executor calls, the intent off `capabilities.default_intent_slug` and never a `--intent` flag (§19b); `--dry-run` / `--apply` run one `validateVerdict()` first, which holds the rule the function cannot see — a `pass` must echo the `need_source` it was handed BYTE-EQUAL, never a different traceable one — and a refusal sends nothing. The function keeps the write; this file writes no table. A `pass` prints its `reverse_decision()` line, a `not-needed` prints the `audit_findings` handle and NO undo line (append-only, AGT-70, outside `reversible_tables()`). Measured before the ship: `runner_decisions where kind='requirement-check'` 0, `need_score is not null` 0, nothing in `scripts/ shared/ lib/ api/ src/` naming the capability — a gate with no door, refusing 16 filings a fortnight. No SQL and no migration: the four `agt280_*` migrations are slice 1's, unchanged. Guard `tests/regression/agt-280-requirement-check.test.mjs`.
# Amended v7.0.739 | 2026-09-30 | agt273-slot-ladder-0930 (attended) — AGT-273: §19v Operations — the test slot line narrows with the database's health instead of switching off. `test_slot_acquire()` reads its level and capacity from `test_slot_allowance()`, the one home: green gives `test_slot_capacity`, a level keyed in `runner_settings.test_slot_ladder` gives the lesser of the two (amber 1), red/unsafe/unreadable give 0 — narrowed, never removed (§19o). Capacity stays 1 on John's 2026-09-30 call (the one-lane ruling after outage #3), so ruling 0b6d5414's 1 -> 3 was not written.
# Amended v7.0.738 | 2026-09-29 | cycle-20260929-2042 (runner) — AGT-253: §19v Operations gains one sentence — a project the runner designs but never builds is marked `projects.design_only`, `ticket_design_only(text)` resolves a ticket to that mark through `epics`, `design_only_stop(uuid,text,text,text,text,text)` replaces step 6's `design_status` write on such a ticket by filing the undecided `gated_before_build` card carrying the kickoff path and ending the cycle there, never step 7, `pick_exclusions()` keeps a ticket with an undecided card out of `prime_directive_queue()` with no new predicate, and `trg_runner_questions_design_only` / `design_only_answer_applies()` apply John's answer as one decision with before-images — `yes` writes `needs-desktop` so the approved build runs in a session he attends, off main per that project's charter, `no` clears it to NULL. Mirror `docs/design/agt-253-design-only-lane.sql`; guard `tests/regression/agt-253-design-only-lane.test.mjs`.
# Amended v7.0.731 | 2026-09-29 | cycle-20260929-1729 (runner) — AGT-277: §19v Operations gains one sentence — the health check that proves the database is still filing readings runs OUTSIDE it. `scripts/db-health-watch.js` reads `runner_settings.db_health_thresholds.window_minutes` and the newest COMPLETED `db_health_readings` row over PostgREST on GitHub's clock (mirror `docs/design/agt-277-db-health-watch.yml`, every 10 min against the 15-min window, copied to `.github/workflows/` on `main` by John — sessions hold no `workflow` scope and GitHub schedules only from the default branch); 0 fresh, 1 silent (one `audit_findings` row, slug `db-health-silent` — NOT `db-health-tick`'s own `db-health-readings-gap`, which files only on recovery), 2 cannot judge, which is the total-outage alarm and fails closed per §19o. Measured: eight consecutive `job startup timeout` runs of `cron.job` jobid 5 on 2026-09-29 left a 45-minute hole nobody was told about. Guard `tests/regression/agt-277-db-health-watch.test.mjs`. The automatic restart, AGT-237(d), is still not built.
# Amended v7.0.729 | 2026-09-29 | cycle-20260929-1551 (runner) — AGT-280 slice 1: §19v Operations gains one sentence — a ticket reaches an `executing` project's list only when it cites a need that is real. `backlog_items.need_source` is the text `who:table:id`, `need_score` is 1-5, and the five `who:table` pairs it may cite live in `runner_settings.need_source_kinds` as DATA John edits with an UPDATE (pattern:2); `need_source_is_traceable()` refuses a bad shape, an unlisted pair, and — the whole point — a well-formed citation of a row that does not exist, `requirement_gate` (BEFORE INSERT OR UPDATE OF epic_id) is the refusal and `apply_requirement_verdict()` the one writer (image THEN update on `pass`, a `listed` audit_findings proposal and no ticket at all on `not-needed`). Whether the row EXISTS is a lookup, so no model owns it (pattern:10) — her judgment of whether the source SUPPORTS the claim is the `requirement-check` capability, slice 2, shipping WITH its caller. Mirror `docs/design/agt-280-requirement-gate.sql`; guard `tests/regression/agt-280-requirement-gate.test.mjs`. `AGT-280` stays `partial`.
# Amended v7.0.714 | 2026-09-29 | cycle-20260929-0725 (runner) — CHI-83: §19n's scope split gains the shipped half — the CHI vocabulary is carried by one guardrails-type Skill row, `chi-vocabulary-guardrail`, on channel-intelligence and hypothesis-evaluation, scoped by `traits.intent_allowlist` to the five intents that write user text. Zero lines of harness change. Mirror `docs/design/chi-83-vocabulary-guardrail.sql`; guard `tests/regression/chi-83-vocabulary-guardrail.test.mjs`.
# Amended v7.0.689 | 2026-09-28 | lanes-0928 (attended, The Builder) — AGT-265: §19v Operations gains one sentence — four runner lanes build in parallel and their test-suite runs wait in one line for a green database. `runner_should_boot()` refuses `lanes_full` at `runner_settings.max_lanes` live lanes (open runner-stamped cycles, heartbeat inside 20 min); `public.test_slots` + `test_slot_acquire()`/`test_slot_release()` hold the line (`test_slot_capacity`, 10-minute lease), `scripts/test-slot.js` is its one client. Mirror `docs/design/agt-265-lanes-test-slot.sql`.
# Amended v7.0.688 | 2026-09-28 | cycle-20260928-1420 (runner) — AGT-173 R2: §19v Operations gains one sentence — the reason a ticket is not pickable is the pick predicate's own, rendered by `public.pick_exclusions()` (one CASE per `buildable` clause, firing on `NOT (<clause>)`), which `prime_directive_queue()`'s `buildable` joins as `reasons = '{}'`, the `project_blockers` view joins for the rest, and `scripts/run-project.js`'s `passOverNote()` words for the `assigned` payload's `pass_over_note` — so the queue, the board and the driver cannot disagree about why a row is out. Mirror `docs/design/agt-173-pick-exclusions.sql`; guard `tests/regression/agt-173-card-citations.test.mjs`.
# Amended v7.0.667 | 2026-09-28 | cycle-20260928-0042 (runner) — AGT-238 slice 2: §19v Operations gains one sentence — how many projects hold an executing slot, and in what order, is The Development Manager's recorded, reversible decision, not a rule in code and not a knob. `project_concurrency_corpus()` is the one deterministic read it decides from (one row per project, LEFT JOINed so an epic-less project shows `epics=0` rather than vanishing: tickets left, blocked counts, leverage marks, close-rate proxy, `proposal_due`); `record_concurrency()` is its one writer — one `kind='concurrency'` decision, then one `runner_before_images` row per CHANGED row THEN the UPDATE, so `reverse_decision()` restores `projects`; `projects.status='executing'` stays the count and `projects.priority` stays the order, so no new column and no `max_concurrent` knob exists to disagree with them. It RAISES on a `proposed` or `planned` slug: starting a project that has never run stays John's words through `start_proposed_project()` (AGT-240). Mirror `docs/design/agt-238-concurrency-corpus.sql`; guard `tests/regression/agt-238-concurrency-corpus.test.mjs`.
# Amended v7.0.662 | 2026-09-27 | opsflow-0927 (attended, The Builder) — AGT-240: §19v Operations gains one sentence — projects get a finish line. A project's list (its epic, `epics.locked_at`) locks when it starts executing and `epic_lock_guard` refuses a findings-born ticket into it, so what is found meanwhile waits on the findings list as `listed`; when every locked member is `done` or `removed`, The Auditor grades what the batch built and The Development Manager proposes ONE next project (`finish_project_batch()`, a `proposed` project whose tickets are not picked), which only a session on John's words starts (`start_proposed_project()`); `reverse_decision()` restores `projects`.
# Amended v7.0.661 | 2026-09-27 | opsflow-0927 (attended, The Builder) — AGT-239: §19v Operations gains one sentence — the Auditor checks outcomes first. Every `audit_findings` row carries a `family` (service, blocked, flow, outcome, paperwork, other) set at INSERT from `runner_settings.finding_families`; `db_health_tick()` also files `db-restarted` and `db-pressure-red-repeat`; the per-run review files `audit_flow_checks()` (ships not closed, a verdict gate red for days, wasted cycles, filing outpacing closing) and its manager review ranks service before blocked before the rest and leaves `paperwork` to the weekly review.
# Amended v7.0.658 | 2026-09-27 | opsflow-0927 (attended, The Builder) — AGT-237: §19v Operations gains one sentence — the runner does not start work into a database outage. `db_health_tick()` (pg_cron, every 5 min) grades the database from its metrics endpoint and a REST probe; `db_health_level()` is the one home both gates read (`runner_should_boot()` refusal 6 `db_pressure`, `drain_chain_gate()` Gate F), fail closed per §19o; register row M6-14. The automatic restart, AGT-237 (d), is not built.
# Amended v7.0.652 | 2026-09-27 | cycle-20260927-1241 (runner) — AGT-173 R3+R4: §19v's reversibility bullet now says the handle list completes ITSELF at write time. Block 3 of `runner_record_citation_guard()` — the same function and the same trigger pair as the citation and commit-sha refusals, no new trigger and no new column — appends every reversal handle the text does not already name, to `plain_worth` on a `ship` card and to `runner_cycles.notes` (R4) on a cycle that names a ticket, keyed on the `handle_token` `cycle_reversal_handles()` now returns as a seventh column, so a handle already named is never appended twice. Measured at this ship: 77 of 133 handles unlisted across 43 of 59 ship cards over four days, 67 of 172 across 37 of 81 cycles' notes, with the renderer shipped at `v7.0.644` carrying no caller anywhere in the repo. The bullet's closing sentence assigning enforcement to `scripts/verifier.js` is STRUCK as unsound rather than left standing beside the mechanism that replaces it (pattern 94): the verifier runs at step 7a and the card is filed at step 9, the very ordering `AGT-199`'s `state-render-card-missing` finding exists for. Shipped SQL mirrored byte-identical in `docs/design/agt-173-card-citation-guard.sql`; guarded by `tests/regression/agt-173-card-citations.test.mjs` arms F/G/H and 0(g). `AGT-173` stays `partial`: R2's exclusion-reason work needs `prime_directive_queue()`'s `buildable` WHERE extracted into one shared core (pattern 14), its own cycle.
# Amended v7.0.644 | 2026-09-27 | cycle-20260927-0935 (runner) — AGT-173: §19v's reversibility section gains the citation guard and the reversal-handle renderer. A cycle card (`runner_items`) and a cycle's `notes` are hand-composed SQL at step 9 — nothing in `scripts/`, `api/` or `lib/` writes either — so `trg_runner_items_citations` (the eight card text columns) and `trg_runner_cycles_notes_citations` (`OF notes`) now REFUSE, `BEFORE INSERT OR UPDATE`, any write that NEWLY cites a `backlog_items` row whose `status = 'removed'`, naming every offending id; an id already in the row being updated is grandfathered, so a wrongly-cited row can still be corrected in place. Completeness is RENDERED rather than refused — `cycle_reversal_handles()` hands back every same-ticket reversal handle — because same-ticket handle omissions measure 43 across 28 of 53 ship cards over four days and a refusal on that would brick step 9 for every cycle on the board.
# Amended v7.0.532 | 2026-09-20 | cycle-20260920-0751 (runner) — SES-423 slice 3: §19v's subscription-tokens bullet no longer says every token figure is an estimate. A cycle row's `est_tokens_dev`/`est_tokens_qa` is measured from `mcp__Claude_Code_Remote__get_session` as a PER-CYCLE DELTA (reading at the row's INSERT subtracted from the reading at close), because that counter is session-cumulative and a drain chain runs many cycles in one session; the meter-derived figures (`tokens_per_pct`, allowances) stay estimates and stay labelled.
# Amended v7.0.450 | 2026-09-11 | cycle-20260911-1641 (runner) — LOG-149: §19t and §19v now agree with the code about where a dollar figure comes from. §19t said "`ai_activity_log.cost_usd` is legacy (43 rows) — never a spend source" while `scripts/verifier.js` (SES-343) had already been reading that exact column as THE executor cost source, writing `UNKNOWN` on every ship because it was NULL on 628 of 628 September rows carrying a model. The ticket resolves the contradiction toward write-time cost: `lib/activity-log.js` prices each row as it writes it from `shared/models.js`'s `MODEL_PRICING` (the price frozen at the moment of the call), read-time `computeCallCost()` survives for the NULL rows that predate this ship, and `get_ip_stats()` still prices from `public.model_pricing` — the two tables must agree, which `tests/regression/log-149-api-dollars-ledger.test.mjs` part (e) now asserts against every lane model and every model id the log actually saw this month. §19v gains the billing fact that shapes the whole ledger: a call the API refused BEFORE any output is not billed at all, so its row costs $0 rather than a priced figure — pricing it would re-create the phantom-dollar defect §19v already records from 2026-08-20 — while an ABORTED call (the API finished generating, we hung up) IS billed and its row carries a labelled input-side floor, `call_facts.tokens_estimated`, never an unlabelled count. Slice 1 of 2: this ship makes the ledger right at the source; the meters that READ it (the dollar wall, `runner_public_spend`, the `runner_cycles` close-out sums) are slice 2 and still read cycle rows.
# Amended v7.0.319 | 2026-08-29 | cycle-20260829-1741 (runner) — SES-50: §19i's Layer C governance paragraph stopped presenting LOG-28's question as open. It was resolved 2026-07-22 (AI-35 2b) and the prose was never amended, so a LOCKED section advertised 38-day-stale open work and misled design-log-37 in conversation. The clause now records the resolution AND says explicitly that the wider AI-35 re-verification audit is still partial — both halves matter: a fix that only deleted the sentence would silently retire a live requirement. LOCKED governs the decision, never the status of a citation. The upstream rule that stops the recurrence lives in CLAUDE-DESIGN.md Step 5c (a close-out that resolves an ID greps ARCHITECTURE.md for it in the same commit); guarded by tests/regression/SES-50-resolved-id-citations.js. THE ONE-PASS SWEEP the ticket also scoped found THREE more of the same defect in this file, each verified against a live source before it was touched rather than taken from the sweep's report: (1) line ~1063 called the three editor agents' names "TBD in S-EDITOR-01" — they are Alex Reeves/Riley Torres/Claire Sutton, AG-14/15/16, shipped, and live in src/data/agents.js, which §19 four lines earlier already said; (2) the §19e broker registry blocked a Marcus Webb row on "screen doesn't exist yet" when MarketIntelligenceScreen.jsx has shipped — the ❌ STAYS, because the broker AA-90 is genuinely open and flipping it would have been a fresh error, so only the dead blocking REASON moved; (3) LOG-95 was still "discovery only, needs its own design session" after S-LOG-95 (v6.3.184) and S-LOG-95b (v6.3.186) shipped it. Retired phrasings are recorded HERE and deliberately not quoted inline in the corrected paragraphs — a note that quotes the dead sentence leaves it searchable in the live text and defeats the absence checks; SES-50's guard caught that three times during its own build, and the rule is now written into Step 5c. Three ids that LOOK stale were checked and left alone because they are genuinely open: CHI-15 (removal proposed), AA-92 (open), HAR-14 (open).
# Amended v7.0.261 | 2026-08-25 | cycle-20260825-0941 (runner) — §19k LOG-65 POC 2: the embedding gold pattern's overturn is folded into the body and the coverage invariant is retired for a dated measurement (LOG-73). The silent break to watch for is a later editor "tidying" that bullet back into a standing invariant — resurrecting "going-forward unmatchable = 0" or the one-gold-row naming sentence, or dropping Susan's discard reason as stale prose; tests/regression/LOG-73-embedding-unclassified-recorded.js asserts the retired phrases ABSENT and the dated measurement plus the reason PRESENT, because either half alone passes vacuously.
# Amended v7.0.125 | 2026-08-21 | automation-review (attended) — §19v trust-ladder paragraph: gated-card Accept excluded from the ladder (SES-94, John's Accept 2026-08-21T12:51Z; Reverse-on-gated recorded as settled per B35)

> Locked decisions are marked **[LOCKED]**. Do not change without explicit product approval.
> This document supersedes all prior architecture notes.

---

## Section Index (added 2026-08-01, SES-68 — read only the governing section, not the whole file)

Document order, not numeric order — §17/§18 sit between §19n and §19o. Sub-headings are indented
under their governing section. Nothing below this index was edited when it was added.

- **§0.** The Product Pitch [LOCKED]
- **§0b.** The DEEP / BENCH Model [LOCKED]
- **§1.** The Platform Architecture — 5 Layers + Cross-Cutting Concerns [LOCKED, rewritten 2026-07-17]
  - Product Focus Area / Screen
  - Platform
  - Data Model
  - Platform Services
  - Scaffold
  - Harness
  - Loop
  - Functional Objectives (cross-cutting, not a layer)
- **§1a.** Agent Capability Services — Detail
- **§2.** The Platform Model [LOCKED — Vocabulary + Structure]
  - Vocabulary
  - The Hierarchy
  - The Three Visions
  - Six Skill Types
  - Technical Services
  - Skills — Universal Properties
  - Capabilities
  - Competencies and Agents
  - Deliverables
  - Key Rules [LOCKED]
  - DB Architecture — Current State
- **§3.** Identity / Persona Replication Capability
  - Three Training Material Types
- **§4.** Per-Agent LLM Assignment + BYOK [LOCKED — Design Target]
- **§5.** The Service Adapter Layer [LOCKED]
- **§6.** Frontend / Backend Distribution [LOCKED]
- **§7.** Repos and Branch Strategy [LOCKED]
- **§8.** Routing
- **§9.** Database — Current + Target State
  - Current tables
  - Target state — S-INFRA-01 (do not build yet, design toward)
- **§10.** Auth [LOCKED]
- **§11.** External Services
- **§12.** AI Call Rules [LOCKED]
  - Capability Badge Rule [LOCKED]
- **§13.** Session Seam Line Rules [LOCKED]
- **§14.** Agent Configuration Model [LOCKED]
- **§15.** Step State Architecture [LOCKED]
  - Step Color Coding [LOCKED]
- **§16.** NIGP Migration Plan (S-MIGRATE-01)
- **§19.** Agent Collaboration Model — Prompt Architect + Display Specialists [LOCKED S-PM-08-design 2026-06-23]
  - The Founding Principle of the Prompt Service (NEVER VIOLATE)
  - Dan Bingham — AI Prompt Strategist (PS-01)
  - Content Specialists vs. Display Specialists
  - agents Table in Supabase
- **§19b.** The Generic Capability Executor [LOCKED S-APPLE-03-design 2026-07-01]
- **§19c.** The Library / Data Room Model [LOCKED S-LIBRARIAN-03-design 2026-07-02]
- **§19d.** The Agent Loop — True Agentic Orchestration [LOCKED `S-ARCH-AGENT-LOOP-01-design`, v6.0.0, 2026-07-02]
- **§19e.** Resource Ownership Brokers [LOCKED `S-ARCH-AGENT-LOOP-02-design`, 2026-07-02]
- **§19f.** The Reasoning Layer [LOCKED `S-ARCH-REASONING-LAYER-01-design`, 2026-07-03]
- **§19g.** The Generic Visualization Layer [LOCKED `S-ARCH-VIZ-01-design`, 2026-07-06]
- **§19h.** Live Agent-Orchestration Visibility [LOCKED `S-MI-42`, 2026-07-09]
- **§19i.** AI Pattern Tracking — The Three-Layer Model [LOCKED, rewritten 2026-07-21, supersedes the Four-Source Trust Model below]
  - Layer A — Call Facts (write-time, generic, no pattern names)
  - Layer B — Classification Rules (versioned, evaluated at read time, re-derivable without a backfill)
  - Layer C — Pattern Vocabulary (citation-governed, answers questions (1)-(3) above)
  - Layer C — Self-Maintenance Mechanism [added 2026-07-21, `design-ai-35-0721`]
  - Archived — Four-Source Trust Model [superseded 2026-07-21 by the Three-Layer Model above — kept for history, not current]
- **§19j.** Deliberately-Empty Findings — "I checked and found nothing" [discovery `design-chi-65-0723`, 2026-07-23 — NOT LOCKED, two open questions below]
  - The gap
  - Decided
  - Open — not decided, do not build against either
  - The screen holds no content policy [decided 2026-07-23 — supersedes this session's own earlier fallback proposal]
  - Scope for the next (coding) session
  - Why a reviewer is second, not first
  - Fault classification (`HAR-15`, 2026-07-28)
- **§19k.** AI Pattern Tracking — The Runtime Signature Model [discovery `design-log-38-0724`, 2026-07-24]
  - The signature
  - Storage — snapshot the values, derive the name
  - The Log Displayer — a plain view, generic match, no per-pattern code
  - Self-maintenance trigger
  - What this eliminates
  - Build breakdown (each its own kickoff-gated coding session; run in parallel where deps allow)
  - Signature field order [locked `design-log-64-0724` (LOG-64 POC), 2026-07-24]
  - LOG-65 POC 2 outcomes — anomaly gate + criteria shape [locked `design-log-65-0724`, 2026-07-24/25]
  - Signature field value vocabulary [LOG-52, sourced from the Log Writer's emit contract, not from log sampling]
  - Locked constraints (also in `.claude/rules/ai-pattern-signature.md`)
  - Rename/supersede path (`LOG-51`) [shipped v6.3.178 — closes §19l seal condition 2's rename half]
- **§19l.** AI Pattern Tracking — Chief-Architect Review Verdict & Approved Completion Scopes [discovery `log-52-0727`, 2026-07-28 — John approved all four scopes verbatim]
- **§19m.** Platform Services Directory — Service vs. Capability [discovery `ai-audit-screen-0727`, 2026-07-28]
- **§19n.** CHI Journey Steps & Single Vocabulary [discovery `ui-updates-0727`, 2026-07-28]
- **§17.** v4 Preservation [LOCKED]
- **§18.** Archived — Prior Models (superseded by Section 2)
  - 18a — Agent Profile Model / Three Competencies (superseded 2026-06-18)
  - 18b — Capability Spectrum Model (superseded 2026-06-15)
- **§19o.** End-to-End Reliability — Failure Compounding & the Transient-Recovery Constraint [discovery `chi-e2e-design`, 2026-07-28]
- **§19p.** Hop-Event Span Identity — Identity Travels With the Event [discovery `michelle-patterns`, 2026-07-28]
- **§19q.** Run Assembly Feed — Content Travels With the Event [discovery `design-list-arch-0802`, 2026-08-02]
- **§19r.** Deliverable Build View — Watching the Answer Get Built [discovery `design-build-view-0803`, 2026-08-03]
- **§19s.** Assembly Content Contract — Agent-Narrated Build [design `design-lav-25`, John, 2026-08-04]
- **§19t.** IP Access Gate — Live-Site Cost Protection [design `design-ip-security`, John, 2026-08-08]
- **§19u.** The Recruiter — Agent-Built Agents & Persona Intake [discovery `design-agent-readiness`, John, 2026-08-11]
- **§19v.** The Self-Building Platform — Autonomous Development Governance [discovery `design-selfbuilding-0819`, John, 2026-08-19]
- **§19w.** Agent Data — What an Agent Carries, What the Page Shows, What an AI Client Receives [discovery `design-agent-fields-1006`, John, 2026-10-06]

---

## 0. The Product Pitch [LOCKED]

> "Your team, without the headcount or loss of domain knowledge."

**Investor / CTO / Chief AI Architect pitch:**
> "DeepBench is the only AI workforce platform where improving agent quality is a training operation, not a software release — because the routing, attribution, and feedback loop are already built into the data model. The same model that governs the product governs the product's own intelligence. It's self-optimizing, the platform scales through training, and work delivered to the customer, not deployment."

**Two audiences simultaneously:**
- **Buyers / agencies** — A production AI workforce platform they can deploy
- **Employers / acquirers** — Live proof that John Leonard can architect and ship production agentic AI systems end-to-end as a non-coder product executive

Design decisions must work for both. When in doubt ask:
*"Does this impress a procurement director AND a VP of Product reviewing John's portfolio?"*

---

## 0b. The DEEP / BENCH Model [LOCKED]

DeepBench's name is its architecture. The product has two sides — each with named components that map directly to the product experience.

```
DEEP                            BENCH
────────────────────────        ──────────────────────
Services                        Agents
Skills                          Deliverables
Capabilities
```

**DEEP — 3 components** — the engine that builds and trains expertise
- **Services** (Technical Services) — the AI Pattern and Deterministic execution engine; how Skills run
- **Skills** — the atomic unit; five types (Identity, Behavior, Knowledge, Intent, Format) configured into Skill Profiles
- **Capabilities** — grouped Skill Profiles packaged into reusable, priceable, MCP-accessible expertise

**BENCH — 2 components** — the workforce you deploy and the work they produce
- **Agents** — Competencies with a persona (name, avatar, role); the named workforce members
- **Deliverables** — the typed, governed, auditable output produced at every level of execution

**The pitch sentence:**
> *"DeepBench has two sides: DEEP — Technical Services, Skills, and Capabilities — the engine that builds and trains expertise; and BENCH — Agents and Deliverables — the workforce you deploy and the work they produce."*

**Why the name works architecturally:**
- DEEP = depth of training, depth of knowledge, depth levels (L1–L4) — the compounding asset
- BENCH = the workforce bench — the agents ready to deploy, the deliverables they produce
- The deeper the DEEP, the more valuable the BENCH

---

## 1. The Platform Architecture — 5 Layers + Cross-Cutting Concerns [LOCKED, rewritten 2026-07-17]

**Rewritten 2026-07-17 (John, live design conversation) — supersedes the prior "Four-Layer Architecture" wholesale, not a rename within it.** The prior version (Layer 1–4: Shared Foundation / Product Modules / Agent Capability Services / Platform Services) predated the platform's real evolution — it had no room for the Loop (agent-to-agent orchestration) or the Data Model as its own layer, and its "Platform Services" layer meant something different (Auth/multi-tenancy/security) than what "Platform Services" means below. Two docs describing the same system differently was itself a source of sessions re-deriving or contradicting already-settled architecture — this section is the reconciled replacement.

DeepBench is organized into 5 layers, stacked by real dependency (each layer calls only the one directly below it), plus a set of cross-cutting concerns that intersect every layer rather than sitting at one level of the stack — forcing them into the stack would misrepresent what they are (see Functional Objectives below).

```
┌─────────────────────────────────────────────────────────┐
│  Product Focus Area / Screen                               │
│  HITL-facing dashboards, one per domain of work:            │
│  Channel Intelligence · Project Management · Bench · ...      │
├─────────────────────────────────────────────────────────┤
│  Platform                                                     │
│  The whole system many agents run on:                          │
│    Data Model — Competency · Library · Reasoning                 │
│    Platform Services — logging/AI Audit, knowledge-flow            │
│      plumbing, generic display code                                  │
│    Scaffold — what one agent is given, once, before it starts          │
│    Harness — one agent's operating system for a single turn              │
└─────────────────────────────────────────────────────────┘

Loop — cross-cutting, not a nested layer: how work repeats through
Scaffold + Harness until a gate passes.

Also cross-cutting, not a layer — intersects everything, not yet built
into any of it: Functional Objectives (multi-tenancy, security, revenue/
monetization, MCP exposure).
```

### Product Focus Area / Screen
**(Renamed 2026-07-17 — was briefly "Environment," fully retired the same day; kept appearing as a compound "Environment — Product Focus Area" heading in the initial rewrite by oversight, which a later session legitimately picked up and used. Product Focus Area is the layer name, full stop, matching the single-term pattern of every other layer below.)** The HITL-facing dashboards, one per domain of work. `docs/SCREEN-INVENTORY.md` is the authoritative, current list of Product Focus Areas and their Screens (Channel Intelligence, Project Management, Bench, Spend Analysis, Home, Platform overlays) — read it, don't rely on a list here going stale the way the old Layer 2 did (it named only 2 modules long after the real count grew past 9). A new Product Focus Area can be added without changing any layer below it.

### Platform

**Platform — added 2026-07-17/18 (`SES-001`), adopted from an external source (Weave Intelligence) on John's explicit direction — DeepBench's `§1` previously had no explicit "Platform" entry, only its parts.** The whole system many agents run on. Contains four things, each detailed in its own section: **Data Model** (below — the persistent knowledge/identity substrate: Competency, Library, Reasoning), **Platform Services** (below — shared infrastructure: logging/AI Audit, knowledge-flow plumbing, generic display code), **Scaffold**, and **Harness** (both below). **Loop is not a fifth contained part** — it's cross-cutting, describing how work repeats through Scaffold and Harness (see the diagram above, and Loop's own entry at the end of this list).

Two pieces of the source's own model don't yet have a checked DeepBench equivalent — flagged honestly rather than force-fit: **Tooling** (per-domain external integrations, e.g. Salesforce/GitHub) has no confirmed match in DeepBench today; **Path Specs** (the source's probabilistic/deterministic/hybrid execution-rule distinction) — Skill Profile data is the closest analog, but that specific distinction hasn't been checked against it.

**`runCapability()` (`execute.js`) is the concrete code behind "Platform instantiates one task"** — found during the `SES-001` stress test, worth naming explicitly. It builds Scaffold, sets up the shared time budget and tracing that Loop and Platform Services' Observability both depend on, then hands off to Loop — wrapped in a durable failure safety net (`persistFailureAndRethrow()`): any failure anywhere in the whole chain gets recorded (to the same `durable_hops` table the checkpoint mechanism uses) before the error propagates to the caller. This failure-recording is Platform's own resilience concern, not a content-quality gate (Evaluation's job) and not Loop's continue/stop/checkpoint decision.

### Data Model
Three structurally-separate entities, each answering a different question about an agent's expertise, world knowledge, or judgment. Two are independently RAG-backed (real `embedding` columns); Competency combines a non-RAG structured model with one RAG-backed table.

- **Competency** — the product term for how well an agent can perform, built from the data layer below: the structured Skill/Capability/Agent model (`skill_profiles`, `capabilities`, `agent_capability_assignments`, `skill_types`, `capability_skill_profiles`, `agent_configs` — not itself RAG) plus `knowledge_entries` (an agent's own personal training corpus, RAG-backed, populated via the Teach flow). Example, John's own: an NIGP spend-consultant agent's competency is both its assigned Skills/Capabilities *and* its own uploaded training documents that make it certified — together, not separately. **Same concept as §2's "Competency"** (a Capability-set held by an entity, the same real-time construct as an Agent without a persona) — §2 describes what Competency *is* at the product/runtime level; this entry describes what it's *built from* at the data level. Competency is also the platform's core intellectual-property/monetization unit (John, 2026-07-17) — see Functional Objectives below for the not-yet-built revenue-model layer this eventually plugs into.
- **Library** — `the_library`. Business/company data (Data Room model). §19c.
- **Reasoning** — `the_reasoning`. An agent's own opinion/judgment about Library content — "it becomes the company's culture" (John, §19f). §19f.

### Platform Services
Shared foundational utilities that Scaffold, Harness, and other layers call into — not agent-specific, not orchestration, just shared infrastructure. **Corrected 2026-07-20 (`SES-001` coherence pass) — this used to say "Harness," stale since the Scaffold/Harness split.** `db-assembly.js`/`ai-enrichment.js` genuinely blend with Platform Services at the edges by design (they're simultaneously Scaffold's own construction code *and* callers of Platform Services' knowledge-flow plumbing/display code) — don't force a single bucket where a piece of code spans both.

Files (from the prior Layer 1 — Shared Foundation, folded in here as this layer's foundational component): `src/tokens.js`, `src/data/agents.js`, `src/lib/supabase.js`, `src/config.js`

Three known components:
- **Shared display/utility code** — cross-screen UI logic (data uploads, timing helpers, etc.)
- **Logging / AI Audit** — the centralized `ai_activity_log` write path. See "AI Audit" below and §19i (AI Pattern Detection) for the full detection model.
- **Knowledge-flow plumbing** — the generic retrieval pipeline any capability uses to pull Data Model content into a prompt (`lib/search-harness.js`).

**AI Audit — consolidated summary (added 2026-07-17, first worked example of this section's format; more Product Focus Areas/Layers get this same treatment over time, see `SES-001`).**

Storage: one central table, `ai_activity_log`. Write path: `api/prompt/request-receivable.js`, assembled every capability's call flows through — never duplicated per capability. Catalog: `SERVICE_CATALOG` stays in `shared/ai-patterns.js`; `PATTERN_CATALOG`'s governance half (citation, maturity, review date) is moving to a real Supabase table — see §19i, rewritten 2026-07-21. Pattern tracking is now a three-layer model (real call facts, captured generically → versioned classification rules, evaluated at read time → a citation-governed vocabulary) — this supersedes the prior four-source write-time model. Full detail, not repeated here: §19i.

**Pattern naming — important scope note:** the platform works with the full breadth of real, industry-recognized AI patterns (RAG, ReAct, Tool Use, Reflection, LLM-as-Judge, Chain-of-Verification, and any other genuine pattern, present or future) — the specific patterns currently detected and listed in §19i's status table are examples of what's implemented today, not a fixed or exhaustive catalog. Do not treat any particular named list as the permanent standard.

Presented in 3 places, each showing a different slice of the same central data — not 3 copies:
1. **AI Audit screen** (`AIActivityPanel.jsx`, Platform overlay) — global view, all agents/capabilities, 5 internal sections (By Service/Pattern/Deterministic/LLM/Agent — `docs/AI-SERVICES.md` §6).
2. **Channel Intelligence's Agent Routing drawer** — per-hop delegation/routing events for the current conversation only.
3. **Channel Intelligence's Agents drawer** — per-agent pattern/latency rollup for the current conversation (`MI-72`'s real per-pattern breakdown).

**Known landmine, not part of AI Audit itself — don't conflate:** Channel Intelligence has a *fourth*, adjacent drawer, "Agent Reasoning," which also shows a "patterns" count — but sourced from `the_reasoning` (case-based-reasoning row count), a completely different table and concept. Same word, unrelated meaning, sitting next to the real AI Audit drawers in the same panel. This exact confusion is the open bug `CHI-15` exists to fix.

### Scaffold
What one agent is given, once, before its work starts. Confirmed in code: `assemblePrompt()` (`db-assembly.js`) builds the system prompt from the agent's Competency — its structured Skill Profile half (traits like `can_request_help`, `delegation_required`) and, since `v7.0.774` (`DAT-004`), what a user taught the agent: `assemblePrompt()` adds one `taught` section from `lib/read-taught.js`. `enrichPrompt()` (`ai-enrichment.js`) pulls RAG context from Data Model's Library and Reasoning tables, via Platform Services' knowledge-flow plumbing (`lib/search-harness.js`), and runs its own pre-planning step — a real, separate Anthropic call, on every invocation, uncached today. `conversationHistory` (`execute.js`) is what accumulates as memory across a task's turns. Built once, handed to Harness, which runs on it repeatedly.

**Both halves of Competency feed Scaffold (`DAT-004`, `v7.0.774`, slice 1).** Competency (`§2`) is two halves: the structured Skill Profile model *plus* `knowledge_entries` (an agent's own personal training, populated via the Training tab). `assemblePrompt()` reads the agent's own active rows through `readTaught()` (`lib/read-taught.js`, the same reader the MCP knowledge bundle uses, `AGT-342`) and renders one `taught` section at order 3.5: every user-taught item (`source = 'user'`) at or under 12,000 characters is in every prompt under the taught framing; a longer one is named by title only; what the agent recorded for itself (`source = 'agent'`) is not in the section and stays on `queryRAG()` similarity search. An agent with no user-taught rows assembles exactly as before. John's rule, 2026-10-03: a typed note and an uploaded file are treated the same, and everything a user taught is always given, size being the only exception (`docs/design/agent-training-reading-side.md`). **Pieces (`AGT-354`, `v7.0.1077`):** an item over 12,000 characters is also stored as overlapping 4,000-character pieces in `knowledge_entry_pieces`, each with its own embedding (`lib/knowledge-write.js` `writePieces()`, on a save and on an edit). `queryRAG()` calls `match_knowledge_pieces`, which returns the matching piece and never the whole item; an item with no pieces is matched on its own embedding and returned as its first 12,000 characters. When the prompt already carries the taught section, the executor's search leaves that agent's always-given items out, so none appears twice. **Still open on `DAT-004` (slice 2):** the executor does not yet search a longer item for every agent when it is relevant — pieces now exist, so that no longer waits on them. `§19f`'s note that `knowledge_entries`/`queryRAG()` are not yet ported onto the shared retrieval pipeline is unchanged (`AA-105`).

**"REFLECT" isn't the industry Reflection pattern — worth being precise, since the name collision is real.** It drafts a numbered execution plan (Haiku, given the agent's identity/knowledge/task) and splices that plan straight into the assembled system prompt — a pre-planning step, not the industry Reflection pattern (an agent critiquing/revising its own *prior output*, Reflexion/Self-Refine style). It still belongs in Scaffold — its output literally becomes part of what the agent is given before it starts — but the name is misleading against the established industry term. Same shape as the existing `CHI-15` "Agent Reasoning drawer vs. AI Audit" naming collision already on record.

### Harness
One agent's operating system for a single turn. Three sub-parts:
- **Equipment** — what the agent is capable with this turn, and resolving a target when it's used. `REQUEST_HELP_TOOL`/`DELEGATE_TO_AGENT_TOOL` (`request-receivable.js`) are the two fixed tool definitions every scaffolded agent is given; `resolveCapabilityHolder()` (`execute.js`) does the live resolution when one gets used (e.g. finding whoever holds `project-manager`). Named "Equipment," not "Capability" or "Access" — both collide with `§2`'s reserved vocabulary (Capability/Seniority, and permissions like `uber_access`/`data_room_access`). A third trait in the same family as `can_request_help`/`enable_web_search` — `enable_parallel_tool_use` (`LOO-28`, v7.0.13) — permits the model to emit several of these same harness-tool calls in one turn (native Anthropic parallel tool use); it adds no new tool, changes no tool definition, and is dormant until an Intent Skill Profile opts in.
- **Execution** — calling the model, carrying out its decision. `callModel()` (`request-receivable.js`) sends the call (retrying up to 2 additional times — 3 total attempts, escalating backoff — on a transient Anthropic failure: `429/500/502/503/529`; a non-transient error like a `400` still fails immediately, no retry — via `postToAnthropicWithRetry()`) and parses the response (tool call vs. final answer); `dispatchDelegation()` (`execute.js`) executes a tool call. Since `HAR-15` (2026-07-28) that same throw site also *records* its classification verdict on the thrown error — `failureClass`/`faultCode`/`upstreamStatus` — for downstream consumers; retry behavior itself is unchanged (see §19j, "Fault classification").
- **Evaluation** — gates and judgment, two different kinds. **Per-capability, data-declared rules**, authored in Scaffold and checked here: a real, separate post-generation Haiku call (`request-receivable.js`, "STEP 2: Guardrails") checks the output against the capability's declared `must`/`must_not` rules and sets `guardrails_passed` (fails open on error, not closed); the `requires_human_confirmation` pause; `quality-gate.js` — a real, existing capability (`§19b`'s migration notes), not independently inspected this session. **Platform-wide, hardcoded rules**, uniform for every capability, never data-configurable: the loop depth cap (`MAX_LOOP_DEPTH = 5`) — physically checked inside the `runLoop()` function (`execute.js`), but conceptually Evaluation's rule, not a judgment Loop makes on its own.

Harness consumes the Scaffold built above it; it doesn't build one of its own. No agent is named in this mechanism by identity — every resolution above happens live, by capability, never hardcoded (Rule #1, `§19d`/`§19e`).

Files: `api/capabilities/execute.js`, `api/prompt/db-assembly.js`, `api/prompt/ai-enrichment.js`, `api/prompt/request-receivable.js`

Capability routes (what runs through the Harness) are detailed in §1a below, not repeated here. Full mechanism detail, not repeated here: §19d, §19e, §19h (Live Agent-Orchestration Visibility — the `_onEvent` mechanism threaded through the same `runLoop()`/`runCapability()`/`resumeCapability()`/`resolveAccept()` functions described above, by function name, not yet by this section's vocabulary).

### Loop

**Loop — consolidated summary (added 2026-07-17, `SES-001`).**

**Not a nested layer — cross-cutting**, same shape as Functional Objectives (below): it intersects Scaffold and Harness rather than sitting as a box beside them. Confirmed in code: `runLoop()`'s `for` loop (`api/capabilities/execute.js`).

Loop calls Harness once per turn and decides, based on what comes back, whether to call it again. Scaffold assembles the agent's starting point, once. Then, each turn: the model reasons and decides what to do (Harness's Execution carries that out); if it calls a tool, Harness's Equipment resolves who or what it points to; Harness's Evaluation checks its gates — guardrails, `is_final`, `requires_human_confirmation`, and the hardcoded depth cap (`MAX_LOOP_DEPTH = 5`). **Loop makes no judgment of its own** — it just reads Evaluation's verdict and either stops (a gate passed, or the depth cap was hit) or feeds the result back into memory and calls Harness again.

**A third outcome, added 2026-07-20 (`SES-001` stress test) — Loop can also pause and checkpoint, not just stop or continue.** Before every turn, Loop checks whether there's enough time budget left (`getHopBudgetReserveMs()` against the remaining deadline) — a decision it makes itself, using historical latency data from `ai_activity_log` (the same table Platform Services' Observability writes on every turn), not anything Harness reports. If there isn't enough budget, Loop pauses: persists its state (`checkpointAndReturn()` — `conversationHistory`, hop count, any pending delegation) to a `durable_hops` row and returns, rather than risking a serverless timeout mid-turn. A later, separate invocation (`resumeCapability()`) picks it back up exactly where it left off. So Loop has three outcomes per turn: stop, continue, or checkpoint.

**Parallel dispatch, added 2026-07-31 (`LOO-28`, v7.0.13) — a turn's dispatch is no longer necessarily one delegation.** The per-turn description above stands — Loop still calls Harness once per turn — but when the calling intent carries the `enable_parallel_tool_use` trait, the model may emit several harness-tool calls in that one turn (the published **parallelization** pattern, sectioning/voting variants, carried natively by Anthropic parallel tool use), and Loop dispatches all of them concurrently and folds every result back in one protocol-required user message. Three properties: the fan is **model-judged, never harness-forced** (the model decides per turn whether sub-tasks are independent — §19d's sniff test); hop accounting is **per ask** (a fan of N claims N from the same shared `MAX_LOOP_DEPTH = 5` pool up front — the pool itself bounds the widest fan, no separate width limit; a fan that doesn't fit gets one structural refusal to re-plan, then the existing terminal `depth_exceeded`); and a mid-fan checkpoint persists **per-prong** state (`pending_delegation.fan` — done-with-result / waiting-on-job / not-yet-dispatched, resume drives only unfinished prongs). Trait-gated and dormant: zero Intent Skill Profiles carry it at ship time.

**Resuming after an HITL pause doesn't mean continuing the original loop — structurally different from the checkpoint above.** A human's decision (`resolveAccept()`) never picks the paused agent back up where it left off. Reject or edit just record the resolution, no further execution. Accept does the same unless the capability declares an `on_accept_intent_slug`, in which case it triggers a brand-new, separate capability run for that follow-up intent — a fresh Scaffold+Harness+Loop cycle, not a continuation.

**Industry term:** Agent Loop / ReAct (Yao et al., 2022) — reasoning interleaved with a freely-explored action space, repeated until done. DeepBench's is a real, live instance of the pattern — narrower than full ReAct, but not as narrow as this entry previously claimed. **Corrected 2026-07-20 (`SES-001` stress test):** alongside the two delegation tools (`request_help`, `delegate_to_agent`, gated by `can_request_help`), a third, independently-gated general tool exists — Anthropic's native `web_search` (`enable_web_search` trait, same shape) — live today, not dormant: one real Intent Skill Profile, `ws-news-search-intent`, has it turned on. Its per-turn search count is cappable via the opt-in `web_search_max_uses` trait (positive integer, emitted as `max_uses` on the tool definition; absent = unbounded, today's behavior) — same gate and shape as `enable_web_search` (`HAR-27`). Full history and rationale: `LOO-008` (`FEATURES.md`).

**The gated-tool set, in a form a test can read (`SES-008`, `v7.0.259`).** The paragraph above is
the one that went stale: `web_search`/`HAR-05` shipped as a real third gated tool and this entry
described two for an unknown stretch, until an unrelated stress test caught it. Prose cannot be
diffed against code, so the list also lives here as a table, and
`tests/regression/SES-008-harness-tool-doc-drift.js` **drives the real `buildCallBody()`** through
every combination of the parameters this table names and asserts the emitted tool set matches it.
**Adding or removing a harness tool without editing this table fails that test.** The table names
the `buildCallBody()` parameter as well as the Skill Profile trait deliberately: the test reads the
parameter from *here* and calls the real function with it, so the trait→parameter binding is
asserted rather than hardcoded in the test.

<!-- {{harness-tools}} — machine-read by tests/regression/SES-008-harness-tool-doc-drift.js.
     Do not reformat the table below without running that test. -->

| Tool | Skill Profile trait | `buildCallBody()` parameter | Defined at |
|---|---|---|---|
| `request_help` | `can_request_help` | `canRequestHelp` | `REQUEST_HELP_TOOL`, `api/prompt/request-receivable.js` |
| `delegate_to_agent` | `can_request_help` | `canRequestHelp` | `DELEGATE_TO_AGENT_TOOL`, `api/prompt/request-receivable.js` |
| `web_search` | `enable_web_search` | `enableWebSearch` | Anthropic native `web_search_20250305`, emitted inline in `buildCallBody()` |

<!-- {{/harness-tools}} -->

**Two things this table is not.** It is not the schema tool — that one is derived from the caller's
own `format_contract`, is not a harness tool, and is excluded by the test rather than left to
coincidence. And `enable_parallel_tool_use` (`LOO-28`) is **not** a row here, because it adds no
tool; it permits several calls to the tools above in one turn. The test pins that claim too — the
emitted set must be unchanged when that trait is on.

No agent is named in this mechanism by identity — every resolution happens live, by capability, never hardcoded (Rule #1, §19d/§19e).

Full mechanism detail, not repeated here: §19d (Agent Loop, sniff test, single delegation path), §19e (Resource Ownership Brokers — a distinct, orthogonal concern: *who's allowed to touch a resource*, not *who gets asked*), §19h (Live Agent-Orchestration Visibility — the `_onEvent` mechanism firing at Loop's own dispatch points).

### Functional Objectives (cross-cutting, not a layer)
Requirements that constrain every layer above but aren't themselves one — multi-tenancy, security/auth, revenue model, MCP exposure, monetization. Mostly unbuilt today (stubs only). As each gets built, it's realized as concrete mechanisms distributed across the 5 layers above (e.g. multi-tenancy becomes `tenant_id` scoping in the Data Model plus tenant-aware checks in the Harness) — it does not become its own permanent layer once built.

---

## 1a. Agent Capability Services — Detail
Independent, discrete, deployable capability services. The nucleus of the product; executes through the Harness above.

**Critical rules [LOCKED]:**
- Capabilities are independent of any specific agent
- An agent does not OWN a capability — it holds Seniority to USE one at a certain Level
- Capability routes are named for the capability, never for the agent
  - ❌ Wrong: `api/michelle-plan.js`
  - ✅ Right: `api/capabilities/task-planning.js`
- No UI logic inside capability routes
- Every capability route logs to `ai_activity_log` via `logAICall()` — no exceptions, including deterministic capabilities
- All external service calls go through the adapter layer (see Section 5)
- **[SUPERSEDED 2026-07-01, S-APPLE-03-design — see §19b]** New capabilities are new *data*, not new routes. All capability execution flows through one generic executor (`api/capabilities/execute.js`) — never a hand-rolled route per capability.

**Phase 1 capability routes:**

| Capability | Type | Current route | Target route |
|-----------|------|---------------|-------------|
| Task Planning | AI | `api/plan.js` | `api/capabilities/task-planning.js` |
| Title Generation | AI | `api/title.js` | `api/capabilities/title-generation.js` |
| Agent Routing | AI | inline + `api/rag-query.js` | `api/capabilities/agent-routing.js` |
| RAG Query / Knowledge Retrieval | AI | `api/brief.js` | `api/capabilities/rag-query.js` |
| Chat / Consultative Response | AI | inline in DashboardScreen | `api/capabilities/chat-response.js` |
| Data Analysis | AI + Deterministic | inline in AnalyzerScreen | `api/capabilities/data-analysis.js` |
| Document Extraction | AI | `api/extract.js` | `api/capabilities/document-extraction.js` |
| Web Research / ReAct Loop | AI | Railway `src/agent.js` | Railway only (browser automation) |
| Self-Learning / Knowledge Reinforcement | AI | `api/web-memory.js` | `api/capabilities/knowledge-reinforcement.js` |
| Capability Audit & Cost Tracking | System | `src/hooks/useAIActivity.js` | stays in hooks (client-side aggregation) |
| Identity / Persona Replication | AI | ❌ Not yet built | `api/capabilities/persona-replication.js` |
| DB Assembly | System | `api/agent-run.js` (partial) | `api/prompt/db-assembly.js` |
| AI Enrichment | AI + System | `api/agent-run.js` (partial) | `api/prompt/ai-enrichment.js` |
| Request & Receivable | AI | `api/agent-run.js` (partial) | `api/prompt/request-receivable.js` |
| Procurement Flags | Deterministic | `computeFlags()` inline | `api/capabilities/procurement-flags.js` |
| Vendor Concentration / HHI | Deterministic | `computeVendorConc()` inline | `api/capabilities/vendor-concentration.js` |
| Column Detection / NIGP Lookup | Deterministic | inline in AnalyzerScreen | `api/capabilities/column-detection.js` |

**Deterministic capabilities** have no model, tokens, or cost — but they log execution count and latency to `ai_activity_log` with `ai_type = 'deterministic'`. They do NOT receive the `✦ AI` badge in the UI. This distinction is intentional product positioning. All capabilities — AI and deterministic — are productized services with a usage/cost model.

**Note:** Auth/multi-tenancy/security/API-gateway content (`tenant_id` on every table, `TENANT_ID` constant, stubs only today) previously lived here as "Layer 4 — Platform Services" — moved to **Functional Objectives** above under the rewritten model; "Platform Services" now means the shared-utilities layer, a different concept (see above). Full implementation of these objectives is still v6+ territory.

---

## 2. The Platform Model [LOCKED — Vocabulary + Structure]

> The Platform Model is the core conceptual and data model of DeepBench. Every product feature wraps around this model. All vocabulary defined here is canonical — use it in code comments, UI labels, kickoff docs, and design sessions.
>
> **Rewritten 2026-07-15 (John's explicit correction, `S-ARCH-COMPETENCY-MODEL-design` follow-up):** the prior version of this section (2026-06-18) was wrong and had caused the same misunderstanding roughly 20 times across a month of sessions — it described "Skill" and "Skill Profile" as two separate layers (Skill = generic type, Skill Profile = configured instance), plus an invented "Competency" layer with no table of its own. **Skill is the atomic unit, full stop — there is no separate Skill/Skill Profile split.** Verified directly against the live schema before this rewrite: `skill_profiles` is the one and only table for the atomic unit; `skill_type_slug` is a plain FK into a small tag lookup (`skill_types`); there is no `skills` table and no `competencies` table. This section now states that directly instead of the old 5-layer hierarchy.
>
> **Important:** Skills within each type are listed as examples only. Each Skill type requires a dedicated design and modeling session before any new Skill of that type is built. We can build a single Skill in one sprint without touching anything else in the model.

---

### Vocabulary

| Term | Definition |
|------|-----------|
| **Technical Service** | An AI Pattern or Deterministic engine that executes a Skill. Platform-facing — never user-facing as a concept. |
| **Skill** | The atomic unit of the platform — a configured, ownable, proprietary unit where IP and novel value live. Every Skill carries a `type` tag from a fixed lookup (6 today — see below). Created by users or platform admins. Stored as one row in `skill_profiles`; "Skill" and "Skill Profile" are the same thing — do not treat them as two layers. |
| **Capability** | A grouped set of Skills with its own Profile. Novel and configurable. Many-to-many with Skill (a Skill can belong to multiple Capabilities; a Capability groups multiple Skills). |
| **Competency** | The same real-time construct as an Agent, named without a persona — not a stored row of its own. A Capability-set that hasn't been given a persona is a sellable, MCP-accessible Competency; give it a name/avatar/role/quip and it's an Agent. **This is the product/runtime view; §1's "Data Model — Competency" describes the same concept from the data layer it's built from (the Skill/Capability model plus `knowledge_entries`).** |
| **Agent** | A Competency with a persona — name, avatar, role, quip. The human-facing workforce member. Many-to-many with Capability (an Agent can hold multiple Capabilities; a Capability can be assigned to multiple Agents). |
| **Work Order** | The unit of work assigned to an Agent/Competency. Contains Steps. |
| **Step** | A discrete unit of execution within a Work Order. May consume prior Deliverables as input context. |
| **Deliverable** | An output object produced when a Skill, Capability, Step, or Work Order completes execution. First-class entity. |
| **Deliverable Handoff** | A Step property declaring which prior Deliverable(s) it consumes as input context. |
| **Profile** | The configured state of any entity — Skill, Capability, or Agent. |
| **Level** | Depth and quality grade of a Skill. L1–L4. Determines quality, pricing, and routing. |
| **Grade** | The act of assessing and assigning a Level to a Skill. |
| **Seniority** | Authorizing an Agent to use a Skill or Capability at a specific Level. |
| **Model Score** | Rolled-up score across all Skill Levels held by an Agent/Competency. |

> **Reserved term:** "Assignment" means work assigned to an Agent/Competency — a Work Order or Step. Never use it to describe Seniority or Skill authorization.

---

### The Hierarchy

```
Technical Services  — AI Patterns + Deterministic (platform-facing execution engine)
  ↓ execute
Skills              — the atomic unit; each tagged with one of 6 types (see below);
                       where proprietary IP and novel value live
  ↕ many-to-many (capability_skill_profiles)
Capabilities        — grouped sets of Skills, with their own Profile
  ↕ many-to-many (agent_capability_assignments)
Agents              — a Capability-set + persona (name, avatar, role, quip);
                       without a persona, the same construct is a sellable Competency
  ↓ execute against
Work Orders         — with Steps that may consume prior Deliverables as input
  ↓ produce
Deliverables        — output objects attributed to the producing Agent/Competency
```

Two many-to-many joins, three real layers. No separate "Skill Profile" layer above Skill, no separate "Competency" table above Agent.

**Baseline behavior:** An Agent with no assigned Skills still produces output — operating at L1 (General) using generic LLM. The platform model enriches quality and routing precision but never blocks execution. Agents grow into their Capabilities one sprint at a time.

---

### The Three Visions

| Audience | Vision |
|----------|--------|
| **Human** | Load your Skills, configure your Capabilities, and be recreated as an Agent — your knowledge, behavior, and identity preserved and operational. |
| **Machine** | An LLM assembles Skills and Capabilities at runtime to execute any Work Order or Step without human configuration at call time. |
| **Technical** | Every Skill, Capability, and Agent is configurable, measurable, sharable, revenue-generating, and MCP-accessible at every level of the hierarchy. |

---

### Six Skill Types

Skills are the atomic unit of the platform. Six types are defined today. New Skill types can always be added without changing existing ones.

| Skill Type | What it captures | Example Skills |
|-----------|-----------------|----------------------|
| **Identity** | Who the agent is — mindset, philosophy, personality, ethics | Philosophy, Autonomy, Skeptic Level, Temporal Stance, Epistemology |
| **Behavior** | How the agent thinks and communicates — style, reasoning, tone | Behavioral Style, Collaboration Role, Learning Stance, Peter Principle |
| **Knowledge** | Domain and industry-specific background — terminology, risks, signals, and patterns | NIGP Domain Knowledge, Legal Procurement Expertise, Austin FY2025 Data |
| **Intent** | What type of cognitive work the agent performs | Analysis Report, Research Findings, Review Feedback, Draft Document, Monitor & Alert |
| **Format** | What output structures the agent produces | HTML Strategy Brief, Executive Brief, NIGP Dashboard, Structured Report |
| **Guardrails** | Must / must-not rules the agent operates under | Must cite sources, Must not disclose competitor data |

Each Skill type can have unlimited Skills tagged with it — created by users or platform admins. A Skill is where novel, proprietary value lives.

---

### Technical Services

Technical Services are the platform-facing execution engine. They are never user-facing as a concept — users configure Skill Profiles, not Technical Services directly. However, Technical Services are visible in the AI Audit screen for cost tracking, governance, and transparency.

**Two categories:**

| Category | Examples | Badge |
|----------|---------|-------|
| **AI Pattern Services** | RAG, Tool Use, Streaming, Structured Output, ReAct, Embeddings, Prompt Chaining, Reflection, Browser Automation, HITL | ✦ AI |
| **Deterministic Services** | Flag Computation, HHI / Vendor Concentration, Column Detection, NIGP Lookup | No badge |

A Skill Profile declares which Technical Service(s) execute it. A Knowledge Skill Profile may use RAG + Embeddings. A Format Skill Profile may use Structured Output. A Deterministic Skill Profile uses a Deterministic Service with no LLM cost.

The `✦ AI` badge appears on every UI element where an AI Pattern Service executes. Deterministic Services do not receive the badge — this distinction is intentional product positioning.

Full Technical Services catalog: `docs/AI-SERVICES.md`

---

### Skills — Universal Properties

A Skill is a configured, ownable unit — the atomic unit where proprietary value and IP are created and stored. Stored as one row in `skill_profiles`.

**Universal properties — apply to every Skill regardless of type:**

| Property | Description | Values |
|----------|-------------|--------|
| **Level** | Depth and quality grade | L1 General · L2 Trained · L3 Expert · L4 Proprietary |
| **Availability** | Who can access this Skill | Public · Private |
| **Exclusivity** | How many Agents share this Skill | Shared · Exclusive |
| **Pricing** | Cost to access or use | Free · Priced ($/use) |
| **Trainability** | Can this Skill be improved | Trainable · Supervised · Locked |
| **Confidence** | Calibration level of output | *(scale TBD in design session)* |
| **LLM Provider** | Which AI provider executes this Skill | Anthropic · OpenAI · *(future: others)* |
| **LLM Model** | Specific model assigned | Haiku · Sonnet · GPT-4o · *(future: others)* |
| **Max Tokens** | Token budget ceiling for this Skill's LLM call | Integer — e.g. 1200 · 4000 · 8000 |
| **API Key Source** | Who provides the API key | Platform · BYOK |
| **Execution Type** | Technical Service category | AI (+ which pattern) · Deterministic |

---

### Capabilities

A Capability is a grouped set of Skills with its own Profile. Capabilities are novel and configurable — created by users or platform admins. Many-to-many with Skill: a Skill can belong to more than one Capability.

**Rules [LOCKED]:**
- A Capability is independent of any specific Agent
- An Agent does not OWN a Capability — it holds Seniority to USE one at a specific Level
- A Capability can be packaged and sold via MCP without being wrapped in an Agent
- New Capabilities are additive — never modify an existing Capability to serve a new purpose
- Capability routes are named for the capability, never for the agent

---

### Competencies and Agents

A Competency is a Capability-set — one or more Capabilities held by the same entity. It can be packaged and exposed with or without a persona; it is not a stored row of its own, it's the same real-time construct as an Agent, viewed without the persona layer.

**Agent = a Competency with a persona.**

| Type | Has persona | Example |
|------|-------------|---------|
| **Agent** | Yes — name, avatar, role, quip | Chloe Okafor (JR-01), Mike Alvarez (SR-02) |
| **Standalone Competency** | No | NIGP Analysis Capability exposed via MCP directly |

An Agent does not own its Skills or Capabilities — it holds Seniority in them at specific Levels. Two Agents can hold Seniority in the same Skill at different Levels. Many-to-many with Capability: an Agent can hold multiple Capabilities; a Capability can be assigned to multiple Agents.

---

### Deliverables

A Deliverable is an output object produced when any level of the hierarchy executes. Deliverables are first-class entities — stored, reviewable, approvable, shareable, and sellable independently.

**Four Deliverable types:**

| Type | When produced | Example |
|------|---------------|---------|
| **Skill Deliverable** | A single Skill executes | RAG retrieval result, extracted document summary |
| **Capability Deliverable** | A Capability completes | NIGP Analysis output |
| **Step Deliverable** | A Work Order Step completes | Vendor concentration report (intermediate) |
| **Work Order Deliverable** | The full Work Order completes | Assembled executive brief (final) |

**Deliverable Handoff:** A Step may declare which prior Deliverable(s) it consumes as input context via a `consumes: [deliverable_id]` property. This enables multi-agent workflows where one Agent/Competency's output becomes another's input.

**Attribution:** Every Deliverable is attributed to the Agent/Competency that produced it — which may be an Agent (persona-bearing) or a standalone Competency (no persona). Attribution field: `competency_id`.

**Status lifecycle:** draft → approved → change_requested → resolved

---

### Key Rules [LOCKED]

1. **Skills are the atomic unit.** Everything else is composition — Capabilities group Skills, Agents/Competencies hold Capabilities. No separate "Skill Profile" layer above Skill.
2. **Skills are where IP lives.** A Skill's `type` is just a tag (6 today). The Skill itself is proprietary, configurable, and revenue-generating.
3. **Technical Services are platform-facing.** Users configure Skills, not Technical Services. Technical Services are visible only in the AI Audit screen for transparency and governance.
4. **Capabilities are shared resources.** Built once, assigned to many Agents at different Levels via Seniority — many-to-many, not 1-to-many.
5. **Agents hold Seniority, not ownership.** An Agent does not own a Skill or Capability — it is authorized to use one at a specific Level.
6. **Agent = Competency with persona.** A Competency without a persona is a valid, sellable, MCP-accessible product — same construct, no separate table.
7. **Every level can produce a Deliverable.** A Skill, Capability, Step, or Work Order can produce a Deliverable. No level is output-less by definition.
8. **Deliverables are attributed to Agents/Competencies.** An Agent is a Competency with a persona — same attribution field either way.
9. **Baseline is always L1.** An Agent/Competency with no assigned Skills still executes using generic LLM. The model enriches; it never blocks.
10. **Grade is the verb; Level is the noun.** Levels roll up to Capability Levels, which roll up to the Agent/Competency's Model Score.
11. **"Assignment" means work.** Never use it for Seniority or Skill authorization. Assignment = Work Order or Step assigned to an Agent/Competency.
12. **Model Score is always derived.** Never hardcoded. Always rolled up from actual assigned Skill Levels.

---

### DB Architecture — Current State
**[CORRECTED 2026-07-01, S-APPLE-02a-design; prose corrected again 2026-07-15 — see rewrite note at the top of this section]** `skill_types` (6 rows, `guardrails` included), `skill_profiles` (the Skill rows — the atomic unit, not a separate "instance" layer), `capabilities` (read the live table for the roster; no count is copied here), `capability_skill_profiles` (the Skill↔Capability join), and `agent_capability_assignments` (the Capability↔Agent join) are all live in Supabase today and already wired into `api/prompt/db-assembly.js`'s `assemblePrompt()`. What remains gated behind S-INFRA-01 is only the items explicitly listed in Section 4 (per-Skill LLM/BYOK superadmin config) and the `skill_profile_slug` scoping columns on `agent_configs`/`knowledge_entries` (Section 9) that turn the Library into per-division Data Rooms. The two tables below are live now — new Capabilities and Skills can be created against them without waiting for S-INFRA-01.

**Known gap (2026-07-01):** `assemblePrompt()` loads every `skill_profiles` row attached to a `capability_slug` unconditionally — there is no per-call filter when a Capability has more than one Intent-type Skill (e.g. a capability with both a "routing" intent and an "answer" intent would load both into every call). No existing capability has hit this yet; S-APPLE-02b is the first to need it and must add the filter as part of its own scope.

> For the full Skill design guide — Traits, Capabilities assembly, Technical Services invocation,
> domain-agnostic principle, sprint template — see **docs/SKILL-PROFILE-MODEL.md**. **Note (2026-07-15):**
> that doc predates this section's rewrite and still uses "Skill Profile = configured instance of a
> Skill type" framing in places — read it for the Traits/assembly mechanics, which are still accurate,
> but defer to this section for the hierarchy itself.

**Layer 1 — Taxonomy** *(the catalog — rarely changes)*
```sql
-- Global; no tenant scope
skill_types (id, slug, name, description, display_order)

-- tenant_id null = platform-wide; non-null = tenant-private
skill_profiles (
  id, slug, name, description,
  skill_type_slug,
  objective, method, output_desc,
  tone, confidence,
  traits jsonb,
  guardrails jsonb,
  notes,
  technical_services jsonb,   -- AI Patterns — seeded [] until Work Side wired
  llm_provider,               -- 'anthropic' | 'openai' | future: others (default: 'anthropic')
  llm_model,                  -- e.g. 'claude-haiku-4-5-20251001' | 'claude-sonnet-4-6'
  max_tokens int,             -- token budget ceiling for this Skill's LLM call
  api_key_source,             -- 'platform' | 'byok'
  execution_type,
  tenant_id,
  created_at
)

-- tenant_id null = platform-wide; non-null = tenant-private
capabilities (
  id, slug, name, description,
  execution_type,
  tenant_id,
  created_at
)

-- Level lives here (Skill's quality level within a Capability) — NOT on the agent
capability_skill_profiles (
  id, capability_slug, skill_profile_slug,
  level,              -- L1–L4: this Skill's quality level within this Capability
  is_required,
  display_order,
  created_at
)
```

**Layer 2 — Seniority** *(Capability ↔ Agent — many-to-many)*
```sql
-- Agents are assigned to Capabilities — not to individual Skill Profiles
-- Agents inherit level from capability_skill_profiles.level (no per-agent ceiling yet)
agent_capability_assignments (
  id, tenant_id, agent_id,
  capability_slug,    -- FK → capabilities.slug
  created_at
)
```

**Layer 3 — Instances** *(runtime output — what Competencies actually produce)*
```sql
deliverables (
  id, tenant_id, work_order_id, step_id, competency_id,
  skill_profile_slug, type, title,
  content jsonb, format, status,
  level, is_final, version_of,
  consumes jsonb,
  is_public, share_token, price_usd,
  created_at
)
```

---

## 3. Identity / Persona Replication Capability

Replicating a human persona requires two layers. These same two layers apply to all agents — persona replication makes them explicit.

**Layer A — Behavioral (system prompt → Supabase `agent_configs`)**
How the agent thinks. Behavioral Skill Profile — working style, decision patterns, tone.
Stored in Supabase, loaded at every call. Not stored in code or config files.
This is private to the Agent and makes it unique — it is not shared or exposed.

**Layer B — Knowledge (RAG → pgvector → `knowledge_entries`)**
What the agent knows. Knowledge Skill Profile — domain expertise, frameworks, past work, IP.
Retrieved at query time. Deepens with every uploaded document.

**The Library and Data Rooms:** `knowledge_entries` is the storage layer for **the Library** — the platform-wide term for all business-data storage, spanning every tenant. **A Data Room is a scoped subset of the Library** — the documents available to one division or Skill Profile (e.g. Apple's CSO's Data Room). Today nothing enforces that scoping in schema; every Apple agent reads from one shared, undivided collection. The planned mechanism for real Data Room boundaries is the `skill_profile_slug` column landing on `knowledge_entries` in S-INFRA-01 (see Section 2 DB Architecture) — filtering the Library by that column is what will produce a specific division's Data Room.

**Skill Profile depth for Persona Replication:**
- Level 1 — Behavioral Skill Profile loaded (system prompt only, no RAG)
- Level 2 — Trained on person's domain knowledge (Knowledge Skill Profile via RAG documents)
- Level 3 — Self-improving from ongoing work output
- Level 4 — Proprietary IP — private, competitive advantage, chargeable

MD files are valid training documents — same pipeline as PDFs, skip extraction, go straight to chunking and embedding. The Teach screen supports `.md` uploads.

### Three Training Material Types

Not all training material is the same. These types are the inputs that feed Knowledge and Behavior Skill Profiles:

| Type | What it captures | Where it goes | Develops → |
|------|-----------------|---------------|-----------|
| **Knowledge** | Facts, domain expertise, reference material | RAG → pgvector | Knowledge Skill Profile |
| **Behavioral** | How the agent thinks, communicates, prioritizes | System prompt → `agent_configs` | Behavior Skill Profile |
| **Reasoning Pattern** | How decisions were reached — the arc of thinking, not just the conclusion | RAG → pgvector, tagged `training_type = 'reasoning'` | Knowledge Skill Profile (reasoning-tagged) |

Reasoning Pattern material is the most valuable and the hardest to replicate. It teaches an agent to run the same diagnostic process on a new problem — not just recall past answers. A session transcript where a human works from a vague problem to a named architecture is more valuable training than a document stating the architecture conclusion alone.

The Teach screen will support tagging uploaded documents by training type. Reasoning Pattern documents are retrieved at higher weight during complex planning and analysis tasks.

---

## 4. Per-Agent LLM Assignment + BYOK [LOCKED — Design Target]

Each Agent can be assigned a different LLM provider (Anthropic, OpenAI, etc.) at the Skill Profile level.
Users bring their own API keys ("BYOK") for any Agent or Skill Profile.
Two Agents with the same Skill Profile but different LLMs produce results whose differences are measurable — the gap is unknown until tested.

**If the user does not bring their own key:** Roadmap Venture provides API access at a margin — a direct revenue line on top of capability pricing.

**Future superadmin + user-facing config:**
- Superadmin backend: configurable LLM model selection per Skill Profile type
- User-facing: when building an Agent with BYOK, user selects their LLM and model

**Implementation: S-INFRA-01** — do not build before that session.
Design all sessions between now and S-INFRA-01 to not contradict this.

**Implications for the adapter layer:**
- Routes by vendor AND by which tenant's key to use
- New `tenant_api_keys` table stores tenant-owned keys (encrypted)
- Platform does not require Roadmap Venture's keys for production tenant use

---

## 5. The Service Adapter Layer [LOCKED]

All external service calls go through a thin adapter layer.
No direct vendor API calls inside capability routes.
Any vendor becomes a rip-and-replace.
Enterprise requirement: a customer can point any adapter at their own infrastructure.

Vercel is the execution platform for capability routes — it is not an external service and does not need an adapter. The adapters cover external APIs called from within Vercel routes.

```
api/adapters/
  anthropic.js     — wraps all Anthropic API calls
  openai.js        — wraps OpenAI API calls (embeddings today, LLM future)
  supabase.js      — wraps Supabase client (references src/lib/supabase.js)
  railway.js       — wraps Railway SSE calls from frontend to backend

api/lib/
  rag.js           — shared RAG service (embed via OpenAI → vector search via Supabase match_knowledge_pieces RPC, AGT-354)
                     Single source of truth for all RAG retrieval across the platform.
                     Not a Vercel handler — no default export. Imported directly by:
                       api/rag-query.js (handler wrapper)
                       api/agent-run.js (replacing internal HTTP call)
                       api/prompt/ai-enrichment.js
                     Interface: queryRAG({ queryText, agentId, tenantId, matchCount, scope })
                       → { context: string, chunks: Array, matchCount: number }
```

**Rule [LOCKED — S-PM-03-design 2026-06-22]:** No capability route calls `/api/rag-query`
via internal HTTP. All RAG retrieval imports `queryRAG` from `api/lib/rag.js` directly.
`api/rag-query.js` remains as a thin public handler for external/frontend callers only.

Capability routes import from adapters. Never call vendor APIs directly.

---

## 6. Frontend / Backend Distribution [LOCKED]

| Infrastructure | Responsibility |
|---------------|----------------|
| Vercel | ALL React UI + ALL AI/Supabase capability routes |
| Railway | Browser automation capability ONLY (Playwright-based web research and fetch tasks) |

No AI calls in Railway. No Playwright in Vercel. This line is permanent.

**NIGP migration implication:**
NIGP has inline AI calls inside React components — those extract to Vercel capability routes.
NIGP has agent data inline in component files — that moves to Layer 1.
After migration, Railway's scope is defined by the capability it serves (browser automation), not by named agents.

---

## 7. Repos and Branch Strategy [LOCKED]

Two separate GitHub repos — not a monorepo.

| Repo | Tech | Deploy |
|------|------|--------|
| `roadmapventure/deepbench-frontend` | React + Vite | Vercel → `deepbench.roadmapventure.com` |
| `roadmapventure/deepbench-backend` | Node.js + Playwright | Railway |

Branch strategy: `main` = production, `dev` = staging. Commit directly to `dev`.
No feature branches during active development.
**Merge `dev → main` only when John explicitly confirms QA passed.**

---

## 8. Routing

**[UPDATED Apple v5 Redesign 2026-06-30]** `/` now routes to Market Intelligence, not Work dashboard — see `docs/APPLE-AGENT-1-v5-DESIGN.md` §1 and `FEATURES.md` SH-15. Work dashboard moves to an explicit path.

| URL | Screen |
|-----|--------|
| `/` | Market Intelligence (default landing route, after splash) |
| `/work` | Work dashboard |
| `/work/new` | Assign new work |
| `/work/[workOrderId]` | Work Order execution / step detail |
| `/work/[workOrderId]/analyze` | NIGP Analyzer scoped to a Work Order |
| `/work/[workOrderId]/audit` | Capability Audit per-Work Order (S-AI-01) |
| `/bench` | Team roster |
| `/bench/[agentId]` | Personnel file |

---

## 9. Database — Current + Target State

### Current tables

**`tasks`** *(will be renamed `work_orders` in a future session)*
```sql
id, tenant_id, title, agent_id, type, status, priority, due, preview,
csv_path, mapping (jsonb), ai_result (jsonb), has_hitl, steps (jsonb),
created_at, updated_at
```

**`agent_configs`**
`id, agent_id, tenant_id, type, name, text, is_default, is_user_selectable, created_at, updated_at`
Stores Behavioral Skill Profile data (personality layer), output format rules, and guardrails per agent.
This table evolves — in S-INFRA-01 it gains `skill_profile_slug` scoping.

**`knowledge_entries`** — RAG knowledge base (pgvector embeddings). Stores each agent's own personal training/learning content — production since before the Apple track. An item over 12,000 characters also has rows in `knowledge_entry_pieces` (`AGT-354`, `v7.0.1077`: entry id, piece number, text, embedding; removed with the item; no grant to `anon` or `authenticated`). Read and written directly by that agent's own capabilities and by Trainer agents (e.g. Susan Smith's reinforcement pipeline); never brokered, never shared across agents. `agent_training_sessions.knowledge_entry_id` has a live FK into this table.
**[CORRECTED S-LIBRARIAN-03-design 2026-07-02]** The 10 Data Room columns added here by `S-APPLE-01b-design` (`data_type`, `citeable`, `is_baseline`, `supersedes_id`, `confidence`, `override_flag`, `geo`, `program_area`, `partner_id`, `period`) were a modeling mistake — business data was bolted onto the personal-training table instead of getting its own. Moved to `the_Library` (below), along with the 20 `apple-cso-data-room` rows that had accumulated here. This table reverts to its original, still-live shape: `id, title, category, jurisdiction, priority, triggers, content, embedding, status, created_at, tenant_id, agent_id, teaching_note, source, steps_taken`.
**`the_Library`** *(added S-LIBRARIAN-03)* — RAG knowledge base (pgvector embeddings) for business data — never personnel/training content. See §19c for the full access model. Columns: `id, title, category, jurisdiction, priority, triggers, content, embedding, status, created_at, tenant_id, data_room_tag, teaching_note, source, data_type, citeable, is_baseline, supersedes_id, confidence, override_flag, geo, program_area, partner_id, period`. `data_room_tag` partitions the table by Data Room — never an agent's own identity. Rows are never overwritten, only ever inserted — a correction always supersedes via a new row.
**`data_rooms`** *(added S-LIBRARIAN-03)* — registry of valid `data_room_tag` values: `tag` (primary key), `name`, `tenant_id`, `created_at`. Any `data_room_tag` used anywhere (an agent's `data_room_access`, a `the_Library` row) must exist as a row here first.
**`agent_run_log`** — Brent fetch run history.
**`ai_activity_log`** — All capability executions: AI calls (model, tokens, cost, latency) and deterministic calls (execution count, latency, `ai_type = 'deterministic'`). No tokens or cost for deterministic entries. `patterns_used jsonb` column added S-PM-04a — records which AI patterns actually fired on each call (e.g. `["structured-output","tool-use"]`). Frontend routes log via `logAICall()`; `api/prompt/request-receivable.js` logs server-side directly (first server-side logger — required because it has no guaranteed frontend caller).
All tables have `tenant_id`.

**`deliverables`** *(created S-PM-04a)*
```sql
id uuid primary key,
tenant_id text not null,
task_id uuid,                    -- FK → tasks.id (null for MCP callers)
step_id uuid,                    -- FK → tasks.steps jsonb (null until S-DELIVER-04)
agent_id text,                   -- agent who produced this deliverable
skill_profile_slug text,         -- Format Skill Profile that governed output
type text,                       -- 'plan' | 'report' | 'brief' | 'analysis' | 'action' | etc.
title text,                      -- LLM-generated title from response content (max 8 words)
content jsonb,                   -- parsed response: structured object, html string, prose, or action payload
format text,                     -- output_type from format_contract: 'json' | 'html' | 'docx' | 'pdf' | 'action'
status text default 'draft',     -- 'draft' | 'approved' | 'change_requested'
handler text,                    -- handler slug used: 'store' | 'dispatch' | 'package' | 'mcp'
level int,                       -- Skill Profile level at time of production (null until S-DELIVER-04)
is_final boolean default false,  -- true when promoted to task-level final deliverable
version_of uuid,                 -- FK → deliverables.id for revision history (null for originals)
consumes jsonb,                  -- upstream deliverable IDs this one consumed as input
is_public boolean default false,
is_shared boolean default false,
share_token text,
price_usd numeric,
created_at timestamptz default now()
```
S-PM-04a only populates: `id, tenant_id, task_id, agent_id, skill_profile_slug, type, title, content, format, status, handler, created_at`. All other columns nullable until S-DELIVER-04.

**Storage bucket:** `task-data` (private, signed URLs) — path: `{tenant_id}/{task_id}/{filename}.csv`

### Target state — S-INFRA-01 (do not build yet, design toward)

See Section 2 DB Architecture for the full three-layer target state (Taxonomy / Seniority / Instances).

```sql
-- Tenant-owned API keys
tenant_api_keys (id, tenant_id, provider, key_encrypted, created_at)
```

`agent_configs` gains a `skill_profile_slug` column — training content scoped by Skill Profile, not just by agent.
`knowledge_entries` gains a `skill_profile_slug` column — RAG knowledge scoped by Skill Profile.
`the_Library` gains a `program_area`/`skill_profile_slug`-driven sub-partitioning mechanism — the path to per-division Data Rooms within one company (see §19c).
No data is deleted. All existing records remain. New columns are additive.

**Do not migrate before S-INFRA-01.** Design all sessions to not contradict this structure.

---

## 10. Auth [LOCKED]

No login screen for Phase 1. Single hardcoded constant:
```js
const CURRENT_USER = { name: "John Leonard", workspace: "Roadmap Venture", tenantId: "global" }
```
Clerk added when multi-tenancy arrives — replaces one constant.

Multi-tenancy stubs stay in place on every table (`tenant_id` column) and constant (`TENANT_ID = "global"`).
Never remove them.

**Known gap (2026-07-01, reconfirmed 2026-07-02):** RLS is currently disabled on all 16 Supabase tables, including `the_Library`/`knowledge_entries`/`agents` — `tenant_id` and `data_room_access` filtering happens only in application code, not enforced at the data layer. Anyone with the anon key can read or write any row directly today, bypassing `queryLibrary()`/`writeLibrary()` entirely. **The Librarian** (§19c) is the application-layer answer to *credentialed* access — it does not close this gap, since RLS-off means the underlying table has no floor under that convention. Real tenant/Data-Room isolation needs RLS policies added on top of §19c's model, not instead of it. Not yet scheduled — surfaced again during `S-LIBRARIAN-03-design`'s review; needs an explicit decision on when to prioritize it.

---

## 11. External Services

| Service | Purpose | Env var |
|---------|---------|---------|
| Anthropic Claude Haiku | Classification, routing, short answers | `ANTHROPIC_API_KEY` |
| Anthropic Claude Sonnet | Briefings, reasoning, planning, long-form | `ANTHROPIC_API_KEY` |
| Supabase | Work Orders, RAG, agent configs, run logs, capability audit log, CSV storage | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` |
| OpenAI `text-embedding-3-small` | RAG vector embeddings | `OPENAI_API_KEY` |
| Railway | Persistent Node.js + Playwright backend (browser automation) | `PORT`, `ALLOWED_ORIGINS`, `VERCEL_API_BASE` |
| Vercel | Frontend + serverless capability routes | auto-configured |

**Future (S-INFRA-01):** Model selection per Skill Profile becomes configurable via superadmin backend, not hardcoded. Users with BYOK select their own LLM provider and model when building an Agent or Skill Profile.

---

## 12. AI Call Rules [LOCKED]

| Rule | Detail |
|------|--------|
| Model selection | Haiku: classification, routing, short answers. Sonnet: complex reasoning, ReAct loops, long briefings. Never Sonnet where Haiku suffices (~20x cost). Future: configurable per Skill Profile via superadmin. |
| Structured output | Use Claude tool use / `response_format`. Never parse free-text JSON. |
| Token budgeting | Every call has explicit `max_tokens`. Uncapped calls balloon cost. Configurable per Skill Profile via `skill_profiles.max_tokens`. |
| Streaming | Only where UX benefit justifies overhead. Yes: task planning, AI Review, **live agent-orchestration visibility** (`S-MI-42`, 2026-07-09 — opt-in `stream:true` SSE transport on `api/capabilities/execute.js`, surfaces the harness's own real `request_help`/`delegate_to_agent`/critique dispatch events live as they happen, not just after the fact; see §19f). No: routing, classification. |
| Prompt caching | System prompts that don't change use Anthropic prompt caching. |
| RAG retrieval | Cap `match_count` on vector searches. Never uncap. Configurable per Skill Profile via fetch_instruction in Prompt Specification. |
| Logging | Every Layer 3 capability route logs to `ai_activity_log` via `logAICall()`. No exceptions — AI and deterministic alike. |
| REFLECT | Haiku pre-run synthesis. Declared on a Skill Profile via `technical_services: ["reflect"]`. Runs inside Prompt Builder after Fetch + Render. Inserts an Execution Plan section into the assembled prompt. Never runs automatically — must be declared. |
| Intelligent Synthesis | Haiku full-prompt rewrite. Declared on a Skill Profile via `technical_services: ["intelligent-synthesis"]`. Runs inside Prompt Builder last — after REFLECT. Rewrites the complete assembled prompt against the token budget. A rewrite, not a filter. Never runs automatically — must be declared. |

### Capability Badge Rule [LOCKED]
`✦ AI` badge on every AI-touched UI element.
Deterministic Technical Services (`computeFlags`, HHI, column detection, NIGP lookup) do **NOT** get the badge.
This distinction is intentional product positioning — it communicates what is AI and what is rule-based.
Both types are productized capabilities with a usage/cost model and are tracked in the capability audit.

---

## 13. Session Seam Line Rules [LOCKED]

These rules apply to every future session. No exceptions without explicit product approval.

1. Never hardcode design tokens, agent data, or Supabase client outside Layer 1 files
2. Never put AI call logic inside a React component — it belongs in a Layer 3 capability route
3. Every Layer 3 route logs to `ai_activity_log` via `logAICall()` — no exceptions, including deterministic capabilities
4. Capability routes are named for the capability, never for the agent
5. **[SUPERSEDED — see §19b]** Capability execution is data, not routes. Every capability runs through the one generic executor (`api/capabilities/execute.js`); a new capability requires zero new route files — only Skill Profile rows + `capability_skill_profiles` + `agent_capability_assignments`. Never treat existing shared pipeline code (`db-assembly.js`/`ai-enrichment.js`/`request-receivable.js`) as a "precedent to copy" rather than code to import and extend — that exact anti-pattern produced `channel-intelligence.js`/`quality-gate.js`'s drift from the generic pipeline, found and retired via S-APPLE-03/S-CAPABILITY-EXEC (2026-07-01).
6. All external service calls go through the adapter layer — no direct vendor API calls in routes
7. Agent profiles define voice and persona only — Skill Profiles are never written into an Agent's persona definition
8. Railway is for browser automation only — all AI and Supabase calls go through Vercel serverless
9. Multi-tenancy stubs stay in place on every table and constant — never remove them
10. Per-Agent LLM assignment and BYOK must not be blocked by any code written before S-INFRA-01
11. **Never delete Supabase data or agent configuration data without explicit confirmation from John**
12. Every `logAICall()` invocation must include `skill_profile_slug`, `step_id`, `deliverable_id`, and `level` once S-INFRA-01 ships — no AI call is logged without its full lineage. Until then, pass whatever subset is available and leave the rest null. Never remove an existing logging call.
13. The platform's internal capabilities (Task Planning, Title Generation, Agent Routing) are Deliverables produced by Competencies — treat them as first-class entries in `ai_activity_log` with the same lineage fields, not as special system events.
14. **Content specialists (planners, researchers, analysts) never own Format Skills.** Format Skill ownership belongs exclusively to display/editor agents (Screen Controls, HTML Display, PDF Assembly). This enforces the content vs. display separation principle locked in S-PM-08-design (2026-06-23). See Section 19.
15. **Display agents are the single source of truth for all presentation output.** Never hardcode formatting in content specialist skill profiles or request-receivable.js. One trait update to a display agent propagates to all consumers platform-wide with no code changes.
16. **Dan Bingham's agent_id (ps-01) must accompany every Prompt Service call** in ai_activity_log. Dan is a named team member, not a platform utility. His contribution is logged separately from the requesting agent so his value is visible in the AI Audit. See Section 19.

---

## 14. Agent Configuration Model [LOCKED]

All Agents share the same configuration options. No Agent has unique hard-coded behavior in the codebase.

**Every Agent may have:**
- A Behavior Skill Profile (personality, tone, reasoning style) stored in Supabase `agent_configs`
- Seniority in a set of Skill Profiles at specific Levels (see Section 2 Platform Model)
- An assigned LLM provider and model per Skill Profile (default: platform keys; BYOK: tenant keys)
- A Knowledge Skill Profile in `knowledge_entries` scoped to their assigned Skill Profiles
- Access tags on their Skill Profiles: exclusive/shared, public/private

**Current code flags** *(do not remove before S-INFRA-01 — future design session will map these to Platform Model Skill types)*
- `isIntern: true` — disables RAG, disables self-learning, reduces cost tier. Will map to Identity + Knowledge Skill Profile constraints.
- `isPlanner: true` — surfaces in work order planning flows. Will map to Seniority in Task Planning Skill Profile.

These configuration options are available to any Agent. Individual Agents (Michelle, Pat, Brent, etc.) are instances of this model — not special cases.

---

## 15. Step State Architecture [LOCKED]

Three named operations — do not create variations:

```
initializeStepsFromSupabase()    — direct set, no mergeSteps
initializeStepsFromFirstPlan()   — mergeSteps([], new, [])
updateStepsFromPlan()            — mergeSteps(active, new, archived)
```

- `mergeSteps()` = single source of truth for step state
- `saveStepsToSupabase()` = writes full array including archived
- `pendingArchive` preserved in all writes; stripped only on user approve
- Answers persisted on `step.questions[n].a` — never ephemeral state
- `stepsContext` for LLM strips `mergeStatus`, `pendingArchive`, `title_edited`
- `task.steps` set to `mergedToSet.active` after Update Plan

### Step Color Coding [LOCKED]

| Step type | Style |
|-----------|-------|
| Agent | Brass `#b6873a` left border |
| HITL | Flag red `#a83319` |
| Sub-agent | Blue |
| Archived | Grey, collapsible drawer |
| New (post-regen) | Brass `#b6873a` |

Colors must be preserved through every plan regeneration cycle.

---

## 16. NIGP Migration Plan (S-MIGRATE-01)

NIGP (`nigp-analyzer`, `nigp-analyzer-agent-api`) is proven, QA'd code.
It will be retired once DeepBench is fully operational.
No future development happens in NIGP repos.

**Migration session (S-MIGRATE-01) steps:**
1. Audit NIGP `TeamBuilder.jsx` vs DeepBench `RosterScreen.jsx` — side-by-side diff including all child screens and button-accessible sub-screens
2. Audit NIGP `PersonnelScreen.jsx` vs DeepBench `PersonnelScreen.jsx` — side-by-side diff including all tabs, drawers, and child screens
3. Audit `nigp-analyzer-agent-api/src/server.js` — identify AI routes not yet in DeepBench
4. Extract and redistribute:
   - Agent data → Layer 1 (`src/data/agents.js`)
   - Design tokens → Layer 1 (`src/tokens.js`)
   - UI components → Layer 2 (DeepBench screens), updated to import from Layer 1
   - AI/Supabase calls inline in NIGP components → extract to Layer 3 capability routes
5. Confirm frontend/backend split is correct after extraction
6. Remove duplicate **code** copies of tokens, agent data from NIGP — Supabase data is never deleted

**Data continuity rule:**
All Supabase data (agent configs, knowledge entries, run logs, Skill Profile assignments) persists through migration.
During dev and testing, DeepBench reads the same Supabase instance as NIGP — agents appear identical in both.
Divergence begins only when DeepBench goes live and new training/config work happens exclusively in DeepBench.
**Never delete Supabase data or agent configuration data without explicit confirmation from John.**

**Pre-migration question (answer at S-MIGRATE-01 start):**
Do NIGP and DeepBench share the same Supabase instance?
Check: `nigp-analyzer-agent-api` env vars or server.js `SUPABASE_URL`.

---

## 19. Agent Collaboration Model — Prompt Architect + Display Specialists [LOCKED S-PM-08-design 2026-06-23]

### The Founding Principle of the Prompt Service (NEVER VIOLATE)

The Prompt Service is a dumb, agnostic assembler and enricher. It has no conditionals based on content type, agent type, or deliverable type. All intelligence lives in skill profile traits. If you find yourself writing an `if (agentId === 'x')` or `if (deliverable_type === 'pdf')` inside db-assembly.js, ai-enrichment.js, or request-receivable.js — stop. The fix is a trait, not a conditional. The value of DeepBench's Prompt Service is that it showcases a higher standard than the industry default (hardcoded prompts, hardcoded logic). That positioning must never be compromised.

---

### Dan Bingham — AI Prompt Strategist (PS-01)

Dan Bingham is a named member of the Bench — not a platform utility. He owns the DB Assembly and AI Enrichment capabilities as his professional expertise. When any agent fires the Prompt Service, Dan is working alongside them as a team member.

| Property | Value |
|----------|-------|
| Code | PS-01 |
| Name | Dan Bingham |
| Role | AI Prompt Strategist |
| Specialty | Prompt Engineering · Context Assembly · Intelligence Architecture |
| Quip | "The right prompt doesn't ask for the answer — it makes the answer inevitable." |
| Capabilities | DB Assembly, AI Enrichment |
| Personnel File | Full: Resume, Playbook, Training, Projects |
| Bench Roster | Yes — visible on Bench alongside all other agents |

**Dan's calling structure:**
- Dan's agent_id (ps-01) is passed alongside the requesting agent in every Prompt Service call
- Dan logs to ai_activity_log separately from the requesting agent (his own service entry in SERVICE_CATALOG)
- The UI shows a small collaboration indicator: "[Primary Agent] + Dan Bingham" wherever the Prompt Service fires
- Dan does NOT appear as a separate step in the work order — his contribution is a background team collaboration

**Dan's skill profiles declare REFLECT and Synthesis configuration via traits:**
- `traits.reflect_prompt` — the REFLECT reasoning prompt, read by AI Enrichment instead of a hardcoded string
- `traits.synthesis_prompt` — the Synthesis quality guidance prompt, read by AI Enrichment instead of a hardcoded string
- Synthesis quality guidance (locked): preserve agent persona and behavioral character as equally important as format and intent; remove redundancy and conflicts between sections; produce one coherent authoritative prompt

---

### Content Specialists vs. Display Specialists

Content specialists focus on domain expertise. Display specialists focus on presentation. These are two separate concerns and must never be mixed in the same agent.

**Content specialists** (Michelle Manning, future Research & Analysis, Data Insights, Document & Compliance agents):
- Own: Identity, Behavior, Knowledge, Intent skills
- **Never own Format Skills** — they are domain experts, not presentation experts
- Their output is the authoritative subject matter content, independent of how it will be displayed
- Adding a new content specialist requires no changes to display logic

**Display/Editor agents** (three agents, named in S-EDITOR-01 design session):
- **Screen Controls Editor** — maps content to defined UI fields and structured screen components
- **HTML Display Editor** — formats content as polished web HTML with proper visual hierarchy
- **PDF Assembly Editor** — renders content as a professional PDF document
- Own the Format Skill for the platform — their traits define presentation for all consumers
- **Updating one display agent's traits propagates everywhere with no code changes**
- Full Personnel Files on the Bench (persona, resume, playbook, training, projects)

**Calling structure:**
1. Work order fires → content specialist agent handles (Michelle for plans, etc.)
2. Content specialist produces subject matter output via DB Assembly + AI Enrichment (Dan's capabilities)
3. Output routes to appropriate display agent based on user's requested output format
4. Display agent applies Format Skill → final Deliverable produced

---

### agents Table in Supabase

A new `agents` table holds professional card data for all agents. Required because DB Assembly needs agent identity data server-side — agents.js is client-only.

| Column | Type | Notes |
|--------|------|-------|
| agent_id | text PK | matches agents.js code (e.g. 'pp-01', 'ps-01') |
| name | text | full display name |
| role | text | job title |
| specialty | text | one-line expertise summary |
| bio | text | longer professional bio |
| tenant_id | uuid | multi-tenancy stub |

Seeded with all 9 existing agents + Dan Bingham + 3 editor agents (named in `S-EDITOR-01` and shipped: Alex Reeves `ED-01`, Riley Torres `ED-02`, Claire Sutton `ED-03` — `AG-14`/`AG-15`/`AG-16`, all ✅ Done, live in `src/data/agents.js`; the "TBD" here was stale from 2026-07-02 until `SES-50`, `v7.0.319`).
Full agents.js migration (salary, stats, avatar, flags) is a separate future session (S-BENCH-FULL-MIGRATE).

---

## 19b. The Generic Capability Executor [LOCKED S-APPLE-03-design 2026-07-01]

**This is the platform's founding intent, restated precisely: capabilities are data, not code.** A capability is a set of Skill Profiles (Identity, Behavior, Knowledge, Intent, Format, Guardrails) plus rows in `capability_skill_profiles` and `agent_capability_assignments`. Building a new capability should never require writing or deploying a new route — only inserting new Supabase rows. The platform is the container; agents are configurations that live inside it.

**The mechanism:** `api/capabilities/execute.js` — one generic route, called with `{ capability_slug, intent_slug, agent_id, task_context, tenant_id, format_skill_profile_slug, display_agent_id }`. The last two are optional, generalized from `AA-69`'s Work Order format-last pattern (`api/plan.js`) so any capability can have its output shaped by a display agent's Format Skill in the same single call (`AA-77`, `S-APPLE-03a-2`). It runs the same three already-generic pipeline steps every capability needs, in sequence:
1. `assemblePrompt()` (`db-assembly.js`) — loads the Skill Profiles for `capability_slug`, filtered to `intent_slug`
2. `enrichPrompt()` (`ai-enrichment.js`) — RAG retrieval via `fetch_instruction`, plus a pre-planning step (internally named "REFLECT" — not the industry Reflection pattern, see `§1`'s Scaffold entry) that drafts an execution plan and splices it into the system prompt
3. `sendRequest()` (`request-receivable.js`) — builds the model call from `format_contract` (model, max_tokens, schema — all Skill Profile data per §2's universal properties and the `AA-75` fix), calls Anthropic, runs declared guardrails, dispatches to a handler, logs to `ai_activity_log`, returns content

**Display-intent sibling pattern (added 2026-07-22, `S-CHI-60`) — now 3x-proven:** when a content-producing intent's own output needs UI-ready display formatting, the fix is never a bespoke per-screen rendering tweak nor a hardcoded call to a specific display agent — it is a small, paired sibling Intent Skill Profile, added under the display agent's own existing capability (never a new agent, never a new capability route), reached through the same generic `request_help`/`delegate_to_agent` round trip every other delegation uses (`§19d`). Three instances confirmed: Marcus/`ci-answer-display-intent`, Jordan/`hyp-hypothesis-test-display-intent` (news), Nadia/`data-patch-display-intent` (`CHI-60`). Which primitive the *content-producing* intent uses depends on whether it also carries `requires_human_confirmation`: `delegation_required` (auto-resolves, never returns to the caller) is structurally incompatible with `requires_human_confirmation` on the same intent — `runLoop()`'s confirmation gate only fires on a turn where `!turn.is_delegate_call` (`execute.js` ~L700), and a `delegationRequired` intent's turns are never anything but delegate calls, so the two traits can never coexist on one intent. `data-patch-intent` (confirmation-gated) therefore uses `can_request_help` only, letting its own final schema call complete the round trip and reach the gate itself — see `§19d`'s new note below for a related gap this combination newly exposed.

**Terminology note (added 2026-07-17/18/20, `SES-001`) — these three steps map onto two distinct concepts in `§1`'s Platform model, not one.** Steps 1-2 are **Scaffold** — what one agent is given, once, before its work starts. Step 3 is part of **Harness** — specifically its Execution sub-part (the model call itself); the guardrail check inside `sendRequest()` is Harness's Evaluation sub-part. The loop that repeats this whole sequence (`runLoop()`, `§19d`) is **Loop** — cross-cutting, not a fourth step nested here. Full definitions, not repeated: `§1`.

None of these three files change per capability. `execute.js` itself contains zero capability-specific logic — no `if (capability_slug === 'x')`, ever. That conditional is exactly the thing this section exists to prevent.

**What this retires:** Prior to this decision, two shipped capabilities (`channel-intelligence.js`, `quality-gate.js`) each hand-rolled their own Anthropic call and `ai_activity_log` write instead of calling `sendRequest()` — duplicating logic that already existed generically. The root cause is on record in the `S-APPLE-02b` kickoff doc, which directed a session to read `request-receivable.js` "as precedent only, not imported or modified" and copy its pattern into a new file. **That instruction, and that pattern, is the anti-pattern this section bans.** If existing shared Layer 3 pipeline code doesn't yet support what a new capability needs, the correct move is to extend the shared code generically (gated by data or parameters, never by agent or capability identity) — not to copy it. If a genuine extension isn't possible, that is itself a decision requiring explicit sign-off from John in the design session, never a silent workaround.

**Cross-capability handoff — [SUPERSEDED 2026-07-02, `S-ARCH-AGENT-LOOP-01-design`, v6.0.0 — see §19d].** This paragraph previously assigned cross-capability handoff to "Layer 2's job (the calling screen)" — e.g. quality-gate's `guardrail.result: 'block'` triggering a retry, the Intake Assistant's `route_to: ['reasoner', 'data-expert']`. That model is screen-scripted sequencing, not agent orchestration: a screen inspecting a capability's structured output and deciding what to call next on the agent's behalf. It contradicts the platform's own pitch language ("the agent reasons and argues, the human declares intent and commits," `APPLE-AGENT-1-v5-DESIGN.md` §2) and has been required to be otherwise since the NIGP build's inception. Corrected in §19d: an agent's decision to call another agent must be an inference the calling agent makes for itself, never code — platform or screen — deciding on its behalf. `route_to`/`guardrail.result`-style fields on the four capabilities still running single-shot (`channel-intelligence`, `hypothesis-evaluation`, `pipeline-triage`, `quality-gate`) remain valid as data until their retrofit (`AA-82`) lands — only the *execution* of that routing moves out of Layer 2, not the data shape.

**Migration status:** `channel-intelligence.js` and `quality-gate.js` are being retrofitted onto `execute.js` and retired as standalone routes (`S-CAPABILITY-EXEC-01`/`02`). `hypothesis-evaluation` and `pipeline-triage` (`S-APPLE-03`) are built directly as Skill Profile data from day one — neither ever gets its own route file. Once the retrofit lands, `SH-11` (`FEATURES.md`) is permanently resolved, not patched: new capabilities cost zero serverless functions, structurally, going forward.

**Session-lane runs — the output of record (`AGT-329`).** A capability a Claude session runs itself (`call_source = 'session'`) is not ephemeral and writes no `deliverables` row: `deliverables` is readable with the browser key. Its output of record is what its own write script stores in the capability's own store — a private `<lane>_records` table, or a governance agent's `runner_decisions` / `runner_verdicts` row — and that store is where to read it, never `deliverables`, `tasks` or `briefings`. Its `ai_activity_log` row is the run's record: when exactly one unclaimed sub-agent transcript of the session ran the capability, `scripts/agent-log.js` fills the four token columns from it and names it in `span_id` (`<session id>/<transcript>`, the key of `routine_turn_timings`); otherwise the counts stay NULL — unmeasured, never 0.

---

## 19c. The Library / Data Room Model [LOCKED S-LIBRARIAN-03-design 2026-07-02]

**Two RAG stores exist, structurally separate, never by convention:**

- **`knowledge_entries`** — an agent's own personal training/learning content. Production, predates the Apple track, unchanged by this section. **Reads:** an agent's own capabilities may read its own `knowledge_entries` directly — self only, no cross-agent access, ever (`AA-92` explicitly confirms this bars even a broker/aggregator role from reading across agents). **Writes:** go through a Trainer agent only (e.g. Susan Smith, TR-08) — an agent never writes its own training data directly, even content it generated itself. **Reconciled with the MCP Teach tool (`AGR-01`):** its writes reach `lib/knowledge-write.js` too; the embedding row is credited to whoever holds capability `knowledge-training`. The Reasoner handing synthesized content to Susan for the actual embed/write (`AG-24`) is the pattern, not an exception to it. **Correction (2026-07-02, `S-APPLE-04a-design`):** this bullet previously read "an agent's own capabilities and its Trainer... read/write it directly," implying agents could write their own training data — that direct-write path never actually existed as built and is now explicitly ruled out. **Amended `v7.0.774` (`DAT-004`, `AGT-342`):** the self-read has one shared reader, `lib/read-taught.js` `readTaught({ agentId })` — it takes one agent id and reads only that agent's rows, and both the prompt assembly and the MCP knowledge bundle call it. The Trainer-only write rule is untouched. **Amended `v7.0.1077` (`AGT-354`):** a long item's pieces live in `knowledge_entry_pieces`, written only by `lib/knowledge-write.js` `writePieces()` and read only by `match_knowledge_pieces`; the self-only read rule covers them unchanged.
- **`the_Library`** — business data belonging to a client company, potentially shared across several agents working that account. Never personnel/training content.

**Why two tables, not one table with a flag:** the two have fundamentally different trust boundaries. An agent (and its Trainer) may always reach its own training corpus, but must never be able to reach another company's business data. Conversely, Eleanor Voss (the Librarian, LB-01) must never be able to read any agent's personal/training content — she has no business reason to, and no code path should make it possible even by mistake. Physical table separation makes both guarantees true by construction: there is no shared function, import, or query path connecting the two tables. A bug in one cannot leak into the other, because nothing calls across the boundary — this is stronger than a runtime permission check, which can be bypassed by a future caller that simply doesn't call it.

**Data Rooms are a field, not a table.** `the_Library` holds every client's business data in one table, partitioned by the `data_room_tag` column — the same pattern the platform already uses for `tenant_id` scoping, one level more granular. A physical table per Data Room doesn't scale (a new table per client onboarded) and fights the "one Library" model. The `data_rooms` table is the registry of which tags are real — a `data_room_tag` must exist there before it can appear in an `agents.data_room_access` array or on a `the_Library` row. This catches a typo'd or invented tag as a hard failure instead of silently creating an orphaned, uncredentialable partition.

**Access rule, enforced structurally, not by opt-in:** every read and write to `the_Library` goes through `lib/librarian.js` — `queryLibrary({ requestingAgentId, ... })` / `writeLibrary({ requestingAgentId, operation, ... })`. These check the requesting agent's `data_room_access`/`uber_access` against the `agents` table before resolving a `data_room_tag`, exactly as already built in `S-LIBRARIAN-01a`/`02`. `the_Library`'s own query/embed-and-upsert primitives live inside `lib/librarian.js` itself and are not exported for use elsewhere — Eleanor's module is the only code in the platform that imports them. No other agent's capability, no Trainer pipeline, no future `api/` route touches `the_Library` directly, structurally, not by discipline.

**What this replaces:** `api/prompt/ai-enrichment.js`'s prior `fetch_instruction.broker === "librarian"` opt-in (`S-LIBRARIAN-01b`) allowed a Knowledge Skill Profile to *optionally* route through the broker — anything that didn't set the flag fell through to a direct, uncredentialed `queryRAG()` call. That fallback is retired for any `the_Library` access: a `fetch_instruction` targeting `the_Library` has exactly one path, full stop. The direct-`queryRAG()` path remains valid, unchanged, for `knowledge_entries` (personal-training) fetches — e.g. Michelle's Work Orders (`api/plan.js`), Brent's automation (`lib/agent-run.js`) — which were never meant to be brokered at all and are not part of this model.

**Origin note:** `the_Library`'s content originally shipped as 6 additive columns directly on `knowledge_entries` (`S-APPLE-01b-design`, 2026-07-01) rather than its own table, conflating shared business data with an unrelated, already-production personal-training table. Corrected here after review surfaced the trust-boundary conflict. See `docs/kickoffs/[version]-S-LIBRARIAN-03-the-library-migration.md` for the migration that moved the 20 existing `apple-cso-data-room` rows and reverted `knowledge_entries` to its original shape.

**Implementation note (found in QA, 2026-07-02):** Postgres folds unquoted mixed-case identifiers to lowercase, so `create table the_Library` in the Task 1 migration actually created a table named `the_library`. `match_the_library`'s RPC body (also unquoted) resolves consistently against that same lowercase name, so vector search worked untouched — but `lib/librarian.js`'s direct PostgREST calls (`writeTheLibraryEntry`, `update_status`, `bulk_reset`) originally targeted `/rest/v1/the_Library` and 404'd until corrected to `/rest/v1/the_library`. The physical table, going forward, is `the_library` (lowercase) — "`the_Library`" survives only as the conceptual/prose name in this document and in code comments.

---

## 19d. The Agent Loop — True Agentic Orchestration [LOCKED `S-ARCH-AGENT-LOOP-01-design`, v6.0.0, 2026-07-02]

**The principle:** an agent's decision to call on another agent, or that a proposed action needs review before it commits, must be an inference the model makes for itself — a tool call it chooses to emit — never code (the executor or a screen) that inspects a result afterward and decides on the agent's behalf. Screen-scripted sequencing that calls itself "agent orchestration" is the anti-pattern this section exists to prevent, the same way §19b exists to prevent hand-rolled capability routes. This has been the required architecture since the NIGP build's inception; §19b's prior "Layer 2 handles handoff" language (see supersession note above) was a miss against it, corrected here before any Market Intelligence capability shipped against the old model.

**Design intent — the sniff test (locked 2026-07-02, `S-ARCH-LOOP-PATCH-01-design`, John):** every decision point this section governs — does an agent need backup, does an action need review — must be judged against one question: *does this show AI intelligence, judgment, and reasoning that is traceable and logged, or have we just hardcoded data/routing dressed up as intelligence?* This is the platform's prevailing spirit and purpose, not a style preference — the whole Agent Loop / Resource Ownership Broker architecture exists so agents reason for themselves instead of being scripted, because that reasoning trail (visible, logged, attributable) is the product's core credibility claim to a sophisticated technical stakeholder (see `AGENT-ARCHITECTURE.md` §2, `MI-09` Platform Leverage callout). Concretely, for "does an agent need backup": a static "always seek backup" trait fails this test even though it's data, not code — the agent never actually reasons about *this* task, it just always fires (see the now-removed `executing_agent_id`/`critique_agent` fields' sibling anti-pattern: genericness alone doesn't cure a decision nobody actually made). The requesting agent's own per-call inference — it decides, states why (`reasoning` field, logged), and only sometimes calls `request_help` — passes. A second agent's own evaluative judgment (Owen Marsh's deferred critique/governance role, `AA-81`) also passes, as a distinct narrative ("the platform has a dedicated agent whose job is watching everyone else's reasoning") — but it is its own capability, built in its own session, never silently folded into another agent's scope. Any future design session that adds a new "does X need Y" decision point to this platform must run it through this test before speccing the mechanism.

**The mechanism — two generic, capability-agnostic primitives added to the existing generic pipeline (`execute.js`/`request-receivable.js`), never as agent- or capability-specific code:**

1. **The loop.** `runCapability()` becomes multi-turn instead of single-shot: call the model with its full tool set (its structured-output schema, plus the two fixed harness tools when enabled) → if the model emits a delegate tool call, the harness dispatches generically to `runCapability()` again for the resolved `capability_slug`/`intent_slug`, feeds the result back as a tool result, and calls the model again → repeats until the model returns its final structured output or hits a depth cap (`MAX_LOOP_DEPTH = 5`). **Corrected 2026-07-17/18 (`SES-001`) — supersedes the `available_delegates` description this replaced, removed the same day it shipped (`AA-87`; see the "one resolution mechanism" correction further down this section).**

   Whether an agent can request help at all is a single boolean, `can_request_help`, read from the calling agent's own targeted Intent Skill Profile — never a per-relationship array, never an agent name. When true, the model gets exactly two fixed harness tools (`request-receivable.js`'s `harnessTools`):
   - **`request_help`** — no `agent_id`, no `capability_slug`. Pure routing: "find me someone," always resolved live to whoever holds `project-manager` (§19e).
   - **`delegate_to_agent`** — dispatches to a specific `agent_id`/`capability_slug` the model must have actually been given as a candidate (e.g. from a prior `request_help` result). Carries its own `is_final` boolean, **set by the model's own judgment, per call**: `true` when nothing more is expected of the caller once the delegate responds (Hand-off); omitted/`false` when the caller expects to see the result and continue (Orchestrator-Workers). A `delegation_required` capability (correction below) forces this terminal regardless of what the model sets — everywhere else, `is_final` is genuine model judgment, not a static trait.

   Loop-mode is still **opt-in**, just by the `can_request_help` boolean's presence rather than by data-array presence: an Intent Skill Profile without it runs exactly as it does today, single-shot. This is what makes the change backward-compatible by construction rather than by scoping promise — confirmed no Work-screen caller reaches `execute.js` today (§19b's migration status note), so nothing there is retrofitted by this change, but the mechanism does not depend on that absence continuing to hold.
2. **The consequential-action gate.** Any tool/delegate declaration can carry `requires_human_confirmation: true` and, optionally, `critique_agent: "<agent_id>"`. The harness's rule is purely structural and names nothing: if the tool the model just called declares `requires_human_confirmation`, the harness (a) dispatches once to the named `critique_agent`'s capability for a single critique pass, if declared, then (b) pauses the loop and surfaces the original proposed action plus the critique to the human, who resolves it with exactly one of three outcomes — accept (proceed as proposed), reject (discard), or edit (revise the intent, which re-enters as a new action and gets its own fresh single critique pass, never an iterative negotiation). This generalizes a pattern already built twice in the Market Intelligence design — Stress Test's `override_warning` + Discard/Track as Assumption/Make Permanent (§5.4), and the Proofreader's guardrail/eval (§5.7) — into one reusable mechanism, not a third bespoke UX.

**Parallel dispatch (`LOO-28`, v7.0.13) — amends (does not supersede) the locked loop description in primitive 1 above.** A new Intent Skill Profile trait, `enable_parallel_tool_use`, permits the model to emit **several** of the same two harness tools in one turn (the published **parallelization** pattern, carried natively by Anthropic parallel tool use — `disable_parallel_tool_use` lifted on the auto `tool_choice` branch only; the forced branch and the guardrails call keep it hardcoded, `HAR-20`). Whether sub-tasks are independent is the model's own per-turn, logged judgment — the fan passes the sniff test above because the harness forces nothing and who-gets-asked routing is unchanged. Accounting is per ask: a fan of N claims N hops from the shared `MAX_LOOP_DEPTH` pool up front (never a partial fan; one structural refusal to re-plan when it doesn't fit, then the existing terminal `depth_exceeded`). `delegation_required` intents are excluded by construction (their entire job is a single terminal hand-off — two finals is undefined; the effective flag is computed as `trait && !delegation_required` in `db-assembly.js`). `is_final` is honored on single-call turns only — a multi-call turn is Orchestrator-Workers by construction, every prong's result returns to the caller. A mid-fan pause persists a per-prong list (`durable_hops.pending_delegation.fan`: done-with-result / waiting-on-job / not-yet-dispatched); resume drives only unfinished prongs — finished prongs stay finished — then answers every emitted `tool_use_id` in one user message, as the protocol requires. A prong that fails permanently folds back as an `is_error` tool_result the orchestrator reasons about, never a thrown failure that kills the question. Dormant at ship: zero Intent Skill Profiles carry the trait.

**✅ RESOLVED 2026-07-27 (`S-LOO-20`, v6.3.154).** `durable_hops` now persists `requires_human_confirmation` + `critique_capability_slug`/`critique_intent_slug` at checkpoint, and `resumeCapability()` recovers them (the three `runLoop()` sites and the two re-checkpoint sites) instead of hardcoding `false`/`null` — so a resumed gated turn reaches the `pending_confirmation` gate exactly as a non-checkpointed one does; the resumed row is also marked `complete` so it can't re-fire a duplicate confirmation. Live-verified: a resumed `data-patch-intent` run now writes a real `pending_confirmations` row and returns a populated `proposed_action` (mirrors the `AA-145`/`AA-148` persistence precedent). The original gap, for history: **Known gap, found live 2026-07-22 (`S-CHI-60`) — the consequential-action gate could silently bypass on checkpoint/resume.** `resumeCapability()` (`execute.js`) hardcodes `requiresHumanConfirmation: false` on every resumed continuation (all three `runLoop()` call sites inside `resumeCapability`) — a pre-existing, deliberately-accepted gap already on record in the file's own `enableWebSearch` comment, which lists `requiresHumanConfirmation` among the fields "not persisted to durable_hops... a resumed chain runs without this flag." Before `CHI-60`, no `requires_human_confirmation: true` intent had ever also declared `can_request_help`, so this code path was structurally unreachable and the gap stayed dormant. `data-patch-intent` (`CHI-60`) is the first to combine them, and its own `request_help`→Michelle round trip realistically consumes enough of the shared 60s hop budget (`AA-139`'s hybrid trigger, `getHopBudgetReserveMs()`) that the continuation checkpoints on essentially every real invocation once Michelle resolves to Alex — confirmed live, twice, via direct `_onEvent` tracing: the resumed turn's own final schema call executes through the default generic-executor path (a normal stored deliverable — no `status`, no `confirmation_id`) instead of ever reaching the `pending_confirmation` short-circuit, silently skipping the human confirmation card entirely. `data-escalate-intent` (`CHI-62`, unscheduled) is the only other `requires_human_confirmation` intent in the platform and will hit the identical gap the moment it gains `can_request_help`. Needs a `src/`/`api/` fix — most likely persisting `requiresHumanConfirmation` onto `durable_hops` and threading it back on resume, mirroring the existing `AA-145`/`AA-148` precedent for `task_context`/`delegation_required` — before `CHI-60` (or any future confirmation-gated, delegating intent) can be considered safe to ship. Out of scope for `S-CHI-60`'s Supabase-only session; flagged here for a follow-up coding session, not silently worked around.

**Orchestration topology is data, not a platform decision.** Whether an agent delegates peer-to-peer, only some agents delegate, or one agent acts as sole orchestrator reading others' self-assessed signals — all three are the identical mechanism above, differing only in how many Intent Skill Profiles have `available_delegates` populated. `ARCHITECTURE.md` does not mandate a topology; each scenario's design session chooses one and documents it as Skill Profile data. (The Market Intelligence build's chosen topology — Marcus Webb/CI-01 as sole orchestrator — is specified in `docs/APPLE-AGENT-1-v5-DESIGN.md`, not here.)

**Depth/turn caps — two tiers, only one is data:**
- **Platform-level hard ceiling** on total delegate hops per top-level request — infrastructure, lives in the harness, never overridable by Skill Profile data. Same category as the existing `maxDuration`/`AbortSignal.timeout()` limits in `request-receivable.js`.
- **Per-relationship intended cap** (e.g. Escalate's 1-round-per-hypothesis limit) — a data field (`max_delegate_rounds`) on the delegate declaration, tunable without a code change.

**The code/data test.** If a piece of logic would only function correctly by naming a specific agent id or capability slug, it is scenario configuration and belongs in Skill Profile data. If it only reads a generic field that any future capability could also set, it may be harness code. Neither `execute.js` nor `request-receivable.js` may contain a conditional keyed to a specific agent or capability identity — enforced by `SE-02` (`FEATURES.md`, extended 2026-07-02 to cover these two new primitives).

**Reference implementation already live:** Brent's Railway/Playwright ReAct loop is the one place in the platform that already works this way today — an agent deciding its own next move turn over turn. This section generalizes that pattern to every capability built on the Skill Profile model, rather than leaving it as a one-off.

**What this does not change:** §19b's still-valid principles remain in force unchanged — capabilities are data, not code; one generic executor, never a capability-specific route file; dispatch by data field (`format_contract.handler`), never by identity conditional. This section extends that discipline one level up, from "how is output formatted" to "does this agent need backup, and does this action need review" — it does not replace it.

**Build sequence (`CLAUDE-STATE.md` Session Queue):** `S-ARCH-AGENT-LOOP-01` (the two generic primitives, `execute.js`/`request-receivable.js`, plus the `SE-02` grep extension) → `S-ARCH-AGENT-LOOP-02` (Market Intelligence agent Skill Profile data — `can_request_help` on Marcus/Priya's relevant intents; Nadia deferred until her own capabilities exist, `AA-81`) → `S-ARCH-AGENT-LOOP-03` (retrofit the 4 already-shipped capabilities, MI-scoped only) → `S-APPLE-04a` onward, now built on this foundation instead of the superseded model.

**Single delegation path — `request_help` only (corrected 2026-07-02, `S-ARCH-LOOP-PATCH-01-design`; this paragraph itself went stale for one session and is fixed here, `S-ARCH-AGENT-LOOP-02-design`).** An earlier version of this section (`S-ARCH-OWNERSHIP-02-design`) described a second "known-capability delegation" path — an Intent Skill Profile's `available_delegates` naming a bare `capability_slug`, harness resolves the current holder, no broker round-trip. **That path was eliminated the same day by `S-ARCH-LOOP-PATCH-01-design`'s sniff test:** a pre-wired capability_slug relationship fails the same test as a static agent-id field — it still removes the requesting agent's actual judgment about whether/who to ask, just one layer of indirection removed from naming an agent directly. `available_delegates` itself was deleted from the harness in that same session (`AA-87`). The generic `resolveCapabilityHolder(capability_slug)` primitive this path would have used still exists and is proven — but only at the two call sites that pass the sniff test: `request_help`'s fixed `project-manager` lookup, and the consequential-action gate's `critique_capability_slug` resolution. **There is one resolution mechanism today, with two distinct outcomes (terminology corrected 2026-07-17/18, `SES-001` — see `§1`'s Loop entry for the full industry-term mapping):** the `request_help` tool (`AA-87`) — every cross-agent call, whether the outcome feels predictable or not, routes through whoever holds `project-manager` (`§19e`), resolved live, reasoned every time. Whether that call is an **Orchestrator-Workers dispatch** (default — the result returns to the caller as an observation, the caller gets another turn) or a true **Hand-off** (terminal, `delegation_required` capabilities only — the caller does not get another turn, the resolved agent's answer stands as final) depends on the *calling capability's own* `delegation_required` flag, not on `request_help` itself. Calling every one of these calls a "hand-off" — as this paragraph previously did — overstates what most of them actually do; reserve "hand-off" for the genuinely terminal case. `docs/SESSIONS.md`'s S-ARCH-OWNERSHIP-02-design entry already noted the `available_delegates` elimination; this paragraph is the fix for `§19d`'s own body text not reflecting it.

**Correction (2026-07-02, `S-ARCH-OWNERSHIP-01-design`) — `available_delegates`'s `executing_agent_id` and `critique_agent` fields are known-wrong, do not build against them.** Both name a specific agent id directly inside another agent's Skill Profile data — the same peer-to-peer dependency this section's own principle bans ("an agent's decision to call on another agent... must be an inference the model makes for itself"), just moved from code into data. A harness-level deterministic lookup (`capability_slug → agent_id`) was also considered and also rejected — genericness doesn't cure it, only real agent judgment does. See `§19e` (Resource Ownership Brokers) for the corrected model: no agent's data ever names another agent; cross-agent skill needs are brokered through Michelle Manning (Project Manager, `PP-01`), who resolves the executing agent herself, as her own reasoning output, not a static field. The loop/depth-cap/`pending_confirmation` machinery in this section is still believed correct and reusable — only the resolution of *who executes* changes. Patch session for the shipped `S-ARCH-AGENT-LOOP-01` harness not yet scheduled as of this note; `S-ARCH-AGENT-LOOP-02`/`03` are blocked until it lands.

**Note (2026-07-08, `AA-148`, `S-ARCH-DELEGATION-REQUIRED-02`) — `delegate_to_agent` is always terminal for a `delegation_required` capability, regardless of the model's own `is_final` value.** `delegation_required` (`AA-142`) already means, structurally, "this capability's entire job is handing off, never answering directly" — a Format Skill hand-off never changes the facts/citations/review status it was given, so there is no legitimate case where the delegator needs another turn after the delegate responds. The harness (`execute.js`'s `runLoop()`) now treats every `delegate_to_agent` call from a `delegation_required` capability as terminal (`delegationRequired || turn.tool_input.is_final === true`), closing a narration leak where the model's own omitted `is_final:true` produced a superfluous wrap-up turn that narrated about the hand-off instead of relaying the delegate's real content. This does not touch the sniff test above — `is_final` remains genuine model judgment for every capability that doesn't declare `delegation_required` (Owen's retry, Priya's Escalate); it is only overridden here because the outcome was already a fixed consequence of a trait the model's own capability data already declares, not a live judgment being taken away.

---

## 19e. Resource Ownership Brokers [LOCKED `S-ARCH-AGENT-LOOP-02-design`, 2026-07-02]

**The rule:** certain platform resources are owned exclusively by one agent. No other agent, no harness code, no future `api/` route gets a second code path to that resource — access is structurally impossible, not merely discouraged. This is distinct from routing/orchestration (`§19d`), which stays fully agent-intelligence-driven with zero hardcoded targets. Ownership answers *"who is allowed to touch this data or state, ever"*; the Agent Loop answers *"how does one agent's request reach another agent's reasoning."* An agent that needs an owned resource cannot go around the owner — it can only ask the owner, through the normal Agent Loop delegation mechanism, and the owner decides how to help. **Rule #1 of this platform: no agent is dependent on another, ever, in its own data.** An ownership broker's code may only answer "is this caller allowed" — never "which agent should handle this." The instant a broker's code starts picking a target agent — even via a "generic" registry lookup — it has become hardcoded routing wearing a broker's costume. Only agent reasoning (the owner's own judgment, or the requester's own judgment to ask at all) may pick a target.

**Two ownership flavors exist in this platform already — do not conflate them:**

| | Exclusive Access-Control Broker | Collaborative Service Attribution |
|---|---|---|
| Example | Eleanor Voss / `the_Library` (`§19c`) | Dan Bingham / DB Assembly + AI Enrichment (`§19`) |
| Who can call it | Only the owner's broker code path | Any agent — it's shared infrastructure |
| What's enforced | Structural: no other file imports the primitives; credential check per caller | Nothing — everyone benefits from the specialist's traits shaping the process |
| Why | Real trust boundary — cross-agent leakage or unauthorized write is a breach | No trust boundary — the specialist is a collaborator, not a gatekeeper |

**A resource needs an Exclusive Access-Control Broker only when unauthorized access would break a real trust boundary** (data leakage across tenants/clients, an unauthorized write, identity impersonation) — not merely because one agent happens to specialize in the domain. Confusing the two produces either an over-locked platform (nobody can use a shared service) or an under-locked one (a real trust boundary left open).

**The registry (open — add rows here as new ownership rules surface, this list is not exhaustive; `S-ARCH-OWNERSHIP-02-design` walks the full agent roster to find the rest):**

| Resource | Owner | Broker | Status |
|---|---|---|---|
| `the_Library` (Data Room reads/writes) | Eleanor Voss (LB-01) | `lib/librarian.js` — `queryLibrary()`/`writeLibrary()` | ✅ Built (`S-LIBRARIAN-01a`/`02`/`03`) |
| DB Assembly + AI Enrichment (shared service, not access-gated — listed for contrast, not as an ownership boundary) | Dan Bingham (PS-01) | none — collaborative attribution only | ✅ Built (`S-PM-08`) |
| Full roster (all 21 agents) — `capabilities`/`skill_profiles`/`agent_capability_assignments` + `agents` table competency fields; **surfacing ranked candidates** for a delegated skill need (never unilaterally selecting — the requesting agent chooses, `S-ARCH-OWNERSHIP-02-design`) | Michelle Manning (PP-01) | `lib/project-manager.js` (`AA-86`) | ✅ Built (`S-ARCH-PM-BROKER-01`) — **but see 2026-07-08 note below: the built broker doesn't yet surface real Skill-level content, only the thin Capability wrapper (`AA-165`)** |
| Writes to an agent's own personnel file (training stats, skill/situational scores, docs/classes/chunks counts) | The Trainer (Susan Smith, TR-08) | `lib/knowledge-write.js` `resolveTrainingHolder()` | ✅ Built for taught items only (`AGR-01`): best-effort attribution, no access gate |
| An agent reading its *own* personnel file (self-read only, agent-to-agent — distinct from the human-facing Personnel screen, which is unrestricted UI display) | Each agent, for itself only | *new* — none exists yet | ❌ Not built |
| **Front-door chat/answer surface specifically** on the Market Intelligence screen (not every HITL moment on it — AI - Hypothesis Test's `override_warning` and Memory Consolidation's commit gate are separate, per-capability `§19d` gates owned by Priya/Elena respectively, clarified `S-ARCH-OWNERSHIP-02-design`) | Marcus Webb (GEO CSO Expert, CI-01) | *new* — the screen **has shipped** (`S-MARKET-INTEL-01a`–`d`, `MI-01`; `src/screens/MarketIntelligenceScreen.jsx` is live) | ❌ Not built — tracked by `AA-90` (open). **No longer blocked on the screen**; corrected `SES-50`, `v7.0.319`, where the blocking note had outlived the screen it named |
| Michelle Manning cross-agent `knowledge_entries` (RAG) access | *deferred* | *new* — needs its own gated broker, out of `AA-86`'s scope | ❌ Backlogged (`AA-92`) |
| `the_reasoning` (opinion/reasoning content) — a **third ownership flavor**, "Content-Owner Access," see `§19f` — gated by `data_room_tag`/`uber_access` like `the_library`, but multi-writer, no single arbitrating owner | Nadia Farouk (CI-03) + the Reasoner (`AG-20`, once built), each self-attributed | `lib/search-harness.js` (`store: 'the_reasoning'` branch) | ✅ Built (`S-ARCH-REASONING-LAYER-01`) — confirmed live 2026-07-16, 22 real rows in active use |

**Not yet catalogued — flagged, not resolved.** John noted there are likely more ownership rules not yet named. Any future design session that identifies one adds a row here immediately (Backlog Capture rule) rather than letting it live only in conversation. `S-ARCH-OWNERSHIP-02-design` walked the 7 Market Intelligence-track agents (Michelle, Marcus, Priya, Nadia, Owen, Sam, Elena) plus Alex Reeves — confirmed **Neither** for Priya, Nadia, Sam, and Alex (each reasons/formats and hands off through existing generic mechanisms, nothing exclusive to gate); Owen and Elena's classification stays explicitly deferred (Owen's critique-agent role, Elena's write-gating — both per prior John decisions, see `docs/FEATURES.md` `AA-81`). The remaining 14 platform agents (Chloe, Mike, Bob, Christy, Robyn, Brent, Pat, Susan, Dan, Riley, Claire, Victoria, Eleanor, plus a formal Robyn/v4 boundary decision) are **explicitly deferred to a future pass** — Dan and Eleanor are already resolved elsewhere in this table; the rest have no assigned session yet. Cleanup items found along the way are backlogged individually: `docs/FEATURES.md` `DB-20`, `AG-30`, `AG-31`, `SK-22`, `AA-91`, `AA-92`, `AA-93`.

**Logged reasoning as a byproduct, not a separate feature.** Every ask-the-owner hop is a real Agent Loop tool call — requiring a `reasoning` field on the request/delegate tool schemas costs nothing extra and gives an audit trail of *why* an agent asked and *why* the owner picked who it picked. This reasoning trail is exactly the "annotated decision transcript" training material `AGENT-ARCHITECTURE.md` §2 already defines as the most valuable, hardest-to-replicate kind — an owning agent's routing judgment can become its own Reasoning-dimension training material later (Supervised Adaptive, John approves before ingestion), same mechanism as any other agent, nothing new to invent.

**Note (2026-07-08, `AA-152`, `S-ARCH-DELEGATION-REQUIRED-03`) — for a `delegation_required` capability, Michelle's `recommended_agent_id`/`recommended_capability_slug` is treated as final by the harness, not merely a menu for the requester to pick from.** The registry row above's "never unilaterally selecting — the requesting agent chooses" language remains the default for every ordinary `request_help` caller — that discipline is unchanged, not silently rewritten. But `AA-142`/`AA-148` already established that a `delegation_required` capability's entire job is handing off, with no legitimate second judgment left for the requester to make after a hand-off; this session's own live baseline (5 direct `agent-selection-intent` calls against a realistic MI-screen Q&A display need) found Michelle's own reasoning already reliable — a correct top pick with honest, logged reasoning on every run that completed — while the actual production failure lived in the requester's own *second*, less-informed model turn re-grading a recommendation that was already reasoned once, in the open. `execute.js`'s `request_help` branch now auto-resolves straight to Michelle's own `recommended_agent_id`/`recommended_capability_slug` (validated against her own `candidates` array, never asserted directly) for `delegation_required` callers only — every other `request_help` caller still gets the full two-step hand-off, completely unaffected. This is not the previously-rejected `capability_slug → agent_id` deterministic lookup (`§19d`'s Correction note above) — Michelle's own live LLM reasoning still produces the recommendation every time; only the redundant second reasoning pass grading it, once already reasoned, is removed.

**Note (2026-07-08, `AA-165`, found during the `AA-153` design session, John's explicit priority — "I can't tell you enough how important this is") — Skills, not Capabilities, are supposed to be the atomic differentiating unit (`§2`, LOCKED: "Skills are now the atomic unit of the platform" — hierarchy Skills → Skill Profiles → Capabilities → Competencies → Agents; `PLATFORM-AGENT-RULEBOOK.md` AR-1.0 restates it). This registry row's own scope already named `skill_profiles` as part of what Michelle's broker owns access to. But the shipped code doesn't honor that: `fetchRoster()`/`rosterToContext()` (`lib/project-manager.js`) only surface `capabilities.description` (a short blurb) plus bare `intent_slugs` names and `format_output_types` — never `skill_profiles.method`/`.objective`/`.output_desc`, the actual Skill-level content, for any candidate, for any agent. Two agents with identical capability descriptions but wildly different underlying Skill depth would be indistinguishable to Michelle today; the platform's real differentiator (rich, well-built Skills) is invisible to the one reasoning process that's supposed to reward it. Root-caused, not yet fixed — needs its own session extending `fetchRoster()`/`rosterToContext()` to pull and surface real Skill-level fields. Any future session touching Michelle's broker or agent-selection quality must check this first, not patch at the Capability-description layer as a workaround (see memory `feedback-skills-are-the-differentiator`).**

---

## 19f. The Reasoning Layer [LOCKED `S-ARCH-REASONING-LAYER-01-design`, 2026-07-03]

**Origin — `AA-104`.** Surfaced while diagnosing `S-APPLE-04b`'s hop-budget bug: a `supersede`'s 2 Eleanor round trips (4 of 5 available Agent Loop hops) left almost no margin, and a model wobble exhausted the budget. Diagnosing *why* led to a deeper reframe (John): Eleanor (the Librarian) owns verified business fact, in and out of `the_library` — but Nadia (Data Analyst)'s correction output isn't always a verified fact. Sometimes it's her own interpretation/argument about an existing fact — a kind of content the platform had no home for. Checked against the live schema, not just the design doc's prose: `data_type`/`citeable`/`is_baseline`/`supersedes_id`/`confidence`/`override_flag`/`geo`/`program_area`/`partner_id`/`period` exist only on `the_library`; `knowledge_entries` has none of it. `APPLE-AGENT-1-v5-DESIGN.md` §5.10 (The Reasoner, not yet built) already specs writing `data_type: "learned"` into `knowledge_entries` — a column that table doesn't have. Before this section, there was, structurally, no physical home anywhere in the platform for an agent's own opinion or reasoning about a Data Room's content.

**The rule:** opinion and reasoning content — Nadia's Data Integrity Patch output, and (once built) the Reasoner's Memory Consolidation synthesis — lives in a new, physically separate table, `the_reasoning`. Not agent Behavior (that's the Behavior Skill Profile — config about how an agent thinks, unrelated). Not business fact (that's `the_library`). It is a third structurally-distinct thing: an agent's own judgment about the business data in a Data Room, kept apart from that Data Room's fact layer for the same reason `§19c` physically split `the_library` from `knowledge_entries` — different trust models must not share a table, because a physical boundary makes the guarantee true by construction, not by discipline.

**Why physically separate from `the_library`, specifically:** `§19c` already guarantees, structurally, that `the_library` has exactly one write path — Eleanor's broker, full stop, no exceptions. Nadia (and, once built, the Reasoner) must write opinion/reasoning content directly, with no round trip to Eleanor — that's the entire point, and it's what actually fixes the hop-budget bug (recording an opinion is no longer the same action as promoting a fact; the expensive Eleanor path becomes the rare, deliberate exception, not the default outcome of every correction). Those two requirements — `the_library` has exactly one write path, and Nadia/Reasoner write opinion content with zero round trips — are only simultaneously true if opinion content lives somewhere else, physically. It also keeps Demo Reset (§7, `S-APPLE-04c`) simple: `the_library`'s reset (`archive where is_baseline=false` / `restore where is_baseline=true`) stays completely untouched by anything in `the_reasoning`.

**Schema — `the_reasoning`:**
```sql
id                       uuid PK default gen_random_uuid()
tenant_id                text default 'global'
data_room_tag            text NOT NULL, FK -> data_rooms.tag
agent_id                 text NOT NULL          -- self-attributed author: nadia, reasoner, etc.
content                  text NOT NULL           -- the opinion/reasoning itself
embedding                vector
source_chunk_ids         jsonb default '[]'      -- the_library.id[] this reasoning is about (persists
                                                  -- the citations field both Nadia's and the Reasoner's
                                                  -- output schemas already produce, §5.5/§5.10)
source_question          text null               -- the original hypothesis/dispute/correction that triggered it
confidence               text null               -- high | medium | low
status                   text default 'active'   -- active | superseded | archived
supersedes_id            uuid null, FK -> the_reasoning.id   -- opinion revises opinion, insert-only, same
                                                              -- pattern the_library already proved
promoted_to_library_id   uuid null, FK -> the_library.id      -- set once promoted to fact
created_at               timestamptz default now()
```

**`the_library` gains one new nullable column and one new `data_type` value:**
- `promoted_from_reasoning_id uuid null, FK -> the_reasoning.id` — back-pointer to the `the_reasoning` row a promoted fact came from. Lineage now runs both directions: a `the_library` row can show what opinion produced it; a `the_reasoning` row can show what facts it cited (`source_chunk_ids`).
- `data_type` gains a 4th value, **`consolidated`** — reuses vocabulary already locked in §8 ("Memory Consolidation — the Reasoner turning one human correction into durable, structured long-term knowledge"), naming the action that produced the row rather than inventing new terminology. Distinct from `inferred` (a conclusion derived from real source documents) and `synthesized` (authored scenario content, anchored to real benchmarks but not derived) — a promoted opinion is neither; it's reasoning that was reviewed and accepted as now-authoritative.
  - **Confidence-tier mapping [decided 2026-08-07, John, `design-chi-99` / `CHI-99`]:** for answer-confidence purposes (the `LOO-007` weakest-link rule in `ci-answer-intent`, and `qg-review-intent`'s verification pairing), a `consolidated` citation caps the answer's `confidence_tier` at **`inferred`** — it is derived-from-real-sources reasoning, stronger than `synthesized`, never `sourced`. This mapping was undefined from this value's creation until `CHI-99`: live runs showed the drafter improvising (`sourced` on some runs — correctly gate-blocked — `synthesized` on others) on identical evidence, with 56 of 74 active `the_library` rows carrying `consolidated`. An over-hedged tier (e.g. `synthesized` where `inferred` was permitted) is a quality miss, not a gate violation.

**Integrity check, same shape as `AG-33`'s existing fix on `the_library.supersedes_id`:** every id in `source_chunk_ids` must be verified to belong to the same `data_room_tag` as the `the_reasoning` row itself — otherwise a bug could let reasoning cite another tenant's facts without the reasoning text itself leaking.

**Ownership — a third flavor, alongside `§19e`'s existing two:**

| | Exclusive Access-Control Broker (Eleanor/`the_library`) | Collaborative Service Attribution (Dan Bingham) | Content-Owner Access (`the_reasoning`) |
|---|---|---|---|
| Real trust boundary? | Yes | No | Yes — IP moat, per-Data-Room, per John (2026-07-03) |
| Who can write | Only the owner's broker code path | Anyone | Any agent legitimately scoped to that Data Room, writing its own content |
| What's enforced | One arbitrating owner decides for others | Nothing | Self-attribution (`agent_id`) + `data_room_tag`/`uber_access` credential check — no agent arbitrates *for* another agent |

Concretely: Nadia (Data Analyst) and the Reasoner (`AG-20`, once built) each write their own content directly — no delegation hop between them, no single owner agent standing in the middle. The credential check is the same one `queryLibrary()`/`writeLibrary()` already perform (`agents.data_room_access`/`uber_access` against `data_rooms`) — reused, not reinvented. This is deliberately *not* collaborative-shared (Dan Bingham's flavor) — content is gated by `data_room_tag`, same security boundary as `the_library` (Apple's agents never see Verizon's reasoning) — and deliberately *not* single-gatekeeper (Eleanor's flavor) — no one agent arbitrates another's write. `agents.uber_access` (the existing boolean, currently only Eleanor holds it for `the_library`) extends to the Reasoner for `the_reasoning`, same mechanism, second holder.

**Read access is generic, not a bespoke retrieval call.** `the_reasoning` is a `fetch_instruction` target in the shared prompt/enrichment pipeline (`api/prompt/ai-enrichment.js`, Dan Bingham's collaborative infrastructure, §19) — any agent answering a question in a Data Room automatically inherits accumulated reasoning as context, the same way RAG retrieval already works generically today (John, 2026-07-03: "it becomes the company's culture, so they get the same answers"). Gated by `tenant_id` + `data_room_tag`, identical two-tier scoping to `the_library`.

**Promotion (opinion → fact) still goes through Eleanor, unchanged.** Recording an opinion in `the_reasoning` never touches Eleanor. Promoting one to a `the_library` fact (a new `insert` with `data_type: 'consolidated'` and `promoted_from_reasoning_id` set) is still a write to her table, reached the same way any cross-agent ask is — a real, logged Agent Loop delegation, using the already-built `on_accept_intent_slug` hand-off (`AA-103`). Promotion is deliberate and rare, not the default outcome of every correction.

**Code structure — one public entry point, not two, per John's request (2026-07-03) to avoid an unnecessary second importable module:**
- **`lib/search-harness.js`** — the only file any `api/` route imports to reach either `the_library` or `the_reasoning`. Exports `queryContent({ requestingAgentId, store: 'the_library' | 'the_reasoning', ... })` and `writeContent({ requestingAgentId, store, operation, ... })`. Dispatches internally on `store` — a generic data field, same shape as `execute.js`'s `format_contract.handler` dispatch (`§19b`: "dispatch by data field, never by identity") — never an identity conditional.
- Internally, each `store` branch keeps enforcing its own distinct policy (Eleanor's single-gatekeeper check for `the_library`; the multi-writer `data_room_tag`/`uber_access` check for `the_reasoning`) before touching its table. The trust boundaries are not merged — only the public surface is. `§19c`'s guarantee ("no other file imports `the_library`'s primitives") becomes "no file but `lib/search-harness.js`" — same shape, one file instead of two to check against (extends `SE-06`'s planned enforcement grep).
- **`lib/vector-search.js`** — a new, generic, policy-free low-level primitive (`embedAndSearch({ table, rpcName, queryText, matchCount, extraParams })`) extracted from `lib/librarian.js`'s previously-duplicated `embedText()`/`searchTheLibrary()`. Confirmed live duplication (2026-07-03): `lib/rag.js`'s `queryRAG()` and `lib/librarian.js`'s internal primitives were two independently hand-written copies of the same embed-then-RPC-search mechanic. `lib/search-harness.js`'s two internal branches both call this shared primitive instead of hand-rolling their own. `lib/rag.js`/`queryRAG()`/`knowledge_entries` are explicitly **not** touched or ported onto this primitive in this pass — deferred (`AA-105`, `docs/FEATURES.md`) to avoid risking regressions on live functionality; `lib/librarian.js`'s existing exports (`queryLibrary`/`writeLibrary`) are preserved as thin wrappers so no existing caller needs to change.

**MCP exposure — not built now, not blocked by this shape.** Per the platform's existing MCP model (`SV-03`), a Service becomes an MCP tool by wrapping an existing function at a `deepbench/{intent}/{format}` path — `search-harness.js`'s single clean signature is easier to wrap later than multiple scattered ones would have been. The one genuinely new question for that future work — how an external (non-agent) MCP caller maps to a `requestingAgentId`/credential at all — is out of scope here, already deferred (`SV-03`/`SV-04`, `S-future`/`S-MCP-01`).

**What this does not change:** `§19c`'s guarantees for `the_library` are unchanged — still exactly one write path, still Eleanor's alone. `knowledge_entries`/`queryRAG()` are unchanged, untouched this pass (`AA-105`) — true of that pass; since `AGT-354` (`v7.0.1077`) `queryRAG()` searches pieces (`§1`). `§19d`'s Agent Loop mechanism (`request_help`, `on_accept_intent_slug`) is unchanged — promotion still uses it exactly as built.

---

## 19g. The Generic Visualization Layer [LOCKED `S-ARCH-VIZ-01-design`, 2026-07-06]

**Origin — `MI-13`.** Found live 2026-07-06 (`S-ARCH-DISPLAY-LOOP-01-design`, from a screenshot): Theory Evidence's `projected_state` (Stress Test's before/after metrics) rendered as plain text rows even though `recharts` was already a project dependency. The narrow fix — hand-roll one chart component for this one field in `EvidenceColumn` — was rejected mid-design (John, 2026-07-06) as the same anti-pattern `§19b` exists to prevent: a hardcoded, capability-specific piece of Layer 2 code standing in for what should be data. `docs/FEATURES.md`'s other open chart item, `MI-03` (Data Room default charts, `S-MARKET-INTEL-03`), independently confirms nothing in the platform has ever addressed "charting" as a concept — it describes "pre-built static charts carried from v4," not agent-driven, not even live-data-driven.

**The rule:** whether a piece of agent output deserves a chart, what shape that chart should take, and what values/labels go into it are inferences the formatting agent makes for itself — the same standing principle `§19d` established for delegation ("an inference the model makes for itself... never code that inspects a result afterward and decides on the agent's behalf"), applied one layer further down the stack, to visual presentation instead of orchestration. Layer 2 owns exactly one generic thing: given a `chart_type` string and matching `chart_data`, draw it. It never owns *which* type applies to *which* capability's content — that would be `§19b`'s banned `if (capability_slug === 'x')` conditional, wearing a chart instead of a route.

**The mechanism — three pieces, one already fully generic:**

1. **Schema convention (`visualization`)** — an optional object property added to a Format Skill's existing JSON output schema (`format_contract.schema`), alongside whatever content fields that skill already returns (e.g. `qa-answer-format`'s `headline`/`body`/`citations`):
   ```json
   "visualization": {
     "type": ["object", "null"],
     "description": "Only include this if the content you're producing contains metric-driven, comparable, or trend-shaped data that would help the reader more as a chart than as prose. Omit entirely (null) if nothing here is naturally chartable.",
     "properties": {
       "chart_type": {
         "type": "string",
         "enum": ["bar_pair"],
         "description": "bar_pair: a set of one or more before/after or current-vs-target single-value comparisons, one pair per metric."
       },
       "chart_data": { "type": "array", "description": "Shape depends on chart_type — see that type's own registered contract." },
       "caption": { "type": "string", "description": "One plain-language sentence: what this chart shows and why it matters." }
     }
   }
   ```
   `chart_type`'s enum is the platform's current chart-type registry (starts with one member, grows additively — see below). `chart_data`'s inner shape is defined per chart_type, documented where that type is registered, the same way each backend `HANDLERS` entry (`§19b`) documents its own expected request shape without the dispatcher needing to know it. `caption` is the agent's own plain-language read of what the chart shows and why it matters — carried alongside the chart, not reconstructed by Layer 2 from raw values.

2. **Reasoning criteria — JSON Schema `description` fields, not Behavior prose, not RAG.** Verified against the live schema and runtime code, not assumed: a Format Skill Profile's `method`/`objective`/`output_desc` columns are **never assembled into the system prompt for this skill type**, in either path that exists today — the native `buildSections()` path (`db-assembly.js`, the `format`-type branch builds its section content from only `output_type`/`section_structure`, nothing else) or the override path every format-last call actually uses (`execute.js`'s `fetchFormatOverride()`, `AA-77`, an identical minimal `output_type`/`section_structure` build). Those columns are Supabase-side design documentation, not live instruction, for Format Skills specifically — unlike Identity-type profiles, where `objective`/`method` genuinely are assembled into the prompt (`db-assembly.js` lines 82-84). **Superseded by `AA-169` (`v7.0.965`): all three homes -- `buildSections()`, `fetchFormatOverride()` and `api/plan.js`'s two sites -- now render `objective`/`method`/`output_desc` and the `guardrails` lists through one exported `renderFormatSection()` in `db-assembly.js`; the schema-`description` home for reasoning criteria stands.** The one channel proven to reach the model in both paths is `format_contract.schema` itself, passed verbatim as the Anthropic tool's `input_schema` (`request-receivable.js`) — including every property's `description` field. So the reasoning criteria for `chart_type`/`chart_data`/`caption` live as `description` text directly on those schema properties, domain-agnostic by construction — "does this content contain metric-driven, comparable, or trend-shaped data that would help the reader more as a chart than as prose? If yes, which registered chart_type's shape matches, and what are the actual values? If no, omit `visualization` entirely" — never "for capability X, always emit chart_type Y." This is also the more portable home for it: copying the `visualization` schema fragment onto a different skill carries its own reasoning with it — no separate profile update required (see Portability, below). **Not `knowledge_entries`/RAG** (`fetch_instruction` → `queryRAG()`, `api/prompt/ai-enrichment.js`) either way: RAG retrieval is semantic and per-query, appropriate for supplementary recalled content, wrong for an instruction that must be present every time the schema property itself is present.

3. **`ChartRenderer` + `CHART_RENDERERS` registry (Layer 2, `SharedUI.jsx`)** — one generic component, dispatch-by-string-key on `chart_type`, structurally identical to the backend `HANDLERS` registry `§19b` already locked (`request-receivable.js:10`): `const CHART_RENDERERS = { bar_pair: BarPairChart }`. A screen that wants to show whatever chart an agent chose does exactly one thing: `result.visualization && <ChartRenderer type={result.visualization.chart_type} data={result.visualization.chart_data} caption={result.visualization.caption}/>`. That call site never branches on which capability produced the data — it would render identically for a Stress Test result, a Data Room chart, or an unrelated future screen's content. Each registered renderer draws its own type-specific presentation (axis labels, legends, bar labels) — that specificity is expected and lives with the renderer, not with the calling screen.

**What stays deterministic, and why that is not a `§19b` violation:** the closed `chart_type` enum and its registered renderers. Layer 2 can only draw types it has renderer code for — unavoidable in any generic system, the same non-violation as `§19b`'s `KNOWN_HANDLERS` throwing a 501 for an unimplemented handler rather than silently no-op-ing. Adding a second chart type later is additive (register one more renderer, extend one enum) — it is never a reason to write capability-specific Layer 2 code, and it never touches an existing renderer or an existing skill's schema.

**No new call, no new latency, no new `ai_activity_log` row.** `visualization` is one more optional property in a JSON schema already sent as an Anthropic tool's `input_schema` on a call the formatting agent was already making (`§19b`, `sendRequest()`). The agent reasons about content and visualization together, in the same single inference pass — there is no separate "chart decision" request/help hop, no second agent in the loop.

**Ownership — an extension of Format Skill Exclusivity, not a new exception.** Only a display/editor agent may hold a Format Skill at all (`STANDARDS.md` §13 rule 14, enforced going forward by `SE-04`) — a content specialist (Priya, Nadia, Sam) never reasons about its own presentation. `visualization` is additive to that same exclusive domain: any display agent that already owns a Format Skill can be given the `visualization` schema fragment and reasoning criteria on its own Skill Profile. It is not inherited platform-wide the moment one agent (Alex) gets it — each display agent that should be able to visualize needs the same fragment added to its own profile, once, the same way each of Alex's existing schema fields had to be defined once for him and would need defining again for a second display agent.

**Portability (worked example, not yet built):** if a future "cooking info" screen's capability also routes its formatting through Alex, he reasons about *that* content with the exact same domain-agnostic criteria — extracting e.g. before/after calorie values from a recipe substitution into the same `bar_pair` shape, with his own labels and caption — with zero changes to his Skill Profile. Two things could still require one-time, additive work, neither of them capability-specific: a genuinely new `chart_type` the registry doesn't have yet (register one renderer, reusable by anyone after), or a different display agent (not Alex) owning that screen's formatting, who would need the same schema fragment and criteria added to their own profile once.

**Migration status:** the mechanism itself — schema convention, reasoning-criteria pattern, `ChartRenderer`/registry — is built and proven live in `S-ARCH-VIZ-01` against Alex's real `intelligence-review-format` skill, independent of any screen. `S-MI-13` is its first concrete consumer: `EvidenceColumn` swaps its old hardcoded `projected_state` plain-text block for the generic `<ChartRenderer/>` call. `MI-03` (Data Room default charts) is not retrofitted onto this mechanism in either session — logged separately, `S-MARKET-INTEL-03`.

---

## 19h. Live Agent-Orchestration Visibility [LOCKED `S-MI-42`, 2026-07-09]

**Origin.** `§19d`'s own words: the Agent Loop's reasoning trail — visible, logged, attributable — is "the product's core credibility claim to a sophisticated technical stakeholder." Before this session, that trail was only visible *after the fact*: a hop's `request_help`/`delegate_to_agent`/critique dispatch had to fully resolve (multi-second real LLM latency) before its result reached Column 3's Agent Routing drawer, or before the chat's working-status indicator swapped to a new message. This section adds live visibility of the same real events, as they happen, without changing what those events are or how they're decided — genuine agent-reasoned delegation (`§19d`) remains the only mechanism that produces them.

**The mechanism — two generic, additive primitives, neither capability-specific:**

1. **`_onEvent` callback, threaded through `runLoop()`/`runCapability()`/`resumeCapability()`/`resolveAccept()`** (`api/capabilities/execute.js`) exactly like `_hop_counter`/`_deadline` already are — an explicit param, never closure state, so it survives arbitrarily deep nested recursion unchanged. Defaults to a no-op when absent, so every existing/future caller that never passes it is byte-identical, zero overhead. Fires a `{ type: 'delegation', fromAgentId, fromCapabilitySlug, toAgentId, toCapabilitySlug, toIntentSlug, viaTool, reasoning? }` event at all 5 real dispatch points in `runLoop()` — critique dispatch, `request_help`'s PM-broker call, the `delegationRequired` auto-resolve, the plain `delegate_to_agent` call, and a new `delegation_return` event when control genuinely falls back to the same agent for another turn (never fired for a terminal hand-off, since nothing legitimately "returns" from one). Every event fires the instant its target is resolved (a real Supabase lookup, the model's own tool-call argument, or Michelle's own already-produced recommendation) — never speculative, never fired before the referenced identity is real.
2. **Opt-in `stream:true` SSE transport on `handler()`** — reuses `api/plan.js`'s own proven idiom verbatim (`text/event-stream`, `data: <json>\n\n` lines, `data: [DONE]` sentinel), not a new transport. Every branch keeps its exact current plain-JSON behavior when `stream` is absent — the opt-in is per-request, not a capability-level or platform-level switch. Client-side, `MarketIntelligenceScreen.jsx`'s `readSSEResult()` mirrors `CreateWorkOrderScreen.jsx`'s existing reader — same idiom, not a second one. Live delegation events forward into the chat's shared `workingStatus` (`setStatus`/`onDelegationProgress`, one write path for both this session's live micro-hop events and the pre-existing scripted macro-hop swaps — see `STYLE-GUIDE.md` §5a) with `kind: 'orchestration'`, rendered with distinct two-tone styling from ordinary scripted status lines.

**What this does not change.** No new delegation decision, no new routing logic, no new agent capability — every event this mechanism emits corresponds to a dispatch point `§19d`'s Agent Loop already reasons through. This is observability layered on top of an existing mechanism, not a new one. `_onEvent` itself is still purely in-request/in-memory and unchanged — a fresh callback is supplied by the handler on every leg, including each `continue` call. **Correction (`S-ARCH-DURABLE-RESUME-02`, 2026-07-14 — this section previously claimed checkpoint-resume semantics were entirely unaffected; live-confirmed false.** A checkpoint landing *after* a delegation decision was announced via `onEvent` but *before* the nested call was dispatched previously caused a resumed hop to re-enter `runLoop()` from persisted `conversation_history`, re-ask the model for a turn it had already answered, and re-fire an identical `onEvent` — the duplicate "routing to X" row (`AA-185`, live-confirmed via two identical consecutive delegation events). The nested call's own partial work was also simply abandoned on resume, never resumed, producing orphaned `durable_hops` rows (`AA-187`, confirmed via two orphaned rows from the live repro). The fix is a pre-dispatch checkpoint: the budget check now runs *before* `onEvent` fires and before the nested call starts, persisting the model's already-decided-but-undispatched delegation in a new `pending_delegation` column; `resumeCapability()` reads it and dispatches directly with a fresh full budget. `onEvent` now only ever fires once a delegation is either dispatched live or resumed from a persisted `pending_delegation`, never re-derived by asking the model again.

**Correction (`S-ARCH-NESTED-RESUME-01`, 2026-07-16 — this section's own prior correction above fixed only half of `S-ARCH-DURABLE-RESUME-02`'s gap; live-confirmed the other half was still open.** The pre-dispatch checkpoint fix persisted a decided-but-undispatched delegation so a resume could dispatch it directly — but if that nested dispatch itself then checkpointed (its own budget ran out one hop later), `dispatchDelegation()`'s `nested_checkpoint` outcome dropped the nested job's `job_id` entirely, and the outer job's own checkpoint persisted `pending_delegation: null` — clearing the only field that recorded a delegation was still owed, while `conversation_history` was left ending in an unresolved `tool_use` block. The client's resume loop then re-entered `runLoop()` from that dangling history, which Anthropic rejects with a 400 (`AA-195`, live-confirmed via `durable_hops` row `64f1a7e7-317a-4907-8ec0-f6b41dae3e37`). The fix: `pending_delegation` gains a second valid shape, `{ waiting_on_job_id, tool_use_id }`, set whenever `dispatchDelegation()` itself checkpoints instead of clearing the field to `null`. `resumeCapability()` now checks this shape first, before its existing "decided but not yet dispatched" branch, and — when present — actively resumes the nested job (`resumeCapability()` called recursively, idempotent on an already-terminal row) so a single outer resume drives real progress down the whole chain: still-in-progress re-checkpoints the same wait-state unchanged, a completed nested job builds the real `tool_result` and resumes `runLoop()` from it, and a failed nested job fails the outer job with an honest error referencing the nested failure instead of ever feeding Anthropic a dangling `tool_use` block again.

**What this does not cover — flagged, not silently hidden (`AA-171`, unfixed as of this session).** `runQaWithQualityGate()`'s guardrail-block path (`MarketIntelligenceScreen.jsx`) still hardcodes `agent_id: "sam"` for the failure-triage call — that call is screen-scripted, bypasses `runLoop()` entirely, and is therefore structurally invisible to `_onEvent` (there is no harness dispatch point to hook). It correctly receives only the plain scripted-style working-status line, never the orchestration marker, until `AA-171` is fixed. If `AA-171`'s eventual fix routes Sam's involvement through Owen's own `request_help` reasoning (the only fix that would pass `§19d`'s sniff test), it lands on an already-instrumented dispatch point automatically — zero new code in this mechanism required.

**Extension — non-delegation frames on the same seam (`LAV-1d` v7.0.3, `AA-179` v7.0.8–v7.0.11, 2026-07-31; John-approved design).** The `_onEvent` vocabulary above is no longer delegation-only. Two additions, both opt-in-stream, both §19p-identified where born, neither a new decision point:
- **`prompt_assembled`** (`LAV-1d`) — fires at `runLoop()`'s model-call seam once per hop, carrying the full assembled `system_prompt` for that execution's span. Shipped v7.0.3; this paragraph is its retroactive doc entry.
- **`assembly_work` / `assembly_work_complete`** (`AA-179`) — fire from the prompt-assembly seam (`enrichPrompt()`), making pre-turn work visible live: Data Room / roster / `the_reasoning` / personal-knowledge fetches (completion-only, real `matchCount`) and Dan Bingham's REFLECT/Synthesis model calls (start→complete pairs, real `tokens`). Worker attribution is a data mirror of `§19e`'s broker registry (`the_library*` → Eleanor, `roster` → Michelle; everything else self-attributed per `§19f`) — attribution only, nothing branches on it. Resumed hops emit nothing (enrichment doesn't re-run). **Rendering rule, same bar as `§19d`'s sniff test: these frames must never render as delegation** — no edges/arrows, distinct muted treatment (`STYLE-GUIDE.md`) — deterministic broker work and prompt-service collaboration are shown as what they are, never dressed as agent-reasoned routing. The same discipline governs shipping order: consumers guard/render first, the emit lands last, so no deploy state ever renders these frames with delegation styling. This extension also closes the `AA-179` trace blind spot: Eleanor's/Michelle's broker log rows now carry the run's `trace_id`/`span_id` (columns pre-existing; `LAV-1d`'s "cannot be keyed to a run" scope-out is obsolete from v7.0.11).

---

## 19i. AI Pattern Tracking — The Three-Layer Model [LOCKED, rewritten 2026-07-21, supersedes the Four-Source Trust Model below]

**Origin.** Live design conversation with John, prompted by his own framing of *why* pattern tracking exists: it is the platform's primary showcase that real AI reasoning — not deterministic code — drives every hop of every agent loop, at a scale where cost, frequency, and behavior can be measured per pattern, per agent, and per Product Focus Area. Reviewing the prior model (the Four-Source Trust Model, preserved below for history) against that purpose surfaced five unaddressed governance questions, none of which the prior model answered: (1) how do we know we're missing a real pattern a model now exhibits, (2) how do we know our names/definitions are industry-standard rather than invented, (3) how do we know the catalog itself isn't inventing patterns even when detection is honest, (4) how do we handle an industry rename/redefinition, (5) how do we handle a model doing something genuinely new. Grounded in real external research before answering: OpenTelemetry's GenAI Semantic Conventions (a real, versioned, cross-vendor standard for LLM/agent call schema, in active development since April 2024) and Anthropic's own "Building Effective Agents" paper (the real source for 5 of this platform's pattern names — prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer). Full research citations: see the design conversation transcript, `S-AI35-REGISTRY-design`, 2026-07-21.

**The core problem with the prior model:** it tangled three separate concerns — *what really happened* (a fact), *how we prove it* (a detection method), and *what we call it* (a name from the literature) — into one flat catalog plus one hardcoded write-time function. Each of those three has a different lifecycle (real behavior changes only when the model changes; detection quality improves independently; industry terminology shifts independently again), and tangling them is exactly why a rename or a newly-observed behavior felt expensive. The rewrite separates them into three layers.

### Layer A — Call Facts (write-time, generic, no pattern names)

Every call captures real, structural, checkable facts about what happened — independent of whether any pattern currently has a name for it:
- `tool_calls[]` — real name/arguments/result per tool invocation, not a boolean
- `retrieved_chunk_ids[]` — real ids if retrieval happened, not just a `rag_retrieved` boolean
- `sub_calls_chained[]` — which other calls this one's output fed into, or was fed by. **Built `LOG-49` (v6.3.153) as the OpenTelemetry-style `span_id`/`parent_span_id` links, not as a stored fact:** each capability execution mints one `span_id` (every row it writes shares it); a delegated child execution carries `parent_span_id` = the caller's `span_id`. The chain itself ("this call orchestrated N children") is **derived at read time** by the Displayer (`LOG-38`) from those two links — the same read-time-derivation posture as `model_modality`. The writer captures links, never the conclusion.
- `input_references_other_deliverable` — did this call's input structurally embed another capability's real prior output. **Built `LOG-49` (v6.3.153):** set true once a delegate's returned result has been folded back into a turn's input within the same `runLoop` (the integrate/synthesis step); a pure single hand-off never sets it.
- `gated_subroutine_fired[]` — which internal gates actually executed (e.g. the REFLECT sub-call)
- `self_reported_claims` — whatever structured fields the model's own output declared (e.g. a case/reasoning-entry id) — captured, never trusted alone. **Built `LOG-49` (v6.3.153):** a bounded allowlist of reference-id-shaped fields, captured verbatim from the model's own structured output into its own quarantined `call_facts` key — never merged into the trusted fact-half, never validated at write time (corroboration is the Displayer's job).
- **`retrieval_method` per context fetch — added 2026-07-23 (`design-log-23-0723`), John's explicit call.** Record *how* context was obtained, not just that it was: retrieved by similarity/embedding search vs. fetched by direct lookup (and any future mechanism on its own terms). A single "context was fetched" boolean is not a Layer A fact — it collapses two different mechanisms into one signal, and a Layer B rule reading it cannot be honest no matter how it is written. **Live proof this is not hypothetical:** `ai-enrichment.js`'s `rag_retrieved` is exactly that collapsed boolean, and Michelle Manning — Project Manager's `source: "roster"` profile resolves to `getRosterCandidates()` → a plain full-table read with no embedding anywhere — yet trips the flag, so 1,199 of her routing calls are permanently tagged `rag`. See `LOG-42`. Note the consequence for Layer B's own worked example above: `RAG = retrieved_chunk_ids.length > 0` inherits this bug as written, since a lookup also produces "chunks" — the rule must key on the retrieval method, not on chunk presence.

None of this requires knowing a pattern name in advance. This is what makes a genuinely new model behavior show up automatically once someone writes a Layer B rule for it, instead of requiring new capture code at every call site first.

### Layer B — Classification Rules (versioned, evaluated at read time, re-derivable without a backfill)

A pattern name is a *derived label* over Layer A facts, not something baked into the row at write time. Each rule: `pattern_slug`, `rule_version`, `evidence_tier` (the prior model's 4-bucket idea survives here, correctly reframed as *what kind of proof a rule is allowed to use* — mechanical fact / gated-behavior / self-report-then-verify / cross-call inference — not as a fixed list of 24 patterns each needing its own bespoke write-time check), and the actual condition over Layer A facts (e.g. RAG = `retrieved_chunk_ids.length > 0`; Reflection = `gated_subroutine_fired includes 'reflect'`; Case-Based Reasoning = `self_reported_claims.case_id exists AND that id is real in the_reasoning`).

Because classification happens at read time from immutable Layer A facts (the same principle `AA-181` already proved out for `cost_usd`), a rule can be corrected or a pattern renamed by editing the rule once — every past and future row re-derives correctly, with no migration. This directly answers governance questions (4) and (5) above: a rename is a one-line rule edit, and a new pattern is a new rule evaluated against facts already being captured, not new instrumentation.

**Who names a hop — decided 2026-07-23 (`design-log-23-0723`), John's explicit call. Resolves `LOG-26`.**

A pattern name on an individual hop is assigned by a **Layer B rule**, never by an agent asked to judge the hop and never by the model naming its own pattern. The distinctions that matter are structural facts, not interpretations — Request Routing vs. orchestration is exactly `willResolveFinal` (`api/capabilities/execute.js`), i.e. whether the delegating agent synthesized the result or the target's output became final. Reading a model's reasoning text to infer that would be less reliable than reading the fact directly, and would cost a real LLM call per hop for a display label.

The model's own reasoning is not discarded — it displays **alongside** the rule-derived name (already carried on the `delegation` event as `reasoning` and already rendered). The name is earned from verifiable evidence; the reasoning explains it in the agent's own words.

Susan Smith — Trainer's role is unchanged and remains Layer C only: she governs which names are allowed to exist. She is never invoked to classify an individual hop.

*Note this only holds because Layer B computes names at read time — nothing writes a pattern name into the log row. That is what makes a rename free (edit the entry, every past and future row re-derives) and it is precisely what today's write-time stamping does not allow; see `LOG-42` for a live case of a wrong name frozen into 1,199 rows.*

### Layer C — Pattern Vocabulary (citation-governed, answers questions (1)-(3) above)

- `pattern_slug`, `name`, `description`
- `citation` — **required, no exceptions.** Every entry must point to its real published source (a paper, Anthropic's own documentation). An entry without one may not exist.
- `maturity_status` (experimental / stable / roadmap — mirrors OTel's own maturity levels for its GenAI conventions)
- `last_reviewed_date`
- `superseded_by` — nullable forward-pointer for a renamed/retired entry, so historical logged data never silently loses meaning (same "historical data is honestly labeled, never silently corrected" principle the prior model already established below)
- `linked_rule_version` — which Layer B rule, if any, currently detects it. A pattern may legitimately exist here with no rule yet — that's "known but not yet wired," never "doesn't exist," same non-fabrication guarantee the prior model held.

**Schema location, decided this session:** `ai_activity_log` (Layer A) needs new columns/fields for the facts above — no change to its being the one central table. `PATTERN_CATALOG`'s governance fields (citation, maturity, review date) move out of the static `shared/ai-patterns.js` file into a real Supabase table — this metadata is operational and needs editing without a code deploy, the same reasoning already applied to `dev_version_counter`/`feature_id_counter` in this exact codebase. `SERVICE_CATALOG` is unaffected. Layer B's rule *evaluator* is code; whether individual simple rules are data-driven or stay as one-function-per-pattern code is an implementation decision for whichever session builds Layer B, not decided here.

**Governance requirement carried over from the prior model, tightened:** existing `PATTERN_CATALOG` entries were never uniformly checked against this citation requirement — some predate the "verify the real term first" discipline even existing as a written rule. All current entries must be re-verified against real sources under this new schema before the model is considered complete, not grandfathered in. `LOG-28`'s question (whether Memory Consolidation is a real generic pattern or Elena's own capability-specific mechanism) was the first concrete case this audit took, and it is **RESOLVED — 2026-07-22, `AI-35` `2b`**: confirmed a real, generic, citable pattern, promoted as *Persistent Advice Storage* (Bignold et al. 2021, `arXiv:2102.02441`), **not** Elena's own capability-specific mechanism. See `docs/AI-35-2b-migration-log.md`. **The audit it opened is not finished** — `AI-35` is still `partial`, and the re-verification requirement in the sentence above stands for every entry that has not yet been through it. (Corrected `v7.0.319`, `SES-50` — the clause went 38 days carrying a question that had already been answered, and a session reading it on 2026-07-29 reported that question to John as live beta work. **LOCKED** governs the *decision*, never the *currency of a citation*; the close-out sweep that stops a repeat is `CLAUDE-DESIGN.md` Step 5c.)

**Historical data cannot be retroactively corrected** — this principle from the prior model is unchanged and still governs Layer A/B: nothing recorded pre-rewrite can be assumed true or false after the fact. Pre-existing rows keep their original frozen classification, labeled honestly, forever; only rows logged after the new model ships get the versioned, re-derivable treatment.

**Amendment — human-authorized anomaly correction [added 2026-07-23, John's explicit ruling, `design-log-37-0723`]**

The "historical data cannot be retroactively corrected" principle above stands as the **default**, not an absolute bar.

**The exception:** a specific, identified anomaly that John and a session have reviewed together and reached alignment on may be corrected — when John explicitly authorizes that correction. Authorization is **per-anomaly and belongs to John alone**. No session may correct historical data on its own judgment, however confident, and reaching alignment is not itself authorization.

**Why the default has an exception at all.** The original principle rests on an epistemic claim: we cannot know after the fact what a historical row really did, so relabelling it would be fabrication. That reasoning is sound where it applies — but it is not universal, and `LOG-37` produced the counter-example. Row `id=19175` (2026-07-23) carries `patterns_used: [… 'rag']` alongside `call_facts: {retrieval_method: 'direct-lookup'}` with zero retrieved chunk ids. That row does not merely look doubtful — it is **mechanically self-contradicting**. Where Layer A facts prove a stored label false, "we cannot know" is no longer true, and freezing a known-false label is not honesty; it is preserving a known error.

**What this does not license:**
- It does **not** weaken the corollary below — no reconciliation table, alias column, or permanent old→new mapping artifact, ever, for any reason.
- It does **not** cover rows that are merely *uncertain* or *named differently today*. **Provable falsity is the bar**, not preference.
- It does **not** authorize a blanket sweep. Each anomaly is its own reviewed, authorized decision.
- Where a row's original meaning is genuinely unrecoverable — `LOG-46`'s `tool-use` conflated two mechanisms and recorded neither — no authorization helps. That data is gone. The honest treatment stays exclusion at read time (`LOG-16`'s `isPatternTrusted()` precedent), never invention.

**Corollary, locked 2026-07-22 (live design conversation, John, `design-ai-35-2b-0721` — a mistake that had already recurred across multiple prior sessions before being caught and written down here):** never build a reconciliation table, alias column, or any other artifact whose job is to map an old/legacy identifier forward to its current Layer C entry. Any such mapping is itself a second thing that must be kept in sync with Layer C — exactly the class of problem this three-layer model exists to eliminate. The correct behavior is always: read Layer A/log data as it currently exists, read Layer C as it currently exists, join them live, and let anything with no current match fall into the existing generic "not yet catalogued" fallback (already built, `useAIActivity.js`) — the same honest treatment as any other unclassified row, no special-casing, no permanent bridge-building between what a pattern used to be called and what it's called now.

**Extension — provable-fact backfill via intent-provability [added 2026-07-24, John's explicit ruling, `design-log-42-0724`]**

The amendment above sanctions correcting a *stored label* where Layer A facts contradict it. This extension adds a **more conservative** remediation that leaves the label untouched, plus a second route to the "mechanically determinable" bar.

**Second route to the bar — intent-provability.** The amendment proves falsity from a row's own `call_facts`, but `call_facts` is null on ~99% of historical rows. A pattern is *also* mechanically determinable when the row's **intent** (in `feature`) **structurally pins a single technique** — evidenced by that intent's realized pattern-set being uniform across runs (`agent-selection-intent` → always the routing signature; contrast task intents like `ci-answer-intent`, whose pattern varies run-to-run). Because intent is present on nearly every row, this route reaches history that `call_facts` cannot.

**Remediation — backfill the fact, never the label.** Where a historical anomaly is provable by either route, the sanctioned fix is to **backfill the provable Layer A fact** (e.g. `call_facts.retrieval_method: "direct-lookup"`), leaving `patterns_used` frozen as the honest legacy record. Layer B then re-derives the pattern correctly at read time, uniformly with every other row. This is preferred over the amendment's label-correction: it adds ground truth rather than overwriting a classification, and needs no display special-casing.

**Bounds.** Backfill only mechanically-determinable facts — never inferred, never fabricated (e.g. never synthesize `retrieved_chunk_ids` for a lost retrieval). Task-intent history whose facts are genuinely unrecoverable stays unresolved — honest read-time fallback, never invention. Per-anomaly, John-authorized, as the amendment requires.

**The sorting test for any anomaly.** Does the intent provably pin the pattern? Yes → structural, backfillable now. No → task, awaits forward facts + Layer B; not recoverable on history.

**Deliberated exceptions [John, 2026-07-24].** The mechanically-determinable bar is the **default, not an absolute**. Specific anomalies will warrant backfilling a fact that is *not* strictly provable. Allowed only under a **higher** gate, never a lower one: the reasoning for that row-class is written down, John and the session reason it through and explicitly find it safe, and John authorizes it per-anomaly. Two hard conditions: (1) **preference is never sufficient** — the documented safety finding is the gate; (2) **provenance is marked** — any non-provable backfill records how it was justified (`proven` vs `authorized-by-judgment`), so the fact layer stays honestly distinguishable and a judgment call is never later read as an observed fact.

### Layer C — Self-Maintenance Mechanism [added 2026-07-21, `design-ai-35-0721`]

The schema above defines what a governed vocabulary entry looks like, but not how it stays current — this closes that gap. Answers the same governance questions (1)-(3) on an ongoing basis, not just for the one-time launch audit.

- **Trigger:** at read time, when Layer B evaluates a row's Layer A facts and no existing rule's condition matches, despite the row carrying non-trivial facts (real tool calls, retrieved chunks, self-reported claims, etc.) — that mismatch is the "new pattern recognized" event. An empty-facts row (nothing happened) is not a trigger; a rich-facts row nothing currently classifies is. **Sequencing note, confirmed 2026-07-21 (`design-ai-35-0721`):** this trigger structurally cannot exist before Layer A's rich fact capture (Step 3) and Layer B's rule evaluator (Step 4) both exist — today's write path only captures a handful of booleans, not the rich fact set this trigger condition depends on. The staging log and Susan's promotion mechanism (below) are fully buildable and independently testable now (fed by direct/manual candidate entries, e.g. the Step 2b citation audit); the live automatic per-call trigger is wired in as part of Step 4, the earliest point the "no rule matches" condition is actually computable.
- **Staging, not direct write:** the trigger appends a row to a new candidate log (proposed table: `pattern_candidates` — exact schema is an implementation decision for whichever session builds this) describing what was observed. It never writes directly into the governed Layer C vocabulary table. Append-only means concurrent triggers from different agents/calls cannot collide with each other, unlike a shared counter or a shared row update.
- **Real-time, async, never blocking:** the trigger fires immediately on detection, not on a batch/scheduled scan. It never blocks the originating call's user-facing response — the user gets their answer first; candidate logging and everything downstream of it happens after, off the critical path.
- **Single owner for promotion:** Susan Smith (Trainer Agent, `src/data/agents.js`) is the sole agent responsible for reading `pattern_candidates` and promoting entries into the governed vocabulary. She is invoked live, as a real agent capability call through the normal harness path (logged like any other agent turn, per Rule #1 — no hardcoded backend script does this instead of an agent reasoning about it), each time a candidate needs evaluating. Single ownership exists specifically to avoid the write-collision class this codebase has already hit twice at the data layer (`dev_version_counter`'s `AZ-19`/`S-MOBILE-ROSTER-01` collision, `feature_id_counter`'s `AA-197`/`AA-198` and `CHI-13`/`CHI-14` collisions) — here applied to the vocabulary table instead of a counter.
- **Her judgment covers two kinds of matching, not one:** (a) against the already-governed vocabulary — is this candidate already known under a different description, in which case she does not create a duplicate; and (b) against other still-pending candidates — if two different calls (e.g. two different agents, or the same agent twice) produced candidates describing the same underlying new behavior, she recognizes and promotes it once, not once per candidate. Only a genuinely new, unmatched candidate gets researched fresh (real citation required, same non-fabrication rule as the base schema) and promoted.
- **Independent of `AA-88`:** Susan has a separate, not-yet-built queued task (`AA-88`, personnel-file-write broker) that this does not depend on — different resource, can be built and shipped on its own.

**Full detail and the ordered build sequence** (doc rewrite → vocabulary schema + self-maintenance mechanism → citation audit run through that mechanism → Layer A capture → Layer B classifier → migration cutover → rollup views): see `AI-35` in `docs/FEATURES.md`, restructured 2026-07-21 to carry this scope.

---

### Archived — Four-Source Trust Model [superseded 2026-07-21 by the Three-Layer Model above — kept for history, not current]

<details>
<summary>Prior model (2026-07-16 – 2026-07-21)</summary>

**Origin.** John live-tested the MI screen, noticed the Agent Routing drawer had stopped showing pattern info for some events, and traced the underlying question further than the display bug: *how does a pattern ever get into `ai_activity_log.patterns_used` in the first place, and can that mechanism lie?* Read live in `request-receivable.js`'s `sendRequest()`: `patterns_used` spread a Supabase-declared field (`intent_technical_services`, set once on an Intent Skill Profile) into **every call** of that intent, unconditionally — no runtime check that the specific call actually exercised the pattern. This section closed that gap by requiring a pattern be logged only from one of four legitimate sources: (1) **Mechanical** — computed directly from the call's own real shape (`structured-output`, `tool-use`, `prompt-chaining`, `guardrails`, `agent-delegation`, `rag`). (2) **Declared-and-triggers-real-behavior** — legitimate only where the declaration causes the behavior to run (REFLECT, Prompt Compression). (3) **Self-reported by the model.** (4) **Deterministically inferred/verified by the harness.** Write side lived in `buildPatternsUsed(isJson, guardrailsRan, delegationOccurred, ragRetrieved)` (`request-receivable.js`); read-side trust boundary in `useAIActivity.js`'s `computeByPattern()`/`isPatternTrusted()`. This model's real limitation, surfaced by the governance questions above: pattern names were written once at write time and frozen forever, with no path to correct a classification or add a new pattern without new per-call-site code — exactly what the Three-Layer Model above replaces.

</details>

---

## 19j. Deliberately-Empty Findings — "I checked and found nothing" [discovery `design-chi-65-0723`, 2026-07-23 — NOT LOCKED, two open questions below]

**Origin.** `CHI-65` — selecting a candidate theory on Channel Intelligence crashed the entire page with React error #31 ("Objects are not valid as a React child (found: object with keys `{text, citations}`)"). Root-caused this session; the crash turned out to be a symptom of a contract gap, not a render bug on its own.

### The gap

Priya Nair — Forecast/Theory/Performance Expert — returns a hypothesis test as three sections (`supports`, `complicates`, `consider`), each shaped `{text, citations}` (`hyp-hypothesis-test-intent`'s `traits.schema`). Alex Reeves — Screen Controls Editor — then renders them into the Column 2 card via `intelligence-review-format` (on the `screen-controls` Capability), whose schema repeats the same shape. **What the screen displays is Alex's output, not Priya's** — worth stating, because the reverse was assumed for most of this session before it was checked.

`complicates.text` is typed `["string","null"]` in **both** schemas, and `intelligence-review-format`'s own guardrail (*"complicates.citations may be empty only if complicates.text is null"*) treats null as a valid state. So:

> **A deliberate "I checked and found nothing" and an accidentally-dropped field arrive as the identical value.** Nothing in the contract, the validator, or the guardrails can tell them apart — and neither can a human reading the card.

Nothing catches it downstream either. `parseModelTurn()` (`request-receivable.js`) validates **only that top-level required keys are present** — `required.filter(key => !(key in input))`. It does not check types, does not recurse into nested objects, and does not reject null. The `stop_reason` truncation signal `HAR-9` added is only consulted when a required key is *missing*, so it never fires here. Tracked as `HAR-14`.

### Decided

- ~~**The section is always shown, never hidden.**~~ **Withdrawn 2026-07-23 by John, later the same session** — see "The screen holds no content policy" below. The screen shows what the agent filled and nothing else; a section the agent never filled simply isn't there.
- **The sentence is authored by the agent, not the screen.** Platform code must never write "no complicating factors found" — that is the platform putting words in an agent's mouth. Wording varying run to run is accepted and expected (John, 2026-07-23). **This is the load-bearing decision of this whole section** — every other conclusion here follows from it, including the withdrawal above.
- **It must be the content specialist who says it, not the display agent.** Only the agent that performed the analysis knows whether it actually looked. A display agent asserting "nothing was found" is asserting something it has no way to verify. This is also why it does not violate `intelligence-review-format`'s own *"never introduces a claim the content specialist did not already make"* rule — the display agent renders the statement, it does not originate it.
- **Once a deliberate empty is always written out, the ambiguity dissolves by construction:** text present means considered, text absent means something broke. They stop being the same value.

### Open — not decided, do not build against either

1. ~~**Who reviews the analysis before it reaches the screen?**~~ **Sequenced 2026-07-23, John's explicit call: ship the instruction first, decide a reviewer on real evidence afterward — do not add one on speculation.** See "Why a reviewer is second, not first" below. The two candidate shapes are recorded here so a future session doesn't re-derive them, **neither chosen**: (a) Alex Reeves — Screen Controls Editor — gains `can_request_help` and pushes back when a card isn't fit to show — costs a turn only when something is wrong, but **requires amending §19d's LOCKED line that a `delegation_required` formatter's hand-off is *always* terminal** ("a Format Skill hand-off never changes the facts... there is no legitimate case where the delegator needs another turn"); that supersession is John's call, not a session's. (b) Owen Marsh — The Proofreader — gains a second Intent Skill on his existing `quality-gate` Capability, scoped to theory review — does not touch §19d, but costs an agent turn on *every* theory test. Note `qg-review-intent` is **not reusable as-is** for either: its schema returns `{answer, citations, confidence_tier}` and its five guardrail rules are Q&A-specific, so pointing it at a hypothesis test would mean rewriting the one Skill Marcus's answers depend on. Also note the hypothesis-test chain has **no review step at all** today (`INTENT_CHAINS.hypothesis_test`), where the Q&A chain runs Marcus → Owen Marsh — The Proofreader → display; that asymmetry is real regardless of which shape is eventually picked.
2. ~~**What the screen does when a section is still unusable after all of the above.**~~ **Decided 2026-07-23 (John) — and the question itself was the wrong one.** The screen does nothing about it: it renders what it was given and never authors content. See "The screen holds no content policy" below.

### The screen holds no content policy [decided 2026-07-23 — supersedes this session's own earlier fallback proposal]

**John, 2026-07-23, overturning a decision this session had already talked him into:** *"why is the screen forcing content? Why are we not just displaying whatever the agent provides? If we want better or enforce content we should do it at the agent level — remember the whole premise of this platform is to remove hardcoding."*

**This session had reached the opposite answer and was wrong.** It proposed the screen render a fallback line (`No input at this time`) whenever a section came back empty, defended as "a fault report, not a finding." That defence was a rationalization: it is still platform code writing a sentence into a card where an agent's words belong. Showing a section the agent never filled is the same error one step further — the screen asserting a section exists when the agent said nothing about it. **Both are recorded here as ruled out, with the reasoning, so a future session doesn't rediscover the same appealing shortcut.** The earlier "always show the section, never hide it" decision falls with them: its rationale (a missing section reads as an oversight) is an argument for making the agent reliable, not for the screen faking reliability the agent didn't deliver.

**The settled division:**

- **Agent level — the guarantee.** The content specialist fills every section. If she has nothing for one, she says so *in her own words* ("no conclusions found for this section," however she phrases it). Enforcement of that belongs to agent mechanisms — the Skill instruction now, an agent guardrail later — never to screen code.
- **Screen level — no content decisions at all.** Render what came back. A value that isn't usable text renders nothing. The screen never invents a line, never labels a gap, never decides a section exists.
- **The one thing that is not a content decision, and stays:** the screen must not hand React an object where a string goes. That is a type error, the same class as passing a number where a date is expected — it decides nothing about what is shown, it only stops the page from dying (`CHI-65`). Everything visible still comes from the agent.

**Accepted gap, John's explicit call:** if the content specialist forgets, the section is simply absent and the user gets no explanation. That is knowingly accepted for now and caught later by an agent guardrail (§19j question 1), not by screen code. `LOG-54` is what will say how often it actually happens.

**What this rule does *not* cover: the platform reporting its own failure [added 2026-07-23, `design-chi-66-0723`].** This section bans the screen writing about *the analysis* — labelling a gap, asserting nothing was found, deciding a section exists. It does **not** ban platform code stating that the platform broke. Those are different jobs and only the first one puts words in an agent's mouth.

That distinction is load-bearing, and it was nearly lost: `CHI-66`'s design session first read this section strictly enough to conclude a crashed drawer must render *nothing at all*, silently. John pushed back on the resulting behaviour and the stricter reading turned out to be wrong on its own terms — a crash notice describes the platform's own state, not Priya Nair's — Forecast/Theory/Performance Expert — findings. The precedent was already shipped and already uncontroversial: `MarketIntelligenceScreen.jsx` has carried five `kind: "error"` chat bubbles for months ("Something went wrong reaching Marcus — try again."), and nobody has ever read those as the screen authoring agent content.

**The test to apply:** does the sentence make a claim about what an agent did, found, or should have returned? If yes, it is content and this section forbids it. If it only says the platform failed, it is a fault report and is allowed. "No complicating factors were found" is forbidden. "Something went wrong displaying this" is not.

**Why staying silent was actively worse, not just unnecessary.** A silently-blank drawer is indistinguishable from a section the agent legitimately left empty — which is *the exact ambiguity this whole section exists to eliminate*, recreated one layer down. And it is recoverable ambiguity: when a drawer crashes the data is intact and merely unrenderable, so a fresh call usually renders fine. Silence withholds the one fact that makes it recoverable. `CHI-66` shipped "Something went wrong displaying this — ask your latest question in chat again." on this reasoning.

**The corollary that survives unchanged:** the fallback still carries no retry control, because re-rendering the same unrenderable data re-crashes deterministically. Not crashing, and not lying about why, are both the screen's job. Authoring the agent's content is not.

**Handoff unchanged.** The content specialist still sends her content to the display agent, who fills the drawer exactly as he does for every other control on that screen. Nothing in this decision changes the existing chain — it only removes the screen-authored copy this session had proposed adding to it.

**Why the earlier rejection doesn't apply here.** A hardcoded line was proposed and rejected earlier in this same session, correctly: at that point it would have *replaced* the agent stating her own finding. Once the always-state-it instruction ships, she is supposed to have spoken — so the fallback is no longer a substitute for content, it is a report that content is missing. Different job, and the rejection does not carry over.

### Scope for the next (coding) session

Three things ship together, and the third is not optional:

1. **The instruction** — `hyp-hypothesis-test-intent`: fill every section; if you have nothing for one, say so in your own words. Mirrored on `intelligence-review-format` so the display agent carries her statement through rather than inventing one of his own.
2. **The crash guard only** — `MarketIntelligenceScreen.jsx` L2106-2108: never hand React an object. A value that isn't usable text renders nothing. **No fallback copy, no placeholder, no forced heading** — see "The screen holds no content policy" above; this is the constraint most likely to be quietly re-broken by someone trying to be helpful.
3. **`intelligence-review-format`'s guardrail must be reworded in the same session.** It currently reads *"complicates.citations may be empty only if complicates.text is null"* — the moment the instruction requires text always, that line contradicts it. This is not part of the deferred reviewer question; leaving it would ship a Skill that argues with itself.

   *Worth knowing while rewording it: that guardrail is already being violated in live data with nothing catching it.* Completed hop `baa64ec7` (2026-07-08) carries a full-paragraph `complicates.text` alongside `citations: []` — the exact combination the rule forbids — and the result was stored and rendered normally. So the rule is not enforced by any mechanism today; rewording it is necessary to remove the contradiction, but do not assume the reworded version will be obeyed either. Enforcement is §19j question 1's problem, not this line's.

`LOG-54`'s signal is *not* folded in here. It was proposed as a natural fourth on the reasoning that the crash guard must already detect the condition — but that reasoning only held while the screen was going to render something about it. With the screen holding no content policy, a detection hook exists solely to serve logging, which is `LOG-54`'s own scope to design, not a rider on this one.

### Why a reviewer is second, not first

**No reviewer can distinguish a deliberate empty from an accidental one today.** Owen Marsh — The Proofreader — and Alex Reeves — Screen Controls Editor — both see exactly what the screen sees: `{text: null}`. Neither holds information the screen lacks, so either would be guessing. A reviewer only becomes meaningful *after* the content specialist is required to always write something — at that point an empty section is unambiguous non-compliance, and there is finally a rule to check against. Adding a reviewer before the instruction exists buys nothing and costs a turn.

**And there is currently no evidence about how often this happens.** Queried live 2026-07-23: `durable_hops` holds only four *completed* `hyp-hypothesis-test-display-intent` rows in the platform's history (latest 2026-07-08), none with an empty section — rows are only written when a call checkpoints, so most calls leave no row at all. `ai_activity_log` stores metrics only, never payload content. The single observed occurrence is `CHI-65`'s own crash.

**That is itself a gap, not just a fact — tracked as `LOG-54`.** "Decide on real evidence" is only executable if the evidence gets collected; today nothing anywhere records that a section came back empty. `LOG-54` must land before question 1 can be answered on data rather than on another single anecdote.

**`LOG-54` SHIPPED (`v7.0.246`, 2026-08-25) — the signal exists, and question 1 is now answerable by query rather than by anecdote.** `ai_activity_log.call_facts.empty_sections` records, per call, which **declared-required** properties of a structured response arrived empty. Derived in `api/prompt/request-receivable.js` (`extractEmptyDeclaredSections()`, wired into the STEP-4 `buildCallFacts()` assembly), generically from `format_contract.schema` — no intent, agent or capability conditional anywhere in it (`.claude/rules/capabilities-are-data.md`).

**The ledger choice was measured, not assumed, and it reverses this section's own 2026-07-23 guess.** The note above reaches for `durable_hops`; that is the wrong ledger and always was. Read live 2026-08-25: `durable_hops` holds **64** completed `hyp-hypothesis-test-display-intent` rows, of which only **3** carry the section keys at all, because rows are written only when a call checkpoints. `ai_activity_log` holds **343** `hyp-hypothesis-test-intent` and **437** display-intent rows, **every one** with non-null `call_facts`. So the honest restatement of the gap is not "four unobserved calls" but *343 content calls that went unobserved*.

**The value is tri-state, and the middle state is load-bearing:**

| What you see | What it means |
|---|---|
| key **absent** | the observation does not apply (no declared object schema, no `required`, or a text call) — or the row predates `v7.0.246` |
| **`[]`** | checked N required properties, **all filled** — the compliant case |
| `["complicates", …]` | these required properties arrived empty, sorted |

**Do not "tidy" the `[]` into an omission.** It is a deliberate exception to `buildCallFacts()`'s omit-when-empty convention, because question 1 asks whether she complies *reliably* — which needs the denominator (calls actually checked) and the numerator (calls with an empty section) out of the same column. Omitting `[]` collapses "checked, all filled" into "never checked", so a silently broken derivation would read as **perfect compliance** and fail toward *"don't build the reviewer"*, invisibly. Same assert-both-directions lesson as `.claude/rules/supabase-column-grants.md`. Guarded by `tests/regression/LOG-54-empty-section-signal.js`, whose negative control is a *compliant* call: `complicates.text` carrying her own "no complicating factors were found" with empty citations must report `[]`, never `["complicates"]`.

**What counts as empty** is whole-value and type-driven: `null`/absent, whitespace-only strings, empty arrays/objects, and arrays/objects all of whose members are empty. `0` and `false` are **content** (`override_warning: false` is a real answer). **Accepted under-report, stated rather than hidden:** a section carrying citations but no text (`{text: null, citations: ["c1"]}`) counts as *filled*. Rare, and the conservative direction — it misses a possible failure rather than inventing one.

**Deliberately NOT on `SIGNATURE_FIELDS`** (`lib/pattern-vocabulary.js`): this is a diagnostic fact, not pattern vocabulary — the `LOG-109` posture for `http_status`/`extraction_outcome`. Promoting it to a criteria key is Susan's review path plus a §19k amendment, never a silent allowlist edit; the guard asserts it stays off. Cardinality is bounded by construction — the value is a subset of one schema's declared `required` list (k=4 for `hyp-hypothesis-test-intent`, k=7 for `intelligence-review-format`, read live), sorted so identical compliance states collapse to one signature. Never a count, never free text — that is the `LOG-91` blow-up this avoids.

**Question 1 is still open and this does not answer it** — it makes it answerable. The query is:

```sql
select feature,
       count(*) filter (where call_facts ? 'empty_sections')                          as observed,
       count(*) filter (where jsonb_array_length(call_facts->'empty_sections') > 0)   as with_empties
  from public.ai_activity_log
 where call_facts ? 'empty_sections'
 group by feature;
```

Nothing here changes what any user sees: it writes one bounded key on rows that already carry `call_facts`, authors no content, and touches no rendering path. "The screen holds no content policy" above is untouched.

**Whichever shape (1) takes, it must pass §19d's sniff test.** A deterministic "if `text` is null, push back" is a hardcoded reflex — the same shape as the "always seek backup" trait already rejected there. It only passes if the reviewing agent judges *this particular* output unfit and states why in a logged reason.

### Fault classification (`HAR-15`, 2026-07-28)

A platform fault report is this section's other half: not agent content, but the platform stating honestly what broke. `HAR-15` makes that statement possible by classifying a model-call failure **once, at the throw site** — `classifyAnthropicFailure()` in `api/prompt/request-receivable.js`, the only place that holds both the real HTTP status and the real response body. Nothing downstream re-derives the verdict from an English message.

- **`status` stays our own API's semantic.** An upstream dependency failure is a `502` from `/api/capabilities/execute`, and it remains one. Overwriting it with the provider's `400` would claim the *client's* request was malformed and would change the route's external HTTP contract. The provider's real status travels alongside as **`upstreamStatus`**.
- **Consumers branch on `failureClass`/`faultCode`, never on `status`.** This is load-bearing: `502` is a member of `TRANSIENT_ANTHROPIC_STATUS`, so a permanent, un-retryable `400` presents as a transient status to any consumer keying on `status`. `HAR-17`'s one-automatic-recovery gate (§19o, `.claude/rules/transient-failure-recovery.md`) must read `failureClass` — reading `status` would auto-retry precisely the class the rule forbids.
- **A permanent fault surfaces immediately, with honest copy and no retry advice.** `anthropic-credit-exhausted` renders one sentence at every error surface and suppresses the raw provider JSON (which carried the provider's internal `request_id` into the Pipeline Log). "Try again" is actively wrong advice for a failure that will repeat identically forever — the same reasoning that produced `DAT-7`'s denied-write branch, which this extends rather than parallels.

Cross-references: §19o (transient-recovery constraint), `.claude/rules/transient-failure-recovery.md` (the rule itself, unchanged by this session).

---

## 19k. AI Pattern Tracking — The Runtime Signature Model [discovery `design-log-38-0724`, 2026-07-24]

**Extends `§19i` (LOCKED, not modified here).** This section is the concrete realization of `§19i`'s
Layer A/B/C model, decided in a live discovery with John. Full reasoning: `docs/harvests/LOG-38-signature-discovery-0724.md`.

**Three named services (John's naming — "Layer A/B/C means nothing and will be forgotten").** Each maps
to a `§19i` layer, and each has a *different* caller:

| Service | `§19i` layer | What it does | Who calls it |
|---|---|---|---|
| **Log Writer** | A | snapshots the structured **signature** into `ai_activity_log.call_facts` at write time | the **harness**, on every AI call (hot path — must be cheap, never block) |
| **Log Displayer** | B | derives the pattern **name** at read time by matching signature → gold criteria | the **frontend** (the 3 consumers), at render time — *not* the harness |
| **Pattern Definer** | C | Susan Smith — Trainer defines gold patterns (name + definition + citation + **criteria**) | the **agent path**, occasionally, when a new pattern needs naming (off critical path) |

### The signature

- A **signature** is the deterministic, **agent-agnostic** decode key for a single log row — the ordered
  set of elements that determine which pattern(s) it used. `agent_id` is **stripped** (that is what makes
  one signature match many rows). The only log column that seeds it is `ai_activity_log.feature` (the
  intent slug); everything else is derived from config.
- **Two zones:** a **config-half** (envelope — always derivable) and a **fact-half** (what happened —
  sparse; a null element drops out).
  - Config-half: `capability_skill_profiles.capability_slug` / `.skill_profile_slug`,
    `skill_profiles.traits` (`source` / `schema` / `intent_allowlist`), `execution_type`. **Skill types
    read: `knowledge`, `intent`, `format` only** — `identity` out (agent-ID, breaks agent-agnosticism),
    `behavior` out for now (no pattern-driving traits today).
  - Fact-half (from the Log Writer): `tool_calls`, `retrieved_chunk_ids`, `retrieval_method`,
    `gated_subroutine_fired` (built, `LOG-37`); `input_references_other_deliverable`,
    `self_reported_claims` (built, `LOG-49`, v6.3.153). `sub_calls_chained` is **not stored** — it is
    derived at read time (the Displayer, `LOG-38`) from the `span_id`/`parent_span_id` plumbing columns
    `LOG-49` added, the same read-time-derivation posture as `model_modality`. `span_id`/`parent_span_id`
    join `trace_id` as **plumbing** backing the signature — never criteria keys themselves.
  - **Two divergences from the original `LOG-49` ticket, both deliberate (confirmed with John,
    `design-log-49`, and shipped v6.3.153):** (1) **a migration was in scope** — `span_id`/`parent_span_id`
    are real, indexed `ai_activity_log` columns (and on `durable_hops`, persisted across checkpoint/resume
    exactly as `trace_id` is), not `call_facts` jsonb keys, because the read-time chain reconstruction is a
    self-join far cleaner as indexed columns; facts 2 and 3 stayed in `call_facts` with no schema change.
    (2) **`sub_calls_chained` is read-time-derived, never written** — only the raw `span_id`/`parent_span_id`
    links are captured; deriving/naming orchestration is the Displayer's job (`LOG-38`). Do not read the
    old ticket's "no migration / `call_facts` fact" wording as current.
- **`guardrails` is a per-skill *column*, not a skill type** (there are **5** skill types, not 6).
  Declared guardrails are on ~100% of skills → no signal; the Guardrails pattern is decoded from the
  **fact** `gated_subroutine_fired`.

### Storage — snapshot the values, derive the name

- The **signature raw values** are **snapshotted at write time** (frozen on the row) → the row never
  drifts. This *extends* `LOG-37`'s existing `call_facts` capture — one unified write-time capture, not a
  parallel mechanism (Log Writer).
- The **pattern name is derived at read time** and **never written into the log.** A pattern rename is a
  one-line edit to the gold row; every past and future row re-derives instantly (self-cleanse). Writing a
  name into the log is exactly the frozen-label defect this replaces (`patterns_used` / the false `rag`).
- **History:** rows predating the snapshot are **backfilled** with a signature computed from current
  config — for structural intents this is provable per `§19i`'s intent-provability, and freezing it also
  ends drift for those rows. The fact-half stays null on history (unrecoverable, `LOG-46`) so contingent
  patterns (RAG-augmented) correctly do not assert. **Provenance is date-based** (`created_at` vs the
  capture-start date), **no per-row flag.**

### The Log Displayer — a plain view, generic match, no per-pattern code

- The connector is a **plain Postgres view** (NOT materialized → live, self-cleansing, no refresh). It
  matches the log's signature against each gold pattern's **structured `criteria`** — one generic
  comparison for every pattern (`signature @> criteria` for equality/presence; a bounded operator set for
  comparisons like `chunks > 0`). **Adding a pattern is a data insert (a gold row) — no CASE branch, no
  view edit, no deploy.**
- The view **never runs AI.** The semantic judgment ("this behavior is Request Routing") happens **once**,
  when the Pattern Definer defines the pattern; the view replays that frozen judgment cheaply, per row.
  Semantics at definition time, equality at query time.
- **Unclassifiable rows fall out** via `LEFT JOIN` (a **rich** signature matching nothing — an empty one is
  expected, not a signal). That is a standing diagnostic pointing at one of three causes: the signature
  (capture bug), the pattern inventory (a new pattern → Pattern Definer), or the criteria (too narrow).
- **Scale:** aggregate by **distinct signature** (~dozens, bounded by ~29 intents), never per-row; compute
  in the DB (`GROUP BY`). No stored summary — the summary *is* the live aggregate.
- **Read-shape split (`LOG-131`, v7.0.83, 2026-08-10):** signature assembly is single-sourced in the
  `log_row_signature(ai_activity_log)` SQL function — edit it there only, never fork the expression into
  a view body. `ai_call_patterns` itself is a per-row LATERAL over that function, so an
  `ai_activity_log_id` filter pushes to the pkey index (point lookups cost the rows requested, not the
  whole log — the pre-split shape blew anon's 3 s cap from the Agent Routing drawer). The two rollup
  views carry the distinct-signature dedup **internally** (the Scale bullet above governs them, not the
  point-lookup view). Everything stays plain views — this split changes where the work happens, not the
  never-materialize / self-cleanse posture. Known cost: the function's EXISTS sublinks are not
  planner-inlinable, so the full-log rollup paths run ~2.1× slower (`LOG-132` tracks the headroom).
- **Returns** a *set* of pattern objects per row — `slug`, `name` + `definition`/`citation` (gold), `role`
  (`primary` = the `intent` pattern / `supporting`), `evidence` (which element fired the match). Three
  honest states: governed match / matched-but-uncatalogued (`humanizeSlug`) / not-yet-classified.

### Self-maintenance trigger

An unclassified rich signature → a `pattern_candidates` row stamped with the triggering
`ai_activity_log.id` (`source_ai_activity_log_id`) → Susan Smith — Trainer is invoked to name it. This is
what populates `source_ai_activity_log_id` for new candidates going forward (`§19i` Layer C
self-maintenance; the existing 26 stay null, never backfilled).

### What this eliminates

Hardcoded pattern-naming, wherever it lived: the static `PATTERN_CATALOG`, write-time
`buildPatternsUsed()`/`patterns_used`, per-pattern CASE logic, and the hand-maintained `SERVICE_LABEL`
dictionaries. Every "what pattern is this" call reads the one view; every *pattern* is data. The generic
matcher is the only code, written once, hardcoding no pattern. Legacy code is retired at cutover
(`LOG-40`), not instantly.

### Build breakdown (each its own kickoff-gated coding session; run in parallel where deps allow)

POC first (de-risk before the build): **`LOG-64`** (prove signature→pattern join, hand-built signatures,
one case) → **`LOG-65`** (run every anomaly `LOG-42`/`53`/`59` through it; requirements-missed gate).
Then: **`LOG-66`** (Pattern Definer — add `criteria` column + extend Susan's flow), **`LOG-67`** (Log
Writer config-snapshot capture), **`LOG-68`** (self-maintenance trigger + `source_ai_activity_log_id`),
**`LOG-69`** (historic backfill), **`LOG-38`** (the Displayer view itself), **`LOG-70`** (rewire the 6
consumers), **`LOG-49`** (remaining facts), **`LOG-40`** (cutover), **`LOG-41`** (rollups).

### Signature field order [locked `design-log-64-0724` (LOG-64 POC), 2026-07-24]

The discovery deliberately left exact element positions open; the LOG-64 POC forced and fixed them.
**Ranking principle: intrinsic telling-ness under *full attribution*** — "if this field is present, how much
does it collapse the pattern space?" — **not** telling × coverage. A null field drops out of the signature
entirely, so coverage is already handled by removal; penalizing sparsity again in the stored order
double-counts the same absence. Under full attribution **facts are proof, config is only propensity → facts
rank above config**, below the `intent` anchor:

1. `intent` (anchor) · 2. `retrieval_method` · 3. `tool_calls` · 4. `gated_subroutine_fired` ·
5. `sub_calls_chained` · 6. `retrieved_chunk_ids` (count) · 7. `assembled_skill_slugs` (k→i→f) ·
8. `model_modality` (embedding/generative/none — config-band lead; **added `design-log-65-0724` (LOG-65 POC 2)**) ·
9. `capability_slug` · 10. `traits.schema` · 11. `traits.source` ·
12. `input_references_other_deliverable` · 13. `self_reported_claims` · 14. `traits.intent_allowlist` ·
15. `execution_type` · 16. `trace_id` (plumbing, last).

Three caveats on the order (all locked with it): **(a)** the order is a diagnostic + canonical-aggregation-key
aid, **not the matcher** — `@>` is order-independent (proven empirically in the POC); get it directionally
right, do not over-perfect (no single order is optimal for every pattern). **(b)** "attributed fields move up"
requires the stored signature be an **ordered projection** (canonical, gaps-removed), not a bare `jsonb` object
(LOG-67). **(c)** facts-over-config holds for **contingent** patterns only; the **primary/structural** pattern
is provable from `intent` + config alone (history/backfill), which is why `intent` is #1 and
`assembled_skill_slugs` stays upper-middle. POC result + full reasoning: `docs/harvests/LOG-64-poc-signature-join-0724.md`.

### LOG-65 POC 2 outcomes — anomaly gate + criteria shape [locked `design-log-65-0724`, 2026-07-24/25]

Ran the full anomaly set (`LOG-42`/`53`/`59`) through the LOG-64 join and settled the open
`criteria`-shape question. Gate **passes**. Full detail: `docs/harvests/LOG-65-poc-anomaly-requirements-0724.md`.

- **One missed requirement found → one new field (`model_modality`, #8) — GUARD ROLE ONLY; the
  naming role it was introduced with was overturned (historical note below).** The intent anchor
  (`intent` from `feature`) is a real slug **only for the 7,136 `agent-turn` rows**; for router
  rows the intent is in `call_facts.tool_calls`, and for the raw embedding subroutines
  (`LOG-59`) there is no intent at all. `model_modality` (source: the existing `ai_activity_log.model`
  column; `text-embedding-* → embedding`, `null → none`, else `generative`) is a **read-time
  derivation** — no new capture, not stored in `call_facts`. Its one standing role is the
  **false-generation guard**: it structurally forbids any generation pattern from matching a
  non-generative row (false `rag` dies by assertion, not omission). Guard: `none` assumes null
  `model` = deterministic — correct only while `model` is logged wherever a model runs. **The guard
  is live in the gold data, verified 2026-08-25 (`LOG-73`): of the 33 `pattern_vocabulary` rows, the
  8 whose `criteria` assert `model_modality` all assert `generative` — none asserts `embedding`.**
  > **Historical note — the naming role, overturned 2026-07-25 (`S-LOG-66`, John's call); folded
  > into the body 2026-08-25 (`LOG-73`, `v7.0.261`).** The POC gave `model_modality` a second,
  > *naming* role: one gold row (`criteria: {model_modality: embedding}`) would have named the
  > embedding subroutines "Vector Embedding / Retrieval Subroutine". When that subroutine was
  > actually run through the Pattern Definer, Susan **DISCARDED** it — "a foundational NLP primitive
  > already inside RAG/HyDE, not a distinct behavioral/orchestration pattern." The reason is kept
  > verbatim because it is what stops the pattern being re-proposed. **John's call (`LOG-73`):
  > embedding rows are accepted as unclassified** — Locked constraint 7 below already surfaces them
  > via `LEFT JOIN` rather than dropping them, and no non-pattern label (subsystem / `feature`) is
  > invented for them. This is a **standing and growing** honest-unclassified class, not a legacy
  > one: 5,081 embedding rows at the 2026-08-25 measurement, **3,740 of them written after this
  > overturn**, the most recent one day before it was taken.
- **`criteria` uses a BOUNDED three-operator set, not pure `@>`.** Proven live: a real retrieval row
  logs `retrieval_method='mixed'`, so `@>`-equality on `similarity-search` **misses** it; RAG needs
  `retrieved_chunk_ids > 0`. The set is exactly: **`@>`/equality (presence)**, **`in` (enumeration)**,
  **numeric `>` (contingent facts)** — three operators, not an open expression language.
- **Merged patterns = Shape B: one gold row per pattern with `intent in [...]`.** Both shapes resolve
  correctly (`agent-selection-intent` and `ci-routing-intent` both → Request Routing); Shape B wins on
  single-sourcing (name/definition/citation, one-edit rename) now that the operator set exists anyway.
- **The Displayer returns a SET** (primary + supporting), via the one generic operator matcher — proven
  on a rich row returning {Request Routing, Output Guardrails, RAG}, no per-pattern code.
- **Coverage — a DATED MEASUREMENT, never a standing invariant. Remeasured live 2026-08-25
  (`LOG-73`); recompute before citing it.** The POC's *"going-forward unmatchable = 0"* is
  **retired**: it never covered embedding rows (the overturn above), and the platform's own log
  falsified it within the month — see the growth figure there. Live `public.ai_call_patterns` at
  2026-08-25: **34,702 rows** — generative 23,075 (15,002 matched / 8,073 unmatched), `none` 6,546
  (0 matched), embedding 5,081 (0 matched). Overall **15,002 matched (43.2%) / 19,700 unmatched
  (56.8%)**. Embedding is a **going-forward** unclassified class rather than a historical one. The
  POC-era backfill arithmetic (7,157 unmatchable, ~6,850 recoverable via `trace_id` sibling or
  `ai_type`→capability backfill, a ~300-row permanent floor) was a 2026-07-25 snapshot of the
  generative/`none` set only; `LOG-69` executed that backfill. **What this bullet deliberately does
  NOT claim:** that generative rows are matchable going forward. 8,073 of them are unmatched live,
  far above the retired ~300 floor, and this measurement cannot split them into pre/post
  capture-start — so the invariant is retired wholesale rather than re-asserted for one modality.
  Diagnosing that generative gap is its own measurement session, named and not folded in here.
- **Motivation confirmed live:** legacy naming (`buildPatternsUsed` + per-path literals →
  `ai_activity_log.patterns_used`) is still hardcoded and still writing on every new row (including the
  false `rag`); `patterns_used` is deliberately **not** a signature input. Write-path fix `LOG-63`
  unshipped.

### Signature field value vocabulary [LOG-52, sourced from the Log Writer's emit contract, not from log sampling]

The values a gold pattern's `criteria` may assert, per field. These are the **legal value strings the code emits** (definitional) — the Pattern Definer authors against these, never by sampling what log rows happen to contain (that would let the log choose the name). Fields with a **closed set** are what Susan authors most `criteria` against; a typo'd value silently matches nothing.

**Closed sets:**
- `delegated_to_provenance`: `true` | `false`. Read-time derivation (see the field's own block below) — asserted with a bare boolean; the key is **absent** when the row has no delegation target or its task declared no provenance (absent = unknowable, never false). The backing facts `delegation_target`/`task_provenance` are plumbing and never legal criteria keys.
- `retrieval_method`: `similarity-search` | `direct-lookup` | `mixed`. Source: `retrievalMethodFor()` in `api/prompt/ai-enrichment.js` (`roster` / `the_library_catalog` → `direct-lookup`, everything else → `similarity-search`) collapsed per call in `request-receivable.js` `buildCallFacts()` (one method → that method; more than one → `mixed`). **The key is omitted entirely when no context was fetched** — it is never written as `none`. "Fetched nothing" is the absence of the key, distinct from "not captured".
- `model_modality`: `embedding` | `generative` | `none`. Read-time derivation from `ai_activity_log.model` (`text-embedding-*` → `embedding`, null → `none`, else `generative`) — not stored in `call_facts`. `none` doubles as the false-generation guard (a non-generative row can never match a generation pattern).
- `execution_type`: `ai` | `deterministic`. Source: `capabilities.execution_type` (`select distinct` — exactly these two).

**Open sets** (cite known members; new members appear without a schema change — do not assert an exhaustive `in [...]` against them):
- `tool_calls`: intent slugs + tool names (e.g. `web_search`). Array; match presence with `@>` or `{ "in": [...] }` against known members.
- `gated_subroutine_fired`: subroutine names — known member `guardrails`. This (not a skill type) is how the Output Guardrails pattern is decoded.

**Numeric:**
- `retrieved_chunk_ids`: an array; asserted only via the count operator on its length, `{ ">": N }` (e.g. `{ ">": 0 }` for "retrieval actually happened") — never by matching specific ids.

### Locked constraints (also in `.claude/rules/ai-pattern-signature.md`)

1. The pattern **name is never written into the log** — derived at read time only.
2. The signature is **config + facts, agent-agnostic** (`agent_id` stripped); only `feature` seeds it.
3. Skill types in the signature: **`knowledge`, `intent`, `format` only.**
4. The Displayer view is a **plain view, never materialized.**
5. Pattern detection is **data (criteria on the gold pattern), not per-pattern code.**
6. **No AI in the per-row/query path** — semantics happen once at definition time (Pattern Definer).
7. Unclassifiable rows are surfaced (`LEFT JOIN`), never silently dropped; a **rich** unmatched signature
   is the review signal.

### Rename/supersede path (`LOG-51`) [shipped v6.3.178 — closes §19l seal condition 2's rename half]

A governed pattern name can be corrected. `reviewCandidate()`'s 5th branch **`rename`** (structural
mirror of `amend`, `LOG-52`) retires an existing gold row's *identity* and creates its governed
replacement, keeping history:

- **Retire-with-pointer, never delete.** The new gold row is inserted (identity + citation +
  validated criteria, exactly as on promote), then the old row gets
  `superseded_by = <new pattern_slug>` — §19i's forward pointer, a **single** pointer per row. The
  old row keeps its `criteria`/`citation` frozen as the historical record; no governed vocabulary
  row is ever deleted.
- **The view filter is what retires it from matching.** `ai_call_patterns`' join now carries
  `pv.superseded_by IS NULL` — a superseded row matches nothing from the moment the pointer is set,
  retroactively and with zero backfill (the model's standing self-cleanse property).
- **A split = a `rename` + an ordinary `promote`.** The old row's pointer names the corrected
  identity; the second name is just a new gold row. No multi-successor mechanism exists or is needed.
- **Candidate outcome:** the reviewed candidate is marked `status='renamed'` (CHECK-constraint
  member added alongside `LOG-52`'s `amended`). Renames go through Susan's `reviewCandidate` path
  only — never a direct PATCH.

**`integration_followed` — the delegation-family split's one derived signature field** (Displayer-
derived, never written; joins `SIGNATURE_FIELDS` adjacent to `sub_calls_chained` — both span-derived
read-time facts; per caveat (a) above the order is diagnostic, the matcher is order-independent):

- Semantics: *does any strictly-later row in this same span carry
  `input_references_other_deliverable: true`?* Strictly later = `(created_at, id)` greater — the
  strictness is load-bearing: a delegating row whose *own* flag is true (a prior delegation
  integrated) but that hands off terminally must still read `false`.
- Emitted as explicit **`true`/`false`** whenever `span_id` is present; **omitted entirely** when
  `span_id` is null (unknowable ≠ false). The explicit `false` is what makes the no-synthesis side
  (Handoff) expressible at all — the grammar has no absence operator, but `@>` containment of
  `false` works.
- Pure span math in the view SQL — no tool name, no pattern name. Criteria compose it with
  `tool_calls` to scope it to delegations; that composition is the Pattern Definer's data, not view
  code.
- **Unknowable floor:** 67 delegation rows predate span plumbing (`span_id` null, `LOG-49`
  v6.3.153) and are permanently unsplittable for this family — they stay honestly unclassified,
  standing §19k treatment (measured 2026-07-28: 205 delegation rows total, 67 span-less).

**`delegated_to_provenance` — the verdict-gated-retry capture's one new signature field** [added
`log77-9-design` (LOG-77 item 9), 2026-07-28, John's approval — resolves Susan Smith — Trainer's
Evaluator-Optimizer MISSING SIGNAL from `design-log-72b-0728`]. Slotted **#7, directly after
`integration_followed`** (John's placement call; same insertion precedent as `model_modality`/LOG-65 —
the numbered list above is not renumbered; per caveat (a) the order is diagnostic, the matcher
order-independent). `SIGNATURE_FIELDS` goes 16 → 17 entries.

- **Two verbatim backing facts, written by the Log Writer on every `delegate_to_agent` turn row —
  no comparison, no conclusion** (§19i: the writer captures links, never the conclusion):
  `call_facts.delegation_target` — the `agent_id`/`capability_slug`/`intent_slug` the model actually
  dispatched to, recorded the same way `tool_calls` records tool names; and
  `call_facts.task_provenance` — the producer keys (`agent_id`/`capability_slug`/`intent_slug`) this
  execution's own `task_context` arrived carrying, captured verbatim only when present. Both are
  **plumbing, never criteria keys** — they contain literal agent ids and the signature is
  agent-agnostic (locked constraint 2); same allowlist-exclusion treatment as `span_id`/`parent_span_id`.
- **The derived field (Displayer view SQL, never written):** *did this delegation dispatch the very
  producer of the artifact this execution was given to work on* — `delegation_target` equals
  `task_provenance` on `agent_id` AND `capability_slug` (intent granularity deliberately excluded:
  `delegate_to_agent.intent_slug` is nullable, and the producer is an agent acting under a
  capability). Emitted explicit **`true`/`false` only when both sides carry both keys; omitted
  otherwise** — a task with no declared provenance is unknowable, never false (same posture as
  `integration_followed`'s null-`span_id` case).
- **What it distinguishes:** a linear chain never re-dispatches its own input's producer; an
  evaluation-gated loop is defined by exactly that hop. Whether that behavior is named
  Evaluator-Optimizer (or anything at all) is the Pattern Definer's data — the view knows no pattern,
  and no verdict is read anywhere in the write path (the verdict postdates the delegation and, on a
  successful retry, is never declared as a fail at all — measured live, trace `3559ac69`).
- **Contingent fact, forward-only:** never backfilled (§19i bounds); the ~1,510 historical
  quality-gate review rows stay honestly unclassified.

---

## 19l. AI Pattern Tracking — Chief-Architect Review Verdict & Approved Completion Scopes [discovery `log-52-0727`, 2026-07-28 — John approved all four scopes verbatim]

**Question put to this discovery (John, after a week on the model):** is the criteria/signature
architecture going to work for pattern naming on the AI Audit screen and the Agent Routing drawer, or
do we need a different architecture?

**Verdict: KEEP. The architecture is sound and already working; what remains is finite completion, not
redesign.** Evidence, verified live this session (2026-07-28): the deployed `ai_call_patterns` view
names real activity through one generic matcher with zero per-pattern code — RAG 301, Output
Guardrails 193, Agent Handoff 105 — and every criteria correction made during the week took effect
instantly and retroactively with no backfill (the exact property write-time stamping structurally
cannot provide; contrast the 1,199 frozen false-`rag` rows). Alternatives re-examined and ruled out:
write-time stamping (already failed here), per-row LLM labeling (cost, drift, unauditable — banned by
§19i), embedding similarity (unexplainable on an audit surface).

**Why the week felt endless — three causes, none architectural:**
1. **The live Displayer view is a partial implementation of §19k.** It assembles only
   `call_facts` + derived `model_modality`. The spec's other two derivations were never wired:
   the **`intent` anchor** (signature element #1) and **`sub_calls_chained`** (from
   `span_id`/`parent_span_id`). Proven: with the full spec'd signature assembled, criteria referencing
   those fields become evaluable (side-by-side run, this session). Susan-authored criteria keyed on
   `intent` were not wrong — the view never supplies the field.
2. **No consumer reads the view yet** (`LOG-70` unbuilt) — six files including both target surfaces
   still read legacy `patterns_used`/`PATTERN_CATALOG`, so a week of real progress is invisible in
   the product.
3. **Coverage is honestly bounded** — a capturability pass (all 23 patterns vs. the real write paths)
   found ~13 gold patterns describe behaviors the platform does not perform (no parallel tool use —
   `disable_parallel_tool_use:true` unconditional; no token streaming; no debate; etc.). Those
   correctly never match, permanently, unless the platform gains the behavior. Only 1 pattern needs a
   genuinely new captured fact (Constrained Decoding — a generic `output_schema_forced` at the forced-
   `tool_choice` site); a handful more are expressible from existing fields.

**Doc-drift correction to §19k (recorded here, §19k text untouched):** §19k says the signature's
intent anchor is seeded from `ai_activity_log.feature` "(the intent slug)". In reality `feature` holds
a composite `capability:intent-slug:depthN` on agent-turn rows and the literal `request-receivable` on
model-call-path rows (802 of 1,751 fact-carrying rows today). The Displayer must **parse** the intent
slug from the composite at read time; rows whose `feature` carries no intent get `intent` = null
(their signature simply lacks the element — normal sparse-fact behavior, not an error).

**Conditions of the seal (all three must hold):**
- The Displayer matches against the **full assembled signature** per §19k — never bare `call_facts`.
- The vocabulary has a working correction loop: `amend` (shipped, `LOG-52`) **plus** the
  rename/supersede path (`LOG-51`'s blocker) so naming errors can converge without row deletion.
  **Rename half shipped v6.3.178 (`S-LOG-51` — see the §19k "Rename/supersede path" subsection).
  Part 2 COMPLETE same day (`S-LOG-51-design`, John live): Susan adjudicated the delegation family
  from primary sources through the new path — `agent-handoff` → `agents-as-tools` (her research;
  OpenAI SDK) → **`orchestrator-workers`** (John's governance override; Anthropic, *Building
  Effective Agents*) for delegate-and-integrate, plus a fresh **`handoff`** row (OpenAI Agents SDK
  "Handoffs") for transfer-without-synthesis, criteria `integration_followed` true/false
  respectively. Request Routing unchanged. Historical rows re-derived instantly, zero backfill —
  this condition is MET.** Known residue: `LOG-96` (rename may not overwrite a retired row's
  pointer — guard) and `LOG-101` (`ai_pattern_classification_rollup` now brushes the anon 3s
  statement timeout under panel concurrency, so the AI Audit By Pattern section intermittently
  renders its honest-empty fallback — display only, classification data unaffected).
- Both consumer surfaces keep unclassified a **visible, honest state, never hidden** — expressed
  structurally, not in copy (amended 2026-07-28, John's call at `LOG-79`'s UI gate: no user-facing
  boundary/date label on either surface — "too much info for the user about back office things").
  The AI Audit screen keeps counting **every** unmatched call in its reclassification line (John:
  the full number is the motivation to whittle it down); a drawer hop whose rows match no gold
  pattern simply shows no pattern line (the LOG-15 "real data or nothing" rule). The capture-start
  fact (classification begins 2026-07-23) stays documented here, not displayed.

**The four approved scopes (John, 2026-07-28: "approved — all four scopes"). Pre-authorization:**
each scope below may run design→code→verify→push **without a fresh walkthrough**, citing this section
— provided the session stays inside its written scope; anything outside it stops and asks. Ready-to-
paste session prompts: `docs/harvests/LOG-52-discovery-0728.md`.

1. **Displayer completion** (claimed as `LOG-85` — see reconciliation below): `ai_call_patterns`
   gains the two missing derivations — `intent` parsed from the `feature` composite;
   `sub_calls_chained` derived from `span_id`/`parent_span_id`. Wave 1 — runs first, alone.
2. **Consumer rewire, audit surfaces** (subset of `LOG-70`): AI Audit screen + Agent Routing drawer
   read `ai_call_patterns`; capture-start boundary displayed; legacy label display retired on those
   two surfaces only. Wave 2.

**Concurrency reconciliation (same day, at this section's own rebase-to-dev):** the concurrent
`log-38-0727` session shipped `LOG-38` mid-discovery (v6.3.155, live-QA PASS — the `ai_call_patterns`
view + the AI Audit "By Pattern" section, with the drawer slice split to `LOG-79` and `LOG-70`
narrowed to 3 remaining consumers). The verdict above already reviewed that shipped view — the two
missing derivations stand. Scope mapping onto the new reality: **scope 1 = `LOG-85`** (completion
patch on the shipped view; also re-verifies/closes `LOG-76`); **scope 2's AI-Audit half is already
delivered** by `LOG-38`-done — its remaining delivery is **`LOG-79`** (the drawer) plus the
capture-start boundary on both surfaces; scopes 3 (`LOG-72`) and 4 (`LOG-69`) are unchanged. Wave 1
= `LOG-85`; wave 2 = `LOG-79` + scope 3 + scope 4 in parallel. The boundary's **UI copy still needs
John** — the UI-appearance approval gate survives this pre-authorization.
3. **Pattern Definer cleanup run** (continues `LOG-72`): Susan re-authors `request-routing` to the
   Shape B intent-list already locked by LOG-65, and tightens `prompt-chaining` (span-participation
   alone over-matches — 827/1,751 on the spec-complete signature). Definition-grounded, amend path,
   no log-sampled values. Wave 2.
4. **Historic backfill** (`LOG-69`): intent-provability route per §19i's extension — config-half
   facts only, provenance marked, contingent facts never invented, ~300-row permanent floor stated.
   Wave 2.

**Current gold-criteria state at this discovery's close (for the wave sessions' baseline):** 5 rows
carry criteria — RAG (301), Output Guardrails (193), Agent Handoff (105), Request Routing (0 —
pending scope 1 + 3), Prompt Chaining (0 — pending scope 1, then tightening in scope 3). Three
non-distinguishing criteria authored-then-reverted during the week (`generative-prompt-compression`,
`hypothetical-document-embeddings`, `multi-agent-debate`) are null again — the reverts were direct
PATCHes (a governance breach, acknowledged; the `amend` path is the only legitimate criteria write
going forward). 15 patterns remain honestly null. Full evidence and per-pattern detail:
`docs/harvests/LOG-52-discovery-0728.md`.

---
## 19m. Platform Services Directory — Service vs. Capability [discovery `ai-audit-screen-0727`, 2026-07-28]

**The problem this settles.** The AI Audit screen's "By Service" section was driven by `SERVICE_CATALOG`
(`shared/ai-patterns.js`) — a hand-maintained list that conflated three different things under one word:
harness/loop stages, agent Capabilities, and deterministic logic — and decorated them with pattern names
from the frozen legacy `patterns_used` column. A ground-truth code inventory (three parallel sweeps of
`api/`, `lib/`, `src/`, deliberately ignoring the catalog) found the real reusable modules, plus untracked
model calls the catalog never knew about.

**The definitions (John, live, 2026-07-28):**

- **A Service is one reusable code module.** Its internal functions are attributes of the service
  (rendered as a muted list under its title), never services themselves. This fixes the unit of count:
  **31 services** exist today. A new service exists only when engineers write a new module.
- **A Capability is not a Service.** A Capability is *data* — a `capabilities` row bundling Skills
  (`capability_skill_profiles` → `skill_profiles`), assigned to an Agent (`agent_capability_assignments`)
  — executed *through* the generic services (§19b's one-executor principle: new capabilities are new data,
  not new routes). Capabilities are displayed under their **Agent** (the By Agent drawer), never in the
  services list. Agent ownership of a service is itself expressed as a Capability (e.g. Dan Bingham's
  `dan-db-assembly`, Eleanor Voss's `data-room-custody`) — so the Agent drawer tells the ownership story
  from real data, and service rows carry no hand-written agent names.
- **"Utilizes a Model" is an attribute of a service, not its identity.** Deterministic and frontend
  services are first-class directory entries; model use is a flag.

**The storage split — directory vs. event log:**

| Table | Holds | Never holds |
|---|---|---|
| `platform_services` (new, 31 rows) | what things ARE: slug, branded name (≤4 words), layer, functions, `utilizes_model`, `tracking_status`, `match_keys`, `code_anchor` | counts, cost, latency |
| `ai_activity_log` (existing, unchanged) | what HAPPENED: one row per call | names, layers, branding |

The screen joins the two at read time via `match_keys` (`[{ai_type}...]` / `[{feature}...]`; a feature
match takes precedence over an ai_type-only match, so e.g. `web-memory`-feature rows never double-count
into Knowledge Writer's `reinforcement` match). Untracked services render "Not tracked at this time" —
truthful, not a bug. `tracking_status: machinery` marks modules whose executions are attributed elsewhere
(Agent Loop Engine → counted under Capabilities; Reasoning Store → under Knowledge Retriever) so nothing
double-counts.

**Layers (display grouping, from §1's model):** scaffold, harness, loop, platform, data-model,
deterministic, screen-invoked (endpoints a screen calls directly via `fetch()`, bypassing the agent loop),
frontend.

**Self-maintenance:** any `ai_activity_log` activity whose resolved slug matches no directory row renders
as an explicit "unregistered service" line — a new logging service can never silently vanish; it appears
asking to be registered. (Reconciliation + code-anchor drift scripts: deliberately deferred to a
follow-up session, John's call — not built here.) **Amended 2026-07-28 (`LOG-90`, John's call):** the
line is no longer rendered on the AI Audit screen — it is a user surface, not an engineering console.
The detection (`computeUnregisteredServices()`) remains in code as the tripwire; the verified residue
breakdown and fix scope live in `docs/FEATURES-LATER.md` `LOG-89`, which also owns the follow-up
decision of whether an admin-only surface should re-expose the line.

**Known drift recorded, not fixed here:** (1) `skill_profiles.technical_services` holds *pattern* names
(`rag`, `tool-use`, …) under a "services" label — a §1 "Technical Services" legacy; rename is its own
decision. (2) Real untracked model calls found by the inventory: `plan.js`'s plan/title actions,
`brief.js`'s legacy/Pat paths, `agent-run.js`'s REFLECT on brief/web-memory paths, `fetch-article.js`'s
primary path, Scaffold's prompt assembly. These are §1a coverage gaps, logged in the inventory
(`docs/harvests/`), each needing its own session. (3) `SERVICE_CATALOG` remains only for the MCP Roadmap
tab's tier list; the By Service display must never read it again.

**Ruled out:** deleting the By Service section (its per-service cost/latency is the platform's only
per-operation spend view — industry-standard GenAI observability); listing capabilities inline as service
functions (they'd all collapse under one machinery row, losing per-capability numbers and ownership);
a separate `ai_services` name (services are services; model use is a flag).

---

## 19n. CHI Journey Steps & Single Vocabulary [discovery `ui-updates-0727`, 2026-07-28]

**Problem (John's live screenshot, 2026-07-27):** one forecast flow on the Channel Sales Intelligence screen showed the user six nouns for one object — "Forecast" (drawer titles), "theories"/"theory" (chat), "thesis" (model-generated), "hypothesis" (footer prompt), "candidates" — and the chat's "You have 4 theories to choose from" pointed at a drawer titled "Forecast Candidates," which John read as a missing drawer. The root cause is structural, not sloppy copy: the screen pulls its nouns from three unreconciled sources (`INTENT_LABEL`-dynamic drawer titles, hardcoded chat strings, live model-generated text), and the *intent* that names the drawers is not the *step* the user is on.

**The settled product model (John, this session): Theory and Forecast are sequential steps, not synonyms** — the user requests theories, then forms a forecast on the theory of their choice. The existing chat-header process line `Question › Analysis › Theory › Forecast › Update` (`CHI-71`) is the correct spine and becomes the fixed map, with the current stage highlighted.

**Decision 1 — journey-relative step numbering, with no path logic anywhere.** A journey starts when the user acts (typing a question, clicking a news article). The first drawer that appears in service of that journey is step 1, the next step 2, and so on — **arrival order is the numbering.** The design never needs to know in advance whether Marcus will answer directly, build theories, or route a correction; whatever drawers arrive number themselves. A new journey resets the numbers. Ambient drawers (News at rest) are unnumbered and sort below the active journey's steps until one of them starts a journey. This replaces any per-path enumeration — earlier drafts that tried to enumerate paths ("path A/B/C") collapsed under exactly the ambiguity this rule dissolves. The column's header renames "News & Evidence" → "Steps & Evidence" to match its new role.

**Decision 2 — one noun per object, everywhere on this screen:** **Theory** (the explanation you pick and test — retires *hypothesis*, *thesis*, *candidate*), **Forecast** (the committed record created from a validated theory — as the *object's* name it never appears before the "Create Forecast" act; the fixed stage map — the `CHI-71` breadcrumb — and the "Create Forecast" control itself name the *stage/act*, not the object, and are exempt), **Analysis** (Marcus's read on a question or article), **News** (source articles). Drawer titles become fixed — "Theories" / "Theory Result" — never intent-dynamic. **This overturns `CHI-49`'s locked intent-dynamic titles (`STYLE-GUIDE.md` §40) — John's explicit supersession, 2026-07-28.** The routing intent (`theory`/`forecast`/`correct`) survives internally; it just no longer names drawers.

**Decision 3 — directive chat, exactly one step per handoff.** Any chat message that hands control back to the user names exactly one step, as number + name together (e.g. "2 · Theory Result"), rendered as the same visual step chip the drawer header carries — never a bare number, never a bare name. (The backlog's own ID+Type convention, applied to UI.)

**Ruled out:**
- **Pre-rendered ghost drawers** for future steps — clutter, and contradicts the render-what-exists posture (§19j).
- **A muted "Up next: …" caption** after the active step (proposed in this session's own mockup as the ghost-drawer compromise, then killed by its verification pass — John's call, 2026-07-28): naming the next step requires predicting a drawer that hasn't arrived, contradicting Decision 1, and the prediction can be flatly wrong (choosing "Store as Info Only" ends the journey — no Draft Forecast ever arrives). Chat's step chip (Decision 3) carries the entire directive job, consistent with §40/`CHI-58`'s "Column 2 shows content, chat shows status."
- **Keeping intent-dynamic titles** — the single biggest source of the observed confusion; "Forecast" smeared backward onto the Theory step whenever Marcus classified a request as `forecast`.

**Scope split:** the screen-side build is `CHI-82` (`docs/FEATURES.md`). The model-generated vocabulary ("thesis" is Marcus's own live text — verified absent from `MarketIntelligenceScreen.jsx`'s user-facing strings; its sole occurrence in the file is a code comment at L164) can only be fixed by a vocabulary constraint in the CHI intents' instructions in Supabase — `CHI-83`, a separate follow-up, since no screen edit can reach it. **Shipped `v7.0.714` (`CHI-83`):** `skill_profiles.chi-vocabulary-guardrail`, a guardrails-type Skill on both capabilities, allowlisted to the five intents that write user text; `ci-routing-intent` excluded on `AGT-54`'s measurement. Mirror `docs/design/chi-83-vocabulary-guardrail.sql`; guard `tests/regression/chi-83-vocabulary-guardrail.test.mjs`.

Enforceable subset: `.claude/rules/chi-vocabulary.md` (path-scoped to the CHI screen).

---

## 17. v4 Preservation [LOCKED]

v4.x lives at `nigp.roadmapventure.com` — preserved as-is, not modified.
Tagged on GitHub: `v4.0-production` (frontend), `v4.3.1-backend` (backend).
The NIGP analyzer is not replaced — it is a destination inside DeepBench via `/work/[workOrderId]/analyze`.

---

## 18. Archived — Prior Models (superseded by Section 2)

### 18a — Agent Profile Model / Three Competencies (superseded 2026-06-18)

> Archived 2026-06-18. Superseded by the Platform Model (Section 2). The three-Competency model (Identity / Skills / Knowledge) established the vocabulary of Levels, Seniority, and Grading — all of which survive in the updated model. What changed: Skills are now the atomic unit (not Capabilities within a Competency), Intent and Format are now Skill types, AI Patterns and Deterministic logic are now Technical Services, and Competency is now the assembled entity (not a category container). The core principle — capabilities are independent of agents, agents hold Seniority, the model enriches but never blocks — is unchanged.

### 18b — Capability Spectrum Model (superseded 2026-06-15)

> Archived 2026-06-15. Superseded by the Agent Profile Model, then further by the Platform Model (Section 2). The original Capability Spectrum established L1–L4 depth levels and the principle that capabilities are independent of agents. These concepts survive fully in the current Platform Model under the vocabulary of Skill Profiles, Levels, and Seniority.

#### Original L1–L4 Definition (preserved for reference)

| Level | Name | Description |
|-------|------|-------------|
| 1 | General | Baseline LLM or deterministic logic, no training, lowest cost |
| 2 | Trained | RAG docs added, knows a specific domain |
| 3 | Expert | Deeply trained, specialized, self-improving |
| 4 | Proprietary | User's own IP — private, chargeable to others |

## 19o. End-to-End Reliability — Failure Compounding & the Transient-Recovery Constraint [discovery `chi-e2e-design`, 2026-07-28]

**The problem this section decides.** John's standing acceptance test for the platform is one full
end-to-end run of the Channel Sales Intelligence screen — the 23-question set plus the send-article
use case — completing without a single user-visible failure. A month of real fixes (`HAR-9-done`,
`LOO-20-done`, `LOO-22-done`, `LOO-23-done`, `CHI-77-done`, …) each removed a genuine cause, yet no
run ever completed clean. The discovery's failure census (145 failed `durable_hops` rows over 14
days, sorted by cause) explains why: a full run issues **~150+ model calls, and one failed call
anywhere kills its whole question.** Run success is the *product* of per-call success — at even 1%
residual per-call failure, a clean 150-call run happens ~1 time in 5. Per-cause fixes move the
per-call rate; they can never, alone, deliver "never fails."

**Census result (2026-07-28).** After the `LOO-23` deploy, exactly three live cause classes remained:
1. **API credit exhaustion** — the single largest cause (42/145 rows; bursts 2026-07-20 and
   2026-07-28). Ops half closed same day (John enabled Anthropic auto-reload); distinct error
   surface is `HAR-15`. **Permanent-class: never auto-retried.**
2. **`qg-review-intent` output truncation** — fixed same day as `HAR-16` (`max_tokens` 1500→3000,
   the `HAR-9` class; Supabase config only).
3. **The transient long tail** — nondeterministic required-field omissions (the parse retry is a
   second dice roll, per `request-receivable.js`'s own `AA-151` note), 529-overload bursts outliving
   the 3 harness attempts, and serverless time-budget starvation ("Retry skipped — insufficient
   time remaining"). Individually rare; jointly, the compounding problem above.

**DECIDED (John, live, 2026-07-28): reliability comes from recovery, not per-call perfection.**
The platform's constraint, stated once here and enforced by `.claude/rules/transient-failure-recovery.md`:

> **No transient hop failure may surface to the user until one automatic checkpoint-resume
> recovery of that hop has been attempted.** Failures are classified first (transient vs.
> permanent — the same classify-first posture as `postToAnthropicWithRetry()`'s 400-vs-529 rule and
> `HAR-9`'s truncation branch); permanent causes surface immediately and honestly per §19j. One
> recovery attempt per hop, from its `durable_hops` checkpoint, with a fresh time budget; the
> retry must be visible in the Agent Routing drawer (§19h), never silent. A second failure of the
> same hop surfaces as a real error.

**Why hop-level resume, not question-level resubmit (ruled out).** Auto-resubmitting the whole
question from the screen re-rolls all ~7 hops' dice, doubles cost/latency on every recovery, and
discards completed work; hop-level resume re-runs only the failed call and gets a fresh ~60s
window by construction (which also dissolves the time-starvation class). The checkpoint/resume
machinery already exists (`resumeCapability()`, `LOO-20`'s persisted overrides) — today a failed
hop is simply terminal; the change is classification + one resume, not new infrastructure.
Build ticket: `HAR-17` (needs its own Architect Review before scoping — `execute.js` loop, high
blast radius; not pre-approved by this section).

**Amendments, 2026-07-28 (`S-HAR-17-design`, John live) — the constraint above is now BUILT:**
- **Visibility surface changed (supersedes the drawer clause above):** a recovery surfaces in the
  **chat working-status line** ("Hit a snag — recovered automatically, continuing…") and **extends
  the displayed expectation** by the re-run's own p90 cost; the Agent Routing drawer deliberately
  shows nothing. `.claude/rules/transient-failure-recovery.md` carries the amended wording.
- **Shipped as three sessions (design audit: 92 failure paths, 3 adversarial lenses):** `HAR-18`
  prerequisite nested-`in_progress` guards at the broker/critique dispatch sites (v6.3.181);
  the server seam (v6.3.182) — classification consumed from `HAR-15`'s throw-site `failureClass`
  contract (v6.3.180), recovery at `runLoop()`'s `callModel()` catch ONLY (dispatch-interior /
  `sendRequest()`-stage / bookkeeping failures stay non-recoverable: re-rolling them can duplicate
  stored deliverables), one recovery per hop via a checked-write `recovery_ledger` keyed on
  conversation position (never depth), `enable_web_search` persisted across resume; client
  visibility (v6.3.183) riding the `in_progress` response body — works on streamed and plain-JSON
  call sites alike, recovery continues exempt from the client continuation cap, terminal
  `failed` bodies throw instead of rendering.
- **`HAR-14` open question answered in principle:** present-but-empty joins the transient class
  *via `HAR-14`'s own session* — the classifier keys on validation-failure shape (422), so a
  stricter validator inherits recovery with no rework here.

**Open questions (questions, not tickets):**
- Should the quality gate echo the full answer through its own structured output at all, or should
  the platform carry the pre/regenerated answer and take the model out of that orchestration
  (`LOO-24`'s direction)? `HAR-16`'s bump makes the echo survivable; it does not make it right.
- 57 `durable_hops` rows sit `in_progress` (14-day window) — abandoned checkpoints or a real leak?
  Uninvestigated (2026-07-28 note: `HAR-18`'s critique degrade adds a bounded, logged variant of
  this family; the census question itself is still open).

## 19p. Hop-Event Span Identity — Identity Travels With the Event [discovery `michelle-patterns`, 2026-07-28]

**The problem this section decides.** The Agent Routing drawer's per-hop "AI patterns used:" line
(`LOG-79`) is read-side generic — one gold `pattern_vocabulary`, one `ai_call_patterns` view, one
drawer component, zero per-agent logic (§19k/§19l). But the line only renders when the hop event
carries the `trace_id`/`span_id` of the model call it credits, and that identity was **hand-threaded
per event shape**, not delivered mechanically. `LOG-79` wired only the plain top-level final-answer
return. Three transport shapes were never wired, and hops built from them can never show a pattern
line, for any agent, regardless of whether the underlying call classified:

1. **Embedded selection object** (`lastHelpSelection`, `execute.js`) — carries the picker's
   reasoning/candidates but not her span ids. Michelle Manning (PM) is 100% of this shape's traffic
   on CHI, which is why she alone appeared "unclassified" — verified live 2026-07-28: her last 120
   span-stamped `agent-selection-intent` calls ALL classify (pattern **Request Routing**).
2. **Streamed progress events** (`delegation`/`delegation_complete`/`delegation_return` onEvent
   payloads) — no identity fields at all; affects every agent's live hop rows.
3. **Delegated final answers** (`buildFinalDelegationResult()`'s `final_delegation` shape) — returns
   no top-level `trace_id`/`span_id`; affects every `display_format` hop (Alex Reeves, Riley Torres)
   and any generic hop whose call resolved via delegation (e.g. Owen Marsh's gate when it escalates).

**DECIDED (John, live, 2026-07-28): the write side must be as generic as the read side.**

> **No hop event may be emitted, and no executor result shape returned, without the
> `trace_id`/`span_id` of the execution it credits.** The identity travels with the event/result
> mechanically — attached where the event or result shape is born in the executor — never
> re-threaded caller-by-caller or shape-by-shape on the client. A hop row with no span identity is
> the defect (it silently opts that hop out of pattern display forever), not a neutral default.
> Enforced by `.claude/rules/hop-event-span-identity.md` on the build-site files.

**Ruled out.** (a) Per-shape client-side threading as the fix (the `MI-67b`/`LOG-15` pattern — it
is exactly what produced this gap: every new shape has to remember); (b) any per-agent or
per-capability special case (Rule #1, §19d — the gap is keyed to event shape, agents are
symptoms); (c) fabricating a pattern line when identity or classification is absent (§19l's honest
unclassified state stands).

**Attribution correctness note for the build session:** the identity attached must be the span of
the execution the row *credits* — the picker's own child span on `agent_selection` rows, the
formatter's child span on `display_format` rows — not the outer requester's span that happens to be
in scope. Getting this wrong shows the requester's patterns on the delegate's hop, which is worse
than blank.

Build ticket: `LOG-95` (Platform-Logging) — thread span identity through the three unwired shapes
(`execute.js` event/result construction + the drawer's hop-event build sites). **SHIPPED — designed,
coded and patched 2026-07-28: `S-LOG-95` (`v6.3.184`) plus `S-LOG-95b` (`v6.3.186`) for a residual
caught in live QA; ✅ Done.** The discovery-only note this paragraph used to carry was
written before that session ran and was never amended (corrected `SES-50`, `v7.0.319`).

## 19q. Run Assembly Feed — Content Travels With the Event [discovery `design-list-arch-0802`, 2026-08-02]

**The problem this settles:** `LAV-15`'s Run Tasks drawer (renamed **Run Assembly**, `LAV-19`)
shipped reading only the live harness stream, whose frames were authored as a presence ticker for
the canvas — so most entries degrade to template lines ("Alex has finished."). The design mock
John approved was assembled from `durable_hops`/`ai_activity_log` content the stream never
carries. Confirmed live 2026-08-02: only the `request_help` completion carries `reasoning`
(`LOO-012`); the `delegate_to_agent` completions (`execute.js` ~L751/L792) carry ids, slugs, and
span identity — no content about what the delegate produced.

**Decision (John, 2026-08-02): enrich the stream at the event seam — the executor attaches, to
each hop event it emits, the substantive content it already holds at that moment** (the delegate's
returned summary/reasoning on `delegation_complete`, the gate's `eval` carried whole, the
delegation task contract where known). The drawer stays a pure client-side fold of one stream.
This extends §19p's principle from identity to content: what a frame credits, it carries.

**Ruled out — drawer reads the durable tables post-hop (the mock's own source):** a second data
path that can disagree with the canvas mid-run (the console's one-story rule: feed and canvas
derive from the same frames), lands entries only after the durable write, and adds the console's
first render-time DB dependency. The durable tables remain the *audit* source; the stream is the
*display* source, and enrichment makes the stream sufficient.

**Invariants:**
- A hop event crediting completed work carries the content the executor already holds for that
  work. A content-less completion frame is the bug, not a display problem.
- Enrichment attaches **existing values only** — never a new model call, never a render-time DB
  read, no per-agent/per-capability conditionals (Rule #1, §19d). Where the executor genuinely
  holds nothing, the line still degrades honestly (§19j — the screen holds no content policy).
- **Known non-derivable line, do not re-promise it:** per-criterion gate scores exist nowhere
  (`gate.eval` = `result` + `critique` only, verified on `LAV-17`'s row). Any "scored X/5"
  display requires a quality-gate capability change first — a separate decision, not enrichment.

Build ticket: `LAV-17` (Feature) — upstream event enrichment in `api/`, re-measure its 8-item
degradation list first (3 of 8 already disproven live). Client-side companion: `LAV-19` (UI).
Process rule this discovery added: the mock-fidelity source check, `CLAUDE-DESIGN.md` Step 4
Architect Review. Enforceable subset lives here as the invariants above — deliberately not a
path-scoped `.claude/rules/` file: the constraint governs one seam (`execute.js` event emission)
already covered by `.claude/rules/hop-event-span-identity.md`'s trigger, and a second rules file
on the same paths would dilute it.

## 19r. Deliverable Build View — Watching the Answer Get Built [discovery `design-build-view-0803` (continuation of `design-list-arch-0802`'s thread), 2026-08-03]

**The problem John named:** the console shows the *how* of multi-agent work (choreography,
lines, avatars) but not the *what* — the deliverable taking shape. His framing: hiring
contractors to build a house, you see each contractor's tangible output per level; today the
platform shows "a question, busy agents, then a final output," which reads to a skeptic as
decoration around a single answer.

**Decisions (John, 2026-08-03):**
- **A live build view, during the run** — the answer document rendered as a skeleton whose
  stages fill as the agents complete them (evidence → draft claims → verification → final
  form, for the Q&A journey). Post-run "document explains itself" provenance is explicitly
  out of scope for now — noted as a future direction only.
- **Placement: the Run Assembly drawer's slot.** `LAV-19`'s receipts feed is **hidden, not
  deleted** — component, derivation, and the §19q event enrichment all stay in the code (the
  build view consumes the same folded entries), but the drawer unmounts and the build view
  takes its column space. John's call: the receipts feed "did not work" as the audience-facing
  visual. Restoring it later is a mount change, not a rebuild.
- **Deterministic frame, agent-authored content.** The skeleton's structure, stage
  transitions, and fill timing derive from streamed events — never a per-run model call. The
  content *inside* stages is the agents' real output (claims, citations, verdict text), which
  is already model-authored in the honest sense. An AI narration layer, if ever wanted, is a
  real agent Capability on top — a later, separate decision.

**Invariants:**
- **The level is declared by the work, never keyed on the agent.** A stage lights from the
  hop's own declared work (event type / capability_slug / intent_slug) and from span
  parentage (§19p — a helper's hop belongs to the job whose span it hangs under). The same
  agent legitimately builds different levels in one run (proven on the 2026-08-03 live run:
  Eleanor's fetch for the draft vs. her fetch for Owen's review; Michelle brokering inside two
  different jobs). An `agent_id → stage` map violates Rule #1 (§19d) and is factually wrong
  mid-run.
- **No hardcoded journey storyboard.** Stages derive from the hop kinds actually streaming,
  same posture as §19n's "step numbers from arrival order, never a path map." A guardrail-block
  run or a future journey must produce its own correct skeleton without a code change.
- **Honest degrade stands (§19j/§19q).** A stage whose content fields haven't streamed shows
  its real state, never invented fragments. Evidence-card content (record titles, not just
  chunk counts) requires `LAV-17`'s enrichment — the build view is that ticket's first
  full consumer, not a reason to bypass it.

Build ticket: `LAV-21` (Feature). Visual design (skeleton look, fill treatment, stage
labels/naming) is NOT settled here — that is the design session's mock, John's approval gate,
including the feature's user-facing name.

## 19s. Assembly Content Contract — Agent-Narrated Build [design `design-lav-25`, John, 2026-08-04]

**The decision:** the Assembly drawer's in-stage content is the **agents' own account of their
work**, not screen-authored templates. Each Intent's Skill instructs the model to return, in the
same call it is already making, a one-sentence plain-business account of what it did (its
"narration"); the executor attaches it to the hop's frame; the drawer renders it verbatim (§19j).
The requester's own task words (already on every delegation server-side) render as the stage's
"Asked" line from ghost-open onward. Approved against the mocked run in `docs/harvests/LAV-25.md`.

**The three authorship registers (John's frame — every rendered line is exactly one):**
1. **Template** — screen chrome in code, John's words verbatim: stage labels, the terminal cap,
   degrade fallbacks. Nothing else may be screen-authored.
2. **Platform data** — deterministic values off the frame (counts, sources, slugs, timings).
3. **Agent-authored** — the narration account + task words + critiques, rendered verbatim,
   varying run to run. Never used for pattern classification (§19k's signature stays
   platform-observed facts only — a model must not grade its own homework).

**Per-event-type contract (Assembly side; the Agent Routing rail is deliberately untouched by
this contract — its copy is shared with CHI's beta surface):**

| Event / content | Assembly home | Line source |
|---|---|---|
| Prompt-assembly briefing fetches (roster/knowledge) | **excluded** — internal briefing, not deliverable work; they no longer found the Evidence stage | — |
| Library evidence retrieval (`library-evidence-intent`) | Evidence stage | Asked = requester's task words; fill = agent account |
| Record verification (`library-record-lookup-intent`) | nested under Verification (span parentage, §19p) | agent account |
| Draft (`ci-answer-intent`) | Draft stage | agent account |
| Gate review (`qg-review-intent`) | Verification stage | agent account + verbatim critique (exists today) |
| Revision round-trips (gate → drafter re-entry) | sub-entries under the existing Draft stage — never a second Draft section | hand-back task words + re-draft account |
| Delegation starts/returns, brokerage | none (routing; canvas + rail own that story) | — |
| Terminal cap | chrome, keyed on the run's REAL end state (answered / blocked / error) — never "build complete" on a blocked or errored run | template |

**Invariants:**
- Placement is the frame's job, never the words': stage derives from declared work
  (intent slug → stage map + span parentage, §19r). The narration is cargo.
- The account field is **required in the Intent's output schema** (structural enforcement, not
  prose instruction). When a model still omits it, the pre-contract template line renders as the
  degrade — a stage never shows an invented account and never goes blank while degrade templates
  exist (Tier-2 call, John may revisit).
- The instruction is per-Intent Skill content (Supabase, Trainer governance), agent-agnostic —
  no agent named anywhere (Rule #1, §19d). It shapes the *kind* of account, never the words.
- One story stands (§19q): both displays fold the same frames; this contract allocates, it never
  forks data.

Build tickets: `S-LAV-25` (client, `v7.0.59` kickoff — map entries, exclusions, cap, render-if-
present), `LAV-17`/`LAV-22` (emit-seam carriers: task words on starts, account on completions,
record titles; the typed-hop gap is the account's missing carrier for delegated resolutions),
`LAV-26` (the narration Skill content itself). `CHI-99` tracks the confidence-tier metadata gap
this session's live run exposed.

**Routing-story extension (John, 2026-08-07, `design-discovery-0806` → `S-LAV-28` v7.0.61).**
The per-event table above scoped this contract to the Assembly side and left the routing story
("Delegation starts/returns, brokerage — none") to the canvas and rail. John extended the third
authorship register to the **working-status line**: during a hop it renders the *requester's own
task words* (the dispatch's `task_description`, authored by the asking agent's model turn —
carried on every delegation START frame), and on completion the *doer's own `account`* (same
§19s narration field, carried on every typed completion). The asker authors the ask; the doer
authors the outcome; nobody narrates anyone else. The five `describeDelegationEvent` templates
demote to the degrade register (same never-blank/never-invented posture as above — not deleted).
Unchanged by this extension: the Agent Routing rail's row *structure* (its per-hop sentence
changes only because it shares `describeDelegationEvent`'s one line — no rail-specific copy),
and the scripted pre-dispatch chrome ("Marcus is thinking…") — at that instant no inter-agent
message exists; the user's own question on screen is the instruction. Vocabulary note for future
sessions: a frame's `type`+`viaTool` is the message's *performative*, its from/to+span identity
the *envelope*, and the task/account/reasoning/critique fields its *content* (FIPA-ACL's
decomposition, used as vocabulary only — the platform implements no ACL protocol); this
contract's rule in those terms is that the platform renders performative+envelope as structure
and never authors content.

**Receipt format + universal harness enforcement (John, 2026-08-07, `design-lav-28b` —
supersedes this section's "required in the Intent's output schema" mechanism; same rule,
stronger home).** John's ruling, verbatim anchor: *"The code we create is agent agnostic —
every agent must obey its functionality ask."* Per-intent schema rows proved the wrong
enforcement home (the v7.0.61 build covered 4 intents; a real run used 7, and every uncovered
hop degraded to a template). The requirement now lives once, in the harness:

- **`account` — the doer's receipt.** Injected structurally by the generic contract assembler
  into **every** JSON-schema intent contract (idempotent; the injected spec supersedes any
  row-authored copy). Format, enforced by the field's own schema description + content QA:
  the act performed, **ten words or fewer**, past tense, **client language** (passages,
  records, sources — never chunks, intents, schemas, tokens), one true count when natural,
  and **never the deliverable's findings** — a receipt that restates findings is a FAIL even
  when accurate. Intents with no JSON contract (free-text output) have no field to require and
  keep the template degrade; they are counted, not converted.
- **`ask_line` — the asker's headline.** Both dispatch tools require it: **five words or
  fewer**, same language rules, authored by the requester **in the same tool call** as the
  full task. The full instruction still travels untruncated and drives the work; the headline
  drives the display. The platform never truncates a task into a headline — an absent
  headline degrades, it is never synthesized.
- **Trust classes unchanged:** both fields are *content* (agent-asserted), never envelope;
  never read by routing, gates, or classification (§19k untouched); consumed by display and
  audited by QA only.
- **Content/context QA is part of the contract:** mechanical gates over every run's frames —
  word caps, act-verb presence, a findings firewall (no 5-word sequence shared with the
  deliverable), a jargon denylist, and number-truth (every count spoken must equal the
  platform's measured value on the same frames) — persisted as a regression test, plus a
  per-stage truthfulness read at ship time. "The QA must test context and content of what is
  created, not simply output" (John, same exchange).

Build: `S-LAV-28b` (v7.0.62, harness) + `S-LAV-28c` (v7.0.63, display + gates).

**The four-surface standard (John, 2026-08-07, `design-display-contract` — supersedes every
earlier per-surface content rule in this section; decided against a live four-way capture of one
run).** The console proves two stories at once — real routing and real building — and the four
run displays split them into non-overlapping lanes. **Nothing appears on two surfaces**; every
lane is universal (every agent, every hop, by construction — the harness contract, never
per-agent anything):

| Surface | Lane | Shows — and nothing else |
|---|---|---|
| **Elapsed status** | routing, live | Communication narration, platform-authored from the frame: `<asker> is asking <receiver> for <phrase>…` / `<receiver> is returning <phrase> to <asker>…` / `<reviewer> is reviewing <author>'s work…`. Three verbs (asking/returning/reviewing) keyed on frame type — fixed chrome. `<phrase>` comes from `capabilities.display_phrase` (data, authored once per capability, John-approved copy), carried on the frame by the executor; absent phrase → the capability's `name`. |
| **Agent bubble** | routing, live, per-agent | The agent's current assignment in the **asker's own 5 words** (`ask_line`), held while it works. Nothing else — no raw task text, no reasoning, no fetch labels, no model names. |
| **Routing panel** | routing, persistent (the proof ledger) | Per hop: agent, **bare pattern names** (no "AI patterns used:" prefix), hop time. Nothing else — no fetch rows, no reasoning, no receipts, no capability headers, no canned lines. |
| **Assembly drawer** | building, persistent (the document's ledger) | Per stage: ✓ + stage label + agent + `took m:ss` + the doer's **receipt sentence** (`account`), verbatim. No "arrived," no "Asked/Did" prefixes, no platform detail lines. Document-building turns only — a pure routing turn creates no stage (John, explicit). |

Accepted trades (chosen, not accidental): asks are live-only (post-run, the drawer holds
receipts, not asks); measured counts and pick reasoning leave the user-facing surfaces entirely
(both persist in the stored trace/log for audit — the §19k signature reads the stored log and is
untouched by any display change). **All durations everywhere render `m:ss` through one shared
formatter** — no more per-surface unit dialects. The four render rules ride one frame stream;
keep them in the fewest shared client seams possible so surfaces cannot drift apart again

**Envelope resolution (John, 2026-08-08, `design-loo-33` → `S-LOO-33` v7.0.72).** A
dispatch's `intent_slug` is envelope, and the platform carries it — never trusted from a
model's echo of the candidate list (measured 2026-08-07: the optional echoed field dropped on
~1 in 5 brokered picks, shipping real work with a blank envelope, `capability:none` feature
strings, and unlabeled Assembly stages). The executor resolves it from its own roster data
(`resolveDispatchIntent()`, applied at both dispatch seams — brokered and direct
`delegate_to_agent`): a model-named intent is accepted only on membership in the capability's
real intent list; a single-intent capability stamps deterministically; a multi-intent
capability falls to its own `capabilities.default_intent_slug` declaration (nullable column,
authored once per capability, John-approved — same authorship class as `display_phrase`;
seeded only for `data-room-custody` → `library-evidence-intent`); else the envelope stays
honestly blank, exactly the prior behavior. Never a model retry, never a platform guess past
the declared default, no per-capability code (Rule #1/§19b intact — the model keeps the pick,
the platform carries the envelope). Historical `:none` log rows are never relabeled.
(SES-57 class).

**Sibling-surface check (process rule born here):** any session changing run-content display
must enumerate every surface rendering that content class and mark each in-scope or excluded
by name with a reason — a silent omission is the defect that took four rounds to surface
(`CLAUDE-DESIGN.md` Architect Review carries the enforcement copy).

Build: `S-LAV-32a` (v7.0.64 — executor carries `capability_phrase`; drawer trim) +
`S-LAV-32b` (v7.0.65 — status narration, panel strip, bubble ask; consumes the seeded phrases).

---

## 19t. IP Access Gate — Live-Site Cost Protection [design `design-ip-security`, John, 2026-08-08]

**Every model-triggering `/api/*` request passes an edge gate before any function runs.** `middleware.js` (Vercel Edge Middleware — not one of the 12 serverless functions) enforces, and all gate state is data on `ip_org_cache`, one row per caller IP (keyed MCP callers excepted, last bullet):

- `permission`: `blocked` / `trial` (US default — capped by the row's own `spend_limit_usd`, default $5) / `unlimited` (the whitelist). John manages access by editing rows; `user_label` groups one person's several IPs.
- A country other than US or CA (Vercel's `x-vercel-ip-country`; for a passed address, the passed country) blocks on first model call, written as `block_reason='geo'`. Crossing the spend cap writes `blocked`/`spend_cap`. Every refusal stamps `blocked_at` and increments `blocked_attempts` — the row IS the block log.
- **Spend is the stored dollar first (`AGT-619`, `v7.0.1112`):** `get_ip_stats(ip)` sums each row's own `ai_activity_log.cost_usd` — written at log time since `LOG-149` (`v7.0.450`) from `shared/models.js`'s `MODEL_PRICING`, the price frozen at the moment of the call — and prices a row that carries none (older rows and the 43 legacy rows) from its tokens × the `model_pricing` sheet: per-1k rates, cache creation 1.25×, cache reads at the row's own `cache_read_per_1k` where the model publishes one, else 0.10×. That is `computeCallCost()`'s rule, and `mcp_caller_gate()` applies the same one. `model_pricing` is a dated sheet: each row has an `id`, an `effective_from` (a trigger moves it when a rate is written in place) and a `retired_at`; `MODEL_PRICING` is generated from it (`scripts/sync-model-pricing.js`), and every row `lib/activity-log.js` prices carries that sheet row's id in `ai_activity_log.pricing_row_id`, so a dollar names its rate (a caller-supplied cost names none). The sheet still holds one row per model, so a rate written in place replaces the old one: a row stamped before its sheet row's `effective_from` is one the sheet no longer explains. Guards: `tests/regression/agt-619-rate-lineage.test.mjs`, `tests/regression/log-149-api-dollars-ledger.test.mjs`. John's report is the `ip_spend_report` view.
- Refusals are structured 403s — `{deepbench_gate:true, reason:'spend_cap'|'geo'|'manual', ip, stats?}` — rendered by `AccessGateModal.jsx` via the `gate-intercept.js` fetch wrapper. `spend_cap` always carries `stats` (the popup's three tiles); the model is never called, a refused request costs $0. Browse-safe reads (`OPTIONS`, `GET agent-configs`, `GET load-entries`) pass ungated so a blocked visitor can still browse.
- **Failure postures, deliberate and asymmetric:** an infra error before the block/allow question is answered fails OPEN (cost protection must never become an outage); once a row says `blocked`, an infra error fails CLOSED (worst case the popup loses its tiles).
- **Platform budget (`AGT-772`).** One total of the stored `ai_activity_log.cost_usd`, skipping every row where it is NULL -- the platform's own not-billable mark, so subscription session work is never counted and no `call_source` list is kept in step (`AGT-780`, John 2026-11-21) -- by calendar day, week (from Monday) and month in America/Chicago, against `runner_settings.platform_budget_day_usd` / `platform_budget_week_usd` / `platform_budget_month_usd` (seeded 10 / 25 / 35; John changes them by telling a session). `platform_budget_status()` (service_role only) returns the three totals, limits and reopening instants; the gate asks it once per gated request, ahead of every key and address rule, so keyed sites, passed end users, `unlimited` addresses and `unlimited` keys -- the platform's own `MCP_API_KEY` included -- are refused 403 `{deepbench_gate:true, reason:'budget', period, reopens_at}` naming the spent period that reopens last; the bypass header, `OPTIONS` and the two browse-safe GETs never ask. Nothing else stops: build agents keep running, and only their API-billed calls count. An infra error skips the check with one `[AGT-772 gate]` line. Per-address and per-key ceilings stay lifetime.
- **QA tooling exemption:** the `x-db-gate-bypass` header matching Vercel env `GATE_BYPASS_SECRET` (all environments; retrieve via `vercel env pull`). Any live test or regression driver either sends it or runs from an `unlimited` IP — otherwise it 403s.
- The IP derivation is byte-identical to `lib/request-context.js`'s — the gate's key and the log's `caller_ip` MUST stay the same value or spend sums silently miss; change them only together.
- **Keyed MCP callers (`AGT-297`).** A known `x-deepbench-mcp-key` on an MCP route is gated on that key's own permission, cap and ledger (`mcp_caller_gate()`, `mcp_caller_gates`), never its IP; no key or a failed lookup fall to the IP gate; a sent key matching no MCP_* name is refused 401 `unknown_key`; at its cap the key refuses 403 `site_cap` with its stats, blocked 403 `site_blocked`, neither carrying `ip` (AGT-770). Spend is the `ai_activity_log` rows under the key's name in `visitor_id`; no gates row means `trial` / $5.00. **End users (`AGT-771`).** With a known key, `x-deepbench-end-user-ip` (one IPv4/IPv6 literal) and `x-deepbench-end-user-country` (ISO alpha-2) run the address rules on that person -- own `ip_org_cache` row and ceiling, `unlimited` never honoured, refusals carry their `ip` -- after the key's own budget; a malformed pair is 400 `end_user_invalid`; without a known key both are ignored. The gate vouches with `x-deepbench-end-user-proof` (HMAC-SHA256 under `SUPABASE_SERVICE_KEY` over `agt771:<ip>`); `lib/request-context.js` logs the person in `caller_ip` only on a matching proof and the site server's address in `server_ip` (not anon-readable).

Related security posture (`DAT-18`, found this session; **shipped v7.0.78, `S-DAT-18`, 2026-08-08**): `ip_org_cache` accepts no writes from the anon key and `ai_activity_log` is append-only with non-negative token counts enforced — gate state and spend history cannot be edited from a browser. The platform-wide lockdown is done: `anon`/`authenticated` hold zero write privileges on all other tables except `tasks` INSERT+UPDATE (the browser's own work-order path — `DAT-19` tracks rerouting it through a service-key route), and default privileges no longer auto-grant writes on future tables (fail closed — a new browser-written table needs its grant in its own migration). The Vercel `prebuild` stats refresh (`scripts/platform-stats.js`) writes `platform_stats` via the service key. Grant-surface residue: `DAT-20`; read-side policy design: `DAT-9`.

---

## 19u. The Recruiter — Agent-Built Agents & Persona Intake [discovery `design-agent-readiness`, John, 2026-08-11]

**The vision (John's, this session):** one Recruiter agent that builds other agents. Three intake
modes — **interview** (it asks questions, continuously), **documents** (job descriptions, job
postings, files from John's drives), and **web research** (best practices for the role being
designed). Two jobs, one capability at two depths: (1) hire a new agent from a job description;
(2) the deep case — **replicate John himself**: a standing agent the Recruiter keeps interviewing,
whose corpus grows from John's knowledge, documents, and reasoning patterns, walking §3's ladder
L1 → L4. The Recruiter also **works autonomously in study cycles around the clock**, under a spend
budget, so the replica is measurably smarter each morning.

**This is §3 getting its intake front end, not a new model.** §3 already defines the two persona
layers (Behavioral → `agent_configs`; Knowledge → `knowledge_entries`), the L1–L4 depth ladder, and
the three training material types — with Reasoning Pattern material (how John decides, not what he
concluded) as the highest-value type. The Recruiter is the agent whose job is filling those
structures. Its own brain is Skills through the generic executor (§19b) — a route or harness
conditional naming the Recruiter is the failure mode, not the build.

### Decisions locked this session

1. **The Recruiter subsumes "agent builder."** Hiring from a job description and replicating a
   human are the same capability at two depths — one agent, not two.
2. **Two-lane learning, keyed off the existing `Trainability` Skill property (§2):**
   - **Trainable lane** — auto-ingests without John: web research on approved domains,
     consolidation of its own corpus, self-testing the replica. Every item logged with why.
   - **Supervised lane** — everything that *is John* (identity, reasoning patterns, anything
     pulled from his drives): overnight work produces a **proposal queue only**. The locked
     John-approves-before-ingestion rule (§19c/§19e — Susan Smith, TR-08, performs the write)
     does not bend at night. Silent ingestion of personal/identity material is banned.
3. **Study cycles, not a continuous loop.** A worker wakes every few hours, runs a cycle, stops.
   **No cycle starts without checking a spend budget stored as data — no budget row, no run
   (fail closed).** Precedent: `HAR-38` tripped a $10 IP cap during ordinary QA; an unbudgeted
   overnight learner is a bill, not a feature.
4. **"Smarter" must be measured, not asserted.** Daily eval against **held-out questions only**
   (never items the replica was just trained on), graded blind (LLM-as-judge). The delta is
   reported in a morning-briefing Deliverable: what was studied, what was ingested per lane,
   spend vs. budget, score movement, questions queued for John. §3's L3 ("self-improving") gets
   a number.
5. **Every hire is signed.** Creating platform records (a new agent, its Skills, Capabilities,
   assignments) always carries `requires_human_confirmation` — John signs every hire card.
   **Exemption — a private agent a user creates (John, 2026-10-03, decision
   `a828b44f-11f3-4570-a35a-18b28b2d7382`, `AGT-337`).** An agent a user creates for themselves
   with `agents.sharing = 'private'` is not a hire: it carries no hire card and no
   `requires_human_confirmation`, and it goes live on creation (`is_active = true`). The
   exemption holds because nobody else is offered the agent: the delegation roster reads only
   agents open to everyone (`.claude/rules/agent-roster-inert.md`, Private carve-out). An agent
   on the shared bench (`sharing = 'public'`) is a hire, and John signs it. Sharing with named
   users (`sharing = 'users'`) is not ruled here.
6. **Taxonomy writes get an owner (§19e, Exclusive Access-Control flavor).** One new brokered
   service module owns writes to `skill_profiles`/`capabilities`/`capability_skill_profiles`/
   `agent_capability_assignments`/`agents`. Generic by construction — nothing in it names the
   Recruiter; the Recruiter is merely its first authorized caller. Registry row to be added to
   §19e's table when the broker ships (`HAR-39`).
   **Narrow precursor (`AGT-337`, v7.0.762; John, 2026-10-03, same decision).**
   `lib/private-agent-create.js` writes roster rows today without waiting for the broker, for
   one case only: a blank private agent — its `agents` row, its own knowledge capability
   (`capabilities`, `agent_capability_assignments`) and its team rows (`teams`, `agent_teams`).
   It is reached through three actions on `api/agent-configs.js` — `create_private_agent`; `add_agent_to_team` (AGT-386), which puts one existing private agent on one team; and `archive_private_agent` (AGT-386, John 2026-10-05), which sets one private agent's `is_active` to false and deletes nothing, so the Bench, Connect to AI and every MCP address stop offering it — names no agent, and changes no other row of an existing agent. Archiving a private agent is not a firing and carries no hire card, the same exemption as its creation.
   It is not the broker and earns no §19e registry row; when `HAR-39`
   ships, the broker absorbs these writes.
   **Teach tool (AGT-390, v7.0.792; John 2026-10-05).** Each private agent also holds a second deterministic capability, <id>-teach ("Teach <name>", Intent agent-teach-intent, handler agent-teach). Through it a connected AI client saves a taught item (knowledge_entries, source user) or a rule (agent_configs, is_default false; a guardrail is named always or never) to the holder only. Every such row carries origin (deepbench | mcp) and origin_caller (the MCP key name), and DeepBench shows the origin with the row's created_at. No model runs on DeepBench.

### Current vs. future state

**Already live (verified this session):** the generic executor (§19b); the upload → extract →
chunk → embed pipeline into `knowledge_entries` (Teach path, §3); Susan Smith's structural
ownership of training writes (§19c); the web search harness tool; the `agents` table already
holding the full personnel record (28 columns). **The gaps, each filed Post-beta in
`docs/FEATURES-LATER.md`:** the frontend roster still reads code (`src/data/agents.js`
`AGENTS`/`AVATAR_CFG`/`AGENT_PRONOUNS`) instead of the `agents` table (`AGT-57`); no write tool
exists for platform records (`HAR-39`); no autonomous worker or budget governor exists — nothing
in the platform runs unprompted (`HAR-40`); no drive/cloud connectors (`AGT-58`, deferrable — hand
upload rides the same downstream flow); the Recruiter build itself (`AGT-56`). Dependency:
`AA-165` — Michelle's broker doesn't surface Skill-level content yet, which caps the quality of
the Recruiter's bench-overlap reasoning at hire time.

**Prerequisite audit — Skill-type fidelity through Scaffold and Harness (`AGT-59`, John's
addition, 2026-08-11).** Before any agent autonomously authors Skills, walk each of §2's six
Skill types (Identity, Behavior, Knowledge, Intent, Format, Guardrails) end-to-end and prove the
Scaffold (`db-assembly.js` `assemblePrompt()`, `ai-enrichment.js` `enrichPrompt()`) and Harness
(`request-receivable.js` `sendRequest()`, including guardrail evaluation) each consume that type
the way §2/§19b say they do — a type the pipeline drops or mis-orders means the Recruiter would
author Skills that silently do nothing. Known starting points: `SKILL_ORDER`
(`db-assembly.js:58`) covers all six but falls back to a silent `?? 99` for unrecognized type
slugs — the `skill_types` catalog now carries its `guardrails` row, so code and catalog agree and
§2's drift note is retired. The audit must assert on the path taken, not the output — a prompt that
"looks right" doesn't prove the type was consumed by the intended branch.

### Ruled out / deferred

- **A Recruiter route or screen as the maker experience** — the agent *is* the maker experience;
  v1 interviews run on existing surfaces. (A dedicated screen is later polish, not architecture.)
- **A continuous 24/7 loop** — cycles under budget deliver the same outcome without the bill.
- **Auto-ingesting Supervised-lane material** — banned above, restating for emphasis.
- **The PM-team build** (outbound email service, human-accountability workflows) — considered
  this session, **removed from scope by John ("remove the pm team for now")**. Deferred, not
  rejected; outbound email is explicitly out of the Recruiter's v1.

### Invariants for future build sessions (no files exist yet, so they live here per discovery rules)

- No route, and no conditional in `execute.js`/`request-receivable.js`, may name the Recruiter or
  any capability slug of its build (`SE-02` discipline extends to it).
- Supervised-lane content never reaches `knowledge_entries`/`agent_configs` without a recorded
  human approval; the write itself goes through Susan Smith's path, never a new direct one.
- An autonomous cycle checks its budget row before spending; absence of the row fails closed.
- Replica eval scores come from held-out items only — a score computed over trained items is not
  an eval and must not be reported as one.

---

## 19v. The Self-Building Platform — Autonomous Development Governance [discovery `design-selfbuilding-0819`, John, 2026-08-19]

**The vision (John's, this session):** DeepBench builds itself, 24×7 — three engines: **Execute**
(works the backlog), **Heal** (detects, root-causes, and fixes its own defects), **Invent**
(generates new features with limited or no direction — studying the market, the platform's own
white space, usage/audit data, and §0's investor lens — each with a value case). John judges once
a day from a briefing, ~10 minutes, from any device: he is the editor and executive, not the
author. Nothing reaches production without him — dev→main stays his, always. This extends §19u's
patterns (study cycles, budget-governed autonomy, morning evidence) one level up, to the
platform's own development.

**Governance modes:** see `docs/GOVERNANCE-MODES.md` (the registry — Manual Design & Build /
Automated / "Open Workspace", extensible by rows). Automated is **structurally unselectable**
until the runner (`SES-78`) ships and John approves it: the mode requires a runner stamp in the
session's inflight file, and until the runner exists the stamp cannot. Every mode shares every
existing invariant — worktree isolation, branch discipline, atomic counters, full session
ceremony; the modes differ only in when John's judgment is exercised.

### The priority order (John's, locked this session)

Orders **elective** work; a user blocker preempts the entire list (see The blocker sweep).
John's **directive queue** outranks everything: a directive row (his idea, his words) is the
cycle's mission before any list item.

1. **P1 - Improves John's Skills** — features that showcase and grow John's frontier AI /
   agentic-engineering skill and make him more hireable, especially for FAANG-level AI roles;
   the platform is his living portfolio (added 2026-08-20, John, `design-runner-gov-0820` —
   inserted above the original list, every other class pushed down one)
2. **P2 - Inventive** — new inventive features: white space, competitive differentiation.
   **Full seven-test definition (rewritten 2026-09-14, John test-by-test in chat, supersedes the
   one-line bar below as the operative check): `docs/vision/market-map.md` §"What P2 - Inventive
   means concretely," `C-MAP-28` through `C-MAP-35`** — not-yet-built, real demand, the real
   competitors (Copilot/ChatGPT/Claude) structurally won't build it (named trap: multi-agent/
   memory/self-training), durability against a fast-follower, compounding asset, beachhead fit
   (soft), and intelligence-native (not a coded feature dressed as inventive). Not yet wired into
   The Researcher's (`GV-02`) own scan logic — still applied by hand.
   **The bar is hard-to-replicate uniqueness (John, 2026-08-21):** a feature competitors can
   easily copy — an admin screen, an expected surface, "administrative expectations" — is not
   P2, however new it is to the platform
3. **P3 - Investor Value** — new features that add investor / buyout value
4. **P4 - New Customers** — new features that win new customers. **The bar is buy-pull (John,
   2026-08-21):** functionality that makes a customer say *"I have to buy this."* Administrative
   capability (accounts, billing plumbing, admin surfaces) is not P4 even when customers require
   it — classify it by its actual function (P5/P10)
5. **P5 - Enhancements** — enhancements to existing features (prioritized by 1–4)
6. **P6 - Agent Enhancement** — extend existing agents to perform across the platform
7. **P7 - Agent Creation** — a new agent when functionality requires a competency the bench lacks
8. **P8 - Determinism Removal** — harness and platform services become model decisions
9. **P9 - Bug Fixes** — bug fixes, non-blocking (prioritized by 1–8)
10. **P10 - Tooling** — session / governance / tooling enhancements and cleanups

**Classification authority (John, 2026-08-20, `design-runner-gov-0820` — supersedes the
"never assigned unattended" carve-out for P1–P4):** John has delegated the business-side read —
P1–P4 classification, value/usage ranking, competitive and whitespace review — to Claude, who
assigns and recommends; John governs **after the fact** through the briefing's Accept /
Reverse / Rework, the same way he governs shipped code. The criteria sources are the vision
corpus (`SES-84`) and `docs/JOHN-DECISION-PATTERNS.md`; every Reverse/Rework on a strategy
call feeds back into them (`SES-79`).

**Named form is canonical (John, 2026-08-20, `design-runner-gov-0820`):** a priority class is
always written with its name — `P10 - Tooling`, never a bare `P9` — in backlog rows, briefing
cards, notifications, and chat. John should never have to memorize the digits. Cycle-outcome
language, same decision: `noop` → `did_not_run` (displayed "did not run") and `proposal` →
`gated_before_build` (displayed "gated before build"), renamed in the `runner_cycles` /
`runner_items` check constraints and data, not just display.

**Backlog integration (beta retired 2026-08-19, John):** Beta-gate/Post-beta declarations are
discontinued — `docs/BETA.md` is historical. Every backlog ticket carries a tier
(`now`/`next`/`later`) as the urgency axis and a priority class `P1`–`P10` from the list above.
The engine picks now → next → later, and `P1 - Improves John's Skills` → `P10 - Tooling` within
each; within a class the tie order is **beta-marked first, then newest filed, then oldest**
(John, 2026-08-20). Former Beta-gate rows belong in tier `now` unless deliberately parked in
next/later (`SES-80` is the reclassification pass).

**SUPERSEDED 2026-08-21, `SES-83` (d), `v7.0.112` — the table is authority, not the files.**
Tier and priority class used to *be* which markdown file a ticket lived in
(`FEATURES.md` = now, `FEATURES-NEXT.md` = next, `FEATURES-LATER.md` = later) plus a bolded
string inside the Feature cell. They are now the `tier` and `priority_class` columns of
`public.backlog_items`, and **work selection reads that table via SQL — parsing the markdown
files for selection is retired.** John's call, typed into the briefing 2026-08-20 (*"Table is
authority and files are no longer needed and are now smaller, not needing to carry that info"*)
and Accepted on the `gated_before_build` card at 2026-08-21T00:19Z. The canonical selection query
lives in `docs/runbooks/runner-cycle.md` step 5, layer (3), quoted verbatim there so it is
written down exactly once. Rollout: the files were trimmed in cycle 2 (`v7.0.113`, 2026-08-21)
and the ceremony documentation was retargeted in cycle 3 (`v7.0.114`); new tickets are filed into
`public.backlog_items`. Of the three markdown files only `docs/FEATURES.md` retains reference
content — the Feature ID Format, Type Taxonomy, Priority Class legend and a "Where the rows are
now" pointer — while `FEATURES-NEXT.md` and `FEATURES-LATER.md` are retired stubs, kept rather
than deleted solely so the ~1,210 `FEATURES*` references across the repo keep resolving.
`docs/backlog/BACKLOG-SNAPSHOT.md`, regenerated into every ship commit set (`SES-83` (c)),
is the table's git-history and offline copy.

### Lane routing — what ships unattended vs. what waits for John

**The exposure rule:** *changes what an approved surface looks like, or adds a surface →
feature flag (a data row, `HAR-41` — never a code constant), **on by default on dev** — John's
rule of 2026-09-12, verbatim: *"when ever anything is created in dev environment, it is flipped on
by default. I can then choose later to flip off"* (`feature_flags.enabled` defaults `true`, migration
`john_dev_flags_default_on`; a row is set `false` only by his word; dev → main stays his sign-off). Only makes an approved
surface do what it was already supposed to do → ships live.* A flag governs **exposure, never
correctness** — a bug fix behind an off flag is a fix that did nothing, and it makes the
regression test vacuous (the `LOO-013` failure shape).

Per priority class (renumbered 2026-08-20 with the P1 insertion): **P1–P4** (new features,
including P1 - Improves John's Skills) — flagged; a new screen ships its route *and* nav
entry inert behind the flag. **P5** (enhancements) — flagged; the enhancement lives in a new
component file, the approved screen gains only an import + one guarded mount; the checkable
assertion is **zero deleted lines** in existing `src/screens/*` / `src/AppShell.jsx`.
**P6** (agent enhancement) — no unattended edits to any **active** agent's Skills/Capabilities
(the moment a row changes, every live run uses it — maximum blast radius, no inert state);
auto-lane only against agents still `is_active = false` — **except under rule
`AGENT-ROW-AGREED-TICKET` (`SES-394`, 2026-09-15), where a ticket John has agreed to makes the
edit build work with a before-image rather than a card.** The blast-radius reasoning is unchanged
and is why the carve-out is narrow: it turns on *his having agreed to this ticket*, never on a
trust rung, and the write still lands under one decision handle with its own
`runner_before_images` row. **P7** (agent creation) — `is_active =
false` *is* the flag: new agents are born invisible (excluded from the delegation roster,
`LOO-37`) and unreachable (the `execute.js` gate, `LOO-004`); **John flipping `is_active` is
signing the hire card**. Seeding those rows for an agent whose ticket he has agreed to is
likewise build work under the same rule — what stays his is an agent he **has not seen**, and the
activation itself.

<!-- {{rule:AGENT-ROW-AGREED-TICKET}} · rendered from public.governance_rules — do not hand-edit the quoted lines below. Edit the registry row, then run `node scripts/render-rule-blocks.js --write`. -->
> **Rule AGENT-ROW-AGREED-TICKET** — Creating an agent's rows (agents / skill_profiles / capabilities / capability_skill_profiles / agent_capability_assignments), and editing an active agent's identity, behavior, knowledge or guardrails rows, is build work under the ticket that names it and takes no approval card, when that ticket carries scope_origin = 'john-named' or an unreversed runner_decisions row names both the ticket and the change; every such row is written with its own runner_before_images row (row_data NULL for an INSERT) under one decision handle.
> Reserved to John still: any agent-row write no agreed ticket names, and the creation of an agent John has not seen.
> Flipping agents.is_active on is unchanged and remains John's hire card.
> John 2026-09-14 (decision 20a06cf3) amended 2026-09-15 (decision 38a1c566); SES-397's manager-applied edits keep their carve-out.

The callable form is `scripts/agent-row-gate.js` — `classifyAgentRowWrite({ action, scopeOrigin,
decisionNamesTicket, agentKnownToJohn })`, and `node scripts/agent-row-gate.js --ticket=<ID>
--action=create|edit-active|activate`, which reads the ticket's `scope_origin` live and exits `0`
on build work, `1` on gated. Pinned by `tests/regression/ses-394-agent-row-gate.test.mjs`. **P8** (determinism removal) — ships live in data and platform-service
modules; **gated in the four harness files** (`api/capabilities/execute.js`,
`api/prompt/db-assembly.js` / `ai-enrichment.js` / `request-receivable.js`) — there the engine
may diagnose, write the diff, and prove it with a full regression run, but it lands as a
gated-before-build item. **P9** (bug fixes) — ship live; a fix whose correction moves pixels on an approved
surface is an appearance decision wearing a bug's clothes: flagged or gated. **P10** (tooling) —
ships live.

**The gated lane (never unattended, no trust rung ever unlocks it):** terminology and canonical
naming; architecture supersessions and LOCKED-section changes; schema-destructive migrations;
anything §19e-owned; edits to active agents *other than those rule `AGENT-ROW-AGREED-TICKET`
releases* (`SES-394` — an agreed ticket's own edit; everything else here is unchanged, and no
trust rung unlocks any of it); the four harness files; dev→main. **Uncertain
classification → gated, always.**

### Reversibility — every change undone by one action of John's

- **Code → revert-forward:** a new commit undoing the old one; history is never rewritten, so
  reversal works after later commits stack on top.
- **Supabase data → before-image:** every Automated-mode write records the prior row state
  first; Reverse restores it exactly. **No before-image logged → the write does not happen.**
- **Flagged work →** the flag simply stays off while the revert lands.
- **Cards and notes → read back what they cite (`AGT-173`, `v7.0.644`):** a cycle card
  (`runner_items`) and a cycle's `notes` are composed by hand in SQL at step 9 — `grep -rn
  runner_items scripts/ api/ lib/` finds no writer, and `decide-gated-card.js:337` only *prints*
  one — so the only place a guard can sit is the table. `trg_runner_items_citations` (`title`,
  `value_case`, `before_after`, `qa_evidence`, `plain_cant`, `plain_after`, `plain_worth`,
  `decision_reason`) and `trg_runner_cycles_notes_citations` (`OF notes`) call
  `card_removed_citations(p_new, p_old)` `BEFORE INSERT OR UPDATE` and **refuse a write that
  NEWLY cites a `backlog_items` row whose `status = 'removed'`**, naming every offending id and
  its status. The join to `backlog_items` is the allowlist, so a token shaped like an id but
  naming no row cannot match. **`p_old` is the grandfather clause and it is the load-bearing
  half:** an id already present in the row being updated never refuses, because correcting a
  wrongly-cited row means quoting the wrong id while you correct it — and that correction is this
  rule's own remedy. `OLD` is NULL on INSERT, so an insert is judged whole. **Completeness is
  RENDERED, never refused:** `cycle_reversal_handles(p_cycle_id, p_backlog_id)` returns every
  same-ticket `runner_decisions` row and every captured migration-down with a `handle_sentence`
  worded for `plain_worth`, because same-ticket handle omissions measure **43 across 28 of 53
  ship cards** over the last four days (re-measured at this ship; the Designer read 41 across
  ~30) and a `BEFORE` trigger enforcing completeness would refuse every ship card on the board.
  **The handle list COMPLETES ITSELF at write time (`AGT-173` R3+R4, `v7.0.652`) — it is never
  graded after the fact:** block 3 of the same guard function, in the same trigger pair, appends
  the handle sentences the text does not already name — to `plain_worth` on a `kind = 'ship'` card
  carrying both keys, and to `notes` on a cycle row that names a ticket (`item_id`) — and it
  refuses nothing, ever. Re-measured at this ship: **77 of 133** reversal handles belonging to the
  last four days' ship cards were unlisted across **43 of 59 cards**, and **67 of 172 across 37 of
  81** `runner_cycles.notes`, while `cycle_reversal_handles()` had shipped with no caller anywhere
  in the repo and nothing in `scripts/`, `api/` or `lib/` writes either surface — so the completion
  sits where the write happens. **Each sentence carries its own `handle_token`** (`left(id, 8)` for
  a decision, the `up_name` for a captured down) and the token is what the block searches for, so a
  handle already named is never appended twice, whoever named it. **Insert time is the right
  moment:** 52 of 54 omitted decision handles already existed when their card was inserted; the two
  later ones are caught by a later text update and by nothing else. **Block order is load-bearing:**
  blocks 1–2 grade the writer's own text and refuse, the completion appends last, because 3 of 285
  `runner_decisions.summary` rows in seven days cite a removed ticket and appending first would
  refuse a card over its own renderer's words; the appended text then sits in `OLD` and is
  grandfathered by both clauses on every later write. The bullet's closing sentence assigning
  enforcement to `scripts/verifier.js` is **struck as unsound** (pattern 94): the verifier runs at
  step 7a (`docs/runbooks/runner-cycle.md:3022`) and the ship card is filed at step 9 (`:4000`), so
  at grading time the card does not exist — which is exactly why `AGT-199` shipped the
  `state-render-card-missing` finding. A key reading a card its cycle has not written yet reports
  "not measured" on every honest cycle.

  **AGT-173 R2 (`v7.0.688`) — the exclusion reason is the predicate's.** `public.pick_exclusions()`
  is the ONE home of the pick-exclusion predicate and of the sentence for every clause it fails: one
  CASE per `buildable` clause, each firing on `NOT (<clause>)` and each reading the setting or the
  helper function rather than a copy of it. `prime_directive_queue()`'s `buildable` is now that core
  joined on `reasons = '{}'`, the `project_blockers` view is the same core joined and kept for the
  rows with reasons (appending only `no priority class`, board hygiene and never a `buildable`
  clause), and `scripts/run-project.js`'s `passOverNote()` words the `assigned` payload's
  `pass_over_note` from those same reasons — never from the manager's own `reason` (pattern 10). So
  the queue, the board and the driver cannot disagree about why a row is out: before this ship the
  view hand-copied six clauses as literals and carried neither the gate-card clause nor the EL-01
  fence, which left `AGT-138`, `AGT-141` and `AGT-164` out of the queue with no reason anywhere
  (18 open/partial tickets in executing projects, 0 in the queue, reasons for 15 → reasons for 18).
  `drain_epic_next()`'s own copy stands, because a drain pick writes no exclusion reason.
  Since `AGT-455` (`v7.0.847`) it carries no score gate at all; membership is the exemption.

  **AGT-265 (`v7.0.689`) — four lanes, one test line.** Up to `runner_settings.max_lanes` (4) runner
  routines build in parallel — `runner_should_boot()` counts open `DEEPBENCH-RUNNER-AUTOMATED-%`
  cycles with a heartbeat inside 20 minutes and refuses `lanes_full` right after `db_pressure` — while
  their regression suites wait in ONE line, `public.test_slots`, where `test_slot_acquire()` grants a
  slot while fewer than `test_slot_allowance()`'s capacity are held and the caller is first — the
  allowance narrows with the database's health instead of switching off (AGT-273): green gives
  `test_slot_capacity`, a level keyed in `runner_settings.test_slot_ladder` gives the lesser of the
  two (amber 1), and red, unsafe or an unreadable level give 0 (mirror
  `docs/design/agt-273-test-slot-health-ladder.sql`, guard
  `tests/regression/agt-273-test-slot-ladder.test.mjs`) (10-minute lease, beaten every 60 s by `scripts/test-slot.js`, the line's one
  client, used by `tests/regression/run-all.js` and the verifier's regression gate), and
  `ticket_matrix.lane_status` shows a built ticket waiting or testing. Mirror
  `docs/design/agt-265-lanes-test-slot.sql`; guard `tests/regression/agt-265-lanes-test-slot.test.mjs`.
  The line's size moves by rule (AGT-349): every 5 minutes `public.test_slot_tune()` raises
  `runner_settings.test_slot_capacity` by one, never past `test_slot_ceiling`, once the line is full
  with a run waiting and `test_slot_tuning.wait_minutes` of readings are green with headroom; it
  steps the line down on amber and locks it to 1 on red, and every move is a `test_slot_moves` row
  with its decision and before-image (mirror `docs/design/agt-349-test-line-opens.sql`, guard
  `tests/regression/agt-349-test-line-opens.test.mjs`). And the line reads a reading a minute after
  it fires, not five (AGT-365): `public.db_health_complete()` holds the completing loop
  `db_health_tick()` carried, the tick calls it, and pg_cron job `db-health-grade` runs it at minutes
  `1-56/5`; while the newest reading is fired but not yet graded — 90 seconds at most —
  `test_slot_acquire()` issues no new grant, so a held slot keeps beating and a waiting run waits one
  more poll (mirror `docs/design/agt-365-grade-in-a-minute.sql`, guard
  `tests/regression/agt-365-grade-in-a-minute.test.mjs`).

### The blocker sweep & feature-owns-its-bugs

Every cycle sweeps for user blockers (crash, dead control, broken run) **first** — nothing
elective starts until dev is clean — and **again at the end**: a feature that leaves a blocker
behind is auto-reverted by its own cycle's sweep before John ever sees it, and that reversal
counts as a Reverse on the trust ladder. **A feature is not shipped until its own bugs are
fixed** — filing a ticket for a bug in the thing just built is a QA failure, not a deliverable;
tickets are legitimate only for pre-existing bugs found in code the feature didn't touch.

### Budget governor & model self-control

**Two tracks (John, 2026-08-20, `design-runner-gov-0820` — supersedes the single dollar
bucket, and with it the earlier "unspent days roll forward" line):**

- **API dollars — real money, one set of limits (John, 2026-12-01).** The runner obeys the platform
  budget (§19t, `platform_budget_status()`): spent or unreadable, it makes no paid call and the build goes on. Counts **only true
  billable API calls**, split `dev` vs `QA` so John sees where the money goes. A cycle's own
  thinking is never charged here — the retired practice of estimating session tokens at API
  prices produced phantom dollars that blocked development over money never spent (2026-08-20:
  $5.50 "spent", true API spend ≈ $0, three cycles rested for nothing). A call the API refused
  before any output is unbilled and its ledger row costs $0; an aborted call's row carries a
  labelled input-side floor (`call_facts.tokens_estimated`) — `LOG-149`.
- **Subscription tokens — John's allowance, governed by calibration.** No API exposes the
  subscription meters, so John is the sensor: a daily reading (Fable % / all-models % /
  5-hour %) typed into the briefing converts percentages to tokens (`tokens_per_pct`,
  calibrated from runner-only overnight windows). Guardrails, derived from a measured month of
  John's real usage (median working day ~11.6M tokens, p90 ~34M, peak 88M): runner rests at a
  **weekly all-models reading ≥ 85%** (90% from Thursday 01:00 CT, `SES-414`); plans against a **50% share** of today's calculated
  availability; initial/uncalibrated allowance **10M tokens/day**; a reading staler than 48h
  drops it to a **3M/day fallback** — ignoring the page makes the runner more cautious, never
  less. Meter-derived token figures are estimates, labeled estimated — a cycle row's
  `est_tokens_*` is a measured per-cycle `get_session` delta since `v7.0.532` (`SES-423`); the runner governs only
  itself and can never cap John's own sessions.
Model choice is per session, by task shape, on **cost per outcome, not cost per hour**:
mechanical work on the cheapest capable tier; design/root-cause/invention scoring on the deep
tier (4 hours of a mid tier grinding costs more than 30 minutes of the deep tier and produces
the revert that costs a second night). **Escalation trigger, checkable: one failed attempt at a
tier (QA red, or root cause not found) → escalate one tier or queue for morning. Never a second
attempt at the same tier** — "attempts per tier ≤ 1" is auditable in the session log. Every
kickoff names its model; every briefing item shows cost + model. Two measured walls stand:
Vercel's 100-deploys/day cap (`SES-33`) and account API caps (`SES-66`); the runner checks
remaining deploy quota before every push and **yields headroom to John's manual sessions**.

### The trust ladder — autonomy widens earned, measured

Data: one row per work class (invention, enhancement, agent creation, determinism removal, bug
fix), holding rung + streak. John's briefing answers feed it, **and only from `shipped`
cards**: **Accept** → streak +1, five consecutive accepts promote one rung. **An Accept on a
`gated_before_build` card is permission, not a rating, and does not touch the ladder at all**
(John, 2026-08-21, directive `fb643367`, register B34) — it authorises that one build and
re-enters the ticket at queue #1 (B23). The ladder measures the runner's *unattended* judgment,
fed by John's verdict on work already done; a gated card is the opposite transaction, and paying
the runner for asking permission would tax the one behaviour that must stay free. **Reverse on a
gated card still demotes — settled by John** (2026-08-21, directive `1d01ea85`, register B35:
"leave it"; his ruling, no longer an open question). The rule applies forward from the
2026-08-21T03:53Z harvest; the ladder's history is not re-derived (see B34 for why). **Reverse** → streak 0 and demote one rung immediately
(one reversal outweighs five accepts by design). **Rework** → neutral (steering, not failure).
**A sweep auto-revert counts as a Reverse.** A rung buys throughput inside the auto lane — rung
1 = one item/night in that class at minimum blast radius; rung 2 = two, or the next-larger
blast radius. **No rung ever unlocks the gated lane** — that boundary moves only in a session
like this one. Inventions start at the most conservative rung. Silence is never an Accept: an
unjudged item stays live on dev but its streak does not advance.

**THE DEVELOPMENT MANAGER RULES EVERY UNDECIDED GATE CARD (`AGT-127`, `v7.0.585`).** The authority
was already his — `MANAGER-AUTHORITY-MATRIX` row 3, *"what a build finds … and gate cards
(`runner_items.kind = 'gated_before_build'`): the manager's, within John's standing rules and the
class caps"* — and until this ship he held no capability that could exercise it, so the cards simply
accumulated: **16 undecided, 2026-09-16 to 2026-09-24**, each one taking its ticket out of both pick
paths (`SES-424` slice 1). The capability is `decide-gated-card` (Intent `dm-gate-intent`, reusing
the manager's own identity, behavior, guardrails and knowledge rows), the client is
`scripts/decide-gated-card.js`, and `public.apply_gate_rulings(p_rulings, p_cycle_id,
p_session_name)` owns every write, its `runner_before_images` rows and ONE `record_decision` handle,
exactly as `apply_audit_review()` does. Five rulings: `accept` (card only), `rework` (card + the
ticket's `scope_rationale` appended, `design_status` cleared), `retired` (card + `status = 'removal
proposed'`), `needs-desktop` (card + `design_status = 'needs-desktop'`), and `john` — **which writes
no card at all** and opens a `runner_questions` row `gate-card-<first 8 of the card id>` instead,
because a card whose subject is one of John's four calls is not the manager's to decide. That open
question is also the exit `runner_should_boot()` reads: without it, its new `gate_cards_to_rule`
branch would fire on the same card every hour, forever. **This moves no decision from John to the
manager; it gives authority he already held a way to act.**

**`AGT-314` SPLITS THAT SLOT A SECOND TIME, AND THE PLACEMENT IS THE WHOLE RULE.** With nothing
pickable and no card left to rule, the fire is not out of work — it is out of work it has already
been TOLD about. An open or carried `audit_findings` row is a finding nobody has classed; an
open/partial ticket in a project named by `runner_settings.find_work_lists` is a ticket nobody has
ruled. Either one answers `work_to_find`, `should_boot = true`,
`detail.mode = 'find-work-only'`, and the fire runs the finding intake and then
`victoria-reorg.md`'s list pass per listed slug — it builds nothing, closes `did_not_run`, and
says in `last_step` what it found. **The slugs are DATA, never a literal in the function body**
(pattern:2): emptying the column turns the lists half off with an UPDATE, and the branch falls
straight back to `nothing_pickable` — which is also the control that proves it is reading the two
counts rather than booting on an empty board. It sits BELOW `AGT-127`'s branch on purpose, so a
fire with a card to rule rules it instead of going looking, and below every wall, so going looking
can never be the thing that boots a fire past one of John's stops (pattern:80). **This creates no
new authority: it spends an hour that was already being spent on a refusal.** Eight such refusals
were logged on 2026-10-02 between 11:41 and 18:51Z, with 44 unclassed findings and 133 open or
partial tickets sitting on the two lists the whole time.

**THE GUARD B ASYMMETRY, SAID OUT LOUD BECAUSE A READER WILL OTHERWISE ASSUME SYMMETRY.** A gate
ruling is reversible on its **ticket** side and is **not** reversible on its **card** side, and both
halves are deliberate. `reverse_decision()` restores the ticket's band from the images the function
wrote; it **refuses the card stamp by name**, because a `kind = 'gated_before_build'` card *"survives
every reversal"* — it is step 8d's idempotence key and the evidence a gate review happened, and
`SES-312` makes an unreversed review the precondition for a drain declaration, so erasing it would
un-name a succession nobody re-decided (`SES-364` Guard B). Measured on a rolled-back probe at this
ship: `outcome = applied`, `restored = 1`, `refused = 1`, the ticket back at `open` and the card
still stamped. The consequence a caller must act on rather than discover: **re-gating a ticket is a
fresh `insert into public.runner_items`, never an undo** — `scripts/decide-gated-card.js --apply`
prints both lines together for that reason.

### The Invention engine

**What it studies:** market/competitor scan (web research); white space against
`docs/SCREEN-INVENTORY.md`, the §19-series, and the backlog; usage/audit signals
(`ai_activity_log`); §0's investor framing. **Scoring:** platform value, pitch strength,
white-space coverage, build cost. **Volume: one invention per cycle-day at rung 1** — widened
only by the ladder, never by config. **The R&D gate — mandatory before build spend, for John's
seeds and self-invented candidates alike:** (a) research, logged; (b) a **POC of the cheapest
variant, measured** (John's standing rule: never call a feature blocked without measuring the
cheapest variant); (c) a go/no-go traceable to why — §19d's sniff test applies: the reasoning
for WHY this feature is logged model reasoning, never a feature mill. POC fails → the briefing
gets findings, not a broken feature; the seed stays queued with what was learned. John's
5-minute seed rides the directive queue and gets the same expansion — he describes, the engine
researches, designs, POCs, builds.

### QA bar (per shipped item)

(a) The deterministic regression suite green (node tests, no AI calls — runs on every ship);
(b) a **discriminating** self-QA on the new path — *would this test still pass if the change
did nothing?* If yes, it is not QA; (c) deploy-currency verified before any live evidence
(`scripts/check-deploy-current.js` — exit 2 is not a pass); (d) the blocker sweep clean.
**Live AI-call QA is scoped to novel risk** — prove a genuinely new path live once, never once
per data row — and is charged to the budget, so QA cost is visible per item.

### The daily briefing (John's governance surface)

One Artifact page per day, phone-friendly, shareable. Top line: shipped / gated before build /
reverted / spend vs. budget. Per shipped item: ID + Type, the value case (who it serves, white space
covered, how it strengthens §0's pitch), before → after, QA evidence with regression count,
live dev link (**flagged items link both states — the on-link carries the flag switch as a URL
parameter**, one tap shows the feature on while other visitors see it off; links included only
after deploy-currency passes), cost + model, and the three response actions: **Accept /
Reverse / Rework** (Reverse = auto-revert + row reopened with John's one-line reason; Rework =
keep the idea, change direction, back into that night's queue). Gated-before-build section: gated items
with POC findings, promote or kill. Bottom: ladder movements + anything auto-reverted, one line
each. Answers from the page land in the queue the next cycle reads.

### Operations

24×7 as **cron-started sessions running chained cycles** (`SES-140` FINAL, `v7.0.195`, John
2026-08-23 — the platform refuses session-spawning, so the chain runs in-session): a scheduled
cloud task fires on John's clock grid; each firing runs one cycle — pick (directive queue first,
else the P-list), design, build, QA, ship or file a gated-before-build item — and **while a
standing drain has claimable work, the session opens its next cycle itself** (a new
`runner_cycles` row, trigger `chained (drain continuation)`, one ticket per cycle row, full
ceremony and budget walls re-checked per cycle) instead of ending. The chain ends at
`runner-cycle.md` tail step (8)'s Gates A/B or at the session's own end — the cron resumes it —
and every cycle still ends at close-out, never at context exhaustion (the one-feature/3-file
scope rule guarantees the margin per cycle). **Pushes batch to ship points** — a
session pushes when there is something to deploy or hand off, never per artifact (the inflight
marker rides the first push, no solo push). The runner is **cloud-hosted**: John's laptop can
sleep; today's hooks (`C:/Projects/.claude/`), `.env.local`, and Supabase MCP auth exist only
on his machine — porting that environment is deliverable #1 of `SES-78`, and until it is done
nothing runs 24×7. **The runner does not start work into a database outage** (`AGT-237`, `M6-14`):
every 5 minutes `public.db_health_tick()` grades the database green / amber / red from its own
metrics and a REST probe, and anything but green across the last 15 minutes — or no fresh reading
at all — refuses the boot (`db_pressure`), stops the chain (Gate F) and holds a running build at
its next step boundary (`scripts/db-pressure.js --hold`); it fails closed (§19o). **And the check that
proves the tick is still running lives outside the database** (`AGT-277`): `db_health_tick()` is pg_cron, inside
the very instance it measures — on 2026-09-29 it timed out eight times running and left a 45-minute hole in
`db_health_readings` that nothing reported, because its own `db-health-readings-gap` finding is only filed on
recovery — so `scripts/db-health-watch.js` probes the newest COMPLETED reading against the live `window_minutes`
from GitHub Actions every 10 minutes (`docs/design/agt-277-db-health-watch.yml`, which John copies to `main`),
exits 0 fresh / 1 silent — filing one `db-health-silent` row per outage, a fingerprint the evidence timestamp
cannot move — and 2 when it cannot judge at all, which is the total-outage alarm and fails closed (§19o). **The Auditor
checks outcomes first** (`AGT-239`): after every reviewable run, `scripts/audit-run-review.js
--prepare` files `public.audit_flow_checks()` — ships not closed, a verdict gate red for days,
wasted cycles, a project filing faster than it closes — beside the database's own service findings,
and the per-run manager review ranks `service` before `blocked` before the rest, leaving record and
citation `paperwork` to the weekly review (moved, not removed). **Projects get a finish line**
(`AGT-240`): a project's list locks when it starts, so what is found meanwhile waits on the findings
list (`listed`) instead of growing the running project, and when every locked ticket is `done` or
`removed` The Auditor grades what it built and The Development Manager proposes ONE next project with
its tickets and why (`finish_project_batch()`, status `proposed`, not picked) — which only a session on
John's words starts (`start_proposed_project()`). **A proposal reaches John only when Victoria agrees** (`AGT-312`, John 2026-10-02, decision `6668e1ac`): between the manager's `propose-project` turn and the write, her `review-proposal` turn reads the proposal as a row of her task file and answers agree or disagree, `finish_project_batch()` refuses a `p_proposal` without `review.verdict = 'agree'` and records both agreements on its one `proposal` decision, and a disagree writes nothing — the batch stays due and the manager re-proposes once with her reason. Mirror `docs/design/agt-312-proposal-review.sql`; guard `tests/regression/agt-312-proposal-review.test.mjs`. **The finish line is also a SENSOR** (`AGT-291`): `project_batch_state()` grades a batch finished when no member of its locked list is `open` or `partial` — `delivered` is built, and a `paused` project's batch finishes too — and reports `review_due`, that same state AND no claim inside 24 hours, which `runner_should_boot()` ORs into its `work_to_find` branch as `detail.finish_due` and `scripts/propose-project.js --prepare` both filters on and CLAIMS (a conditional PATCH of `epics.proposal_attempted_at`, so two passes cannot spend two turns on one batch); `(7e)` runs that `--prepare` on EVERY outcome. Mirror `docs/design/agt-291-finish-sensor.sql`; guard `tests/regression/agt-291-finish-sensor.test.mjs`. A project whose `projects.accepts_findings` is true (Agent Training, John 2026-09-28) keeps taking approved agent findings while it executes, so `finding_group_epic()` and `epic_lock_guard()` skip that lock for it alone (`AGT-264`). **A ticket reaches an `executing` project's list only with a `need_source`** (`AGT-280`, slices 1-2): the text `who:table:id` naming a row that actually exists, under one of the five `who:table` pairs in `runner_settings.need_source_kinds` — data John edits with an UPDATE, never a constant in code — with `scope_origin='john-named'` excepted exactly as `epic_lock_guard()` excepts it; the refusal is the `requirement_gate` trigger on `epic_project_executing()`, so intake and findings lists keep taking rows, and `apply_requirement_verdict()` is the one writer of `need_source`/`need_score` (before-image then UPDATE on a `pass`, and on a `not-needed` no ticket row at all, only a `listed` `audit_findings` proposal). Whether the cited row exists is a lookup, so no model owns it; her judgment of whether it SUPPORTS the claim is the `requirement-check` capability, and its door is `scripts/requirement-check.js` — the one client of `apply_requirement_verdict()`, which reads the cited row for her, refuses an untraceable claim before any model turn is spent, and refuses a `pass` that does not echo the source it was handed byte for byte. Mirror `docs/design/agt-280-requirement-gate.sql`; guards `tests/regression/agt-280-requirement-gate.test.mjs` and `tests/regression/agt-280-requirement-check.test.mjs`. **`AGT-281` adds the LIST turn beside that one-ticket door**: the sibling Intent `vc-reorganize-intent` on the same capability rules every open/partial ticket of one project's epics in a single turn against the candidate need sources (`--prepare-list` / `--apply-list`, heads not bodies at 200 chars, descriptions cut at 1,500, `john:runner_decisions` excluded (as `AGT-281` shipped it; **superseded by `AGT-432` below**, which makes those rows candidates) and `builder-found-tickets` held), a `pass` going to `apply_requirement_verdict()` and a `not-needed` to `scripts/ticket-owner.js` step 3b's `removal proposed` under its own reversible decision — never `removed`; the playbook and the canonical prompt block for the weekly `victoria-reorg` routine live in `docs/runbooks/victoria-reorg.md`, and the standing brief's `Victoria's lists` group prints each run's own line from the one `runner_cycles` row per list. Mirror `docs/design/agt-281-reorganize-intent.sql`; guard `tests/regression/agt-281-victoria-runs.test.mjs`. **`AGT-432` turns that door to her duty (John 2026-10-09, directive `0078af4d`)**: the routine `victoria-reorg` runs John's VICTORIA-PRIORITIZE prompt over the `executing` projects toward ten open tickets scored 3 or greater each (the duty is the Knowledge row `vc-prioritization-duty`, never the prompt), `john:runner_decisions` rows of kind `john-ruling` ARE candidates (`CANDIDATE_FILTER`), and a `pass` may never replace an existing `john:` need_source — `validateListVerdict()` refuses it offline, so nothing is sent. **`AGT-309` closes the loop John ruled on 2026-10-02 (decision `874648b6`, rule `JOHN-1002-PROCESS-BREAK-CLASS`)**: the class — an agent breaking the ticket writing and review process so that a less important ticket is developed over a higher-priority one — is a `governance_rules` row and Victoria's inline Knowledge `vc-process-break-class` on `requirement-check`, so her `pass` or `not-needed` is made against it; the manager's review may mark a `root-cause` group `need_source` + `home` (an executing project that `accepts_findings`), which still files to the routed list and prints the `scripts/requirement-check.js --prepare … --home` command; only `apply_requirement_verdict()`'s `pass` with `home_project` moves the ticket, both triggers firing, so a locked list still refuses with AGT-240's sentence and the manager cannot overrule her; `requirement_gate()` refuses any UPDATE of `epic_id` into an executing project without an unreversed `requirement-check` decision on that ticket, so a hand-set source no longer moves a discovered ticket; and `scripts/agent-row-gate.js` reads an unreversed John decision cited as `need_source` as the AGENT-ROW-AGREED-TICKET authority. Mirror `docs/design/agt-309-process-break-class.sql`; guard `tests/regression/agt-309-process-break-class.test.mjs`. **`AGT-450` opens that door to John's own naming (`v7.0.846`)**: a `need_source` whose first segment is `john` is John naming the ticket, so `scripts/requirement-check.js --prepare --home` and `audit-review.js`'s `homeAccepts()` admit any `executing` project for it and `apply_requirement_verdict()` writes `scope_origin = 'john-named'` in the same UPDATE as `epic_id`, under the one decision and before-image — while `epic_lock_guard()`, `requirement_gate()`, `accepts_findings`, the one-epic rule and every non-`john:` source stay exactly as `AGT-309` and `AGT-240` left them. Mirror `docs/design/agt-450-john-source-door.sql`; guard `tests/regression/agt-450-john-source-door.test.mjs`. **`AGT-480` opens it to HERS (`v7.0.853`)**: a seventh `scope_origin`, `victoria-placed`, which `epic_lock_guard()` admits only inside Victoria's move door — the transaction-local token `deepbench.victoria_door` that `apply_requirement_verdict()`'s homing UPDATE sets for that one statement and that PostgREST cannot send — so her `pass` places a scored ticket from any source onto an `executing` project's locked list, every other writer (service key included) is refused by the new `scope_origin_door()` trigger, and `projects.accepts_findings` decides nothing about a destination any more: `--prepare --home` and `homeAccepts(row)` ask only whether the project is `executing`. Mirror `docs/design/agt-480-victoria-placed-origin.sql`; guard `tests/regression/agt-480-victoria-placed-origin.test.mjs`. **`AGT-481` gives the floor its sensor (`v7.0.854`)**: `countable_tickets_per_project()` returns per `executing` project the count and ids of open/partial tickets scored 3+ with an unreversed `requirement-check` row, no blocker outside `backlog_unblocking_statuses()`, a latest grade reason not beginning `PARKED`, no undecided `gated_before_build` card, no `needs-` design flag and no claim younger than `countable_claim_hours()` (6, decision 10) — `service_role` only. Mirror `docs/design/agt-481-countable-tickets.sql`; guard `tests/regression/agt-481-countable-tickets.test.mjs`. **`AGT-482` gives the claim its fence (`v7.0.856`)**: `claim_exclusion_reason(text, timestamptz)` is the ONE home of the claim's 6-hour window (`countable_claim_hours()`, decision 10), the `STOPPED-BY-JOHN` sentinel tested before the age arm so no elapsed time frees John's stop (decision 23) and the sentence each reader prints — read by `pick_exclusions()`, `drain_epic_next(uuid)` twice and `countable_tickets_per_project()`, while `backlog_mode()` keeps `claim_stale_hours` (24) for the badge alone, and `scripts/run-project.js` carries `CLAIM_TTL_HOURS = 6` plus `STOP_CLAIM_PREFIX` inside `claimQueryFor()`'s atomic claim. Mirror `docs/design/agt-482-claim-stop-fence.sql`; guard `tests/regression/agt-482-claim-stop-fence.test.mjs`. **`AGT-483` lifts the blocker (`v7.0.857`)**: `effective_need_score(uuid)` returns `GREATEST(` a ticket's own `need_score`, the highest score among the open/partial tickets whose `blocked_by` names it and whose epic's project is `executing` `)`, and the four readers that gate a pick on severity now call it instead of the raw column — `pick_exclusions()`' `AGT-427` CASE head, `prime_directive_queue()`'s `buildable` projection (so both lanes' leading `6 - need_score` key and lane (c)'s own 3+ rule read the lift), `drain_epic_next(uuid)`'s ORDER BY and `countable_tickets_per_project()`'s P2 — so a blocker is ranked, listed and counted as the work waiting behind it while `GREATEST`'s NULL handling lets an unscored blocker inherit, the lift stays one level over open/partial waiters in `executing` projects only, and the sentence each reader prints still names the ticket's own score. Mirror `docs/design/agt-483-parent-score.sql`; guard `tests/regression/agt-483-parent-score.test.mjs`. **`v7.0.858` makes the pair a standing assertion**: `parent_score_probe(uuid)` stands the four fixtures and the dated exclusive drain up inside one sub-block ending in `P0483`, returns the measurements and leaves zero residue, so the guard grades “a 1 sorts as the 5 behind it, an unrelated 1 does not” every run; mirror `docs/design/agt-483-pair-probe.sql`. **`AGT-485` gives that floor its daily reader (`v7.0.860`)**: `victoria_daily_verdict(jsonb, integer)` is a pure function and the one home of John's ten (requirements d.1) — any project under ten answers `project_below_floor`, else a 5 outside the active projects answers `five_outside_projects`, else `at_floor` — and `victoria_daily_check()` feeds it arm 1 from `countable_tickets_per_project()` unchanged and arm 2 from that function's own P1-P8 predicates at `effective_need_score = 5` over `planned` or unhomed tickets, returning `detail` with the slugs below the floor, the per-project counts and the ids of the fives; both are `service_role` only, revoked from `PUBLIC`, `anon` and `authenticated` by name. The replacement routine is PREPARED ONLY: its schedule and canonical prompt block live in `docs/runbooks/victoria-daily-check.md` with `id: null` and `enabled` NOT CREATED, while the weekly `victoria-reorg` (`trig_012xvmXsXAjbVxdbYhUTq6W1`) stays ON and `runner_settings.find_work_lists` stays `{}` — creating the routine, switching it on and switching the weekly off are John's hand (requirements d.35). Mirror `docs/design/agt-485-victoria-daily-check.sql`; guard `tests/regression/agt-485-victoria-daily-check.test.mjs`. Nothing retired. **`AGT-486` gives Victoria the charters and ends the daily re-read (`v7.0.861`)**: `victoria_charter_state()` returns the `{slug, charter}` of every `executing` project in `priority, slug` order, the `md5` of that array as a FINGERPRINT, and the `backlog_ids` holding a live `fit-stamp` taken under that same fingerprint — one `service_role`-only read, revoked from `PUBLIC`, `anon` and `authenticated` by name, that the list door calls once per run so `requirement-check`'s context carries `active_charters` and `charter_fingerprint` (requirements d.5, d.17: no project slug and no charter text is written into code). Her answer contract gains a third verdict, `no-fit`, in `vc-reorganize-intent`'s `traits.schema`, and a `0. FIT BEFORE GRADE` step in its `method` carrying John's scaffolding-versus-harness test (d.31); a `no-fit` writes ONE `runner_decisions` row of kind `fit-stamp` whose summary carries the fingerprint and NOTHING else — no `need_score`, no `removal proposed`, no before-image — and `--prepare-list` drops every ticket holding such a stamp, so a ticket that fits nothing is read once instead of every run. The stamp clears itself: any charter edit, pause or new active project moves the fingerprint and no stamp matches, which is d.5's clearing condition with no job and no per-project rule. Mirror `docs/design/agt-486-charter-fit.sql`; guard `tests/regression/agt-486-charter-fit.test.mjs`. Nothing retired. **`AGT-487` lets a ticket cite the source John already put on it (`v7.0.862`)**: the list door handed every ticket the same pool of candidate keys, so a ticket carrying a `john:` `need_source` whose row is not `kind='john-ruling'` — AGT-237, John's own scope decision `2c38d860` — could satisfy neither the membership rule nor `AGT-432`'s echo rule, and `tooling`'s whole list was refused with no write on 2026-10-12 and 10-13. `--prepare-list` now carries each proposal's own held source as `need_source_head` (its row's `CANDIDATE_HEAD` column, cut at `HEAD_CHARS`, read per ticket and never added to the shared pool, which stays John's unreversed rulings), `validateListVerdict()` accepts a `pass` whose `need_source` IS the ticket's own held key while every other value must still be a handed candidate, and `vc-reorganize-intent`'s `method` gains `3a. A TICKET'S OWN SOURCE IS ALWAYS CITABLE` so a held source is echoed rather than turned down. Mirror `docs/design/agt-487-held-source-echo.sql`; guard `tests/regression/agt-487-held-source-echo.test.mjs`. Nothing retired. **`AGT-489` gives Victoria the move door (`v7.0.865`)**: the list turn now carries `graded` and `parent_home` per proposal and answers `move` (place a graded ticket, never re-grading it) or `hold` (graded, fits, waits) beside `pass` (grade, and place when `home` is named), `not-needed` and `no-fit`; `apply_requirement_verdict()` writes a `move` as its own `placement` decision with a full-row image and the same token-wrapped UPDATE as a homed pass, and `placement_target()` is the one home of the three rules — a `john-named` ticket is never moved, a blocker goes to its parent's project (`parent_project_of_blockers()`), and the destination is an executing project's oldest epic — while `grade_standing()` says which grades stand (the newest `requirement-check` decision unreversed and its before-image's description unchanged), so a re-run grades nothing already graded and a grade reopens only by a text change or John's reversal (requirements decision 13). Mirror `docs/design/agt-489-move-door.sql`; guard `tests/regression/agt-489-move-door.test.mjs`. Nothing retired. **`AGT-490` lets a parked 0 name where it waits (`v7.0.866`)**: every validator has accepted `need_score` 0 since `v7.0.844` and not one ticket read one — `AGT-383` and `AGT-252` both read 1 against John's 2026-10-08 ruling — because a 0's other half, WHERE the ticket waits, had nowhere to go: `home` reached `placement_target()`, which admits an `executing` project and nothing else, and a `no-fit` only stamped. `victoria_parked_homes()` (STABLE, `service_role` only, revoked from `PUBLIC`, `anon` and `authenticated` by name) hands the list turn every `paused` and `planned` project as `{slug, name, status}`, so `requirement-check`'s context carries `parked_homes` beside `active_charters` and this file still writes no project slug (d.5, d.17); `park_target(uuid, text, text)` is the ONE home of the parking rules as `placement_target()` is of the placement rules — a `john-named` ticket is never moved (d.10), exactly one of `p_home` / `p_new_name` is named, a `paused`/`planned` `p_home` resolves to the project's oldest epic (one named after it is created when it has none), and a `p_new_name` derives its slug (lowercase, non-alphanumerics to `-`, 3-60, an existing slug refused) and inserts the `planned` project `updated_by 'victoria'` with one epic, CAPTURE ONLY: turning any project on stays John's hand. `apply_requirement_verdict()` keeps its identity argument list and takes three edits — a `pass` at 0 naming either destination resolves through `park_target()` (above 0 it is byte-unchanged), a `new_project` above 0 is refused, and a fourth verdict `park` writes the UNGRADED placement a `no-fit` takes after its `fit-stamp`, under its own `placement` decision with a full-row image and the same token-wrapped UPDATE. `validateListVerdict()` holds the five rules offline (P1 a 0's reason begins `PARKED (0) until `, P2 a 0's home is a `parked_homes` slug while V1 is byte-unchanged above 0, P3 `new_project` only on a 0 or a `no-fit`, 3-80 characters, never beside `home` and never a slug she was handed, P4 a `no-fit`'s home is a `parked_homes` slug, P5 a ticket John named names neither), and the three `skill_profiles` rows carry the answer itself as DATA (pattern:2) under three separate `agent-row` decisions and full-row before-images, so any one of them reverses alone. `AGT-383` (`mcp-poc`) and `AGT-252` (`trainer-authored-agents`) are recorded at 0 through that same door rather than by hand. Mirror `docs/design/agt-490-parked-home.sql`; guard `tests/regression/agt-490-parked-home.test.mjs`. Nothing retired. **`AGT-516` makes the daily arm read the stamp (`v7.0.884`)**: `victoria_daily_check()` arm 2 gains P9 -- a ticket in `victoria_charter_state()`'s `stamped` is not a loose five -- so sensor and door drop the same tickets; `victoria_daily_probe()` stamps one five in a rolled-back sub-block and returns before/after/residue, `service_role` only. Mirror `docs/design/agt-516-daily-arm-reads-stamp.sql`; guard arm E of AGT-485's test. Nothing retired.

### Vision-drift protection

`docs/JOHN-DECISION-PATTERNS.md` is the criteria source for **every** autonomous choice,
including what to invent (`SES-79` is the mining pass that grows it from a month of
proposed→responded pairs). **Anything it doesn't cover fails closed to the gated lane.** The
risk designed against is not bugs — it is a hundred individually-fine decisions summing to a
platform that is no longer John's. For inventions specifically: covering white space must never
mean drifting off §0's pitch — pitch strength is a scoring axis, not a tiebreaker. The
decision model operates **inside the auto lane only**; it never impersonates John on gated
calls.

### Invariants for the runner build (`SES-78` is judged against these)

- No Automated session exists without the runner stamp; the stamp cannot exist before John
  approves the runner.
- No cycle spends without checking the budget ledger (month + day); absence fails closed.
- No Supabase write without a before-image; no ship without the QA bar; no cycle end without
  the blocker sweep.
- Every briefing claim (shipped / QA / cost) traceable to logged evidence — §19d's sniff test
  applied to the platform's own development.
- Enforceable file-scoped subset lives in `.claude/rules/autonomous-surface-changes.md`,
  `.claude/rules/agent-roster-inert.md`, and the gated-mirror line in
  `.claude/rules/capabilities-are-data.md`.

## 19w. Agent Data — What an Agent Carries, What the Page Shows, What an AI Client Receives [discovery `design-agent-fields-1006`, John, 2026-10-06]

**The governing rule (John, verbatim):** "there can't be data behind the scenes that is not visible
in deepbench or secretly given to the ai client that is not editable in deepbench." Every piece of
agent data is visible in DeepBench, and anything sent to an AI client over MCP is editable in
DeepBench. The register that grades every field against it is the Agent Field Register
(`https://claude.ai/artifact/CyLXYhju9s9nW7Lyb2LbsE`, Inventory tab); the rulings below are the
ones it records.

**The data model John confirmed.** Six categories, each with a target for *on the Personnel page* /
*used by the prompt assembler* / *passed to the AI client*:

| Category | Personnel page | Assembler | AI client |
|---|---|---|---|
| Identity (name, badge, role, specialty, bio) | Yes, editable | Yes | Yes |
| Behavior-shaping content: every Skill of the six types, including role prompts, guardrails, formats, taught items | Yes, editable | Yes | Yes |
| Access and ownership (owner, sharing, visibility, lane, active) | Yes | No | No |
| Operating records (activity, usage, costs, report cards) | Yes, Activity tab | No | No |
| Future View (billing, Library, subscription controls) | Future View only | No | No |
| Call plumbing (lead text, answer mode, `no_inference`) | Lead text and answer mode yes, editable | No | Per ruling |

Measured 2026-10-06: 120 register rows, 31 fit, 85 off, 4 n/a. The 37 off rows in Behavior-shaping
content are Skill text that reaches AI clients while no user can see or edit it (M1) and taught
content the handover or assembler only partly uses.

### Current state: two generations stapled together

- **Generation 1 — Skills on Capabilities** (§2): `skill_profiles` rows, six types, grouped by
  `capability_skill_profiles`, assigned by `agent_capability_assignments`. Authored only in SQL;
  §2's "created by users" half was never built. 175 Skills, 76 Capabilities, held almost entirely
  by the 30 seeded agents.
- **Generation 2 — what the agent was taught**: `agent_configs` (role prompts, output formats,
  always/never guardrails) and `knowledge_entries` (taught items, records), written on the Resume,
  Playbook and Training tabs and, since `AGT-390`, by AI clients through the Teach tool. The 4
  created agents and Brittany carry only this generation: 0 Skills each.
- The assembler (`api/prompt/db-assembly.js`) reads both and stitches them; the scaffold an AI
  client receives (`api/_lib/handlers/agent-bundle.js`) is both, minus the per-call tail. Every
  misfit found sits on a seam: role prompts rendered twice (AA-66 added them to Identity, Behavior
  already carried them); four Skill columns (tone, confidence, output description, notes) read by
  nothing; Behavior Skills' own objective and method unread; Skill model settings and traits
  visible nowhere.
- **Doc drift this corrects:** §3's "private to the Agent … not shared or exposed" for
  `agent_configs` predates `AGT-162`; the scaffold sends every row and John has ruled it does.
  §14's "Behavior Skill Profile stored in `agent_configs`" names a generation-2 row with a
  generation-1 word; an `agent_configs` row is not a Skill until R1 below converges them.

### Decisions locked this session

1. **Identity.** One Identity editor on the Resume tab: agent name (DeepBench user only), role
   (DeepBench user only), specialty and bio (DeepBench user, and an AI client through the Teach
   tool), each edit tagged with who and when. A rename rewrites the agent's two tool rows.
   (`AGT-392`, `AGT-393`.)
2. **The badge number is the id.** There is no separate internal id: the badge (`MK-07`) is shown
   on DeepBench and used in the MCP link; auto-assigned at creation, never editable; its own
   migration with backup and redirects (`AGT-398`). Open: the prefix rule for user-created agents.
3. **The handover is the prompt built for the question, not a copy of the page.** The agent's
   Knowledge tool takes the user's question; the assembler runs with it; scaffold mode returns that
   prompt, answer mode runs it on DeepBench's model; a lead text is the first thing the AI client
   reads; voice is sent; a long taught file sends its summary. One tool per capability is
   unchanged. (`AGT-394`.)
4. **Hidden from AI clients:** the Library block and the per-item `always` flag (`AGT-395`).
   `no_inference` stays as the scaffold-mode flag.
5. **Future View:** 35 items parked on a Future View tab behind a Current / Proposed layout switch
   on the Personnel left nav (a dev flag), the same React components relocated, never redrawn,
   grouped by what unlocks them; the switch is removed once John approves Proposed (`AGT-397`).
   The ACTIVE badge is removed (`AGT-396`); three page constants read real facts (`AGT-402`).
6. **Every Skill visible, read-only**, grouped by the six types, model settings and traits included
   (`AGT-399`); assembler seams fixed (`AGT-400`); two live scaffolds measured first (`AGT-401`).
7. **Out-of-scope is not a new field.** Guardrails become a Capability of the agent with distinct
   guardrail types (how-to-answer rules, out-of-scope rules); its own design session, parked.

### Open — not decided, do not build against either

- **R1, one generation or two.** Converge generation 2 onto Skills (a role prompt → Identity Skill,
  a guardrail → Guardrails Skill, a format → Format Skill, taught items → the corpus of one
  Knowledge Skill per agent, all held by a per-agent Capability), or keep both and make both
  visible. John leans converge; the before/after is on the Inventory tab. Blocks only the Skill
  and Capability editors and the migration; runs after `AGT-398`.
- The badge prefix rule for user-created agents; whether an AI client receives model settings
  and traits; what Skill `confidence` means before it is shown.

### Invariants (enforceable subset in `.claude/rules/agent-data-visibility.md`)

- The scaffold handler sends no field the Personnel page cannot show and no field a DeepBench
  user cannot edit, except the call-plumbing keys John has ruled on.
- The assembler reads every Behavior-shaping field it is handed once; a field the schema adds
  gets its reader in the same ticket or does not get the column.
