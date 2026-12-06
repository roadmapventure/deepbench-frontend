<!-- DeepBench v7.0.236 | runbooks/standing-brief.md | SES-177 (b) — THE DERIVABLE HALF OF THIS FILE IS
     NOW A GENERATED BLOCK, and the judgment paragraph below it is untouched. Part (a) (v7.0.228, the
     stamp beneath this one) named this remainder and REFUSED it, correctly: extracting the census /
     drain state / scheduler settings back OUT of that paragraph is a surgical edit on prose that
     interleaves them with judgment. That refusal stands. This ship does not extract anything — it
     renders the live facts into a marked block ABOVE the paragraph.
     WHY IT COULD NOT WAIT, measured live 2026-08-24T23:2xZ rather than argued: every derivable number
     in the paragraph had drifted — open 561 -> 581, numbered 561 -> 591, rows 611 -> 670, designed
     16 -> 15, needs-desktop 0 -> 2, needs-john 1 -> 9, NULL 546 -> 549, drain 11-of-18 -> 3-of-10 —
     and ONE of them was not merely stale but operationally wrong: the paragraph says the scheduler
     runs every 3 hours (12/3/6/9 on John's clock) and runner_settings.interval_hours had been 1 since
     22:03Z that day. Every session reads that sentence at start, so a quiet night read from it is read
     from a false premise. A hand-maintained second home for a table's fact is the exact defect class
     SES-177 was filed against, reproduced inside the file part (a) created.
     THE GUARANTEE AN EDITOR MUST NOT WEAKEN: scripts/render-standing-brief.js may only change bytes
     BETWEEN the two markers, and it asserts that rather than intending it — it splices, then compares
     head and tail byte-for-byte with what it read and exits 2 writing nothing on any difference. It
     also refuses before any network call if the "**Next session:**" sentinel is gone. The v7.0.197
     briefing wipe (a rebuild from a source not covering the whole file, publishing a skeleton over
     real content) is therefore unreachable here, not merely guarded against.
     NO TIMESTAMP IN THE BLOCK, following export-backlog-snapshot.js rather than inventing a second
     convention: provenance is a payload sha256, so a ship that moved no board fact rewrites nothing
     and --check stays meaningful. Guarded by tests/regression/SES-177b-standing-brief-block.js. -->
<!-- DeepBench v7.0.228 | runbooks/standing-brief.md | SES-177 — THE STANDING BRIEF, split out of
     CLAUDE-STATE.md on John's decision (gated card 37b22393, Accept, 2026-08-24): "derivable facts are
     generated from tables; the standing 'Next session' JUDGMENT PROSE moves VERBATIM to the new
     docs/runbooks/standing-brief.md, and the generated CLAUDE-STATE.md links to it. Nothing is dropped
     and nothing is hand-copied."
     WHY THIS FILE EXISTS RATHER THAN A RENDERER SECTION, and it is the whole reason the ticket was gated
     before it was built: this prose was 7,715 of CLAUDE-STATE.md's 14,489 chars — 53% of the file — and
     NO TABLE HOLDS IT. A renderer built to the ticket's original letter would have regenerated from
     sources covering 43% and destroyed the rest, which is the v7.0.197 briefing failure exactly (a
     rebuild from an incomplete source published the skeleton and wiped what was not in it).
     THE BLOCK BELOW WAS MOVED BYTE-FOR-BYTE. It is not a summary, not a rewrite, and must not be
     "tidied" into one. Its sha256 at the move is recorded in docs/SESSIONS.md under this version, and
     tests/regression/SES-177-claude-state-renderer.js fails if CLAUDE-STATE.md ever loses its link to
     this file — the fail-closed condition John asked for in the same sentence. -->

# DeepBench — Standing Brief

> Read this at session start, alongside `CLAUDE-STATE.md`. That file now carries only what is derived
> from tables (current version, prior version, the last three sessions). Everything below is standing
> judgment context — board census, drain state, automation-lane rules, scheduler settings and the
> standing filing rules — and is maintained by hand, deliberately.

<!-- BEGIN GENERATED — scripts/render-standing-brief.js — do not hand-edit inside this block -->
## Live board state — generated, do not hand-edit — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST)*

> Rendered from the tables by `scripts/render-standing-brief.js` at every ship. **Every number below is derived; nothing here is maintained by hand.** The judgment prose beneath this block is the opposite — hand-maintained, deliberately, and this script never writes outside these markers. Where the two disagree about a number, this block is right and the sentence below is stale: say so rather than reconciling them by hand.

**Board census** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* **550 open tickets**, 522 numbered, **28 open-but-unnumbered**, 1000 rows total.

| `status` | rows | share of board |
|---|---:|---:|
| `done` | 355 | 35.5% |
| `open` | 229 | 22.9% |
| `delivered` | 148 | 14.8% |
| `removal proposed` | 136 | 13.6% |
| `removed` | 95 | 9.5% |
| `partial` | 37 | 3.7% |

**`design_status` among OPEN tickets** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* Reads for selection (`SES-114`); `NULL` is *not* `auto`, it is not-yet-triaged and no cycle may backfill it.

| `design_status` | open rows | selection effect |
|---|---:|---|
| `NULL` | 484 | full ceremony — not yet triaged |
| `designed` | 26 | **not a skip** — build from `kickoff_link` (step 6 fast path) |
| `needs-decision` | 25 | — |
| `needs-desktop` | 15 | skipped, `record_skip()` — needs a session John attends (B39) |

**Scheduler and automation settings** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* §2b of the briefing, John's own switches, binding via `scheduler_gate()` at step 1b:

- Scheduler: **on**, every **1 hour** on John's clock grid (America/Chicago hours divisible by the interval — `SES-151`, DST-proof).
- Cron minute **40**, manual-fire tolerance **±10 min** (a start outside it is treated as a manual fire and is never paced).
- Standing daily max: **196M tokens**. This is rung 3 of five, **below** the 48h stale floor: a standing number must not defeat the staleness brake.

**Standing epic drain** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* Created only by John; the runner may read one, never write one (`drain_epic_next()` property 5). The finish line is drawn from the members he **named** (`runner_drain_scope`), never the live `now` tier (`SES-142`) — and within that list it is the members a milestone **gate ruled required** (`milestone_required`, `SES-310`) whenever the list carries such a ruling, every named member otherwise.

- **No drain standing.** Selection is the class-sorted board exactly as it is with no drain declared.

**Proposed projects** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* A project whose batch finished proposes the next one (`AGT-240`): The Auditor grades what it built, The Development Manager proposes ONE project with its tickets and why. Its tickets are normal backlog rows the runner does not pick until you say yes. **1 proposed.**

- **`trusted-audit-checks`** — Trusted Audit Checks: **5 ticket(s)** (2 P10 - Tooling, 3 P9 - Bug Fixes), 12 predicted cycle(s), proposed Nov 14, 6:57 AM CST. Why: Today you cannot tell whether the platform's own checks are telling you anything: only 2 of the 319 cycle rows in the last seven days produced a run review, the one failing CI job has been red since 2026-08-31 and has never been filed because its evidence is mixed, the unclosed-delivery check flags 166 of 170 delivered rows from a column the ship never touches, and a model setting the family reje…
- **Your yes starts it** — in a session, with your words verbatim: `select public.start_proposed_project('<slug>', '<your words>', '<session name>');` It flips the project to `executing` and locks its list; only a session can run it.

**Open decisions** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* Decisions made under `M6-02` that are still inside their reversal window (`runner_settings.reversal_window_hours` = 72h). Silence finalises them; to reverse one, run the line beside it (`docs/runbooks/session-setup.md` § Reversing a decision).

- `199f27ef` · ship · `AGT-281` · AGT-281 shipped at v7.0.741 (b33e89492cd2bf2f875ee00b16921bbd5bc4ab90) on verdict 94e15346-ebcd-4887-9a3a-21004122e93f · finalises Oct 5, 4:25 AM CST · `select public.reverse_decision('199f27ef-218c-4e56-991c-98992aaea425','John','<why>');`
- `669ac20f` · ship · `AGT-642` · AGT-642 shipped at v7.0.1004 (52ea169f) attended: a blocked ticket stops the line · finalises Nov 14, 1:08 PM CST · `select public.reverse_decision('669ac20f-61c9-4f2f-ab92-040213bee765','John','<why>');`
- `20ffbd64` · classification · — · board ordered: 43 ticket(s) given an automation_rank · finalises Dec 6, 1:47 AM CST · `select public.reverse_decision('20ffbd64-256e-4f67-a12d-69615fdd92a1','John','<why>');`
- `29697507` · hygiene · `AGT-79` · Ticket Owner: 1 derivable cell fix(es) on 1 row(s) — cost 1 · claim 0 · type 0 · revalidation 0 · scope rationale 0 · finalises Dec 6, 1:51 AM CST · `select public.reverse_decision('29697507-064a-4c3c-94d8-c283c111c147','John','<why>');`
- `be905948` · leverage · — · AGT-238 leverage first: AGT-612, AGT-630, AGT-789, AGT-558, AGT-608 marked as leverage -- outranks project order · finalises Dec 6, 1:55 AM CST · `select public.reverse_decision('be905948-e7a0-4af3-a108-ce516816718d','John','<why>');`
- `4361b0dd` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 6, 1:55 AM CST · `select public.reverse_decision('4361b0dd-82bb-43a2-98b4-a42f431bbc58','John','<why>');`
- `5a5cf9a6` · leverage · — · AGT-238 leverage first: AGT-612, AGT-630, AGT-789, AGT-558, AGT-608 marked as leverage -- outranks project order · finalises Dec 6, 1:55 AM CST · `select public.reverse_decision('5a5cf9a6-8b10-41e6-a13e-a4d1eb019918','John','<why>');`
- `ef730f3b` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 6, 1:55 AM CST · `select public.reverse_decision('ef730f3b-9290-4b40-bf06-96080b00aa21','John','<why>');`
- `26a32662` · ticket-status · `AGT-612` · Close-out: AGT-612 settles 'partial' · finalises Dec 6, 2:00 AM CST · `select public.reverse_decision('26a32662-15af-4537-8290-8c1d1e83babe','John','<why>');`
- `69e1e9a5` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 6, 2:00 AM CST · `select public.reverse_decision('69e1e9a5-5d0a-429f-b6f6-fb4be901d9b9','John','<why>');`
- `f0a65daa` · card-retire · — · Stale ship cards retired as receipts: 3 card(s) -- 3 on done, 0 on removed. · finalises Dec 6, 2:00 AM CST · `select public.reverse_decision('f0a65daa-10be-4ac3-8565-b714163f688e','John','<why>');`
- `c7fe25c5` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 6, 2:00 AM CST · `select public.reverse_decision('c7fe25c5-4049-4d04-80cd-efc63dc05828','John','<why>');`
- `1d70345e` · concurrency · `AGT-612` · Close-out: AGT-612's claim released by this cycle · finalises Dec 6, 2:05 AM CST · `select public.reverse_decision('1d70345e-b0cd-466b-9e62-ce963654d5c3','John','<why>');`
- `579b7f0c` · gate · — · Gate cards ruled by cycle 07868c2b-12e8-4b9e-b192-c90d586513a9: 1 card(s) — {"john": 0, "accept": 0, "rework": 0, "reti… · finalises Dec 6, 2:55 AM CST · `select public.reverse_decision('579b7f0c-5475-4fdf-8b40-b7f328a22dea','John','<why>');`
- `abe52042` · ticket-scope · `AGT-612` · AGT-612 is designed for redesign attempt 1: arm D reads the anon denial from the grant itself, so no second credential… · finalises Dec 6, 4:03 AM CST · `select public.reverse_decision('abe52042-ffd9-4ff6-8e4b-a8889992271a','John','<why>');`
- `65bfd2bc` · ticket-status · `AGT-612` · Close-out: AGT-612 settles 'delivered' · finalises Dec 6, 4:11 AM CST · `select public.reverse_decision('65bfd2bc-718f-47bc-b6ec-f26347d50f9e','John','<why>');`
- `9fc2f61a` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 6, 4:11 AM CST · `select public.reverse_decision('9fc2f61a-c617-4f0d-b9df-2d9a9aa294c1','John','<why>');`
- `e025ce57` · card-retire · — · Stale ship cards retired as receipts: 3 card(s) -- 3 on done, 0 on removed. · finalises Dec 6, 4:11 AM CST · `select public.reverse_decision('e025ce57-5e05-489c-aca9-76764f46a9a8','John','<why>');`
- `1b3fe5c7` · ticket-status · `AGT-612` · Cleared AGT-612's deferral now that it is delivered: a delivered ticket has no remainder to defer, and the condition th… · finalises Dec 6, 4:31 AM CST · `select public.reverse_decision('1b3fe5c7-683f-4efb-a87d-c972ae7c0d7c','John','<why>');`
- `ec09f963` · filing · — · Audit review 2026-W49: 8 findings → 2 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 6, 4:48 AM CST · `select public.reverse_decision('ec09f963-66d4-45c1-b16f-f40a969cdb66','John','<why>');`
- `ae0d6b0f` · john-ruling · `AGT-856` · AGT-856: a graded 4 moves into a running project even at ten, like a 5 (John 2026-12-03 "Yes, 4s too") · finalises Dec 6, 12:12 PM CST · `select public.reverse_decision('ae0d6b0f-fa34-4725-8ccc-03424f0ace0f','John','<why>');`
- `63e0f548` · classification · — · board ordered: 42 ticket(s) given an automation_rank · finalises Dec 7, 12:46 AM CST · `select public.reverse_decision('63e0f548-29ea-4988-9c06-ac2483f2bf14','John','<why>');`
- `53f1deb0` · hygiene · `AGT-79` · Ticket Owner: 2 derivable cell fix(es) on 2 row(s) — cost 1 · claim 0 · type 0 · revalidation 1 · scope rationale 0 · finalises Dec 7, 12:51 AM CST · `select public.reverse_decision('53f1deb0-cd1f-4378-935c-b6d67e3a85c8','John','<why>');`
- **28 concurrency decisions** finalising Dec 7, 12:55 AM CST → Dec 7, 11:52 PM CST · one batch, listed by query rather than one line each: `select id, backlog_id, summary, expires_at from public.runner_decisions where status='open' and kind='concurrency' order by expires_at;` · reverse any one with `select public.reverse_decision('<id>','John','<why>');`
- `34f5ab51` · learning · `SES-159` · class-loop learning claims for P3 - Investor Value · finalises Dec 7, 1:06 AM CST · `select public.reverse_decision('34f5ab51-dd7b-4726-904d-3ce53c2b2b9b','John','<why>');`
- `559d69a1` · design-ruling · `AGT-136` · Open questions ruled by cycle 18f82016-b5bc-4f8b-8970-65565984d85b: 2 question(s) — {"no": 0, "yes": 1, "john": 1, "wit… · finalises Dec 7, 1:11 AM CST · `select public.reverse_decision('559d69a1-5210-46f9-add5-a279a4c697ee','John','<why>');`
- `0e62ccd6` · filing · — · Audit review 2026-W49: 9 findings → 1 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 7, 1:17 AM CST · `select public.reverse_decision('0e62ccd6-2ba3-4bbe-93f3-649518baf426','John','<why>');`
- `21d4cb71` · leverage · — · AGT-238 leverage first: AGT-630, AGT-608, AGT-789, AGT-169 marked as leverage -- outranks project order · finalises Dec 7, 1:25 AM CST · `select public.reverse_decision('21d4cb71-2069-4a6f-9d47-785f6674a2a5','John','<why>');`
- **48 ticket-validation decisions** finalising Dec 7, 1:30 AM CST → Dec 7, 6:00 AM CST · one batch, listed by query rather than one line each: `select id, backlog_id, summary, expires_at from public.runner_decisions where status='open' and kind='ticket-validation' order by expires_at;` · reverse any one with `select public.reverse_decision('<id>','John','<why>');`
- `982c9163` · leverage · — · AGT-238 leverage first: AGT-789, AGT-608, AGT-599, AGT-622, AGT-461, AGT-169, AGT-511, AGT-788, AGT-576 marked as lever… · finalises Dec 7, 1:38 AM CST · `select public.reverse_decision('982c9163-3356-4876-a913-32441d84757b','John','<why>');`
- `fbffb493` · classification · `AGT-511` · AGT-511 classed P9 - Bug Fixes, serves none · finalises Dec 7, 1:50 AM CST · `select public.reverse_decision('fbffb493-a9ec-462e-85f2-dc72f403adbf','John','<why>');`
- `73e821de` · ticket-status · `AGT-789` · Close-out: AGT-789 settles 'delivered' · finalises Dec 7, 1:55 AM CST · `select public.reverse_decision('73e821de-509e-4257-b726-3622cc512a9f','John','<why>');`
- `7fe46db2` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 1:55 AM CST · `select public.reverse_decision('7fe46db2-9ad1-4c04-b3a3-abac7092c7b6','John','<why>');`
- `488f6911` · card-retire · — · Stale ship cards retired as receipts: 5 card(s) -- 5 on done, 0 on removed. · finalises Dec 7, 1:55 AM CST · `select public.reverse_decision('488f6911-473c-4dce-8873-7e71d3dcbe5d','John','<why>');`
- `7fd43400` · leverage · — · AGT-238 leverage first: AGT-511, AGT-599, AGT-622, AGT-461, AGT-608 marked as leverage -- outranks project order · finalises Dec 7, 2:02 AM CST · `select public.reverse_decision('7fd43400-f3f2-4060-a651-cf793e509660','John','<why>');`
- `eeca40c3` · design-ruling · `AGT-136` · Open questions ruled by cycle 8481c909-5f52-495f-bd7e-af6c853a9d72: 1 question(s) — {"no": 0, "yes": 0, "john": 1, "wit… · finalises Dec 7, 2:09 AM CST · `select public.reverse_decision('eeca40c3-8187-4613-bed7-6685459f23b0','John','<why>');`
- `d8bddfd9` · agent-row · `AGT-511` · AGT-511: re-pin dm-knowledge-cycle-card 8ecbdcf4865673e9 → 8f4bf30dd045dab9 · finalises Dec 7, 2:17 AM CST · `select public.reverse_decision('d8bddfd9-10ba-4a26-9ab7-db660f01c68d','John','<why>');`
- `5722c6c2` · ticket-status · `AGT-511` · Close-out: AGT-511 settles 'delivered' · finalises Dec 7, 2:23 AM CST · `select public.reverse_decision('5722c6c2-9359-45b4-ac66-528585450647','John','<why>');`
- `ad84f608` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 2:23 AM CST · `select public.reverse_decision('ad84f608-8164-408a-8b0c-e9071b068ff4','John','<why>');`
- `000985e0` · ship · `AGT-511` · AGT-511 shipped at v7.0.1155 (14626c7d6832b1a2f23f48b85b067b25a0f9dd67) on verdict 5ada5a12-c6d1-490e-8667-d519c42b763a · finalises Dec 7, 2:23 AM CST · `select public.reverse_decision('000985e0-9e96-4616-a7dc-0c5b875febb4','John','<why>');`
- `dcf1336b` · filing · — · Audit review 2026-W49: 6 findings → 0 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 7, 2:24 AM CST · `select public.reverse_decision('dcf1336b-89e3-4053-baeb-adfc9742e080','John','<why>');`
- `4de706c1` · classification · `AGT-599` · AGT-599 classed P10 - Tooling, serves none · finalises Dec 7, 2:38 AM CST · `select public.reverse_decision('4de706c1-a0de-486e-b01f-d7f2dd0dc683','John','<why>');`
- `d02b4832` · agent-row · `AGT-599` · AGT-599: re-pin dm-knowledge-cycle-card 8f4bf30dd045dab9 → 5e393bfabd689525 · finalises Dec 7, 3:12 AM CST · `select public.reverse_decision('d02b4832-7588-4237-8422-dbef9f6ed8e8','John','<why>');`
- `be49e63b` · ticket-status · `AGT-599` · Close-out: AGT-599 settles 'delivered' · finalises Dec 7, 3:19 AM CST · `select public.reverse_decision('be49e63b-1c0c-4f03-b12f-264677c28c61','John','<why>');`
- `406ce84c` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 3:19 AM CST · `select public.reverse_decision('406ce84c-ed2b-4f55-8ecc-0b74a853caff','John','<why>');`
- `5baa8f9d` · ship · `AGT-599` · AGT-599 shipped at v7.0.1156 (1edc9a3f6c9241c1435a9626ba9ddb36d110b337) on verdict a5e803a9-21d9-47f5-844b-15fc09258c9f · finalises Dec 7, 3:19 AM CST · `select public.reverse_decision('5baa8f9d-6b0c-4197-aebb-d4ccc3399126','John','<why>');`
- `0232d5cf` · classification · `AGT-461` · AGT-461 classed P10 - Tooling, serves none · finalises Dec 7, 3:27 AM CST · `select public.reverse_decision('0232d5cf-84c3-4fa2-8801-cefbd144e83b','John','<why>');`
- `1fe92a3b` · classification · `AGT-576` · AGT-576 classed P10 - Tooling, serves none · finalises Dec 7, 3:57 AM CST · `select public.reverse_decision('1fe92a3b-4e79-4bcf-bf84-28462cf20b42','John','<why>');`
- `59ce2fd7` · leverage · — · AGT-238 leverage first: AGT-576, AGT-608, AGT-622, AGT-380 marked as leverage -- outranks project order · finalises Dec 7, 4:02 AM CST · `select public.reverse_decision('59ce2fd7-9cd7-4a9d-8cfb-5947cd6b6637','John','<why>');`
- `e263e132` · report · — · Peer cycle 0269dd9c went silent 25 minutes at step 6, then resumed — reported once, nothing adjudicated · finalises Dec 7, 4:05 AM CST · `select public.reverse_decision('e263e132-229c-45b7-96ed-77dc501e4767','John','<why>');`
- `1adb859c` · agent-row · `AGT-461` · AGT-461: re-pin dm-knowledge-cycle-card 5e393bfabd689525 → 30df027929928a3e · finalises Dec 7, 4:06 AM CST · `select public.reverse_decision('1adb859c-1a64-4ae8-8017-5717e156196a','John','<why>');`
- `e37773c3` · design-ruling · `AGT-136` · Open questions ruled by cycle c0933406-343e-436b-8d04-d721b70c722d: 1 question(s) — {"no": 0, "yes": 0, "john": 1, "wit… · finalises Dec 7, 4:10 AM CST · `select public.reverse_decision('e37773c3-afb7-4145-ba52-345c93318a47','John','<why>');`
- `feb25e10` · ticket-status · `AGT-461` · Close-out: AGT-461 settles 'delivered' · finalises Dec 7, 4:14 AM CST · `select public.reverse_decision('feb25e10-b37b-4d0c-946f-1f970262e41e','John','<why>');`
- `8d00fcdd` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 4:14 AM CST · `select public.reverse_decision('8d00fcdd-d520-4c2b-ac79-a9ad92d1fa25','John','<why>');`
- `8087aff1` · ship · `AGT-461` · AGT-461 shipped at v7.0.1157 (dd1899d356fdc72d8866114b26a93a51c86391b9) on verdict a952cc56-00f2-4e06-aa40-4c0f084ff0de · finalises Dec 7, 4:15 AM CST · `select public.reverse_decision('8087aff1-408f-4616-82d1-66e574e944f7','John','<why>');`
- `1c31a4a5` · synthesis · — · All 9 new waiting tickets graded in one pass across auditor-findings, security and dev-mgr-findings; 1 five homed to to… · finalises Dec 7, 5:01 AM CST · `select public.reverse_decision('1c31a4a5-6d7b-4340-bb84-e8d815e77127','John','<why>');`
- `6d9dd556` · requirement-check · `AGT-690` · A gate card you have already accepted has no parked state, so the ticket is handed back to the runner forever · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('6d9dd556-0f21-4a4d-bf01-da247a90ac82','John','<why>');`
- `39c4cb0c` · requirement-check · `AGT-719` · ai_activity_log names the lane's model, not the model that served the turn: 248 rows say claude-fable-5-1 and no stored… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('39c4cb0c-aa7a-4f31-97e4-89a450a3aeee','John','<why>');`
- `97c8175e` · requirement-check · `AGT-740` · runner_should_boot() counts the asking cycle as a live lane, so a chained continuation refuses itself · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('97c8175e-3d2e-4577-8cb0-e9fc0467e43d','John','<why>');`
- `8dc57464` · requirement-check · `AGT-760` · A lane trial's replay evidence is never kept: the envelope dies with a mktemp directory and all five model_assignments… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('8dc57464-213f-41dc-bfe5-ad5b3ce2cbe3','John','<why>');`
- `819720ce` · requirement-check · `AGT-852` · The removal guard reads one overwritable kickoff_link, so a ticket whose own work shipped can still go to 'removal prop… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('819720ce-42f2-498f-a0f9-952401cbc1a2','John','<why>');`
- `8199a1d3` · requirement-check · `AGT-854` · The auto-done bar reads no not-run fact: autoDoneEligibility() grants delivered on three green gates while the run's ow… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('8199a1d3-0aa5-4039-92ea-366514159da3','John','<why>');`
- `a3f7bdc8` · requirement-check · `AGT-857` · The no-ship cap counts cycles that are not no-ships: the calling cycle's own open row, and the rule-filtered outcomes M… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('a3f7bdc8-7fd2-4a73-91e3-b1c2f403b0af','John','<why>');`
- `eedb4d11` · placement · `AGT-716` · A cycle spends 55 tool calls and 422 seconds before it claims its ticket: steps 1-5 re-derive by hand what one call alr… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('eedb4d11-65d4-4b67-b48e-2058dcd2fc37','John','<why>');`
- `6beb0097` · placement · `AGT-718` · A finding handed through a harvest reaches nothing: no step between kickoff and close-out checks that it was filed into… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('6beb0097-e68d-47ae-aad1-ebb8080fcd59','John','<why>');`
- `e7709795` · placement · `AGT-759` · The agent-row gate answers 'build' on one limb of two, and has no undecided answer to hand the Development Manager · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('e7709795-dd3d-400a-aeb6-0f6b7c6d4275','John','<why>');`
- `0e8ecc5f` · placement · `AGT-786` · The strategy write guard enforces a market_check shape no assembled prompt states, so an unattended weekly review's who… · finalises Dec 7, 5:09 AM CST · `select public.reverse_decision('0e8ecc5f-5112-4959-a719-fbc4cda14823','John','<why>');`
- `13216019` · requirement-check · `AGT-631` · The ship decision's ladder class is derived without asking the verdict, so a delivery is promoted twice and a re-grade… · finalises Dec 7, 5:24 AM CST · `select public.reverse_decision('13216019-c515-49d6-875a-457230f8ab34','John','<why>');`
- `64a6e51a` · requirement-check · `AGT-699` · Both board checks re-fingerprint an unchanged cluster every week, so a recurring board defect never matures · finalises Dec 7, 5:24 AM CST · `select public.reverse_decision('64a6e51a-f63f-4d03-9ef4-7a0a1b9b34b1','John','<why>');`
- `bde30b12` · requirement-check · `AGT-749` · Answering a gate card's question does not decide the card, so a disproven premise still stands in front of John · finalises Dec 7, 5:24 AM CST · `select public.reverse_decision('bde30b12-5c56-40fb-adca-b74804dcf87f','John','<why>');`
- `330623ac` · requirement-check · `AGT-766` · The kickoff baseline runs each test in its own process, so a file run-all refuses is recorded green and the delivery is… · finalises Dec 7, 5:24 AM CST · `select public.reverse_decision('330623ac-a11c-45c3-a7a6-241a0011230a','John','<why>');`
- `2ec54cee` · requirement-check · `AGT-855` · A 'delivered' settle never clears a standing deferral: planSettle() writes three cells, so a finished ticket keeps a re… · finalises Dec 7, 5:24 AM CST · `select public.reverse_decision('2ec54cee-8163-47d6-8a80-12fa4a1dd53e','John','<why>');`
- `2972285a` · placement · `AGT-755` · The driver's pass-two claim admits no row the calling cycle already holds, so every own-claim assignment exits 2 and th… · finalises Dec 7, 5:24 AM CST · `select public.reverse_decision('2972285a-92ed-456a-ab01-5159993afc78','John','<why>');`
- `e0111931` · requirement-check · `AGT-110` · pz-rank-intent orders predicted_cycles before queue where the pickers order queue after the lane — John's call which si… · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('e0111931-4667-47db-8158-2bf14b4d42aa','John','<why>');`
- `8ce92d3f` · requirement-check · `AGT-235` · Step 5a's computed scope pair reaches the cycle row by hand, so 4 in 5 cycles record no pair at all · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('8ce92d3f-8a91-4b13-b064-a7852251c037','John','<why>');`
- `c944b0a9` · requirement-check · `AGT-249` · settle-ship's cost patch verifies a trigger-written column by equality, so one --apply leaves api_cost_dev_usd and api_… · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('c944b0a9-b8dd-4912-97b1-33abb35d182f','John','<why>');`
- `3ed72db0` · requirement-check · `AGT-254` · runner-cycle.md:4704 still says the reversible-table allowlist is fifteen and lists fifteen names; it is seventeen · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('3ed72db0-fb88-4f8f-a4ae-1c3ea85f36e0','John','<why>');`
- `4640f553` · fit-stamp · `AGT-122` · AGT-122 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('4640f553-d853-4b2e-8741-1588db623bb5','John','<why>');`
- `59e90dbd` · fit-stamp · `AGT-657` · AGT-657 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('59e90dbd-7014-487c-80eb-deaa70362283','John','<why>');`
- `f8209175` · fit-stamp · `AGT-853` · AGT-853 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 5:40 AM CST · `select public.reverse_decision('f8209175-61d4-4d49-9da9-ffdfbff7251f','John','<why>');`
- `6ec4e685` · fit-stamp · `AGT-301` · AGT-301 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 5:47 AM CST · `select public.reverse_decision('6ec4e685-3f5f-4beb-a698-f57a6137d71b','John','<why>');`
- `d7900645` · requirement-check · `SES-362` · A per-agent trust ladder: runner_ladder keyed by agent as well as work class, fed by the Verifier's verdicts on that ag… · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('d7900645-1d90-4f18-9b73-e491da04b538','John','<why>');`
- `e4f87091` · requirement-check · `SES-363` · Skill rows are versioned and every run records the skill versions it was assembled from, so a skill edit can be re-judg… · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('e4f87091-bd39-4c18-b97b-f004098d81e1','John','<why>');`
- `c1edc6a2` · fit-stamp · `AGT-56` · AGT-56 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('c1edc6a2-bc0e-403a-bacd-49212f5c07c3','John','<why>');`
- `c1c4a8ab` · fit-stamp · `AGT-71` · AGT-71 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('c1c4a8ab-f2a9-4ec9-9432-ebcd5c95e19f','John','<why>');`
- `3ba386c3` · fit-stamp · `AGT-72` · AGT-72 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('3ba386c3-1100-4ef6-8d6b-db677558ec75','John','<why>');`
- `4181c7ca` · fit-stamp · `AGT-73` · AGT-73 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('4181c7ca-0e91-47fa-9ff3-10bad5a827d9','John','<why>');`
- `a941a798` · fit-stamp · `AGT-74` · AGT-74 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('a941a798-ff67-44f4-b42e-db0845742990','John','<why>');`
- `fd0d194c` · fit-stamp · `AGT-75` · AGT-75 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('fd0d194c-c20e-4c0f-aeee-2bbaef2b804d','John','<why>');`
- `7e4cd277` · fit-stamp · `AGT-76` · AGT-76 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('7e4cd277-596f-4702-ba95-95f0985575d7','John','<why>');`
- `5bea0b1b` · fit-stamp · `AGT-77` · AGT-77 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('5bea0b1b-9e7b-46b3-b1ee-0d9967d56a1a','John','<why>');`
- `552d6e5f` · fit-stamp · `AGT-78` · AGT-78 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('552d6e5f-818e-479e-9300-a70165321f92','John','<why>');`
- `e10667fb` · fit-stamp · `SES-365` · SES-365 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('e10667fb-913b-493b-ad5e-aa53abea0b08','John','<why>');`
- `ff82de7e` · fit-stamp · `SES-366` · SES-366 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 7, 6:04 AM CST · `select public.reverse_decision('ff82de7e-1bac-4780-8da9-44a843af0079','John','<why>');`
- `cca362ab` · synthesis · — · AGT-610 attempt 1 refused by a consent prompt on apply_migration — the clause-5 refusal data, recorded here because the… · finalises Dec 7, 6:29 AM CST · `select public.reverse_decision('cca362ab-69a4-4b30-85e1-b2312ff7d23d','John','<why>');`
- `5bbf4862` · ship · `AGT-385` · AGT-385 shipped at v7.0.789 (f35a5d24044d652736e0af6e8f761b10203520b9) on verdict cdfdabe8-ff6b-4c9c-b59f-02f147c4f6cd · finalises Dec 7, 7:47 AM CST · `select public.reverse_decision('5bbf4862-ca07-4f68-a556-66d4d7869480','John','<why>');`
- `08e1e74b` · john-ruling · — · Runner limits off: meter_limiter_off true (John 2026-12-04) · finalises Dec 7, 9:41 AM CST · `select public.reverse_decision('08e1e74b-20ae-45b8-ad5c-fac9d20c1b6c','John','<why>');`
- `b78effe6` · leverage · — · AGT-238 leverage first: AGT-740, AGT-755, AGT-716, AGT-608, AGT-857, AGT-622, AGT-718 marked as leverage -- outranks pr… · finalises Dec 7, 9:51 AM CST · `select public.reverse_decision('b78effe6-2c0b-4833-9feb-95834ec4877e','John','<why>');`
- `628a51e3` · agent-row · `AGT-740` · AGT-740: re-pin dm-knowledge-cycle-card 30df027929928a3e → d26237e5d5d697a9 · finalises Dec 7, 10:13 AM CST · `select public.reverse_decision('628a51e3-428b-4536-b3f4-a1b30d2d0bd2','John','<why>');`
- `82f3e3b1` · ticket-status · `AGT-740` · Close-out: AGT-740 settles 'delivered' · finalises Dec 7, 10:20 AM CST · `select public.reverse_decision('82f3e3b1-3b2a-4feb-b86f-bf5bc9cded84','John','<why>');`
- `e835e2be` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 10:20 AM CST · `select public.reverse_decision('e835e2be-c33f-44b5-8023-18d385f4dc1a','John','<why>');`
- `9f928534` · design-ruling · `AGT-136` · Open questions ruled by cycle 69b2df22-f774-4808-a361-f5fe6c28a96f: 1 question(s) — {"no": 0, "yes": 0, "john": 0, "wit… · finalises Dec 7, 10:39 AM CST · `select public.reverse_decision('9f928534-f6ef-4091-b7c7-2644af643257','John','<why>');`
- `fdd18edc` · filing · — · Audit review 2026-W49: 5 findings → 1 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 7, 10:47 AM CST · `select public.reverse_decision('fdd18edc-a659-4763-9a02-790c634a5d9e','John','<why>');`
- `ebb23ea0` · classification · `AGT-857` · AGT-857 classed P9 - Bug Fixes, serves none · finalises Dec 7, 10:50 AM CST · `select public.reverse_decision('ebb23ea0-9700-4186-8178-d7c3c0cf754b','John','<why>');`
- `eb370f37` · ticket-status · `AGT-857` · Close-out: AGT-857 settles 'delivered' · finalises Dec 7, 11:17 AM CST · `select public.reverse_decision('eb370f37-dd96-439c-a8de-627c2409aa04','John','<why>');`
- `5a072649` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 11:17 AM CST · `select public.reverse_decision('5a072649-29a7-4905-a9d2-4ac09e56ba9d','John','<why>');`
- `1316655f` · ship · `AGT-857` · AGT-857 shipped at v7.0.1159 (93e47286fd0ffe01bf0926d36eda436e7d0d8e7c) on verdict ae7a514d-345e-4c72-bdd3-d28cade23afe · finalises Dec 7, 11:17 AM CST · `select public.reverse_decision('1316655f-311b-4e40-aa9e-2069b12b5093','John','<why>');`
- `9b5334c3` · classification · `AGT-755` · AGT-755 classed P9 - Bug Fixes, serves none · finalises Dec 7, 11:23 AM CST · `select public.reverse_decision('9b5334c3-2fca-4e00-836f-25752db9bc23','John','<why>');`
- `bd008b49` · filing · — · Audit review 2026-W49: 4 findings → 0 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 7, 11:30 AM CST · `select public.reverse_decision('bd008b49-b2c3-40d8-b79b-f42ada8c8eb7','John','<why>');`
- `0a3d272a` · ticket-status · `AGT-755` · Close-out: AGT-755 settles 'delivered' · finalises Dec 7, 11:49 AM CST · `select public.reverse_decision('0a3d272a-bc87-4aaa-af84-f76412f00b0d','John','<why>');`
- `2d5e732c` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 11:49 AM CST · `select public.reverse_decision('2d5e732c-9352-466c-b0e6-06cd4cb2cc85','John','<why>');`
- `6822ce2d` · ship · `AGT-755` · AGT-755 shipped at v7.0.1160 (bd764ae45212835164832a676d2a7259e8ff1608) on verdict 8861ac5b-298e-4e90-8c93-a56ca3742ef7 · finalises Dec 7, 11:49 AM CST · `select public.reverse_decision('6822ce2d-81e5-467e-836b-d41a9886cde6','John','<why>');`
- `6d703ac6` · design-ruling · `AGT-136` · Open questions ruled by cycle 4d260cc0-42ea-472e-99d9-24e8d48382e8: 1 question(s) — {"no": 1, "yes": 0, "john": 0, "wit… · finalises Dec 7, 11:53 AM CST · `select public.reverse_decision('6d703ac6-f203-44a4-8f5d-bea2784fb714','John','<why>');`
- `1c7ee2be` · classification · `AGT-716` · AGT-716 classed P10 - Tooling, serves none · finalises Dec 7, 11:56 AM CST · `select public.reverse_decision('1c7ee2be-4f2a-40f5-884b-38b6aa7e2068','John','<why>');`
- `f657f43c` · ticket-status · `AGT-716` · Close-out: AGT-716 settles 'partial' · finalises Dec 7, 12:46 PM CST · `select public.reverse_decision('f657f43c-2506-454e-a774-dacfbc57cba4','John','<why>');`
- `865239bc` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 12:46 PM CST · `select public.reverse_decision('865239bc-0481-4ed8-bac8-e9b6ad203033','John','<why>');`
- `9b2fa9f2` · card-retire · — · Stale ship cards retired as receipts: 1 card(s) -- 1 on done, 0 on removed. · finalises Dec 7, 12:46 PM CST · `select public.reverse_decision('9b2fa9f2-f9aa-43f2-a1f6-6c70cae187a0','John','<why>');`
- `5bde9807` · gate · — · Gate cards ruled by cycle 1fac105b-df75-4378-b2ea-d469e45a27cd: 1 card(s) — {"john": 0, "accept": 0, "rework": 1, "reti… · finalises Dec 7, 12:59 PM CST · `select public.reverse_decision('5bde9807-4d0b-40e2-b36d-641a3283818d','John','<why>');`
- `28cbd5d5` · agent-row · `AGT-716` · AGT-716: re-pin dm-knowledge-cycle-card d26237e5d5d697a9 → e57c93262fdb57d2 · finalises Dec 7, 1:52 PM CST · `select public.reverse_decision('28cbd5d5-e24a-453d-84b7-601f998ae5b8','John','<why>');`
- `fd9c82f8` · leverage · — · AGT-238 leverage first: AGT-716, AGT-608, AGT-718, AGT-622, AGT-576, AGT-631 marked as leverage -- outranks project ord… · finalises Dec 7, 1:58 PM CST · `select public.reverse_decision('fd9c82f8-f893-4b5b-8b39-ebb1916aaa2b','John','<why>');`
- `7f753063` · ticket-status · `AGT-716` · Close-out: AGT-716 settles 'delivered' · finalises Dec 7, 2:03 PM CST · `select public.reverse_decision('7f753063-d4b6-40a4-b90f-1e190fd38e47','John','<why>');`
- `40eaace4` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 2:03 PM CST · `select public.reverse_decision('40eaace4-c955-47c5-9672-09fed987d72f','John','<why>');`
- `095c8c26` · classification · `AGT-631` · AGT-631 classed P9 - Bug Fixes, serves P1 - Improves John's Skills · finalises Dec 7, 2:48 PM CST · `select public.reverse_decision('095c8c26-2994-4928-bfba-be4b9fd9b6c4','John','<why>');`
- `97d4e4cd` · leverage · — · AGT-238 leverage first: AGT-631, AGT-608, AGT-759, AGT-718, AGT-380, AGT-622, AGT-558, AGT-576 marked as leverage -- ou… · finalises Dec 7, 2:51 PM CST · `select public.reverse_decision('97d4e4cd-9a33-4fe7-b90b-e64d0f7c1a27','John','<why>');`
- `090819c9` · ticket-scope · `AGT-631` · cap ruling: waive AGT-631 for one build · finalises Dec 7, 3:23 PM CST · `select public.reverse_decision('090819c9-4085-4232-ac71-5eada7b86ae9','John','<why>');`
- `a1b53a75` · design-ruling · `AGT-136` · Open questions ruled by cycle 992220fa-afa9-4b2f-b49f-234edd0e902e: 1 question(s) — {"no": 1, "yes": 0, "john": 0, "wit… · finalises Dec 7, 4:08 PM CST · `select public.reverse_decision('a1b53a75-c4ef-4d7a-b735-3a346639fd44','John','<why>');`
- `01c5e33f` · filing · — · Audit review 2026-W49: 9 findings → 2 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 7, 4:31 PM CST · `select public.reverse_decision('01c5e33f-9b02-4430-a2c3-7079f3e17e18','John','<why>');`
- `7e9a9e9b` · leverage · — · AGT-238 leverage first: AGT-631, AGT-759, AGT-718, AGT-380, AGT-558, AGT-576, AGT-622, AGT-608, AGR-01, AGT-788, AGT-16… · finalises Dec 7, 4:50 PM CST · `select public.reverse_decision('7e9a9e9b-06bc-4c64-a586-6ec5e8915187','John','<why>');`
- `4a68965e` · ticket-status · `AGT-631` · Close-out: AGT-631 settles 'delivered' · finalises Dec 7, 6:13 PM CST · `select public.reverse_decision('4a68965e-e187-4313-b616-6da42bbffff5','John','<why>');`
- `41b7b1e2` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 6:13 PM CST · `select public.reverse_decision('41b7b1e2-0c6d-4bf2-80d3-3d9b3f0063e7','John','<why>');`
- `743667fe` · ship · `AGT-631` · AGT-631 shipped at v7.0.1163 (7b9da291cff4eeaaec4dcce89627a188cec05f13) on verdict 5007959e-663a-46eb-9a00-9dea33c5da35 · finalises Dec 7, 6:14 PM CST · `select public.reverse_decision('743667fe-5ba4-4921-b149-22d54716e0cd','John','<why>');`
- `d06dd2fe` · filing · — · Audit review 2026-W49: 4 findings → 0 tickets, 0 not-a-defect, 4 carried, 0 escalated · finalises Dec 7, 6:30 PM CST · `select public.reverse_decision('d06dd2fe-3d4d-4fc5-a8ac-404dc1dde606','John','<why>');`
- `9a6ef21e` · classification · `AGT-759` · AGT-759 classed P9 - Bug Fixes, serves P10 - Tooling · finalises Dec 7, 6:48 PM CST · `select public.reverse_decision('9a6ef21e-e307-4e9a-8c80-f8515ec38533','John','<why>');`
- `50883071` · leverage · — · AGT-238 leverage first: AGT-608, AGT-718, AGT-380, AGT-622, AGT-558 marked as leverage -- outranks project order · finalises Dec 7, 6:53 PM CST · `select public.reverse_decision('50883071-0bac-479f-bc40-ca8f2a5c3fd0','John','<why>');`
- `700e8feb` · defect-triage · `AGT-759` · Captured the stale GATE_VERDICT constant in scripts/check-findings-intake.js as a finding instead of fixing it in this… · finalises Dec 7, 7:41 PM CST · `select public.reverse_decision('700e8feb-f58d-41b1-bd1d-c44afcf7f6e5','John','<why>');`
- `b25d3310` · ticket-status · `AGT-759` · Close-out: AGT-759 settles 'delivered' · finalises Dec 7, 7:42 PM CST · `select public.reverse_decision('b25d3310-d6b9-48cb-97f2-d562473093cc','John','<why>');`
- `058e2b9f` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 7:42 PM CST · `select public.reverse_decision('058e2b9f-e07a-4cc6-9575-4203b1212b4e','John','<why>');`
- `64a34c9f` · filing · — · Audit review 2026-W49: 8 findings → 4 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 7, 8:01 PM CST · `select public.reverse_decision('64a34c9f-e93d-4106-8c0d-04e220984553','John','<why>');`
- `c00163b2` · design-ruling · `AGT-136` · Open questions ruled by cycle fac1e204-ba60-4cae-a501-774625962d43: 1 question(s) — {"no": 0, "yes": 1, "john": 0, "wit… · finalises Dec 7, 8:01 PM CST · `select public.reverse_decision('c00163b2-4f12-4593-a64d-7f1f08d96853','John','<why>');`
- `9142f445` · classification · `AGT-718` · AGT-718 classed P10 - Tooling, serves none · finalises Dec 7, 8:06 PM CST · `select public.reverse_decision('9142f445-9ad5-4160-9ac6-a55b5ba3bfac','John','<why>');`
- `6c7013de` · leverage · — · AGT-238 leverage first: AGT-786, AGT-363, AGT-437 marked as leverage -- outranks project order · finalises Dec 7, 8:13 PM CST · `select public.reverse_decision('6c7013de-c146-4878-a219-4d24a67b4d03','John','<why>');`
- `63980abd` · scope-ruling · `AGT-718` · The adoption half of AGT-718 — teaching the Designer to EMIT a handed block — stays out of this build, and the shipped… · finalises Dec 7, 8:40 PM CST · `select public.reverse_decision('63980abd-7504-4421-92b5-952080c20098','John','<why>');`
- `262daa55` · ticket-status · `AGT-718` · Close-out: AGT-718 settles 'delivered' · finalises Dec 7, 8:47 PM CST · `select public.reverse_decision('262daa55-640a-4f11-945a-916aca34aa03','John','<why>');`
- `d43d2cb6` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 8:47 PM CST · `select public.reverse_decision('d43d2cb6-3efd-425c-944c-08f522e4da87','John','<why>');`
- `11e18e87` · design-ruling · `AGT-136` · Open questions ruled by cycle 706e3b84-4600-4e3b-9ffd-73b2e6c5e7f5: 1 question(s) — {"no": 0, "yes": 1, "john": 0, "wit… · finalises Dec 7, 8:55 PM CST · `select public.reverse_decision('11e18e87-16c4-4038-b279-310cf6fd4b5c','John','<why>');`
- `58b4caac` · classification · `AGT-786` · AGT-786 classed P10 - Tooling, serves none · finalises Dec 7, 9:08 PM CST · `select public.reverse_decision('58b4caac-aa94-45f9-a797-70ccbd1c27aa','John','<why>');`
- `9b06597e` · leverage · — · AGT-238 leverage first: AGT-514, AGT-561, AGT-365 marked as leverage -- outranks project order · finalises Dec 7, 9:16 PM CST · `select public.reverse_decision('9b06597e-2500-492e-8878-41474e6308c9','John','<why>');`
- `c62a4c27` · defer-release · `AGT-790` · Cleared AGT-790's deferral: both conditions its own defer_reason named are now resolved, so it re-enters the standings… · finalises Dec 7, 9:48 PM CST · `select public.reverse_decision('c62a4c27-77cf-46c6-bfed-00963b534156','John','<why>');`
- `5183e22e` · ticket-status · `AGT-786` · Close-out: AGT-786 settles 'partial' · finalises Dec 7, 10:00 PM CST · `select public.reverse_decision('5183e22e-3d31-4492-bfb8-886f501fb70e','John','<why>');`
- `11de6d98` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 10:00 PM CST · `select public.reverse_decision('11de6d98-9bdf-4765-92c1-2e290b26f939','John','<why>');`
- `f5447de8` · gate · — · Gate cards ruled by cycle 7d075dd6-8454-4456-abe0-373b271dbed6: 1 card(s) — {"john": 1, "accept": 0, "rework": 0, "reti… · finalises Dec 7, 10:16 PM CST · `select public.reverse_decision('f5447de8-f640-4dbb-a08f-dc322ebdee8d','John','<why>');`
- `719b11ca` · leverage · — · AGT-238 leverage first: AGT-790, AGT-608, AGT-576, AGT-561, AGT-514 marked as leverage -- outranks project order · finalises Dec 7, 10:49 PM CST · `select public.reverse_decision('719b11ca-5e8b-467d-9ae3-8d0bfa314692','John','<why>');`
- `d589f1d1` · ticket-scope · `AGT-790` · AGT-790 designed at v7.0.1167: the remainder is (a) second sentence only — a card's qa_evidence must rest on a local ru… · finalises Dec 7, 11:26 PM CST · `select public.reverse_decision('d589f1d1-66c9-42da-b098-58aaea034404','John','<why>');`
- `cf416423` · ticket-status · `AGT-790` · Close-out: AGT-790 settles 'delivered' · finalises Dec 7, 11:35 PM CST · `select public.reverse_decision('cf416423-521b-4cec-a556-30eddfe441f0','John','<why>');`
- `d33ba31e` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 7, 11:35 PM CST · `select public.reverse_decision('d33ba31e-1c8a-4425-abe9-b1770d55ed8d','John','<why>');`
- `1486f42c` · classification · `AGT-561` · AGT-561 classed P9 - Bug Fixes, serves none · finalises Dec 7, 11:47 PM CST · `select public.reverse_decision('1486f42c-cd99-4c51-9ce7-58aae89641c4','John','<why>');`
- `0cbb8d1a` · leverage · — · AGT-238 leverage first: AGT-561, AGT-608, AGT-514, AGT-380, AGT-437, AGT-558 marked as leverage -- outranks project ord… · finalises Dec 7, 11:52 PM CST · `select public.reverse_decision('0cbb8d1a-1391-4ecc-bed4-5eac146dd321','John','<why>');`
- `792a9a71` · design-ruling · `AGT-136` · Open questions ruled by cycle 16f312f1-d5d7-45b6-a012-59a164bd78dc: 1 question(s) — {"no": 0, "yes": 1, "john": 0, "wit… · finalises Dec 7, 11:54 PM CST · `select public.reverse_decision('792a9a71-b156-495f-a89e-bbaa67975183','John','<why>');`
- `4845f839` · filing · — · Audit review 2026-W49: 1 findings → 1 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 7, 11:58 PM CST · `select public.reverse_decision('4845f839-d0e8-4978-b179-43594e6f6718','John','<why>');`
- `32b69aed` · ticket-status · `AGT-561` · Close-out: AGT-561 settles 'partial' · finalises Dec 8, 12:30 AM CST · `select public.reverse_decision('32b69aed-c909-4a55-976f-8e81891bc18f','John','<why>');`
- `31a40365` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 12:30 AM CST · `select public.reverse_decision('31a40365-030f-44b6-ac14-6f338e85735d','John','<why>');`
- `9e8bda62` · concurrency · `AGT-561` · Close-out: AGT-561's claim released by this cycle · finalises Dec 8, 12:30 AM CST · `select public.reverse_decision('9e8bda62-99a5-4e43-89ff-31393a6f231b','John','<why>');`
- `c2e3bb26` · design-ruling · `AGT-136` · Open questions ruled by cycle 683827ca-40d2-4508-b6e1-20d11cb04d68: 1 question(s) — {"no": 1, "yes": 0, "john": 0, "wit… · finalises Dec 8, 12:45 AM CST · `select public.reverse_decision('c2e3bb26-30e9-4962-8898-c726a85de85a','John','<why>');`
- `9f60d9e7` · learning · `SES-159` · class-loop learning claims for P2 - Inventive · finalises Dec 8, 12:49 AM CST · `select public.reverse_decision('9f60d9e7-b0de-40b2-826f-194e8909c252','John','<why>');`
- `c4380de9` · filing · — · Audit review 2026-W49: 1 findings → 0 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 12:49 AM CST · `select public.reverse_decision('c4380de9-b383-4ad8-b0cc-128a55639e7c','John','<why>');`
- `ef698c86` · gate · — · Gate cards ruled by cycle 9674e9f4-ee60-4f4f-97fc-4b3edca735ba: 2 card(s) — {"john": 0, "accept": 0, "rework": 2, "reti… · finalises Dec 8, 12:53 AM CST · `select public.reverse_decision('ef698c86-3c69-49a3-89db-0baa32583560','John','<why>');`
- `92fe7407` · learning · `SES-159` · class-loop learning claims for P3 - Investor Value · finalises Dec 8, 1:08 AM CST · `select public.reverse_decision('92fe7407-994d-4846-8e12-6f4dde1bb765','John','<why>');`
- `0210f580` · classification · — · board ordered: 38 ticket(s) given an automation_rank · finalises Dec 8, 1:48 AM CST · `select public.reverse_decision('0210f580-5a29-463e-b154-e62ed24adc62','John','<why>');`
- `9614c0c0` · hygiene · `AGT-79` · Ticket Owner: 9 derivable cell fix(es) on 9 row(s) — cost 4 · claim 0 · type 0 · revalidation 4 · scope rationale 1 · finalises Dec 8, 1:52 AM CST · `select public.reverse_decision('9614c0c0-8d65-445e-82cd-ca00b258f518','John','<why>');`
- `f14b1ac0` · leverage · — · AGT-238 leverage first: AGT-786, AGT-363, AGT-437, AGT-608 marked as leverage -- outranks project order · finalises Dec 8, 1:52 AM CST · `select public.reverse_decision('f14b1ac0-e082-40c1-a7d7-312974e8040e','John','<why>');`
- `47348693` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 1:52 AM CST · `select public.reverse_decision('47348693-1b73-47e0-b9aa-f0ee30dde4c2','John','<why>');`
- `ac91ff30` · leverage · — · AGT-238 leverage first: AGT-561 marked as leverage -- outranks project order · finalises Dec 8, 2:00 AM CST · `select public.reverse_decision('ac91ff30-f167-4150-9478-0e054eaa3ecc','John','<why>');`
- `38b12df3` · ticket-status · `AGT-561` · Close-out: AGT-561 settles 'delivered' · finalises Dec 8, 2:32 AM CST · `select public.reverse_decision('38b12df3-5328-4749-b2c8-c27ad8b49e22','John','<why>');`
- `1eaba518` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 2:32 AM CST · `select public.reverse_decision('1eaba518-56c9-4186-9c7b-52b6104ee0f0','John','<why>');`
- `e9bf8257` · ship · `AGT-561` · AGT-561 shipped at v7.0.1169 (99ddf55ab63e0076c9c6b539f38b98681248de4c) on verdict cb7ad186-f035-446d-ad77-8a5cf4797333 · finalises Dec 8, 2:33 AM CST · `select public.reverse_decision('e9bf8257-0985-4d95-9c45-f7174c169eea','John','<why>');`
- `69791f91` · concurrency · `AGT-561` · Close-out: AGT-561's claim released by this cycle · finalises Dec 8, 2:41 AM CST · `select public.reverse_decision('69791f91-311b-45ad-96e9-f99fc19d7107','John','<why>');`
- `ccf6bfb7` · gate · — · Gate cards ruled by cycle 6c44f257-2679-4a28-a152-c84961f82aa2: 1 card(s) — {"john": 0, "accept": 0, "rework": 0, "reti… · finalises Dec 8, 2:54 AM CST · `select public.reverse_decision('ccf6bfb7-e95c-414c-8905-072934ae3a00','John','<why>');`
- `9ad9ce5a` · concurrency · `AGT-349` · Test line 1 -> 1 (lock): reading 19842 is red · finalises Dec 8, 4:11 AM CST · `select public.reverse_decision('9ad9ce5a-97f5-4422-8871-00da3b77ef18','John','<why>');`
- `ae2db159` · filing · — · Audit review 2026-W49: 4 findings → 1 tickets, 1 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 4:15 AM CST · `select public.reverse_decision('ae2db159-c0d5-40ab-939d-4e170c3a3baf','John','<why>');`
- `b322d2be` · claim-recheck · `AGT-470` · record recheck: 48f793b7-5a8a-4ecf-9fd8-f32d13977c62 corrected · finalises Dec 8, 4:22 AM CST · `select public.reverse_decision('b322d2be-ca6b-4ffb-abea-effeb1589a71','John','<why>');`
- `cf416cb3` · claim-recheck · `AGT-470` · record recheck: 32265dac-9fd6-4656-99c0-033055fcb01f corrected · finalises Dec 8, 4:23 AM CST · `select public.reverse_decision('cf416cb3-1a6b-4181-a45c-abf9347eb048','John','<why>');`
- `5e1f04ef` · claim-recheck · `AGT-470` · record recheck: f0c059c2-2640-4f58-9663-13a163c6164e holds · finalises Dec 8, 4:23 AM CST · `select public.reverse_decision('5e1f04ef-ef83-4bd6-8d60-33361e9b5ed8','John','<why>');`
- `d5c745e6` · claim-recheck · `AGT-470` · record recheck: 89cc5bbb-b438-4ddc-8a1a-3f64b5f5f59a holds · finalises Dec 8, 4:23 AM CST · `select public.reverse_decision('d5c745e6-fe68-46d1-bfa7-d214c3ad9deb','John','<why>');`
- `ee1dacbe` · claim-recheck · `AGT-470` · claim recheck: VC-LRN-086 unverified · finalises Dec 8, 4:23 AM CST · `select public.reverse_decision('ee1dacbe-653c-4067-b785-1bf46cd7d037','John','<why>');`
- `bde48b3a` · classification · `AGT-365` · AGT-365 classed P9 - Bug Fixes, serves none · finalises Dec 8, 4:24 AM CST · `select public.reverse_decision('bde48b3a-8b3b-449b-afdd-10c8fc7c5e5a','John','<why>');`
- `e131e066` · ticket-status · `AGT-365` · Close-out: AGT-365 settles 'delivered' · finalises Dec 8, 4:51 AM CST · `select public.reverse_decision('e131e066-dfd9-4b75-8e8c-30870cd60911','John','<why>');`
- `4e6273ac` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 4:51 AM CST · `select public.reverse_decision('4e6273ac-777b-4f13-b546-9210d9e5bab0','John','<why>');`
- **40 ticket-validation decisions** finalising Dec 8, 4:58 AM CST → Dec 8, 5:35 AM CST · one batch, listed by query rather than one line each: `select id, backlog_id, summary, expires_at from public.runner_decisions where status='open' and kind='ticket-validation' order by expires_at;` · reverse any one with `select public.reverse_decision('<id>','John','<why>');`
- `35544e4b` · synthesis · — · victoria-daily-20261201: 14 new waiting tickets graded across auditor-findings (11) and dev-mgr-findings (3); 2 fives h… · finalises Dec 8, 4:59 AM CST · `select public.reverse_decision('35544e4b-c32b-4ac9-bb76-6c28bebba7ee','John','<why>');`
- `f3dc029b` · synthesis · — · Both executing projects already hold ten or more countable tickets scored 3+; no list door run, nothing scored, nothing… · finalises Dec 8, 5:03 AM CST · `select public.reverse_decision('f3dc029b-0b8f-450f-be68-f1194ba9b75c','John','<why>');`
- `c6b4bea1` · requirement-check · `AGT-858` · A cycle's own claim hides its own pick from the board the manager is shown, and the own-claim path cannot fire because… · finalises Dec 8, 5:03 AM CST · `select public.reverse_decision('c6b4bea1-15c7-481f-90cc-e96ab1556021','John','<why>');`
- `310bf9a4` · requirement-check · `AGT-859` · The auto-mode classifier's deny is per-session, not per-command: the identical prescribed re-pin ran five times and was… · finalises Dec 8, 5:03 AM CST · `select public.reverse_decision('310bf9a4-6fe4-4cb6-8d82-3e4fe3c5fcdf','John','<why>');`
- `520b46bf` · requirement-check · `AGT-864` · check-findings-intake.js freezes its own copy of the agent-row gate's verdict and contradicts the gate in both directio… · finalises Dec 8, 5:03 AM CST · `select public.reverse_decision('520b46bf-e2aa-4221-a84e-e34f090af04e','John','<why>');`
- `60de516d` · requirement-check · `AGT-865` · The agent-row gate reads a ticket's own citation as John naming it, so 184 of 192 citing rows carry an authority no dec… · finalises Dec 8, 5:03 AM CST · `select public.reverse_decision('60de516d-362c-4a91-ba34-f46d3f7b6cb9','John','<why>');`
- `72ad0b79` · requirement-check · `AGT-866` · A gate card can be ruled john without naming one of your four calls, so a question that was never yours is opened · finalises Dec 8, 5:03 AM CST · `select public.reverse_decision('72ad0b79-814c-45f2-987a-25a2900c171c','John','<why>');`
- `4880d252` · design-ruling · `AGT-136` · Open questions ruled by cycle 594e6dcc-7d3d-4fab-82ae-e6664b57be18: 1 question(s) — {"no": 0, "yes": 1, "john": 0, "wit… · finalises Dec 8, 5:07 AM CST · `select public.reverse_decision('4880d252-6d40-4d75-a061-af26a25b159c','John','<why>');`
- `e6c353f1` · filing · — · Audit review 2026-W49: 4 findings → 1 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 5:07 AM CST · `select public.reverse_decision('e6c353f1-4af1-450a-b925-a5595f259b76','John','<why>');`
- `466ddbe1` · requirement-check · `AGT-860` · A cap case is ruled with neither the breached cap named nor a measured byte count, and the waive it produces is a key n… · finalises Dec 8, 5:16 AM CST · `select public.reverse_decision('466ddbe1-91c8-45c5-ab44-b24303068148','John','<why>');`
- `f96b571c` · requirement-check · `AGT-861` · weeks_seen counts a fingerprint's filing weeks, not the reviews that ruled it, so the no-third-carry stop can never fire · finalises Dec 8, 5:16 AM CST · `select public.reverse_decision('f96b571c-06b0-42bd-9ef5-7a645f052a12','John','<why>');`
- `4eedc7c1` · requirement-check · `AGT-862` · The checklist edit path takes the whole field as new_text and caps it at 12,000 characters, but au-behavior.method is 1… · finalises Dec 8, 5:16 AM CST · `select public.reverse_decision('4eedc7c1-72df-450f-bfe4-e46c6e367047','John','<why>');`
- `8c1ba048` · requirement-check · `AGT-863` · A DDL-only delivery is lexically related to no test, so the verdict graded 1 of 563 files while the replaced function's… · finalises Dec 8, 5:16 AM CST · `select public.reverse_decision('8c1ba048-d488-42c9-bfb7-e812b511d3cb','John','<why>');`
- `dd63b16c` · requirement-check · `AGT-247` · A regression arm that needs an absent credential has no agreed shape, so the browser-key denial on the project-lifecycl… · finalises Dec 8, 5:27 AM CST · `select public.reverse_decision('dd63b16c-d6f5-4884-a694-12ee1fc2cea2','John','<why>');`
- `b6998433` · requirement-check · `SES-306` · John's standing 196M/day token box cannot brake anything: measured at 73.9-213% of a whole weekly meter · finalises Dec 8, 5:27 AM CST · `select public.reverse_decision('b6998433-b63b-4803-adfe-08bf73f95a72','John','<why>');`
- `ad1cd474` · requirement-check · `SES-307` · The frozen briefing page re-presents a stale drain tick to every harvest, and the settings rule as written would re-dec… · finalises Dec 8, 5:27 AM CST · `select public.reverse_decision('ad1cd474-4e7a-432d-86a2-da89a9c0c3ee','John','<why>');`
- `4a35a9f6` · requirement-check · `SES-387` · The class loop can run twice in one Chicago day: its once-a-day gate reads the cycle's start date, not when the loop ac… · finalises Dec 8, 5:27 AM CST · `select public.reverse_decision('4a35a9f6-88b9-4678-9df7-cef9d4bc46c1','John','<why>');`
- `1eeb0753` · requirement-check · `SES-436` · Automated filers write backlog_items rows with no epic_id, so every filing re-opens the board-no-home census AGT-166 ju… · finalises Dec 8, 5:27 AM CST · `select public.reverse_decision('1eeb0753-cb88-4878-bcdb-58f411040b85','John','<why>');`
- `7d4b378b` · fit-stamp · `AGT-85` · AGT-85 fits no active project (charters 806c553c388b8b5912d9d47e96cfe976) · finalises Dec 8, 5:37 AM CST · `select public.reverse_decision('7d4b378b-a0fb-48db-84b2-580f46a07481','John','<why>');`
- `c3b25344` · classification · `AGT-862` · AGT-862 classed P10 - Tooling, serves none · finalises Dec 8, 5:47 AM CST · `select public.reverse_decision('c3b25344-3c7b-4efe-bf5c-06144d5aae67','John','<why>');`
- `877e3922` · leverage · — · AGT-238 leverage first: AGT-862 marked as leverage -- outranks project order · finalises Dec 8, 5:52 AM CST · `select public.reverse_decision('877e3922-a296-463c-aed5-93344e2cebce','John','<why>');`
- `27558407` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 5:52 AM CST · `select public.reverse_decision('27558407-58a1-4fe3-a78a-470de6d515ca','John','<why>');`
- `c1be2605` · agent-row · `AGT-862` · ga-review-intent: the checklist edit is one replacement pair, not the whole field · finalises Dec 8, 6:27 AM CST · `select public.reverse_decision('c1be2605-03db-4f2f-992d-728f4272518e','John','<why>');`
- `96cb9558` · agent-row · `AGT-862` · dm-audit-review-intent: the checklist edit is one replacement pair, not the whole field · finalises Dec 8, 6:27 AM CST · `select public.reverse_decision('96cb9558-326f-4dfc-9ac8-2a78a4b73cc7','John','<why>');`
- `163b9308` · ticket-status · `AGT-862` · Close-out: AGT-862 settles 'delivered' · finalises Dec 8, 6:35 AM CST · `select public.reverse_decision('163b9308-eb68-4a47-9370-5d6e2e6e2a14','John','<why>');`
- `c2d73b89` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 6:35 AM CST · `select public.reverse_decision('c2d73b89-1d64-480f-ba5a-31564eedbaf9','John','<why>');`
- `bad8402f` · classification · `AGT-380` · AGT-380 classed P9 - Bug Fixes, serves none · finalises Dec 8, 6:49 AM CST · `select public.reverse_decision('bad8402f-daf6-45b1-bb17-4f3540dce527','John','<why>');`
- `8d0dd13e` · leverage · — · AGT-238 leverage first: AGT-380, AGT-608, AGT-576, AGT-514, AGT-622, AGT-788 marked as leverage -- outranks project ord… · finalises Dec 8, 6:54 AM CST · `select public.reverse_decision('8d0dd13e-2116-4666-918d-698ea50ff6c7','John','<why>');`
- `f3564768` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 6:54 AM CST · `select public.reverse_decision('f3564768-9ad9-4abf-8658-57b7d9b6e1bc','John','<why>');`
- `e3d37821` · filing · — · Audit review 2026-W49: 1 findings → 0 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 6:57 AM CST · `select public.reverse_decision('e3d37821-5e4e-4ac6-8785-8954b43b021f','John','<why>');`
- `09a17143` · agent-row · `AGT-380` · AGT-380 designed: kickoff v7.0.1173 committed as 277e08c · finalises Dec 8, 7:28 AM CST · `select public.reverse_decision('09a17143-6fc6-479a-87d2-e1a00d910b2c','John','<why>');`
- `e269955f` · agent-row · `AGT-380` · AGT-380 gated before build: the agt-424 coupling was CAPTURED, not fixed now · finalises Dec 8, 7:45 AM CST · `select public.reverse_decision('e269955f-be80-4226-8df4-01ca93e25d7e','John','<why>');`
- `5b439bf7` · ticket-status · `AGT-380` · Close-out: AGT-380 settles 'partial' · finalises Dec 8, 7:48 AM CST · `select public.reverse_decision('5b439bf7-10ce-409a-8a06-f0fc3308dc12','John','<why>');`
- `66e96eb7` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 7:48 AM CST · `select public.reverse_decision('66e96eb7-a27e-4f5f-853a-3ea99856e6a8','John','<why>');`
- `6eec38bd` · concurrency · `AGT-380` · Close-out: AGT-380's claim released by this cycle · finalises Dec 8, 7:48 AM CST · `select public.reverse_decision('6eec38bd-aac8-4680-8f58-aaa8765a273a','John','<why>');`
- `02fba245` · filing · — · Audit review 2026-W49: 1 findings → 0 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 8:03 AM CST · `select public.reverse_decision('02fba245-a611-42c7-9253-a068d5b90953','John','<why>');`
- `606c2ec2` · gate · — · Gate cards ruled by cycle 840aeed6-2eb1-4f96-ba22-bbc678fdc057: 1 card(s) — {"john": 0, "accept": 0, "rework": 1, "reti… · finalises Dec 8, 8:49 AM CST · `select public.reverse_decision('606c2ec2-aa6d-4914-85c1-1babcde350bb','John','<why>');`
- `ab1b8680` · agent-row · `AGT-380` · AGT-380: the findings writer registers in both maps -- apply_requirement_verdict() names family paperwork and check_slu… · finalises Dec 8, 10:27 AM CST · `select public.reverse_decision('ab1b8680-ca90-4425-bbfc-8d790ffffff3','John','<why>');`
- `bce12a42` · ticket-status · `AGT-380` · Close-out: AGT-380 settles 'delivered' · finalises Dec 8, 10:35 AM CST · `select public.reverse_decision('bce12a42-c145-4478-985e-0a52e923a342','John','<why>');`
- `e350a8f5` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 10:35 AM CST · `select public.reverse_decision('e350a8f5-8b5b-41ae-a400-6799bacd1331','John','<why>');`
- `60f5dc09` · ship · `AGT-380` · AGT-380 shipped at v7.0.1174 (68f3a681b8467d33d4238d3b98e4e9616714917e) on verdict 2a55c6f3-4e2c-45b6-b7d2-71d5d2ca0597 · finalises Dec 8, 10:36 AM CST · `select public.reverse_decision('60f5dc09-8a61-44e5-bf10-fa833c60571f','John','<why>');`
- `2e2addf7` · concurrency · `AGT-380` · Close-out: AGT-380's claim released by this cycle · finalises Dec 8, 10:40 AM CST · `select public.reverse_decision('2e2addf7-51a5-4acc-a493-72bdde6d25dc','John','<why>');`
- `50155187` · classification · `AGT-514` · AGT-514 classed P9 - Bug Fixes, serves none · finalises Dec 8, 10:50 AM CST · `select public.reverse_decision('50155187-11b5-4b49-8aed-1ea25c62f3af','John','<why>');`
- `739c59aa` · leverage · — · AGT-238 leverage first: AGT-514, AGT-608, AGT-437, AGT-363, AGT-622, AGT-558, AGT-576 marked as leverage -- outranks pr… · finalises Dec 8, 10:50 AM CST · `select public.reverse_decision('739c59aa-a22e-419b-8f30-82a21b970445','John','<why>');`
- `f50ad916` · concurrency · — · AGT-238 concurrency from the corpus: 1 project(s) executing in the order tooling · finalises Dec 8, 10:50 AM CST · `select public.reverse_decision('f50ad916-bf01-4795-8465-8246081574cf','John','<why>');`
- `995201e5` · filing · — · Audit review 2026-W49: 1 findings → 1 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 10:58 AM CST · `select public.reverse_decision('995201e5-e0ae-4e3e-bf59-d1d5154f35b9','John','<why>');`
- `49869717` · design-ruling · `AGT-136` · Open questions ruled by cycle 8b16c944-09ae-413e-8159-9869aeb75031: 1 question(s) — {"no": 0, "yes": 1, "john": 0, "wit… · finalises Dec 8, 10:58 AM CST · `select public.reverse_decision('49869717-89f7-4486-bdce-aefb9643a36e','John','<why>');`
- `16022f49` · ticket-status · `AGT-514` · Close-out: AGT-514 settles 'delivered' · finalises Dec 8, 11:22 AM CST · `select public.reverse_decision('16022f49-77fb-4acd-afd5-89345772f887','John','<why>');`
- `d82fc85a` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 11:22 AM CST · `select public.reverse_decision('d82fc85a-01a8-4dbd-b8ea-bb892620e908','John','<why>');`
- `0b526ae3` · ship · `AGT-514` · AGT-514 shipped at v7.0.1175 (213ad7691a000adf11460684cd9333592ddda207) on verdict 890a3e83-8232-4966-8aff-f567897b55fe · finalises Dec 8, 11:23 AM CST · `select public.reverse_decision('0b526ae3-67c2-409a-8c80-9ecc03e6a451','John','<why>');`
- `3de3acfd` · classification · `AGT-363` · AGT-363 classed P10 - Tooling, serves none · finalises Dec 8, 11:39 AM CST · `select public.reverse_decision('3de3acfd-2125-4ae1-917d-dd6fe580a3b6','John','<why>');`
- `5e27f5ef` · leverage · — · AGT-238 leverage first: AGT-363, AGT-608, AGT-437, AGT-622, AGT-576, AGT-788 marked as leverage -- outranks project ord… · finalises Dec 8, 11:39 AM CST · `select public.reverse_decision('5e27f5ef-fdf0-4a46-9784-a9b67df51014','John','<why>');`
- `36503427` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 11:39 AM CST · `select public.reverse_decision('36503427-9fd6-4da0-a648-8f3ec3fe8786','John','<why>');`
- `ee7466ae` · rollback · `AGT-363` · Auto-rollback executed: ci-red on d022ede was reverted forward (revert-and-card) · finalises Dec 8, 12:20 PM CST · `select public.reverse_decision('ee7466ae-5d7b-43da-82e3-4b55e0a52244','John','<why>');`
- `87dc1902` · gate · — · Gate cards ruled by cycle c6d377f2-f18c-4b11-9ae5-33ca96d38cc6: 1 card(s) — {"john": 0, "accept": 0, "rework": 1, "reti… · finalises Dec 8, 12:29 PM CST · `select public.reverse_decision('87dc1902-90cc-4fd5-949b-69d2ddfe1fee','John','<why>');`
- `e175587f` · leverage · — · AGT-238 leverage first: AGT-363, AGT-608, AGT-622, AGT-437, AGT-576 marked as leverage -- outranks project order · finalises Dec 8, 12:52 PM CST · `select public.reverse_decision('e175587f-f1d2-4254-9dc4-4eaef4135368','John','<why>');`
- `9508f97a` · concurrency · — · AGT-238 concurrency from the corpus: 1 project(s) executing in the order tooling · finalises Dec 8, 12:52 PM CST · `select public.reverse_decision('9508f97a-7df8-4caf-82e8-506a9179df7c','John','<why>');`
- `fb6ecaa4` · ticket-status · `AGT-363` · Close-out: AGT-363 settles 'delivered' · finalises Dec 8, 1:26 PM CST · `select public.reverse_decision('fb6ecaa4-4c6a-4108-affa-8fa0a4a9fc2b','John','<why>');`
- `ee71ae38` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 1:26 PM CST · `select public.reverse_decision('ee71ae38-3f5a-4726-83f7-714258664f1a','John','<why>');`
- `9dd0af58` · ship · `AGT-363` · AGT-363 shipped at v7.0.1177 (c5b8d782b8d726d801cec33d5c3380e8f25c5339) on verdict 237cb998-46e9-4629-bd2c-0e7770c4827d · finalises Dec 8, 1:28 PM CST · `select public.reverse_decision('9dd0af58-d20d-4eb3-9785-f463dec2d62a','John','<why>');`
- `02a17e4d` · classification · `AGT-437` · AGT-437 classed P10 - Tooling, serves none · finalises Dec 8, 1:45 PM CST · `select public.reverse_decision('02a17e4d-ad0b-4b6c-9b11-c6c24095954b','John','<why>');`
- `fd4b3f0c` · leverage · — · AGT-238 leverage first: AGT-437, AGT-576, AGT-608, AGT-622, AGT-558, AGT-788 marked as leverage -- outranks project ord… · finalises Dec 8, 1:45 PM CST · `select public.reverse_decision('fd4b3f0c-cb7d-4d0a-88f5-10b25c0e1d7e','John','<why>');`
- `40c1ee1c` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 1:45 PM CST · `select public.reverse_decision('40c1ee1c-aff5-4215-bf40-d837f982d233','John','<why>');`
- `4c45bde3` · ticket-status · `AGT-437` · Close-out: AGT-437 settles 'delivered' · finalises Dec 8, 2:09 PM CST · `select public.reverse_decision('4c45bde3-1e6b-4679-abd9-844282f694ee','John','<why>');`
- `1cf81bab` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 2:09 PM CST · `select public.reverse_decision('1cf81bab-4c7b-4be4-9196-3053dac6878a','John','<why>');`
- `bb89a34c` · ship · `AGT-437` · AGT-437 shipped at v7.0.1178 (7dc909cb7e448830d3669401bc8392de8b71d22d) on verdict 9ba5bd66-a494-4d0a-8d4f-2e639075e454 · finalises Dec 8, 2:09 PM CST · `select public.reverse_decision('bb89a34c-bfd9-4a0a-9866-8b8790e57684','John','<why>');`
- `6fefc2ec` · leverage · — · AGT-238 leverage first: AGT-558, AGT-576, AGT-622, AGT-608 marked as leverage -- outranks project order · finalises Dec 8, 2:19 PM CST · `select public.reverse_decision('6fefc2ec-0c8a-4350-8cbc-dbf59effc7a9','John','<why>');`
- `7ff04dd3` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 2:19 PM CST · `select public.reverse_decision('7ff04dd3-bcd5-4a47-800e-d3a988de0b29','John','<why>');`
- `afa6d219` · agent-row · `AGT-558` · AGT-558: re-pin dm-knowledge-cycle-card e57c93262fdb57d2 → 1edaed2aec31e640 · finalises Dec 8, 3:08 PM CST · `select public.reverse_decision('afa6d219-5d3b-4762-83a4-601c17d57772','John','<why>');`
- `f8fbbe28` · ticket-status · `AGT-558` · Close-out: AGT-558 settles 'delivered' · finalises Dec 8, 3:16 PM CST · `select public.reverse_decision('f8fbbe28-1103-436a-981a-562187b8fbe9','John','<why>');`
- `19c13320` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 3:16 PM CST · `select public.reverse_decision('19c13320-1167-44d6-9dbb-ea950fae0f55','John','<why>');`
- `b1925af0` · ship · `AGT-558` · AGT-558 shipped at v7.0.1179 (fc6340778d44e02b518e50de5899dab4f85667e9) on verdict 6c7a3e5b-b731-48c2-8b55-dc7153c0722b · finalises Dec 8, 3:16 PM CST · `select public.reverse_decision('b1925af0-cb3b-4131-98b1-624e3ddf870a','John','<why>');`
- `27e1b8ab` · agent-row · `AGT-576` · AGT-576: re-pin dm-knowledge-cycle-card 1edaed2aec31e640 → 7b5ac6ec67b8783d · finalises Dec 8, 4:20 PM CST · `select public.reverse_decision('27e1b8ab-ec7d-4abb-b56e-cb5af5640768','John','<why>');`
- `b6e15222` · ticket-status · `AGT-576` · Close-out: AGT-576 settles 'partial' · finalises Dec 8, 4:29 PM CST · `select public.reverse_decision('b6e15222-51c8-4984-8682-2c13071db2ab','John','<why>');`
- `3d2de5ab` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 4:29 PM CST · `select public.reverse_decision('3d2de5ab-d9b3-44f4-a205-8ff133a4d8e5','John','<why>');`
- `d8ec4ba0` · classification · `AGT-622` · AGT-622 classed P10 - Tooling, serves P1 - Improves John's Skills · finalises Dec 8, 4:45 PM CST · `select public.reverse_decision('d8ec4ba0-7824-4456-a8ba-66d171f6aa30','John','<why>');`
- `ca478c9a` · leverage · — · AGT-238 leverage first: AGT-622, AGT-608, AGT-788, AGT-169 marked as leverage -- outranks project order · finalises Dec 8, 4:45 PM CST · `select public.reverse_decision('ca478c9a-c758-4b63-b7f5-05a601051607','John','<why>');`
- `5c774e34` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 4:45 PM CST · `select public.reverse_decision('5c774e34-b35c-4676-bfe5-08bcbe6e63f8','John','<why>');`
- `082056de` · ticket-status · `AGT-622` · Close-out: AGT-622 settles 'delivered' · finalises Dec 8, 5:39 PM CST · `select public.reverse_decision('082056de-3438-436b-8660-8e9c3b5a93a4','John','<why>');`
- `b08617a8` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 5:39 PM CST · `select public.reverse_decision('b08617a8-065e-46d2-bca5-e7db785b70d3','John','<why>');`
- `f2b51bb4` · ship · `AGT-622` · AGT-622 shipped at v7.0.1181 (e3cd1be7c8c4d943d279b7b9622a7001385cec39) on verdict 5d79e7a0-4364-4ed3-8ad9-0aca480913c1 · finalises Dec 8, 5:39 PM CST · `select public.reverse_decision('f2b51bb4-eb70-4598-bf6f-bd8c43e1c1ee','John','<why>');`
- `004ce88d` · gate · — · Gate cards ruled by cycle 3d017fd7-84fd-47dd-a907-221c3f20bc05: 1 card(s) — {"john": 0, "accept": 0, "rework": 1, "reti… · finalises Dec 8, 6:37 PM CST · `select public.reverse_decision('004ce88d-9438-4573-9f99-2e1a3fd81953','John','<why>');`
- `67d29585` · leverage · — · AGT-238 leverage first: AGT-576, AGT-608, AGT-788, AGT-169 marked as leverage -- outranks project order · finalises Dec 8, 6:43 PM CST · `select public.reverse_decision('67d29585-c893-447b-82b7-2087b8d48be2','John','<why>');`
- `3a5b64e1` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities, pausing gov… · finalises Dec 8, 6:43 PM CST · `select public.reverse_decision('3a5b64e1-365f-4747-af08-6de9cc1cdefd','John','<why>');`
- `e0da2e2a` · ticket-status · `AGT-576` · Close-out: AGT-576 settles 'delivered' · finalises Dec 8, 6:59 PM CST · `select public.reverse_decision('e0da2e2a-ea5b-427f-beaa-c62ffed93e98','John','<why>');`
- `1c7368fb` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 6:59 PM CST · `select public.reverse_decision('1c7368fb-0abd-491e-8944-2d04e5a9ebac','John','<why>');`
- `cbf55fc9` · ship · `AGT-576` · AGT-576 shipped at v7.0.1183 (5d14721f283014c26f5decfb82fcdd326a107e72) on verdict b90f0da4-7e44-450c-bca3-e880d9b096a6 · finalises Dec 8, 6:59 PM CST · `select public.reverse_decision('cbf55fc9-2b10-4859-932f-9525747ca1a6','John','<why>');`
- `46137d77` · design-ruling · `AGT-136` · Open questions ruled by cycle acd946a2-4019-4917-8715-ad19a59f2583: 3 question(s) — {"no": 2, "yes": 0, "john": 1, "wit… · finalises Dec 8, 7:11 PM CST · `select public.reverse_decision('46137d77-64e0-4066-a12e-80043fecc1d2','John','<why>');`
- `d88d7d0f` · filing · — · Audit review 2026-W49: 11 findings → 5 tickets, 0 not-a-defect, 0 carried, 0 escalated · finalises Dec 8, 7:43 PM CST · `select public.reverse_decision('d88d7d0f-e229-4364-b8a4-1c7c30c69397','John','<why>');`
- `1f286c4b` · classification · `AGT-608` · AGT-608 classed P10 - Tooling, serves none · finalises Dec 8, 7:46 PM CST · `select public.reverse_decision('1f286c4b-ef9e-4c4d-9c07-00081c2983b1','John','<why>');`
- `1bf43ed2` · leverage · — · AGT-238 leverage first: AGT-608, AGT-788, AGT-169, AGT-322 marked as leverage -- outranks project order · finalises Dec 8, 7:50 PM CST · `select public.reverse_decision('1bf43ed2-e357-48ab-b247-c8cb607c7a9a','John','<why>');`
- `18383274` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 7:50 PM CST · `select public.reverse_decision('18383274-df66-4327-942b-c803759c790f','John','<why>');`
- `062d981d` · ticket-scope · `AGT-608` · cap ruling: waive AGT-608 for one build · finalises Dec 8, 8:16 PM CST · `select public.reverse_decision('062d981d-84b6-4005-ab90-5b708a17a1b6','John','<why>');`
- `5dbbed0d` · concurrency · `AGT-608` · Close-out: AGT-608's claim released by this cycle · finalises Dec 8, 8:17 PM CST · `select public.reverse_decision('5dbbed0d-5748-47b6-aba4-fd253ccaddae','John','<why>');`
- `39e464eb` · design-ruling · `AGT-136` · Open questions ruled by cycle 778ce740-f465-4ab4-b6fe-4c577a1f4955: 2 question(s) — {"no": 1, "yes": 1, "john": 0, "wit… · finalises Dec 8, 8:31 PM CST · `select public.reverse_decision('39e464eb-05d7-4fb9-a446-d10882c8e2f1','John','<why>');`
- `db0b100a` · gate · — · Gate cards ruled by cycle a34f6cf4-7337-49c2-859e-e3ba74e314e9: 1 card(s) — {"john": 0, "accept": 0, "rework": 1, "reti… · finalises Dec 8, 8:48 PM CST · `select public.reverse_decision('db0b100a-a01b-4f80-973b-c4afbe201151','John','<why>');`
- `1d4934cb` · classification · `AGT-322` · AGT-322 classed P9 - Bug Fixes, serves P1 - Improves John's Skills · finalises Dec 8, 9:48 PM CST · `select public.reverse_decision('1d4934cb-5ee3-4e2f-b979-658b41fab040','John','<why>');`
- `1fc5fc14` · agent-row · `AGT-322` · AGT-322: re-pin dm-knowledge-cycle-card 7b5ac6ec67b8783d → 8f5a9f095cd98073 · finalises Dec 8, 10:32 PM CST · `select public.reverse_decision('1fc5fc14-3f6a-436b-a312-e7811e36e3a5','John','<why>');`
- `c861bc8b` · agent-row · `AGT-322` · AGT-322: re-pin dm-knowledge-cycle-card 8f5a9f095cd98073 → b7a84d75aa06280c · finalises Dec 8, 10:36 PM CST · `select public.reverse_decision('c861bc8b-fb03-47b2-8176-828f01c3f1a2','John','<why>');`
- `0aec5646` · agent-row · `AGT-322` · AGT-322: re-pin dm-knowledge-cycle-card b7a84d75aa06280c → 7b5ac6ec67b8783d · finalises Dec 8, 10:43 PM CST · `select public.reverse_decision('0aec5646-508f-4ec0-8582-aada3eefce82','John','<why>');`
- `20ac5d97` · ticket-status · `AGT-322` · Close-out: AGT-322 settles 'partial' · finalises Dec 8, 10:48 PM CST · `select public.reverse_decision('20ac5d97-11cf-42e2-8d27-071c80970cec','John','<why>');`
- `6eaed6eb` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 8, 10:48 PM CST · `select public.reverse_decision('6eaed6eb-09f0-46e7-99f0-308b9fd0d890','John','<why>');`
- `fc934469` · concurrency · `AGT-322` · Close-out: AGT-322's claim released by this cycle · finalises Dec 8, 10:48 PM CST · `select public.reverse_decision('fc934469-8a1f-45f2-baf6-bd11a99e7e8e','John','<why>');`
- `f94b0181` · gate · — · Gate cards ruled by cycle a1b749f9-4a45-4312-a02c-64f616070b8d: 1 card(s) — {"john": 0, "accept": 0, "rework": 1, "reti… · finalises Dec 8, 11:04 PM CST · `select public.reverse_decision('f94b0181-2a5d-4bf9-8a36-78c6624d946e','John','<why>');`
- `bb60190e` · leverage · — · AGT-238 leverage first: AGT-322, AGT-788, AGT-169, AGR-01 marked as leverage -- outranks project order · finalises Dec 8, 11:50 PM CST · `select public.reverse_decision('bb60190e-8da4-4f70-ac3c-2cb04ec02bdb','John','<why>');`
- `c5dad888` · concurrency · — · AGT-238 concurrency from the corpus: 2 project(s) executing in the order tooling, dev-manager-capabilities · finalises Dec 8, 11:50 PM CST · `select public.reverse_decision('c5dad888-c54f-4cd3-8e9a-0ed3dc9f9451','John','<why>');`
- `0da758a6` · agent-row · `AGT-322` · AGT-322: re-pin dm-knowledge-cycle-card 7b5ac6ec67b8783d → 5fa07c85fd90342c · finalises Dec 9, 12:25 AM CST · `select public.reverse_decision('0da758a6-86d4-4a20-9770-cd66fdb3c6ce','John','<why>');`
- `b74d8be3` · ticket-status · `AGT-322` · Close-out: AGT-322 settles 'partial' · finalises Dec 9, 12:34 AM CST · `select public.reverse_decision('b74d8be3-d60f-4a9a-a131-591dce45472e','John','<why>');`
- `bc0280fc` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · finalises Dec 9, 12:34 AM CST · `select public.reverse_decision('bc0280fc-e92d-4d69-83a1-6219647b542a','John','<why>');`
- `40e8720c` · finding · — · scripts/run-project.js pass two refuses its own caller: the own-claim path recognises the cycle holds the pick, then ru… · finalises Dec 11, 1:27 AM CST · `select public.reverse_decision('40e8720c-e356-4441-be0d-3a020d18f698','John','<why>');`
- `84a8bdaf` · finding · — · The token measurement path the day wall depends on is unavailable on this build, so every chained continuation now wall… · finalises Dec 11, 1:30 AM CST · `select public.reverse_decision('84a8bdaf-facc-4ee3-832e-63e5892bbad4','John','<why>');`
- `f1dc7155` · synthesis · — · Victoria daily: 6 lists worked, 47 tickets validated and 71 graded, 8 homed into the two active projects; fives outside… · finalises Dec 11, 6:06 AM CST · `select public.reverse_decision('f1dc7155-c21d-4af5-85f6-9a8727ae2ad6','John','<why>');`
- `c1347846` · synthesis · — · Worked all 4 intake lists: 14 tickets scored, 1 placed (AGT-862 -> dev-manager-capabilities at 5), 0 turned down; floor… · finalises Dec 12, 5:38 AM CST · `select public.reverse_decision('c1347846-1473-464c-bf56-bd95251d8874','John','<why>');`

**436 final this week, 197 reversed this week** — *this week* is a **rolling 7 days** back from the stamp, not a calendar week and not a Friday-07:00Z reset: no such weekly-reset helper exists in this file or anywhere in `scripts/`, so a rolling window is what is used and is labelled as one. A reversal is the strongest negative signal the ladder takes (`M6-07`), so the second number is the one to read first.

**Decided for you** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* What the runner DECIDED on your behalf, by CST day (`governance_rules.MANAGER-DECIDES-BY-DEFAULT`: *a daily list of what was decided, not questions*), with the questions that reached you anyway counted beside it — target zero. Not the `Open decisions` group above: that one is the undo list and drops a decision the moment it finalises; this one is the record of the day and keeps it. **3 decided on 2026-12-06**; **4 question(s) reached you in the last 7 days — target zero**; 0 still open.

| CST day | decided | reversed | questions to you |
|---|---:|---:|---:|
| `2026-12-06` | 3 | 0 | 0 |
| `2026-12-05` | 211 | 19 | 1 |
| `2026-12-04` | 267 | 28 | 1 |
| `2026-12-03` | 37 | 9 | 0 |
| `2026-12-02` | 0 | 0 | 0 |
| `2026-12-01` | 84 | 18 | 0 |
| `2026-11-30` | 333 | 123 | 2 |

- *31 decision(s) were read but fall outside the table:* the read window is a rolling 7×24h back from the stamp, the table is the seven CST days ending `2026-12-06`, and any render after CST midnight sees the gap between them. They are in no column above.

**The 3 decided on 2026-12-06** — newest first.

- `bc0280fc` · resolve · — · Close-out cost resolved: cost_usd=0, cost_basis=subscription-lane · open
- `b74d8be3` · ticket-status · `AGT-322` · Close-out: AGT-322 settles 'partial' · open
- `0da758a6` · agent-row · `AGT-322` · AGT-322: re-pin dm-knowledge-cycle-card 7b5ac6ec67b8783d → 5fa07c85fd90342c · open

**Judgment classes** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* What the corpus currently holds per pull test, live from `public.judgment_class_census` (`SES-84`; the same view `SES-159` reads). Ratification is a standing metric (John, 2026-08-23: a class is never finished being learned), never a finish line.

| class | ratified | proposed | rejected | total |
|---|---:|---:|---:|---:|
| `P1 - Improves John's Skills` | 7 | 31 | 6 | 44 |
| `P2 - Inventive` | 0 | 165 | 16 | 181 |
| `P3 - Investor Value` | 0 | 164 | 7 | 171 |
| `P4 - New Customers` | 1 | 37 | 3 | 41 |
| `neutral` | 0 | 87 | 30 | 117 |

- Newest proposed root claim for P1: *no proposed root claim*.
- Newest proposed root claim for P2: `VC-SYN-002` — Inventive features are the least-tested product goal because the bar John set — something competitors cannot easily copy — he has never applied to a real featu…
- Newest proposed root claim for P3: `VC-SYN-001` — Investor value is the least-defined product goal because nobody has yet said what an investor would check. The drafts agree on one reading: the buyer is a skep…
- Newest proposed root claim for P4: `VC-ROOT-004` — New features that win new customers. The bar is buy-pull — functionality that makes a customer say "I have to buy this." Administrative capability (accounts, b…

**John-model** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* How often a decision that leaned on a standing pattern of John's stood unreversed through its window, live from `public.john_model_signal` (`SES-004`; the criteria are `public.decision_patterns`, exported from `docs/JOHN-DECISION-PATTERNS.md`). A rate binds only from 30 finalised-or-reversed decisions (M7 gate, ruling iii).

- **99.7% agreement** over 2362 finalised-or-reversed decisions (2354 finalised unreversed, 8 reversed; 195 still open, 2557 citing in total). A reversal is the strongest negative signal the ladder takes, so the second number is the one to read first.

| criterion | citing | final unreversed | reversed | open | rate |
|---|---:|---:|---:|---:|---:|
| `pattern:0` No standing pattern applied -- new judgment. | 1198 | 1137 | 2 | 59 | 99.8% |
| `pattern:9` Never spend a model call where a deterministic mechanism serves. | 523 | 459 | 1 | 63 | 99.8% |
| `pattern:14` When two code paths compute the same thing, build one shared core they both cal… | 377 | 345 | 0 | 32 | 100% |
| `pattern:167` The staff decide (fix now / later with a home / drop with evidence); John keeps… | 264 | 244 | 1 | 19 | 99.6% |
| `pattern:162` A check grades the change, never the live world. | 260 | 243 | 1 | 16 | 99.6% |

- A per-pattern `—` is not a zero: that criterion has not reached 30 finalised-or-reversed citations of its own, so it carries counts and no rate.

**Invention in use** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* Criterion 7 (`docs/SELFBUILD-CHARTER.md`): at least one platform-originated feature — the Bench Report Card judge (`LOG-143`) — is measurably used by real visitors, live from `public.report_card_usage`. Counts only, never a rate.

- **7d:** 0 judge runs, 0 by real visitors (0 distinct).
- **30d:** 0 judge runs, 0 by real visitors (0 distinct).
- **all:** 3 judge runs, 0 by real visitors (0 distinct).

- *no real-visitor use yet.*

**Board by served class** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* Which class each open ticket SERVES under the served-class test (`VC-MISSION-033`), ruled by The Prioritizer's `classify-ticket` and stored on `backlog_items.supports_class` — a ticket's own class is a different question and is not restated here.

| serves | open tickets |
|---|---:|
| `P1 - Improves John's Skills` | 56 |
| `P2 - Inventive` | 8 |
| `P3 - Investor Value` | 3 |
| `P4 - New Customers` | 1 |
| `P7 - Agent Creation` | 1 |
| *serves none* | 588 |

- *Negative ranks are John's own automation queue, seeded to sort ahead of anything assigned later (`SES-86`). The nightly re-rank writes 1..N and therefore sits below them — intended precedence, not a re-rank that failed.*

- **Top 5 by `automation_rank`:**
  -35. `SES-288` — A schema-range red can never be auto-reverted: one refused down-migration disables rollba… *(serves none)*
  1. `AGT-498` — You retype the same morning ask every day because the run-report-and-queue view has no sa… *(serves none)*
  1. `AGT-340` — A private agent's MCP address answers "what were you taught about X?" lookups and logs th… *(serves none)*
  1. `AGT-308` — A ticket gated at step 5 with no card and no design_status stays at queue #1 and is re-pi… *(serves none)*
  1. `AGT-439` — Three market objections and the acts-or-answers question are answered with nobody: the mi… *(serves none)*

- Last scheduled re-rank: Dec 5, 1:46 AM CST.

**Governance agents, last 7 days** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* Whether the platform's own agents (`agents.lane = 'governance'`) are doing the development work, live from `public.governance_agent_usage` and `public.ship_handoff_census` (`SES-360`). A **rolling 7 days** back from render time, like the decision counts above. Counts and token sums only, never a rate.

| role | source | calls | input tokens | output tokens |
|---|---|---:|---:|---:|
| Governance — Development Manager | `session` | 59 (58 untokened) | 140367 | 0 |
| Governance — Researcher | `session` | 1 (1 untokened) | 0 | 0 |
| Governance — Prioritizer | `session` | 48 (40 untokened) | 100985 | 0 |
| Governance — Prioritizer | *unlabelled* | 43 (43 untokened) | 0 | 0 |
| Governance — Designer | `session` | 66 (65 untokened) | 0 | 0 |
| Governance — Builder | `session` | 46 (46 untokened) | 0 | 0 |
| Governance — Verifier | *no calls in the window* | 0 | — | — |
| Governance — Auditor | `session` | 34 (19 untokened) | 32 | 42842 |
| Governance — Ticket Owner | `session` | 6 (4 untokened) | 0 | 0 |
| Governance — Architect | `session` | 39 (39 untokened) | 0 | 0 |

- **Ships with all four handoff rows: 26 of 36** ships in the window (`SES-345`'s four: `automation_rank`, `kickoff_link`, a per-ticket push sha, a verdict row). Missing per leg: kickoff_link 0, per-ticket sha 0, automation_rank 10, verdict 0.
- *unlabelled* is a NULL `call_source` — the pre-attribution unknown, never read as automation (`LOG-128`); `untokened` rows carry no token counts at all (deterministic handler rows), so a large call count beside a small token sum is that, not a cheap model.

**Auditor's ledger** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* What `public.audit_findings` (`AGT-70`) holds and what has left it for the board. Counts only, never a rate. Latest week 2026-W49: **216 findings (42 open · 0 resolved · 4 not a defect)** — **0 ruled** open findings (a ruled, open, `high` row is what `tripwire-to-backlog.js --from-ledger` files, at most 3 per ISO week); **0 filed** to the board from the ledger so far (`source_file = 'audit-ledger'`).

| fingerprint | kind | confidence | fact | ruled |
|---|---|---|---|---|
| `0eec7077f2749f38` | other | high | Reading 1, due when the Builder returned and before the verifier ran, was not t… | — |
| `0f85773640da72a8` | contradiction | high | Gate D's threshold: runner-cycle.md:4318 states 'runner_settings.chain_max_nosh… | — |
| `16979fa95bc90a40` | other | high | build needed a fact the kickoff did not carry | — |
| `16fa9e51382adf56` | other | high | build needed a fact the kickoff did not carry | — |
| `18b89b6feb52409a` | other | high | build needed a fact the kickoff did not carry | — |
| `1c9fafbe6ad228e1` | other | high | assignment differs from the queue head | — |
| `1d9ce6ec667ffef3` | other | high | build needed a fact the kickoff did not carry | — |
| `2a89492bfef0e36e` | other | high | build needed a fact the kickoff did not carry | — |
| `3362dcfa12703417` | other | high | The per-run review's prepared record cannot show what a decision-only cycle did… | — |
| `3bf2348d3df70e22` | other | high | assignment differs from the queue head | — |
| `3e7a89480f706115` | other | high | build needed a fact the kickoff did not carry | — |
| `3ed30713fd99db5b` | other | high | assignment differs from the queue head | — |
| `43579685e0b413f0` | other | high | kickoff baseline block narrower than the graded set on first assembly | — |
| `5b01cd24109f4a91` | other | high | build needed a fact the kickoff did not carry | — |
| `5dab026375b714f2` | other | high | scripts/verifier.js:3008 COUPLED_FILES maps docs/runbooks/runner-cycle.md to cy… | — |
| `5fa192f8e5725ea2` | other | high | build needed a fact the kickoff did not carry | — |
| `6f0ba62bb6f1b258` | other | high | kickoff carried no lane declaration on first assembly | — |
| `728d4a0e7758e25a` | other | high | kickoff over kickoff_byte_cap on first assembly | — |
| `7eba4d35e7e99841` | other | high | build needed a fact the kickoff did not carry | — |
| `7fb6081246b3270a` | other | high | assignment differs from the queue head | — |
| `8c03caa5b1f01c76` | other | high | build needed a fact the kickoff did not carry | — |
| `8c48ad8cdc1af60f` | other | high | build needed a fact the kickoff did not carry | — |
| `9a716faac890e1d3` | other | high | build needed a fact the kickoff did not carry | — |
| `a32154403dbb74f0` | other | high | assignment differs from the queue head | — |
| `a87f9d5926357cd5` | other | high | the task context handed the designer no scope ruling, so the design met a retir… | — |
| `b39b638c73632250` | other | high | assignment differs from the queue head | — |
| `e48e891a26235493` | duplicate | high | backlog_items AGT-694 has carried this exact defect as open since 2026-11-15, s… | — |
| `144c4a8282b734ae` | contradiction | medium | How much of the v7.0.1144 kickoff must change to drop passage I: the card says… | — |
| `1adde71f9d282e3b` | other | medium | a blocked delivery's verdict states this gate; no root cause is recorded | — |
| `265e4cf56c9fa9d2` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `3d6e0c3bc6bcbbed` | stale-or-irrelevant | medium | A defect the Builder names mid-build is either fixed now or captured as a findi… | — |
| `40de827837e7b733` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `53c502f055b6923f` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `584a1921ac32181b` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `584fc04236b0c240` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `8720ab72c7c5d906` | other | medium | a blocked delivery's verdict states this gate; no root cause is recorded | — |
| `91202bbe441d472f` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `b50f88e50b4f6763` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `b58951d92d6ef1e4` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `dad3bec026ace49e` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `dc5209519113c964` | other | medium | a blocked delivery names this test red; no root cause is recorded | — |
| `eb1c4863781b424a` | other | medium | a blocked delivery's verdict states this gate; no root cause is recorded | — |

- *A finding leaves this table only by John's ruling — `resolved`, `not-a-defect`, or ruled and left `open` to file. Candidates a run found but nobody ingested live in `docs/audits/<week>-candidates.json`, not here.*

**Ticket hygiene, last night** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* What the Ticket Owner (`AGT-79`) left on the board: `public.ticket_owner_findings` open rows by check, the newest `hygiene` decision and the newest nightly cycle row. Counts only, never a rate. **478 open findings** across 11 check(s).

| check | open | oldest | nights open |
|---|---:|---|---:|
| `verdict-missing` | 109 | Sep 12, 10:31 PM CST | 84 |
| `delivered-unaccepted` | 85 | Sep 12, 10:31 PM CST | 84 |
| `holding-aged` | 62 | Nov 20, 12:46 AM CST | 15 |
| `pick-blocked-field` | 59 | Nov 7, 1:46 AM CST | 28 |
| `designed-closed` | 58 | Sep 23, 7:50 PM CST | 73 |
| `type-off-taxonomy` | 55 | Sep 12, 10:31 PM CST | 84 |
| `size-missing` | 21 | Sep 12, 10:31 PM CST | 84 |
| `cycles-over-quote` | 12 | Sep 12, 10:31 PM CST | 84 |
| `remainder-stranded` | 11 | Sep 18, 5:38 AM CST | 78 |
| `claim-expired` | 3 | Oct 2, 1:57 AM CST | 64 |
| `quote-missing` | 3 | Sep 28, 1:12 AM CST | 69 |

- Last run: `8656f1b8` · shipped · Dec 5, 1:52 AM CST · 1289 rows · 487 findings (9 derivable · 478 judgment) · behind the fences: quote 322 · size 299 · cost 45 · verdict 97 · unrevalidated>30d 4 · attended-actual null 625 · revalidation 4 left (batch 4, carried 0) · retired 1 check / 317 rows · fixed 9 · findings +1 ~477 −23 · decision 9614c0c0-8d65-445e-82cd-ca00b258f518 — reversible until 2026-12-08T07:52:21.438698+00:00 · judged 9/8/0 on claude-fable-5-2
- Judgment: **the newest night was judged** — 0 unjudged nights on top, over the newest 14 on record.
- Decision `9614c0c0` · open · Ticket Owner: 9 derivable cell fix(es) on 9 row(s) — cost 4 · claim 0 · type 0 · revalidation 4 · scope rationale 1 · finalises Dec 8, 1:52 AM CST · `select public.reverse_decision('9614c0c0-8d65-445e-82cd-ca00b258f518','John','<why>');`

**Victoria's lists, last Tuesday** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* What the weekly list reorganization (`AGT-281`) ruled: the newest 2 ended `public.runner_cycles` rows whose `notes` carry `SCHEDULED-AGENT: victoria-reorg`, each printing its own run line. One row per LIST, so a Tuesday that ruled both lists shows two. **2 run(s)** on record.

- security: 1 items into 0 needs, 0 turned down; top 3: none · Dec 5, 5:37 AM CST
- backlog-intake: 11 items into 5 needs, 0 turned down; top 3: AGT-247(2), SES-306(2), SES-307(2) · Dec 5, 5:27 AM CST

- **0 ticket(s) turned down** across those run(s) — each one sits on `removal proposed` in John's waiting room under its own `removal-proposal` decision, and one `reverse_decision()` returns it to the drain. Nothing on this path ever writes `removed` (`SES-113`).

**Staff watch** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* What the Development Manager (`SES-378`) recorded about the runner's own agents: `public.runner_staff_findings` rows per `agent_id`, with the distinct fingerprints and the distinct CYCLES behind them. Counts only, never a rate. **406 finding(s)** across 2 agent(s).

| agent | findings | distinct fingerprints | distinct cycles | newest |
|---|---:|---:|---:|---|
| `designer` | 370 | 177 | 223 | Dec 6, 12:29 AM CST |
| `devmanager` | 36 | 8 | 36 | Dec 5, 1:57 AM CST |

**Stalled cycles** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* The permission-stalls step 0b's tripwire (`SES-103`) claimed into `runner_cycles.stall_notified_at` — a ROW, never a push (`JOHN-0925-NOTIFICATIONS-OFF`). `frozen since` is `coalesce(heartbeat_at, started_at)`, the same basis the 20-minute detector and `stall_watchdog()` use (`SES-104`), so a cycle that never reported a heartbeat still reads as a time rather than a blank. **10 reported stall(s)**, 0 still open.

| cycle | ticket | last step | frozen since | reported | state |
|---|---|---|---|---|---|
| `0269dd9c` | AGT-461 | step 7a — verdict APPROVE, recorded | Dec 4, 4:14 AM CST | Dec 4, 3:52 AM CST | shipped |
| `d96e4799` | AGT-805 | step 3e — attended verifier run | Nov 25, 9:52 AM CST | Nov 27, 1:25 AM CST | failed |
| `203c53d4` | AGT-806 | step 3e — attended verifier run | Nov 25, 10:06 AM CST | Nov 27, 1:25 AM CST | failed |
| `48a1f31c` | AGT-810 | step 3e — verifier APPROVE 638b95a5 | Nov 25, 10:29 AM CST | Nov 27, 1:25 AM CST | failed |
| `ea345f18` | AGT-781 | shipped — attended build, verifier block (pin-left-behind r… | Nov 21, 9:50 AM CST | Nov 23, 1:43 AM CST | failed |
| `8f109014` | AGT-780 | shipped to dev; verdict approve; done | Nov 21, 9:18 AM CST | Nov 23, 1:43 AM CST | failed |
| `e254c83d` | AGT-783 | shipped — attended build, verifier approve 47bb08aa | Nov 21, 12:00 PM CST | Nov 23, 1:43 AM CST | failed |
| `c8d21ebe` | AGT-771 | shipped to dev; verdict approve; done | Nov 20, 11:10 PM CST | Nov 21, 1:43 AM CST | failed |
| `84536354` | AGT-770 | shipped to dev; verdict block; delivered | Nov 20, 10:31 PM CST | Nov 21, 1:43 AM CST | failed |
| `69d0ffbc` | AGT-523 | step 3e — verifier approve 6f63be14 (first run 5c6715a0 blo… | Nov 20, 6:04 PM CST | Nov 21, 1:43 AM CST | failed |

**Wasted cycles** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* The last 7 days of `runner_cycles` with the cause on each row, counted per cause by `runner_waste_by_cause()`. The cause is DERIVED (`runner_cycle_causes`), never a written column, so it is right for the rows already filed; the vocabulary is DATA (`runner_waste_causes`), so `counts as waste` and `candidate` are an INSERT and not a ship. A cycle that MOVED a ticket, a scheduled routine and a run still going are NOT waste -- folding them into one rate is what made `audit_flow_checks()` arm (c)'s old percentage unreadable. **306 cycle(s) in the last 7 days, 46 moved a ticket, 92 wasted (30.1%), 168 neither moved nor wasted — every cycle is in the table below.**

| cause | cycles | counts as waste | candidate |
|---|---|---|---|
| `weekly_pace` | 66 | no | — |
| `lanes_full` | 48 | no | — |
| `unattributed` | 48 | yes | — |
| `moved` | 46 | no | — |
| `routine_run` | 27 | no | — |
| `weekly_wall` | 27 | no | — |
| `lanes_full_self` | 18 | yes | — |
| `gated` | 12 | yes | AGT-308 |
| `no_budget_row` | 12 | yes | — |
| `lanes_full:_live_peer_4b4c209c_holds_the_one_lane` | 1 | yes | — |
| `reverted` | 1 | yes | — |

**Redesign after refusal** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* The attempt ledger (`runner_refusal_attempts`, AGT-610, John's standing decision 6e94edcb): a ticket the platform's safety check refused is redesigned by the team at most twice, then diagnosed and parked; every row here is information, never a card you must act on. **36 ticket(s) in the ledger, 15 parked after two attempts.**

| ticket | attempts | state | last refusal | feedback |
|---|---|---|---|---|
| AGT-167 | 1 | redesign open | permission-gate: apply_migration asked… Nov 21, 7:23 AM CST | — |
| DAT-30 | 2 | redesign open | (none — no bracketed label; an MCP inte… Nov 16, 11:30 AM CST | — |
| AGT-570 | 2 | shipped | [Production Deploy] Nov 13, 6:11 AM CST | — |
| ADM-2 | 0 | parked (attended-only) | —  | — |
| AGT-017 | 1 | redesign open | —  | — |
| AGT-160 | 0 | parked (attended-only) | —  | — |
| AGT-168 | 1 | redesign open | —  | — |
| AGT-232 | 1 | redesign open | —  | — |
| AGT-237 | 0 | parked (attended-only) | —  | — |
| AGT-250 | 1 | redesign open | —  | — |
| AGT-251 | 0 | parked (attended-only) | —  | — |
| AGT-252 | 0 | parked (attended-only) | —  | — |
| AGT-291 | 1 | shipped | —  | — |
| AGT-318 | 0 | parked (attended-only) | —  | — |
| AGT-382 | 0 | parked (attended-only) | —  | — |
| AGT-459 | 1 | shipped | —  | — |
| AGT-466 | 1 | shipped | —  | — |
| AGT-471 | 0 | parked (attended-only) | —  | — |
| AGT-517 | 1 | redesign open | —  | — |
| AGT-522 | 1 | redesign open | —  | — |
| AGT-549 | 0 | parked (attended-only) | —  | — |
| AGT-553 | 1 | redesign open | —  | — |
| AGT-567 | 1 | shipped | —  | — |
| AGT-576 | 1 | shipped | —  | — |
| AGT-577 | 1 | shipped | —  | — |
| AGT-590 | 1 | shipped | —  | — |
| AGT-612 | 1 | shipped | —  | — |
| AGT-619 | 1 | redesign open | —  | — |
| AGT-705 | 0 | parked (attended-only) | —  | — |
| AGT-786 | 0 | parked (attended-only) | —  | — |
| AGT-822 | 1 | redesign open | —  | — |
| DAT-23 | 0 | parked (attended-only) | —  | — |
| DAT-29 | 0 | parked (attended-only) | —  | — |
| SES-237 | 0 | parked (attended-only) | —  | — |
| SES-349 | 1 | redesign open | —  | — |
| SES-361 | 0 | parked (attended-only) | —  | — |

**Secret age** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* `runner_secrets` by NAME and `updated_at`; no value is read. **Oldest row: 108 days (`ANTHROPIC_API_KEY`)**, 6 of 12 at or past 90 days.

| key | row last written | days | state |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | Aug 19, 10:14 PM CST | 108 | **at or past 90** |
| `SUPABASE_SERVICE_KEY` | Aug 19, 10:14 PM CST | 108 | **at or past 90** |
| `SUPABASE_URL` | Aug 19, 10:14 PM CST | 108 | **at or past 90** |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Aug 19, 10:14 PM CST | 108 | **at or past 90** |
| `VERCEL_TOKEN` | Aug 19, 11:21 PM CST | 108 | **at or past 90** |
| `SCRATCH_SUPABASE_SERVICE_KEY` | Aug 28, 3:27 PM CST | 99 | **at or past 90** |
| `MCP_API_KEY` | Sep 9, 7:25 PM CST | 87 | under 90 |
| `YAHOO_IMAP_APP_PASSWORD` | Sep 25, 2:37 PM CST | 71 | under 90 |
| `YAHOO_IMAP_USER` | Sep 25, 2:38 PM CST | 71 | under 90 |
| `MCP_KEY_interviewquestions` | Oct 23, 1:41 PM CST | 43 | under 90 |
| `OPENAI_API_KEY` | Nov 12, 4:11 PM CST | 23 | under 90 |
| `MCP_KEY_maricopa_dashboard` | Nov 19, 3:25 PM CST | 16 | under 90 |

- `updated_at` is whatever the last writer of the row left: nothing moves it when a value changes, and no column tells a key from an address or a username.
- GitHub Actions secrets are not in this table.

**Human gates** — *as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST).* The two reads that say whether anything is waiting on a human: open `backlog_items` carrying `design_status = 'needs-john'`, and `gated_before_build` `runner_items` left with `decision IS NULL` (`M6-01`). Board state, written by no code in this repo — which is why it is REPORTED here and not asserted as a gate by the regression suite. **1 open `needs-john` ticket(s)**, **0 undecided `gated_before_build` card(s)**.

- **`needs-john` (1):** `AGT-110`
- *Open is not wrong.* A card nobody has answered yet is a real board state; what it is NOT is a regression, so nothing in the suite goes red for it.

*Provenance: 1000 board rows, payload `sha256:eaa1f05a0015881d`, as of 2026-12-06 06:34Z (Dec 6, 12:34 AM CST). The stamp says when this was last read; the sha says whether it still matches the tables. `--check` compares the sha, never the stamp — a refreshed stamp over identical facts is not drift.*
<!-- END GENERATED — scripts/render-standing-brief.js -->

**Next session:** none required — the runner is live and works **John's automation queue** (canonical: `docs/RUNNER-GOV-0820-REQUIREMENTS.md`): the queue is the board's leading sort key, not a list to read (`automation_rank`, v7.0.133) — `ORDER BY queue` already honours it. Classes are always written named, **`P1 - Improves John's Skills` → `P10 - Tooling`**; outcomes as plain words (“did not run”, “gated before build”); budget is two-track (API dollars + token governor). John judges from the briefing page. Runner pause: disable `deepbench-runner` at claude.ai/code/routines. **Board census measured 2026-08-23T12:5xZ by runner cycle `363b5138`, taken from the board after its own close-out recompute rather than carried forward:** **561 open tickets, 561 numbered, 0 open-but-unnumbered**, 611 rows total, **the standing Automation drain now has a FIXED finish line** — from `v7.0.179` (`SES-142`) it works the **18 members John named** on directive `b74009ea`, stored as `runner_drain_scope` FK rows, and a ticket filed into the epic *after* that naming **never joins it**: it queues normally and waits for him. The live `now` tier had already drifted to 19 against his 18. `drain_epic_next()` retires when those 18 are `done`/`removed`, and returns the new outcome **`unscoped`** — never a live-tier fallback — for any future drain declared without a list. Queue/drain state as of **v7.0.196** (2026-08-23 ~17:00Z, `successional-review` close-out, 561 rows renumbered): `SES-140` — *the successor fire is refused by the platform* and `SES-151` — *the scheduler runs on John's clock grid* are both **`done`**; the drain's nearest open member `SES-84` — *the vision corpus* (`needs-john`) waits on John's briefing decisions, so cycles step past it (`SES-114`) and work the board (`SES-121` — *shrink the `.claude/`-mutable surface* went `done` at v7.0.198; procedure text now lives in `docs/runbooks/`, cycle-writable). **The board's `title` column is trustworthy for display for the first time** (`SES-91`, v7.0.177): 98 rows that held a bare priority-class string now carry a real authored title, and the only `^P[0-9]+ - ` title left is `ADM-1`, whose title is a real sentence behind a stale class prefix and is deliberately left for `SES-117` to **accommodate** rather than repair. `SES-119` is now `done` (v7.0.184 + v7.0.185): the briefing renders `public.backlog_display_title(title, description)` rather than the read-time `gist` workaround, and **`runner-cycle.md`'s Language block now requires a ticket's title wherever John reads its ID**. Step 5's `gist` expression deliberately stays — it is still correct for any future row filed the old way, and 50 of 562 open numbered tickets still fall back to it. **From v7.0.195 the chain runs IN-SESSION (`SES-140` FINAL)** — a cycle that actually ran one (`shipped`/`gated_before_build`/`reverted`) and whose drain still returns `pick` opens its next `runner_cycles` row (trigger `chained (drain continuation)`) **in the same session** and re-enters the runbook at step 1; session-spawning is retired as platform-unsupported (`runner-cycle.md` tail step (8) carries the evidence). A **wall-stopped cycle continues nothing**, which keeps the budget wall a brake rather than a metronome. Proven live 2026-08-23: cycles `1fcd687e` → `a11c94d2`, the first chained row in the runner's life. **The briefing-redesign epic is finished** — `SES-129`, its last member, shipped in cycle `ed1a5eb3`. **A new filing rule binds from this version:** `runner_items.backlog_id` takes a **bare** ticket id or NULL and is enforced by `ck_runner_items_backlog_id_bare`; the display string belongs in `display_ref`, and the briefing's id chip reads `coalesce(backlog_id, display_ref)` (`SES-116`, v7.0.174 — `runner-cycle.md` step 9). **`design_status` reads for selection (`SES-114`, v7.0.165); among OPEN tickets measured at the v7.0.198 close-out:** 16 `designed` (incl. `SES-101`, flipped from `needs-desktop` — its one remaining edit now lives in `docs/runbooks/session-setup.md` step 3c, cycle-writable), **0 `needs-desktop`**, **1 `needs-john`** (`SES-84`), 546 `NULL` = not yet triaged, deliberately not guessed to `auto`. Measured at the v7.0.198 close-out: **11 of John's 18 named members remain open** (`SES-121` retired from the list by going `done` this session); the only `needs-john` member is `SES-84` — the rest are buildable, the drain reaches them and can retire on them. **`CHI-89`** still holds its queue slot with its removal card undecided — visible to John and skipped by cycles, exactly as `SES-113` intended. **`SES-133` is still open at `partial`** — the other half of John's 2026-08-23 emergencies directive; it sits at queue 251 rather than at the top, because the drain reads the Automation epic's `now` tier in queue order and `SES-133` is not in that epic. **From v7.0.182 John's own switches govern the cadence** (`SES-143`): the briefing's **§2b Automation panel** carries a scheduler checkbox + an every-N-hours box (the generated block above is the only home for their live values — it renders `runner_settings` row 1 fresh each cycle, `SES-151`) and a drain checkbox, and `runner-cycle.md`'s **new step 1b** calls `public.scheduler_gate()` before anything else — a scheduled cycle arriving early closes `did_not_run` with *"paced by your scheduler setting"*, and with the scheduler off it closes *"scheduler off"*. **The cron is John's own routine switch** — a cycle cannot edit its own routine — and **from v7.0.196 (`SES-151`) the gate paces by John's clock grid**: a scheduled fire runs iff its row's `started_at` falls in an America/Chicago hour divisible by `runner_settings.interval_hours` — row 1, read live, never a number written here — and the routine's cron fires in that hour (DST-proof; the mixed-clock elapsed test that wrongly paced 3 of 9 hourly fires is dead, `q-hourly-interval-boundary` answered by ship). Two consequences worth knowing before reading a quiet night as a stall: the gate **fails open** on every unknown, and it governs **scheduled** fires only, so a standing drain's chained continuation cycles run regardless — while the Automation drain stands, **the chain and not the interval is what actually sets the pace**. A manual fire (off the cron grid) is never paced; whether that is what John wants is the one thing the spec leaves open, asked as `q-manual-fire-pacing`. **From v7.0.188 that gate actually fires** (`SES-146`): until then `scheduler_gate()` matched the trigger by exact equality against the bare word `scheduled`, so a cycle passing the verbatim line step 1b asks for — `trigger: scheduled` — fell through to *"not a scheduled cycle"* and skipped **both** the pacing branch and the `scheduler_on = false` branch, and the grid test compared `now()`-at-step-1b rather than the fire time against a hardcoded ±2. Both failed open, so the panel looked live and bound nothing. The trigger is now normalised, the grid is anchored to the cycle row's own `started_at`, and the tolerance is the column `runner_settings.grid_tolerance_min` (10). **Silence is not a “no”** on any open question. **From v7.0.183 the board's open status is `open`, never `missing`** (`SES-118`): `backlog_items_status_check` now allows exactly `('open','partial','done','removal proposed','removed')` and the retired value raises `23514` — 510 rows renamed, `updated_at` deliberately untouched so step 8c's 30-day revalidation sweep still sees the sinking tail. **That consequence closed at v7.0.189** (attended session `ses118-gated`, 2026-08-23): step 3c's INSERT now writes `'open'`, zero `'missing'` literals remain under `.claude/`, and `SES-118` is `done` — its gated card `76564dde` awaits John's decision on the briefing page.
