#!/usr/bin/env node
// DeepBench v7.0.1165 | scripts/settle-ship.js | AGT-718 -- the close-out refuses to settle while a finding this kickoff handed over has no public.audit_findings row under this cycle.
// DeepBench v7.0.1156 | scripts/settle-ship.js | AGT-599 -- builder-return gate.
// DeepBench v7.0.1099 | scripts/settle-ship.js | AGT-591 -- a `blocked` Builder return settles `partial` (sixth trigger); --may-push refuses its push.
// DeepBench v7.0.1094 | scripts/settle-ship.js | AGT-582 -- SES-247 branch (c) gets its writer.
// DeepBench v7.0.988 | scripts/settle-ship.js | AGT-634 -- an id-less STOP LINE sentence closes partial only when it DECLARES it, never when it describes the behaviour shipped.
// DeepBench v7.0.985 | scripts/settle-ship.js | AGT-628 -- the cost patch verifies the clause it promises; one settle mints one decision.
// DeepBench v7.0.980 | scripts/settle-ship.js | AGT-595 -- a refused delivered settles partial + files a card; --release frees the claim.
// DeepBench v7.0.924 | scripts/settle-ship.js | AGT-506 -- the close-out records its own ship
// decision; a `delivered` status is refused before the first write when no verdict backs it.
// DeepBench v7.0.852 | scripts/settle-ship.js | AGT-454 -- directive link column
// ticket_ref; the five of 2026-10-08/09 linked and closed.
// DeepBench v7.0.851 | scripts/settle-ship.js | AGT-454 -- directive closes with its ticket's
// delivered settle; closed stays closed.
// DeepBench v7.0.654 | scripts/settle-ship.js | AGT-128 -- TRIGGER 2 FIRES ONLY WHEN THE STOP LINE
// SAYS **THIS** TICKET CLOSES `partial`. The measurement that found it, and the four ordered steps
// that decide it, live at `stopLineClosesPartial()` below -- the one home for both.
// DeepBench v7.0.626 | scripts/settle-ship.js | AGT-176 (part c) -- THE CLOSE-OUT RESOLVES ITS OWN
// COST, AND AN ABSENT MEASUREMENT IS NOT A ZERO.
//
// THE DEFECT, measured 2026-09-27 rather than recalled. NOTHING in scripts/, api/ or lib/ wrote
// `runner_cycles.api_cost_dev_usd`: `grep -ln cost_usd scripts/*.js` returned agent-log.js and
// verifier.js only, and this script -- which the ticket said already did it -- did not touch cost at
// all. The single writer was docs/runbooks/runner-cycle.md:4069-4070, a MODEL hand-typing the figure
// at the end of a long run, under an instruction that says "$0 is the normal value". So a cycle that
// measured nothing and a cycle that genuinely cost nothing published the identical 0, and the eight
// newest cycle rows all read 0. A number that is derivable is never a model's to type (pattern:9/:10).
//
// THE BUG IS LATENT, NOT LIVE, AND THAT IS DELIBERATELY RECORDED HERE. `ai_activity_log` has never
// carried a `call_source = 'executor'` row (0 rows, any date), and every row at
// `visitor_id = <cycle id>` across the eight newest cycles is `call_source = 'session'` -- John's
// subscription seat, unbillable BY CONSTRUCTION. So every 0 on this chain was HONEST and no published
// number is being corrected. This ships the resolver that keeps it honest the first time a billable
// call actually happens.
//
// THE SUM IS NOT RE-IMPLEMENTED HERE. lib/activity-log.js's resolveCycleCost() is the one shared
// copy (pattern:14/:15) -- the same module that already prices a SINGLE row NULL-never-0 at its
// :209-213. This file reads rows and writes cells; it owns no arithmetic.
//
// WHY `runner_cycles` AND NOT THE SHIP CARD. This script runs at runner-cycle.md step 7 (:3248) and
// step 9 files the `kind = 'ship'` card at :4007 -- so at the moment this runs the card does not
// exist yet. The cycle row always does. The card PATCH is therefore CONDITIONAL on finding one, and
// on the ordinary cycle it finds none and says so.
//
// `api_cost_dev_usd` WAS NOT NULL UNTIL AGT-204 (v7.0.637); IT IS NULLABLE NOW AND THE BRANCH WRITES
// THE NULL. HISTORY, kept because it explains the shape of the code below rather than describing it:
// through v7.0.626-v7.0.636 a `PATCH {api_cost_dev_usd: null}` answered HTTP 400 / 23502, "null value
// in column \"api_cost_dev_usd\" of relation \"runner_cycles\" violates not-null constraint", so the
// `unpriced-rows` answer had nowhere to go. v7.0.626 took the only honest option left to it -- LEAVE
// THE CELL ALONE and record the absence as `cost_basis: unpriced-rows` in `notes` -- and filed the
// constraint as finding e5922187-882d-4d02-b37c-3ca3303cc2c1 rather than patching around it. AGT-204
// dropped NOT NULL on BOTH cost columns (migration `agt204_cost_columns_nullable`), so `:241` is now
// unconditional: the absence is stored AS the absence. The `notes` clause stays -- it is what says
// WHICH branch produced the NULL, which the cell alone cannot.
//
// NOTHING WAS BACKFILLED, AND THAT IS A DESIGN DECISION, NOT AN OMISSION. All 729 cycle rows read 0
// on `api_cost_dev_usd` and 726 of them on `api_cost_qa_usd` (three carry real figures: 1.2537,
// 2.2656, 3.5144). Those zeros are not KNOWN wrong, and NULLing them would destroy the very
// distinction this ticket creates. The column default also stays `0`. NULL means "we could not tell"
// from AGT-204 forward; a historical 0 keeps saying exactly what it said before.
// DeepBench v7.0.519 | scripts/settle-ship.js | SES-385 slice 2 -- THE CLOSE-OUT SETTLES ITSELF.
//
// THE DEFECT, measured on the live board rather than argued. `SES-385` slice 1 (`v7.0.506`) put the
// rule in prose: when the cycle's own record names unbuilt work the status is `partial`, the
// `design_status` flag is cleared, and the `kickoff_link` is kept. The runbook has carried that
// clause at L3272-3278 since, and check 12 (`remainder-stranded`) has been live to find the rows
// where it was not followed. IT FAILED TWICE ON THE SAME DAY ANYWAY: `SES-413`, whose kickoff says
// "slice 1 of 4" in its own first section, and `SES-415`, whose STOP LINE says to close `partial`
// in so many words, both read `status = 'delivered'` with `kickoff_link` NULL -- so
// `ship_handoff_census.missing_kickoff` read 4. A prose rule a human has to remember at the end of
// a long cycle is a rule that gets forgotten at the end of a long cycle. Slice 1 wrote the rule
// down; this slice makes it a command, so the close-out settles itself.
//
// WHY THE VERDICT IS NOT AN INPUT, AND THAT IS THE LOAD-BEARING PART. The obvious shape for this
// script is "approve -> delivered, block -> partial", and it is wrong in the exact direction the
// two live failures went. `SES-413` and `SES-415` both had sound work behind them; what made them
// `partial` was their OWN RECORD naming work that was not built -- a slice count, a STOP LINE, an
// undecided card, a declared remainder. A `delivered` on a kickoff that names a remainder is a BUG,
// never an override, so `decideStatus()` does not take a verdict at all and there is no argument
// that can be passed to make it ignore one of its four triggers. The verdict decides whether the
// ship is accepted; this decides whether the ship is FINISHED. They are different questions.
//
// FIVE TRIGGERS, ANY ONE OF WHICH IS ENOUGH (`partial` iff any):
//   1. the kickoff says `slice N of M` with N < M      -- the document admits its own remainder
//   2. its STOP LINE closes THIS ticket `partial`      -- the design already decided this
//   3. an undecided `gated_before_build` card is open  -- something was gated and never answered
//   4. `--remainder=` is non-empty                     -- the operator names work left behind
//   5. a `gated_before_build` card on it was ruled `rework` -- AGT-167: the gate answered, and the
//      answer was "not finished". Trigger 3 stops firing the instant the card is stamped, and
//      `public.apply_gate_rulings()` section 3b writes `scope_rationale` and `design_status` and
//      NEVER `status` -- so without this trigger a row that went `delivered` under an open card
//      keeps reading `delivered` after the card says otherwise. `k_stamp` maps `needs-desktop` onto
//      the SAME `rework` stamp, so one word covers both rulings and there is no second branch here.
//
// THE WRITE PATH IS COPIED, NOT REINVENTED: `rest()` (scripts/ticket-owner.js:653) and the
// decision -> full-row image -> read-back-PATCH order of `applyPlan()` (:729). The ORDER is the
// safety property -- the decision row exists before the image, the image exists before the cell it
// images moves, so one `reverse_decision()` puts the row back whatever failed halfway. The PATCH is
// read back key by key because PostgREST answers 200 with the OLD value when the role cannot write
// a column, and a write that silently did not land would otherwise report success.
//
// `select=*` on the row read is deliberate and is not a `select` to tighten: `reverse_decision()`
// restores every column from `row_data`, so an image built from a column list would restore a
// partial row. Same reasoning as `applyPlan()` step 2.

import crypto from "node:crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
// AGT-176 (part c) -- the ONE cost resolver, imported rather than copied. scripts/ importing lib/ is
// the same crossing scripts/agent-log.js already makes for logActivity(); the module is pure at the
// point this file touches it (no network, no disk, no process.env in resolveCycleCost()).
import { resolveCycleCost, SUBSCRIPTION_LANES } from "../lib/activity-log.js";
import { retireStaleShipCards } from "./retire-ship-cards.js";
import { owedFor } from "./builder-return.js";
import { gradeHanded } from "./check-findings-intake.js";

// ---------------------------------------------------------------------------------------------
// The pure half. Nothing below this block reads the network, the disk, or process.env, so
// tests/regression/ses-385b-settle-ship.test.mjs asserts every branch by value.
// ---------------------------------------------------------------------------------------------

const SLICE_RE = /\bslice\s+(\d+)\s+of\s+(\d+)\b/i;
const STOP_LINE_RE = /^##\s*7\.?\s*STOP LINE/im;

// AGT-128 -- THE PATTERNS THE STOP LINE READER IS WRITTEN IN. Each is named rather than inlined
// because each one is the whole reason one of `stopLineClosesPartial()`'s ordered steps can go red
// on its own, and a test that mutates one must have something to point at.
const SECTION_END_RE = /^##\s/m;                 // the section ends at the NEXT `## ` heading, not at EOF
const SENTENCE_SPLIT_RE = /(?<=[.;!?])\s+|\n+/;  // one decision per sentence; `;` splits -- a STOP LINE writes clauses
const PARTIAL_RE = /\bpartial\b/i;               // the word itself: necessary, and since this ship never sufficient
const CONDITIONAL_RE = /\b(?:if|unless|in case)\b/i;
const CLOSE_AS_PARTIAL_RE = /\bclose\s+as\s*:\s*[`*_]*partial\b/i;
const DECLARES_PARTIAL_RE = /(?:^[\s*_`>-]*status|\b(?:stays?|remains?|otherwise|closes?|(?:close|leave|keep|settle|mark)\s+(?:it|this|(?:the|this)\s+(?:ticket|row|ship))))\s*[:=]?\s*[`*_]*partial\b/i;
const TICKET_ID_RE = /\b[A-Z]{2,6}-\d{1,4}[a-z]?\b/g;

// A status this script must never touch. `done` is John's word (`SES-154`) and `removed` /
// `removal proposed` are a different lifecycle entirely; settling one of those from a close-out
// would overwrite a human decision with a mechanical one.
export const UNSETTLEABLE = new Set(["done", "removed", "removal proposed"]);

// stopLineClosesPartial(text, ticketId = null) -> boolean
//
// THE DEFECT, measured 2026-09-27 by running `decideStatus()` over the live kickoffs rather than
// recalled. The reader this replaces was `/\bpartial\b/i.test(s.slice(stop.index))`: ANY occurrence
// of the word anywhere after the `## 7. STOP LINE` heading, with no ticket scope and no section end.
// A STOP LINE reading "Mark `AGT-88` done -- slice 1 was left `partial` pending this" is reporting
// ANOTHER ticket's status, and one reading "if arm E had no credentials, write `partial: ...`" is
// naming a branch that did not happen -- and each settled its OWN finished ship `partial`. That is
// not cosmetic: a wrongly-`partial` row stays in the pick path (`scripts/ticket-owner.js:227` and
// `scripts/audit-board.js:59` both read `["open","partial"]`), so the runner can re-pick and
// rebuild work that already shipped. Of the 46 live kickoffs the old reader fired on, 3 were this
// shape and 43 were the ship speaking about itself.
//
// THE UNIT IS A SENTENCE, NOT THE SECTION, because a sentence is the smallest span that carries a
// subject -- a STOP LINE routinely names this ticket, another ticket and a conditional in three
// consecutive ones. Every sentence carrying the word is judged in this ORDER, and the order is the
// design: step 1 runs BEFORE step 2 so that `Close as: partial` inside an `if` stays a branch.
//
//   1. CONDITIONAL (`if` / `unless` / `in case`) -> SKIP. An instruction is not a declaration that
//      this ticket closed partial; the branch that actually happened arrives at this script as
//      trigger 4, `--remainder=`, which is a fact about the run and not a sentence about a plan.
//   2. `Close as: partial` -> TRUE. The explicit form fires whatever else the section names.
//   3. NAMES NO ID -> TRUE ONLY WHEN IT DECLARES (`DECLARES_PARTIAL_RE`, AGT-634): a status verb or
//      object beside the word (`the ticket stays partial`, `leave it partial`, `Closes partial:`).
//      A clause DESCRIBING the behaviour shipped (`a refused delivered settles partial`) is skipped.
//   4. ITS IDS INCLUDE `ticketId` -> TRUE. Any other id and the sentence is about someone else,
//      so the loop CONTINUES rather than returning: one sentence's silence is not the section's.
//
// A NULL `ticketId` reads step 3 and can never reach step 4 -- a caller that will not say which
// ticket it is asking about gets the id-blind answer, never a guess at which id is "its own".
export function stopLineClosesPartial(text, ticketId = null) {
  const s = typeof text === "string" ? text : "";
  const stop = s.match(STOP_LINE_RE);
  if (!stop) return false;                    // no STOP LINE heading: no section to have said it
  const after = s.slice(stop.index);
  const nl = after.indexOf("\n");
  let section = after;                        // no newline at all: the heading line IS the section
  if (nl !== -1) {
    const body = after.slice(nl + 1);         // searched past the heading, which itself starts `## `
    const end = body.search(SECTION_END_RE);
    section = after.slice(0, nl + 1 + (end === -1 ? body.length : end));
  }
  const want = typeof ticketId === "string" && ticketId.trim() !== "" ? ticketId.trim().toUpperCase() : null;
  for (const sentence of section.split(SENTENCE_SPLIT_RE)) {
    if (!PARTIAL_RE.test(sentence)) continue;
    if (CONDITIONAL_RE.test(sentence)) continue;                              // 1
    if (CLOSE_AS_PARTIAL_RE.test(sentence)) return true;                      // 2
    const ids = sentence.match(TICKET_ID_RE) ?? [];
    if (ids.length === 0) { if (DECLARES_PARTIAL_RE.test(sentence)) return true; continue; } // 3
    if (want !== null && ids.some(id => id.toUpperCase() === want)) return true; // 4
  }
  return false;
}

// readRemainder(text, ticketId = null) -> { slice: {n, m} | null, stopPartial: boolean }
//
// Both halves read the kickoff's OWN words. `slice` is the FIRST match in the whole document,
// because the declaration lives in section 1 and later sections quote it; taking the last would
// pick up the "REMAINING, slice 3" line that describes what is NOT being built.
//
// `stopPartial` is scoped to the STOP LINE section and not the whole file, and that scope is the
// discriminator rather than tidiness: the word `partial` appears in ordinary kickoff prose about
// OTHER tickets' statuses all over sections 2 and 5. A kickoff with no STOP LINE heading reads
// false -- there is no section to have said it. Since AGT-128 the section scope is necessary but no
// longer sufficient: `stopPartial` is true only when a sentence in that section says THIS ticket
// closes `partial`, which is `stopLineClosesPartial()` above and `ticketId` is how it knows which
// ticket that is.
export function readRemainder(text, ticketId = null) {
  const s = typeof text === "string" ? text : "";
  const m = s.match(SLICE_RE);
  const slice = m ? { n: Number(m[1]), m: Number(m[2]) } : null;
  const stopPartial = stopLineClosesPartial(s, ticketId);
  return { slice, stopPartial };
}

// AGT-591 -- THE SIXTH TRIGGER READS THE BUILDER'S OWN RETURN. `answer` is the build-ticket JSON as
// the Builder returned it (`outcome` pushed|blocked, `tasks` = the tasks completed, by title, in
// order); `kickoffText` supplies the denominator, so nobody retypes "task 5 of 5". Pure.
export function kickoffTaskCount(kickoffText) {
  const s = typeof kickoffText === "string" ? kickoffText : "";
  const head = s.match(/^##\s*5\.?\s*TASKS.*$/im);
  if (!head) return 0;
  const rest = s.slice(head.index + head[0].length);
  const end = rest.search(/^##\s/m);
  const ids = new Set();
  for (const m of (end === -1 ? rest : rest.slice(0, end)).matchAll(/^\s*(?:\*\*T(\d+)\b|(\d+)\.\s)/gm)) ids.add(m[1] ?? m[2]);
  return ids.size;
}

// null = not a Builder return at all (no object, or an `outcome` outside the two-value enum).
export function readBuilderReturn(answer, kickoffText = "") {
  if (!answer || typeof answer !== "object" || Array.isArray(answer)) return null;
  if (answer.outcome !== "pushed" && answer.outcome !== "blocked") return null;
  const built = Array.isArray(answer.tasks) ? answer.tasks.filter(t => typeof t === "string" && t.trim() !== "").length : 0;
  return { outcome: answer.outcome, built, total: kickoffTaskCount(kickoffText) };
}

// The trigger's reason, or null. `blocked` ALWAYS fires: a Builder that built every task and could
// not push has still shipped nothing. The unbuilt span is positional (built+1..total) because the
// contract returns completed tasks in order and the Builder works one task at a time.
export function builderReason(b) {
  if (!b || b.outcome !== "blocked") return null;
  if (b.total > b.built) {
    const first = b.built + 1;
    return `the Builder returned \`blocked\` with ${first === b.total ? `task ${first}` : `tasks ${first}-${b.total}`} of ${b.total} not built`;
  }
  return `the Builder returned \`blocked\` with ${b.built} tasks reported built and nothing pushed by it`;
}

// The ship point's refusal, or null. Runbook step 7 statement 3: a blocked build is never pushed
// from the orchestrator's HEAD; the tail pushes its own two files via scripts/tail-push.js.
export function pushRefusal(b) {
  return b && b.outcome === "blocked"
    ? "the Builder returned `blocked`, so this HEAD is not pushed (runner-cycle.md step 7 statement 3, AGT-525). Close the cycle `gated_before_build`, or settle the ticket with this same --builder so it reads `partial`; step 9's tail pushes its two files via scripts/tail-push.js."
    : null;
}

// decideStatus({ kickoffText, ticketId, gatedOpen, gateReworked, remainder }) -> { status, reasons[] }
//
// `reasons` is every trigger that fired, not the first: an operator reading the plan needs to know
// the ticket is partial for three reasons, because clearing one of them does not settle it.
// THERE IS NO VERDICT PARAMETER. See the header.
//
// AGT-167 -- `gateReworked` IS OPTIONAL AND DEFAULTS `false` ON PURPOSE. Both callers that existed
// before this ship (`main()` below and `scripts/ticket-owner.js` check 12) keep byte-identical
// answers until they pass it, so adding trigger 5 cannot move a single existing verdict; the new
// trigger reaches the board only through `resettleTicket()`, which reads the ruled card itself.
export function decideStatus({ kickoffText = "", ticketId = null, gatedOpen = false, gateReworked = false, remainder = null, builder = null } = {}) {
  const { slice, stopPartial } = readRemainder(kickoffText, ticketId);
  const reasons = [];
  if (slice && slice.n < slice.m) reasons.push(`the kickoff declares slice ${slice.n} of ${slice.m}`);
  if (stopPartial) reasons.push("the kickoff's STOP LINE names `partial`");
  if (gatedOpen) reasons.push("an undecided `gated_before_build` card is open on this ticket");
  if (gateReworked) reasons.push("a `gated_before_build` card on this ticket was ruled `rework`");
  if (typeof remainder === "string" && remainder.trim() !== "") reasons.push(`a remainder was declared: ${remainder.trim()}`);
  const blockedWhy = builderReason(builder); if (blockedWhy) reasons.push(blockedWhy);
  if (reasons.length > 0) return { status: "partial", reasons };
  return { status: "delivered", reasons: ["the record names no unbuilt work: no slice remainder, no STOP LINE `partial`, no open card, no card ruled `rework`, no declared remainder"] };
}

// planSettle(row, kickoffPath, status, deferReason) -> { id, patch: { status, design_status, kickoff_link } }
// plus, ONLY when a `deferReason` is handed in, `defer_status: "yes"` + `defer_reason: <the condition>`.
//
// AGT-582 -- SES-247 BRANCH (c) GETS ITS WRITER, AND IT IS A DECLARED FLAG, NEVER A READER.
// `docs/runbooks/runner-cycle.md:2402` rules branch (c): a `partial` whose remainder is not
// buildable for a NON-TICKET reason (an attended apply, a credential, a machine John has) carries
// `defer_status = 'yes'` + `defer_reason`, which the pick excludes. Measured read-only 2026-11-20:
// `grep -c defer_status scripts/settle-ship.js` read 0 -- the rule had no writer at all, and 6 of 17
// settled partials naming a non-ticket condition sat queued and re-pickable.
//
// NO REGEX OVER PROSE DECIDES THIS WRITE (AGT-128/AGT-634's lesson, applied before it could be
// repeated): the condition is passed in as `--defer-reason=<condition>` by whoever closed the
// cycle, so an unflagged settle writes THE SAME THREE CELLS IN THE SAME ORDER as every settle
// before this ship (`ses-385b:140`, `agt-506:297` are the control). A deferral is additive, and
// `delivered` has no remainder to defer, so the pair is refused rather than written.
//
// THREE CELLS, ALWAYS THE SAME THREE, whichever status was decided -- that is slice 1's rule in
// full and the reason the flag and the link are not conditional. `design_status` is cleared so a
// spent kickoff stops advertising a design that is already built (this is check 12's whole
// subject); `kickoff_link` is SET rather than cleared because `ship_handoff_census` reads it and
// `ck_design_status_kickoff` allows the cleared flag beside a live link, never the reverse.
export function planSettle(row, kickoffPath, status, deferReason = null) {
  if (!row || typeof row !== "object" || row.id == null) {
    throw new Error("planSettle: no row to settle — the ticket was not found on the board");
  }
  if (UNSETTLEABLE.has(row.status)) {
    throw new Error(`planSettle: ${row.backlog_id ?? row.id} reads \`${row.status}\` — settling it would overwrite a decision this script does not get to make`);
  }
  if (status !== "partial" && status !== "delivered") {
    throw new Error(`planSettle: ${JSON.stringify(status)} is not a status a close-out writes — expected \`partial\` or \`delivered\``);
  }
  if (typeof kickoffPath !== "string" || kickoffPath.trim() === "") {
    throw new Error("planSettle: the kickoff path is the link this write sets — it cannot be empty");
  }
  const defer = typeof deferReason === "string" ? deferReason.trim() : "";
  if (defer !== "" && status !== "partial") {
    throw new Error(`planSettle: a \`${status}\` settle has no remainder to defer — \`defer_status\` answers branch (c) of the \`partial\` rule (a remainder that is not buildable for a non-ticket reason), so a deferral beside a finished ship is two answers to one question`);
  }
  const patch = { status, design_status: null, kickoff_link: kickoffPath };
  if (defer !== "") {
    patch.defer_status = "yes";
    patch.defer_reason = defer;
  }
  return { id: row.id, patch };
}

// AGT-595 -- A REFUSED `delivered` HAS A DESTINATION, AND IT IS NOT AN EXIT 2 OVER AN UNTOUCHED ROW.
//
// THE DEFECT, measured 2026-11-08 on tree 7f696e5 rather than recalled. `main()`'s no-verdict
// refusal called `fail()`, which THROWS (see its header) -- and it threw before
// `await applySettle({` ran, so the cycle took exit 2, NOTHING was written, and the ticket stayed
// `open` with `design_status` still advertising a design that is already built and pushed. Step 7
// of `docs/runbooks/runner-cycle.md` gave that exit no branch at all, so the next reader of the
// board could not tell a build that never happened from one that shipped and could not be graded.
// The refusal was RIGHT; what was missing was its destination.
//
// SO THE REFUSAL SETTLES `partial` AND FILES A CARD, AND IT IS NOT A NEW `kind`.
// `runner_items_kind_check` admits exactly `ship` and `gated_before_build` (read from
// pg_get_constraintdef at this ship, not recalled), and `scripts/build-briefing.mjs` renders §6
// from `gated_before_build` and nothing else -- so a new kind would file a card that renders on no
// surface John reads, which is the one outcome a card must never have. §6 already asks this card's
// two questions. `partial` is the honest status, not a softened `delivered`: the change is live on
// `dev` and nothing graded it, which is unbuilt work by the only test `decideStatus()` knows, and
// it keeps the row IN the pick path (`scripts/ticket-owner.js` reads `["open","partial"]`) where a
// `delivered` would take it out. pattern:17 -- the structure that already fits, not a parallel one.
//
// PURE, WHICH IS THE POINT: the status, the patch and every word of the card are decided BY VALUE,
// so `tests/regression/agt-506-ship-decision-in-settle.test.mjs` asserts all of them with no
// network and no board. The write half is `fileNoVerdictCard()` below the line.
//
// planNoVerdict({ decided, row, ticket, kickoffPath, why }) -> { decided, plan, card }
export function planNoVerdict({ decided = null, row = null, ticket = null, kickoffPath = null, why = "" } = {}) {
  const was = decided && typeof decided === "object" ? decided.status ?? null : null;
  if (was !== "delivered") {
    throw new Error(`planNoVerdict: only a \`delivered\` decision is refused for want of a verdict — got ${JSON.stringify(was)}. A \`partial\` already names unbuilt work and records no ship decision, so there is nothing here to refuse.`);
  }
  if (typeof why !== "string" || why.trim() === "") {
    throw new Error("planNoVerdict: `why` is both the reason appended to the decision and the sentence the card carries to John — an empty one would file a card that says nothing");
  }
  const reasons = [...(Array.isArray(decided.reasons) ? decided.reasons : []), why];
  const plan = planSettle(row, kickoffPath, "partial");
  const card = {
    kind: "gated_before_build",
    backlog_id: ticket,
    // `ck_runner_items_epic_id_review_only` admits an `epic_id` only on a card whose `backlog_id`
    // is NULL. This card names its ticket, so the epic cell stays NULL by rule, not by omission.
    epic_id: null,
    display_ref: `AGT-595 ungraded delivery — ${ticket}`,
    title: `${ticket} settled \`partial\`: its change is live on \`dev\` and no verdict graded it`,
    value_case: why,
    before_after:
      `Before and after: ${ticket} read \`${row && typeof row === "object" ? row.status : "unknown"}\` and now reads \`partial\`, ` +
      `with \`kickoff_link\` = ${kickoffPath} and \`design_status\` cleared. Nothing was reverted, and no ship decision was ` +
      "recorded — a ship decision takes the verdict id as an argument, and there is no verdict.",
    qa_evidence: [
      `Refusal: readShipInputs() found no \`runner_verdicts\` row for ${ticket} on this cycle, read BEFORE the first write.`,
      "Status: `partial`, never `delivered` — planShip() skips a `partial`, so no Reverse handle is invented for a delivery nobody graded.",
      "Card: `gated_before_build`, the one kind build-briefing.mjs renders in §6 (`runner_items_kind_check` admits `ship` and `gated_before_build` only).",
    ].join("\n"),
    plain_cant: "A change of mine is live on dev and nothing recorded whether it passed, so you cannot accept it or undo it in one tap.",
    plain_after: "The ticket is parked, not finished, with its kickoff still linked; grade it and the close-out records the handle that puts the change back.",
    plain_worth: "No change of mine sits live without a handle you can pull.",
  };
  return { decided: { status: "partial", reasons }, plan, card };
}

// AGT-595 -- THE CLAIM RELEASE, WHICH WAS HAND-TYPED SQL AND NOTHING ELSE.
//
// MEASURED, NOT RECALLED: `grep claimed_by scripts/settle-ship.js` read 0 on tree 7f696e5, and the
// only release anywhere on the platform was the `UPDATE ... RETURNING` block at step 7 of
// `docs/runbooks/runner-cycle.md`. That is AGT-506's defect in a second place and with the same
// lesson: a statement a model has to type at the end of a long cycle is a statement that gets
// forgotten at the end of a long cycle.
//
// HOLDER-GUARDED, AND THAT IS THE LOAD-BEARING CONSTRAINT (`SES-106`, John's
// `q-claim-release-order`): a cycle whose 24h claim expired and was re-taken can never clear its
// successor's. So another holder reads `none` and is NAMED rather than cleared, and the same guard
// is repeated in the `WHERE` of the PATCH itself -- the plan is advice, the predicate is the gate.
//
// NO `updated_at` (`SES-316`): a release is coordination, like the claim at step 5, and one that
// stamped `updated_at` would make the decision this very cycle recorded at 7b un-restorable one
// statement after its own push. The patch is exactly the two coordination cells and the test
// deep-equals it, so a third key cannot be added here without going red.
//
// planRelease(row, cycleId) -> { action: "release" | "none", reason, id?, patch? }
export function planRelease(row, cycleId) {
  if (!row || typeof row !== "object" || row.id == null) {
    throw new Error("planRelease: no row to release — the ticket was not found on the board");
  }
  if (typeof cycleId !== "string" || cycleId.trim() === "") {
    throw new Error("planRelease: the cycle id IS the guard on this write — a release with nobody behind it would clear whoever holds the claim");
  }
  const ticket = row.backlog_id ?? row.id;
  const holder = typeof row.claimed_by === "string" && row.claimed_by.trim() !== "" ? row.claimed_by : null;
  if (holder === null) {
    return {
      action: "none",
      reason: `${ticket} holds no claim — there is nothing to release, and a PATCH here would write two cells that are already NULL`,
    };
  }
  if (holder !== cycleId) {
    return {
      action: "none",
      reason: `${ticket} is claimed by ${holder}, not this cycle — the release is holder-guarded so a cycle whose claim expired can never clear its successor's (\`SES-106\`); leave the new holder alone`,
    };
  }
  return {
    action: "release",
    id: row.id,
    reason: `${ticket} is claimed by this cycle — the push has landed, so the claim is freed now, in its own statement, never in the status write (John's \`q-claim-release-order\`, \`SES-106\`)`,
    patch: { claimed_by: null, claimed_at: null },
  };
}

// AGT-506 -- THE SHIP DECISION IS THIS SCRIPT'S TO RECORD, NOT A LINE A MODEL HAND-TYPES AT THE
// FOOT OF A LONG RUN.
//
// THE DEFECT, measured on tree 3a42e3f on 2026-10-30 rather than recalled. `grep -c
// record_ship_decision scripts/settle-ship.js` read 0; the only code callers were the two RE-GRADE
// paths (`scripts/verifier.js`, `scripts/regrade-delivered.js`), which record a handle for a ship
// somebody already recorded wrong. The only writer of a FORWARD ship decision was PROSE: the SQL
// block at `docs/runbooks/runner-cycle.md` step 7, asked of a model at the end of the cycle. The
// cost of that is countable, and was counted: 19 `delivered` tickets hold an `approve` verdict and
// NO `kind = 'ship'` decision, so 19 accepted deliveries shipped with no Reverse handle at all --
// and `reverse_decision()` being the only demote, none of them could cost the ladder a rung. Same
// shape, same file, same lesson as `AGT-454`'s directive close two versions ago: a rule a human has
// to remember at the end of a long cycle is a rule that gets forgotten at the end of a long cycle.
//
// IT IS A SECOND DOOR OF THIS SCRIPT, NOT THE SAME STATEMENT AS THE STATUS WRITE, and that is the
// deviation this ship declares rather than buries (the `SES-196` convention). AGT-506's text asks
// for "the same statement as the delivered status"; that is NOT buildable. The runbook's own
// **IT GOES HERE, AT THE FOOT OF THE CLOSE-OUT** block forbids moving the call up beside the status
// write -- the `decision_id IS NULL` adoption would pick up none of the cycle's later writes, and
// `reverse_decision()`'s written-since guard would refuse every one of them -- and
// `tests/regression/ses-315-ship-reverse.test.mjs` pins that ordering with a break-mutation whose
// text is literally "IT GOES BESIDE THE STATUS WRITE". So `--ship` runs where the hand-typed line
// stood, after the push, and the ordinary settle gets the ticket's OTHER half instead: an `approve`
// carrying no verdict row is refused BEFORE the first write.
//
// THE VERDICT IS STILL NOT AN INPUT TO THE STATUS -- see `decideStatus()`'s header, which says so
// in full, and nothing here weakens it. It is an input to the SHIP DECISION, a different write with
// a different subject: `record_ship_decision()` takes the verdict id as an ARGUMENT, so a ship
// decision with no verdict cannot be recorded at all, and the refusals below are its refusals read
// out of the function body rather than guessed at.
//
// planShip({ status, ticket, verdict, cycleRow, existing }) -> { action, reason, args?, id? }
//
// FIVE ACTIONS, EACH WITH ITS OWN `reason`, because the operator reading a line that wrote nothing
// has to know WHICH nothing it was: a `partial` ship (`skip`) is correct and final, a `block`
// (`none`) is `SES-402`/`SES-403`'s subject and belongs to the re-grade, and a missing verdict or a
// sha that does not match (`refuse`) is a MISTAKE that must stop the run rather than pass quietly.
// `existing` is read before anything is planned rather than relying on the function's idempotence:
// the runbook STATES it is idempotent per (cycle, ticket) and this session did not probe it, so the
// script asks the ledger instead of trusting a sentence (CLAUDE.md: verify, never assert from memory).
export function planShip({ status, ticket, verdict = null, cycleRow = null, existing = null } = {}) {
  if (status !== "delivered") {
    return {
      action: "skip",
      reason: `${ticket} reads \`${status}\` — only a \`delivered\` ticket has an accepted delivery to hand a Reverse for; a \`partial\` records none`,
    };
  }
  if (existing && typeof existing === "object" && typeof existing.id === "string" && existing.id !== "") {
    return {
      action: "done",
      id: existing.id,
      reason: `a \`ship\` decision for ${ticket} already exists on this cycle — a second one would adopt no before-images (the sweep is \`decision_id IS NULL\`) and report a Reverse that restores nothing`,
    };
  }
  if (!verdict || typeof verdict !== "object" || typeof verdict.id !== "string" || verdict.id === "") {
    return {
      action: "refuse",
      reason: `this cycle holds no \`runner_verdicts\` row for ${ticket} — the verdict id is an ARGUMENT of record_ship_decision(), so there is nothing to attach the handle to`,
    };
  }
  if (verdict.verdict !== "approve") {
    return {
      action: "none",
      reason: `verdict ${verdict.id} reads \`${verdict.verdict}\` — a ship decision is the handle on an ACCEPTED delivery, and record_ship_decision() raises on anything but \`approve\` (SES-402/SES-403 read that refusal)`,
    };
  }
  const sha = typeof cycleRow?.push_sha === "string" ? cycleRow.push_sha.trim() : "";
  if (sha === "" || sha !== verdict.graded_sha) {
    return {
      action: "refuse",
      reason: sha === ""
        ? `the cycle row carries no \`push_sha\` — before the push has landed there is no sha to pass (\`SES-345\`)`
        : `push_sha ${sha} is not verdict ${verdict.id}'s graded_sha ${verdict.graded_sha} — the tree graded is not the tree pushed: re-run 7a on the pushed HEAD, never pass the sha through (\`SES-345\`)`,
    };
  }
  return {
    action: "record",
    reason: `${ticket} settled \`delivered\` on \`approve\` verdict ${verdict.id}, whose graded_sha is the pushed sha`,
    args: {
      p_cycle_id: cycleRow.id ?? null,
      p_backlog_id: ticket,
      p_version: verdict.version,
      p_push_sha: sha,
      p_verdict_id: verdict.id,
    },
  };
}

// ---------------------------------------------------------------------------------------------
// The CLI half (credentials, disk, exit codes).
// ---------------------------------------------------------------------------------------------

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ALLOWED_FLAGS = new Set(["ticket", "kickoff", "cycle-id", "remainder", "apply", "resettle", "ship", "release", "defer-reason", "builder", "may-push"]);

// AGT-167 -- ONE DIRECTION, and the constant is here rather than inline so the guard has a name a
// test can point at. `resettleTicket()` moves a row OFF `delivered` and nothing else: `partial` is
// already the safe side of this decision (a wrongly-`partial` row is merely re-pickable, a wrongly-
// `delivered` one is out of the pick path entirely), and `done` / `removed` / `removal proposed`
// are `UNSETTLEABLE` above. The reverse move, `partial -> delivered`, needs a done-predicate this
// ticket's own gate ruling parked, so it is not written here on a guess.
export const RESETTLE_FROM = "delivered";
export const canResettle = row => Boolean(row) && typeof row === "object" && row.status === RESETTLE_FROM;

// AGT-454 -- A DIRECTIVE OF JOHN'S CLOSES WHEN THE TICKET THAT CARRIES IT SETTLES `delivered`.
//
// THE DEFECT, measured live 2026-10-12 rather than recalled. `close_directive()` has existed since
// SES-129 and the ONLY thing that called it was PROSE: runbook step 9 (`runner-cycle.md:4136`) asked
// a model at the end of a long cycle to notice that the ticket it just shipped was John's directive
// and to run the RPC by hand. `grep -c 'close_directive\|item_ref\|runner_directives'` over this
// file read 0 before this ship. So John's own queued words stayed `in_progress` after the work that
// discharged them was on `dev`, and the board he reads could not tell a live instruction from a
// finished one. A rule a human has to remember at the end of a long cycle is a rule that gets
// forgotten at the end of a long cycle (the SES-385 slice-2 lesson, same shape, same file).
//
// THE TRIGGER IS `delivered`, NOT `done` (pattern:89). The ticket's own words say "settles that
// ticket done"; this script NEVER writes `done` -- `done` is `UNSETTLEABLE` at :122 and belongs to
// `sweep_decision_windows` (runbook :4285). `delivered` is the finished state `applySettle()`
// actually writes, so `delivered` is the trigger. `partial` names unbuilt work and closes NOTHING:
// a directive whose ticket is half-built is still live, and that is the whole discrimination.
//
// THE LINK IS `ticket_ref`, AND `item_ref` IS NEVER READ (D1 -- card `1d100088`, option B). The
// gate that parked this one version ago is ruled. `item_ref` was polysemous in shipped data:
// measured live 2026-10-12, 8 of 109 rows set it, SEVEN resolving to `runner_items` (briefing card
// ids -- `lib/briefing-automation.mjs` reads the column that way) and exactly ONE (`009eeb7a`) to
// `backlog_items` (AGT-264), so a ticket link read from there could only ever be a guess checked
// against two tables. `v7.0.852` gave the link a column of its own instead:
// `runner_directives.ticket_ref uuid`, constraint `runner_directives_ticket_ref_fkey` ->
// `backlog_items(id)` ON DELETE RESTRICT, proven both directions in the migration's own gate. The
// database now refuses a wrong answer, so this file stops reading `item_ref` ENTIRELY -- not in the
// SELECT, not in the filter, not in the match -- and asks the FK-enforced question: "is this row's
// `ticket_ref` THIS ticket's `backlog_items.id`?" It writes neither column: the only write here is
// `close_directive()`.
export const DIRECTIVE_OPEN = new Set(["queued", "in_progress"]);
export const DIRECTIVE_CLOSES_AT = "delivered";

// The pure half: rows in, a plan out, no I/O and no clock. The `type` / `status` filter lives HERE
// and not only in the PostgREST query, so the one rule has one home -- a caller that widens its
// read (or a test that hands in a row by hand) cannot close a `standing` row or a `drain-epic` by
// reaching this function through a different door.
export function planDirectiveClose({ directives = [], ticket, ticketRowId, status, kickoffPath } = {}) {
  if (status !== DIRECTIVE_CLOSES_AT) return [];
  if (typeof ticketRowId !== "string" || ticketRowId === "") return [];
  const note = `Shipped as ${ticket}: the close-out settled it delivered (kickoff ${kickoffPath}).`;
  return (Array.isArray(directives) ? directives : [])
    .filter(d =>
      Boolean(d) && typeof d === "object" &&
      d.type === "directive" &&
      DIRECTIVE_OPEN.has(d.status) &&
      typeof d.ticket_ref === "string" && d.ticket_ref === ticketRowId)
    .map(d => ({ id: d.id, outcome: "shipped", note }));
}

// AGT-167 -- `fail()` THROWS; only the CLI entry point turns it into an exit code. It used to call
// `process.exit(2)` directly, which was correct while this file was a command and nothing else.
// `scripts/decide-gated-card.js` now calls `resettleTicket()` IN PROCESS after
// `apply_gate_rulings()` has already committed, and its contract is that a failed re-settle never
// fails the ruling -- a `process.exit()` inside `rest()` would take the ruling's own exit code and
// its undo lines with it, which is exactly the failure that contract forbids. The CLI behaviour is
// unchanged: same `settle-ship: <message>` on stderr, same exit 2.
export class SettleShipError extends Error {}

function fail(message) {
  throw new SettleShipError(message);
}

// AGT-718 -- THE ONE STDOUT LINE THE HANDED CLAUSE PRINTS, on every close-out and in all three of
// its states, so an operator reading a dry run can tell "this kickoff handed nothing" from "it
// handed three and all three arrived" from "it handed three and nobody could check". A clause that
// only speaks when it refuses is a clause nobody knows is there.
function handedLine(handed) {
  if (handed.declared === null) return "none declared";
  if (handed.note) return handed.note;
  return `${handed.verdict.filed.length} of ${handed.declared.length} filed`;
}

function arg(argv, name) {
  const hit = argv.find(a => a === `--${name}` || a.startsWith(`--${name}=`));
  if (hit === undefined) return undefined;
  return hit.includes("=") ? hit.slice(hit.indexOf("=") + 1) : true;
}

// AGT-591 -- the one loader both doors use: the Builder's JSON saved verbatim, or null for `none`,
// which is a DECLARATION that no Builder ran (an attended cycle). Anything else is refused, never
// guessed, and before any network read.
function loadBuilder(value) {
  if (typeof value !== "string" || value === "") {
    fail("--builder=<path to the Builder's returned JSON, saved verbatim | none> is required — the Builder's own `outcome` is the sixth trigger, read from its record and never retyped; pass `none` only when no Builder ran this cycle (AGT-591).");
  }
  if (value === "none") return null;
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(path.resolve(value), "utf8"));
  } catch (e) {
    fail(`--builder=${value}: not readable JSON (${e.message}) — save the Builder's returned JSON verbatim and pass its path (AGT-591).`);
  }
  if (!readBuilderReturn(parsed)) fail(`--builder=${value}: carries no \`outcome\` of \`pushed\` or \`blocked\`, so it is not a build-ticket return (AGT-591).`);
  return parsed;
}

// Copied from scripts/ticket-owner.js:653 -- one fetch path every read AND every write goes
// through, so no caller gets its own error handling and its own chance to swallow a 403.
async function rest(base, key, pathAndQuery, init = {}, label = null) {
  const at = label ? `${label}: ` : "";
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    ...(init.body ? { "Content-Type": "application/json" } : {}),
    ...(init.headers ?? {}),
  };
  let res;
  try {
    res = await fetch(`${base.replace(/\/+$/, "")}/rest/v1/${pathAndQuery}`, { ...init, headers });
  } catch (e) {
    fail(`${at}could not reach the Supabase REST endpoint: ${e.message}`);
  }
  const body = await res.text().catch(() => "");
  if (!res.ok) fail(`${at}Supabase REST returned HTTP ${res.status} ${res.statusText}: ${body}`);
  if (body.trim() === "") return null;
  try {
    return JSON.parse(body);
  } catch (e) {
    fail(`${at}Supabase REST returned a body that is not JSON: ${e.message}`);
  }
}

function renderPlan({ ticket, kickoffRel, row, decided, plan, gatedOpen }) {
  let out = `settle-ship: ${ticket} — ${row.status} → ${plan.patch.status}\n`;
  out += `  kickoff      ${kickoffRel}\n`;
  out += `  design_status ${JSON.stringify(row.design_status)} → null\n`;
  out += `  kickoff_link  ${JSON.stringify(row.kickoff_link)} → ${JSON.stringify(plan.patch.kickoff_link)}\n`;
  out += `  open gated_before_build card: ${gatedOpen ? "yes" : "no"}\n`;
  // AGT-582 -- the dry run answers branch (c)'s question on every `partial`, written or not: a
  // deferral that nobody was asked for is how 6 of 17 settled partials came to sit queued with a
  // non-ticket condition named in their own record. `delivered` prints no line -- it has no
  // remainder to defer, and `planSettle()` refuses the pair outright.
  if (plan.patch.status === "partial") {
    out += plan.patch.defer_status
      ? `  defer_status  ${JSON.stringify(row.defer_status ?? null)} → ${JSON.stringify(plan.patch.defer_status)} · defer_reason ${JSON.stringify(plan.patch.defer_reason)}\n`
      : `  defer_status  unchanged (${JSON.stringify(row.defer_status ?? null)}) — is this remainder unbuildable for a NON-TICKET reason (branch (c), docs/runbooks/runner-cycle.md:2402)? If so, re-run with --defer-reason="<the condition>"\n`;
  }
  for (const r of decided.reasons) out += `  · ${r}\n`;
  return out;
}

// AGT-506 -- THE THREE READS THE SHIP DECISION IS PLANNED FROM, in one place so the ordinary
// settle's precondition and the `--ship` door ask the ledger the SAME question (pattern:14). All
// three go through `rest()` like everything else, so none of them gets its own chance to swallow a
// 403. The verdict read is `order=created_at.desc&limit=1`: a cycle that was re-graded holds more
// than one row for the ticket and the NEWEST is the one the ship attaches to.
export async function readShipInputs({ base, key, cycleId, ticket } = {}) {
  const c = encodeURIComponent(cycleId);
  const t = encodeURIComponent(ticket);
  const verdicts = await rest(base, key,
    `runner_verdicts?select=id,verdict,graded_sha,version&cycle_id=eq.${c}&backlog_id=eq.${t}&order=created_at.desc&limit=1`,
    {}, "read verdict");
  const cycles = await rest(base, key, `runner_cycles?select=id,push_sha&id=eq.${c}`, {}, "read cycle row");
  const decisions = await rest(base, key,
    `runner_decisions?select=id&kind=eq.ship&cycle_id=eq.${c}&backlog_id=eq.${t}&limit=1`, {}, "read ship decision");
  if (!Array.isArray(verdicts) || !Array.isArray(cycles) || !Array.isArray(decisions)) {
    fail("read ship inputs: one of the three reads came back non-array — refusing to plan a ship decision on a set that was not read.");
  }
  return { verdict: verdicts[0] ?? null, cycleRow: cycles[0] ?? null, existing: decisions[0] ?? null };
}

// AGT-506 -- THE WRITE, AND IT IS THE ONLY BRANCH THAT POSTS. `done`, `none` and `skip` report
// themselves and return, so this function is safe to call on a dry run for those three: that is
// how the no-write path prints the SAME words it would print under `--apply`, instead of a second
// copy of the sentence living in `main()`. `refuse` never reaches here under `--apply` -- `main()`
// turns it into exit 2 before any write, which is the ticket's own second half.
export async function recordShip({ base, key, plan, log = s => process.stdout.write(s) } = {}) {
  if (!plan || typeof plan !== "object") {
    fail("recordShip: no plan — planShip() decides and this function only writes what it decided.");
  }
  if (plan.action === "done") {
    log(`  already recorded ${plan.id}\n`);
    return { recorded: null, id: plan.id };
  }
  if (plan.action !== "record") {
    log(`  ${plan.action} — ${plan.reason}\n`);
    return { recorded: null, id: null };
  }
  const id = await rest(base, key, "rpc/record_ship_decision", {
    method: "POST",
    body: JSON.stringify(plan.args),
  }, "record_ship_decision");
  if (typeof id !== "string" || id.length !== 36) {
    fail(`record_ship_decision: returned ${JSON.stringify(id)}, which is not a decision id`);
  }
  log(`  ship decision: ${id}\n`);
  return { recorded: id, id };
}

// AGT-176 (part c) -- the write half. Two targets, one decision: the cycle row (always present at
// step 7) and this cycle's ship card (usually absent at step 7, so conditional).
//
// THE NULL BRANCH WRITES THE NULL, AND THAT IS THE POINT OF THE TICKET. Since AGT-204 (v7.0.637)
// `api_cost_dev_usd` is nullable, so `unpriced-rows` is stored there as NULL — the cell now says "we
// could not tell" in its own right instead of keeping a default 0 that reads as a measurement. This
// script still asserts no dollar figure it cannot stand behind; the difference is that the absence
// is no longer invisible to anything that reads only the column. `notes` keeps `cost_basis: <basis>`
// because two different branches can produce the same cell and only the basis separates them.
// `runner_items.cost_usd` was already nullable, so the card takes the NULL directly when one exists.
//
// THE BEFORE-IMAGE ON `runner_cycles` IS A RECORD OF THE PRIOR VALUE, NOT A ONE-COMMAND UNDO:
// `reversible_tables()` lists 16 tables and `runner_cycles` is not among them (`runner_items` IS), so
// `reverse_decision()` will restore the card but not the cycle row. The image is still written —
// the prior value must be recoverable by hand — and the reasoning below says so rather than implying
// an undo that does not exist.
export async function writeCost({ base, key, cycleId, cost }) {
  const cycleRows = await rest(base, key, `runner_cycles?select=*&id=eq.${encodeURIComponent(cycleId)}`, {}, "read cycle row");
  if (!Array.isArray(cycleRows) || cycleRows.length !== 1) {
    process.stdout.write(`  cost: cycle ${cycleId} matched ${Array.isArray(cycleRows) ? cycleRows.length : 0} rows — no cost written\n`);
    return;
  }
  const cycleRow = cycleRows[0];
  const cards = await rest(base, key,
    `runner_items?select=id,cost_usd&cycle_id=eq.${encodeURIComponent(cycleId)}&kind=eq.ship`, {}, "read ship card");
  const card = Array.isArray(cards) && cards.length === 1 ? cards[0] : null;

  const clause = `cost_basis: ${cost.basis}`;
  const prior = typeof cycleRow.notes === "string" ? cycleRow.notes : "";
  // Never appended twice. A second run of the close-out must not stack the same clause onto `notes`.
  const notes = prior.includes(clause) ? prior : (prior.trim() === "" ? clause : `${prior} | ${clause}`);

  const cyclePatch = { notes };
  // AGT-204: UNCONDITIONAL. The NULL is the answer, so it is written as the answer. See the block above.
  cyclePatch.api_cost_dev_usd = cost.usd;

  const reasoning =
    `settle-ship.js resolved this cycle's own API cost with lib/activity-log.js's resolveCycleCost() over ` +
    `${cost.billable} billable ai_activity_log row(s) at visitor_id=${cycleId} (${cost.priced} priced): ` +
    `cost_usd=${cost.usd === null ? "null" : cost.usd}, cost_basis=${cost.basis}. The set is NOT-subscription ` +
    `(lanes billing nothing: ${[...SUBSCRIPTION_LANES].join(", ")}), never a positive \`executor\` match — that ` +
    `matches 0 rows platform-wide and would sum nothing while looking green. ` +
    (cost.usd === null
      ? `\`api_cost_dev_usd\` was SET TO NULL — the column became nullable in AGT-204 (v7.0.637), so the absence is now stored as the absence rather than left at the default 0, and \`${clause}\` in notes says which branch decided it. `
      : `\`api_cost_dev_usd\` = ${cost.usd}. `) +
    `The before-image on runner_cycles records the prior value but is NOT reversible by reverse_decision() — ` +
    `runner_cycles is not in reversible_tables(). AGT-176 part c. pattern:9 pattern:14`;

  const decision = await rest(base, key, "rpc/record_decision", {
    method: "POST",
    body: JSON.stringify({
      p_cycle_id: cycleId,
      p_session_name: null,
      p_kind: "resolve",
      p_backlog_id: null,
      p_summary: `Close-out cost resolved: cost_usd=${cost.usd === null ? "null" : cost.usd}, cost_basis=${cost.basis}`,
      p_reasoning: reasoning,
      p_ladder_work_class: null,
    }),
  }, "cost record_decision");
  if (typeof decision !== "string" || decision.length !== 36) {
    fail(`cost record_decision: returned ${JSON.stringify(decision)}, which is not a decision id`);
  }

  const images = [{
    cycle_id: cycleId, session_name: null, table_name: "runner_cycles",
    pk_value: cycleRow.id, row_data: cycleRow, decision_id: decision,
  }];
  if (card) {
    const full = await rest(base, key, `runner_items?select=*&id=eq.${encodeURIComponent(card.id)}`, {}, "image ship card");
    if (Array.isArray(full) && full.length === 1) {
      images.push({ cycle_id: cycleId, session_name: null, table_name: "runner_items", pk_value: card.id, row_data: full[0], decision_id: decision });
    }
  }
  await rest(base, key, "runner_before_images", {
    method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(images),
  }, `cost image (decision ${decision})`);

  const back = await rest(base, key, `runner_cycles?id=eq.${encodeURIComponent(cycleId)}`, {
    method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(cyclePatch),
  }, `cost patch (decision ${decision})`);
  const afterCycle = Array.isArray(back) ? back[0] : null;
  if (!afterCycle) fail(`cost patch (decision ${decision}): the PATCH returned no row`);
  // AGT-628 -- `notes` IS GRADED BY CONTAINMENT, NEVER BY EQUALITY, and that is a fact about the
  // database rather than a loosened assertion. `trg_runner_cycles_notes_citations` is BEFORE UPDATE
  // OF `notes` and block 3 of `runner_record_citation_guard()` (AGT-173, v7.0.652) APPENDS a
  // `Reversible through decision handle ... ` sentence for every handle of
  // `cycle_reversal_handles(NEW.id, NEW.item_id)` not already named, with no exception path. So the
  // row that lands is the string this function composed PLUS the trigger's own sentences, and the
  // equality compare below could never match: measured live on cycle
  // 828a6ded-40ef-4a1a-8b2f-c8ff726d7c96, whose `notes` read 11,754 bytes with 3 handle sentences and
  // the clause PRESENT. The write LANDED and the compare still exited 2 -- and each re-run minted
  // another `ticket-status` decision, so another handle, so another sentence: unconvergeable by
  // construction. What this function may stand behind is that the clause it promised is IN the cell,
  // so that is what it asserts; `api_cost_dev_usd` keeps its STRICT compare in the loop below,
  // because nothing appends to a numeric column and a wrong figure there is a wrong measurement.
  const after = typeof afterCycle.notes === "string" ? afterCycle.notes : "";
  if (!after.includes(clause)) fail(`cost patch (decision ${decision}): notes read ${after.length} chars without \`${clause}\``);
  for (const k of Object.keys(cyclePatch)) {
    if (k === "notes") continue; // AGT-628: graded above.
    const got = afterCycle[k], want = cyclePatch[k];
    const same = (typeof want === "number" && got !== null && got !== undefined)
      ? Number(got) === Number(want)
      : String(got ?? null) === String(want ?? null);
    if (!same) fail(`cost patch (decision ${decision}): ${k} read ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  }

  let cardNote = "no `kind=ship` card exists for this cycle yet (step 7 runs before step 9 files it) — card not patched";
  if (card) {
    const cb = await rest(base, key, `runner_items?id=eq.${encodeURIComponent(card.id)}`, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ cost_usd: cost.usd }),
    }, `cost card patch (decision ${decision})`);
    const afterCard = Array.isArray(cb) ? cb[0] : null;
    if (!afterCard) fail(`cost card patch (decision ${decision}): the PATCH returned no row`);
    const got = afterCard.cost_usd;
    const ok = cost.usd === null ? (got === null) : Number(got) === Number(cost.usd);
    if (!ok) fail(`cost card patch (decision ${decision}): cost_usd read ${JSON.stringify(got)}, expected ${JSON.stringify(cost.usd)}`);
    cardNote = `card ${card.id} cost_usd ${JSON.stringify(card.cost_usd)} → ${JSON.stringify(afterCard.cost_usd)}`;
  }

  process.stdout.write(
    `  cost applied: decision ${decision}, ${images.length} before-image(s) · ` +
    `cost_usd=${cost.usd === null ? "null" : cost.usd} cost_basis=${cost.basis} · ` +
    `runner_cycles.api_cost_dev_usd → ${afterCycle.api_cost_dev_usd === null ? "null" : afterCycle.api_cost_dev_usd} · ${cardNote}\n`);
}

// AGT-167 -- THE ONE HOME FOR THE `backlog_items.status` WRITE. This block was inline in `main()`
// until this ship, which made it reachable only by running the close-out command with a `--kickoff`
// path in hand. `resettleTicket()` below needs the identical decision -> before-image ->
// read-back-PATCH sequence from a different entry door, and a second copy of it is exactly the
// drift `pattern:14`/`pattern:15` exist to stop -- so the block was LIFTED, not re-implemented, and
// `main()` now calls it like everyone else.
//
// THE ORDER IS THE SAFETY PROPERTY, unchanged: the decision row exists before the image, and the
// image exists before the cell it images moves, so one `reverse_decision()` puts the row back
// whatever failed halfway. The PATCH is read back key by key because PostgREST answers 200 with the
// OLD value when the role cannot write a column.
//
// EXACTLY ONE OF `cycleId` / `sessionName` IS SENT, refused here rather than at the 400:
// `ck_decision_attribution` on `runner_decisions` and `ck_before_image_attribution` on
// `runner_before_images` each take one attribution, never both and never neither.
export async function applySettle({
  base, key, cycleId = null, sessionName = null, ticket, row, kickoffPath, status, reasons = [],
  deferReason = null,
  log = s => process.stdout.write(s),
} = {}) {
  const hasCycle = typeof cycleId === "string" && cycleId !== "";
  const hasSession = typeof sessionName === "string" && sessionName !== "";
  if (hasCycle === hasSession) {
    fail("applySettle: exactly one of cycleId / sessionName — `ck_decision_attribution` takes one attribution, never both and never neither.");
  }
  const plan = planSettle(row, kickoffPath, status, deferReason);

  // 1 -- the decision. It exists before the image, and the image before the cell.
  const summary = `Close-out: ${ticket} settles \`${plan.patch.status}\``;
  // AGT-628 -- ONE SETTLE MINTS ONE DECISION, HOWEVER OFTEN IT RUNS. A re-run of the close-out used
  // to write a second `ticket-status` row under this identical summary -- cycle 828a6ded holds two
  // (`aeb2829b`, `ccd28863`), one per re-run -- and every one of them minted another reversal handle
  // for the trigger above to append. THE IDEMPOTENCE KEY IS THIS SUMMARY UNDER THIS ATTRIBUTION,
  // NEVER THE TICKET: the summary carries the status, so a `--resettle` to a different status is a
  // different settle and still mints, which is right -- it is a decision nobody has recorded yet.
  // AND A REUSE IMAGES NOTHING (see step 2 below): on a re-run `row` is the ALREADY-SETTLED row, so a
  // second image would record `delivered` as the prior value and hand `reverse_decision()` a restore
  // to the state it is supposed to undo.
  const attr = hasCycle ? `cycle_id=eq.${cycleId}` : `session_name=eq.${encodeURIComponent(sessionName)}`;
  const census = await rest(base, key, `runner_decisions?select=id,summary,decided_at&kind=eq.ticket-status&backlog_id=eq.${encodeURIComponent(ticket)}&${attr}`, {}, "settle census");
  if (!Array.isArray(census)) fail("settle census: non-array read -- refusing to mint off a census that was not read.");
  const already = census.find(d => d.summary === summary) ?? null;
  // AGT-582 -- ONE CLAUSE, spliced in only when the deferral is actually being written, so the
  // `ticket-status` decision row says WHICH branch of the `partial` rule moved the two extra cells.
  // A `reverse_decision()` reader who finds `defer_status` on the image needs the condition in
  // words, not just the cell.
  const deferClause = plan.patch.defer_status
    ? ` Branch (c) of the \`partial\` rule (\`docs/runbooks/runner-cycle.md:2402\`): this remainder is not buildable for a non-ticket reason, so the settle also writes \`defer_status\` = \`yes\` and \`defer_reason\` = ${JSON.stringify(plan.patch.defer_reason)}, which takes the row out of the pick until the condition clears. AGT-582.`
    : "";
  const reasoning =
    `settle-ship.js read ${kickoffPath} and the undecided \`gated_before_build\` cards, and decided \`${plan.patch.status}\`: ` +
    `${(Array.isArray(reasons) ? reasons : []).join("; ")}. The verdict is not an input — a \`delivered\` on a record naming unbuilt work is a bug, never an override. ` +
    `Writing status, \`design_status\` NULL (a spent kickoff stops advertising a built design) and \`kickoff_link\` = this kickoff (\`ship_handoff_census\` reads it).${deferClause} SES-385 slice 2. pattern:0`;

  const decision = already ? already.id : await rest(base, key, "rpc/record_decision", {
    method: "POST",
    body: JSON.stringify({
      p_cycle_id: hasCycle ? cycleId : null,
      p_session_name: hasSession ? sessionName : null,
      p_kind: "ticket-status",
      p_backlog_id: ticket,
      p_summary: summary,
      p_reasoning: reasoning,
      p_ladder_work_class: null,
    }),
  }, "record_decision");
  if (typeof decision !== "string" || decision.length !== 36) {
    fail(`record_decision: returned ${JSON.stringify(decision)}, which is not a decision id`);
  }
  const where = step => `${step} (decision ${decision})`;

  // 2 -- the FULL row imaged, before a single cell moves. `row` is already a select=* read.
  if (already) {
    log(`  reused: decision ${already.id} (decided ${already.decided_at}) already records this settle — no second decision and no second before-image (AGT-628)\n`);
  } else {
  await rest(base, key, "runner_before_images", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify([{
      cycle_id: hasCycle ? cycleId : null,
      session_name: hasSession ? sessionName : null,
      table_name: "backlog_items",
      pk_value: row.id,
      row_data: row,
      decision_id: decision,
    }]),
  }, where("image row"));
  }

  // 3 -- the PATCH, READ BACK key by key. A PATCH PostgREST accepted and silently did not apply
  // answers 200 with the old value, so the representation is compared rather than trusted.
  const back = await rest(base, key, `backlog_items?id=eq.${row.id}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(plan.patch),
  }, where("patch"));
  const after = Array.isArray(back) ? back[0] : null;
  if (!after) fail(`${where("patch")}: the PATCH returned no row`);
  for (const k of Object.keys(plan.patch)) {
    const got = after[k];
    const want = plan.patch[k];
    if (String(got ?? null) !== String(want ?? null)) {
      fail(`${where("patch")}: ${k} read ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
    }
  }

  // AGT-582 -- A DEFERRAL THAT LEAVES A QUEUE NUMBER BEHIND IS STILL PICKABLE, so the cell and its
  // consequence ship together (pattern:15): `recompute_backlog_queue()` is what turns
  // `defer_status = 'yes'` into the NULL queue `ses-305-deferred-never-picked.test.mjs` arm (1)
  // reads, and the pick reads the QUEUE, never the flag. NON-FATAL BY CONSTRUCTION, step 6's shape:
  // settling the ticket is this script's primary job and a recompute that could not run must not
  // take it down -- it SAYS SO on stdout and the row keeps its number until the next recompute.
  if (plan.patch.defer_status) {
    try {
      await rest(base, key, "rpc/recompute_backlog_queue", { method: "POST", body: JSON.stringify({}) }, where("recompute queue"));
      const qrows = await rest(base, key, `backlog_items?select=queue&id=eq.${row.id}`, {}, where("queue read-back"));
      const queue = Array.isArray(qrows) && qrows[0] ? qrows[0].queue : undefined;
      log(`  deferred: defer_status yes · recompute_backlog_queue() ran · ${ticket} queue ${queue === null ? "null" : JSON.stringify(queue)}\n`);
      if (queue !== null) {
        log(`  WARN: ${ticket} is deferred and still carries queue ${JSON.stringify(queue)} — it stays pickable, and tests/regression/ses-305-deferred-never-picked.test.mjs arm (1) reads that red. Run \`SELECT public.recompute_backlog_queue();\` and re-read the row.\n`);
      }
    } catch (e) {
      log(`  deferred: recompute NOT RUN — ${e && e.message ? e.message : e}. ${ticket} keeps its queue number, so tests/regression/ses-305-deferred-never-picked.test.mjs arm (1) reads it red until \`SELECT public.recompute_backlog_queue();\` is run.\n`);
    }
  }

  log(`  applied: decision ${decision}, 1 before-image, ${ticket} now \`${after.status}\` · design_status ${JSON.stringify(after.design_status)} · kickoff_link ${JSON.stringify(after.kickoff_link)}\n`);

  return { decision, plan, after };
}

// AGT-595 -- THE CARD THE REFUSAL FILES, in `applySettle()`'s order and for `applySettle()`'s
// reason: the decision row exists before the image, and the image before the row it images, so one
// id names the whole sequence whatever failed halfway.
//
// THE IMAGE CARRIES `row_data` NULL BECAUSE THE CARD IS AN INSERT -- there was no prior row to
// image -- AND IT IS A RECORD, NOT A ONE-COMMAND UNDO. Measured from `reverse_decision()` at this
// ship rather than assumed: `runner_items` is in its allowlist, but its GUARD B refuses a
// `gated_before_build` card specifically, which is what keeps runner-cycle.md's "the evidence a
// review happened cannot be erased" (`SES-312`'s succession key) true. So the image states that the
// row did not exist before this decision; it does not hand anyone a delete. Same honesty as
// `writeCost()`'s note about `runner_cycles` above.
//
// `pk_value` IS THE MINTED UUID, NEVER THE `display_ref` (`SES-373`): `reverse_decision()`
// addresses a row by its primary key and refuses one it cannot cast to a uuid, so a `display_ref`
// image could never be reversed at all. `runner_items.id` defaults to `gen_random_uuid()` and
// accepts a client-supplied uuid, which is what lets the image name the row before it exists.
//
// IT RUNS AFTER THE STATUS WRITE, like `writeCost()` and for the same reason: settling the ticket
// is this script's primary job, and a card write that failed must not take the status with it.
export async function fileNoVerdictCard({
  base, key, cycleId = null, ticket, card, log = s => process.stdout.write(s),
} = {}) {
  if (typeof cycleId !== "string" || cycleId === "") {
    fail("fileNoVerdictCard: --cycle-id is the attribution on both writes — `ck_decision_attribution` and `ck_before_image_attribution` each take exactly one, and this script is always a cycle.");
  }
  if (!card || typeof card !== "object") {
    fail("fileNoVerdictCard: planNoVerdict() decides the card; this function only writes the one it was handed.");
  }
  const id = crypto.randomUUID();

  // 1 -- the decision, before the image and before the row.
  const decision = await rest(base, key, "rpc/record_decision", {
    method: "POST",
    body: JSON.stringify({
      p_cycle_id: cycleId,
      p_session_name: null,
      p_kind: "gate",
      p_backlog_id: ticket,
      p_summary: `Close-out: ${ticket} settles \`partial\` and files a \`gated_before_build\` card — no verdict graded this delivery`,
      p_reasoning:
        `${card.value_case} The card is \`gated_before_build\` because \`runner_items_kind_check\` admits only that kind and \`ship\`, ` +
        "and build-briefing.mjs §6 is the one surface that renders it — a new kind would file a card John never sees. AGT-595. pattern:17",
      p_ladder_work_class: null,
    }),
  }, "record_decision (no-verdict card)");
  if (typeof decision !== "string" || decision.length !== 36) {
    fail(`record_decision (no-verdict card): returned ${JSON.stringify(decision)}, which is not a decision id`);
  }

  // 2 -- the image: this row did not exist. See the header on why that is a record, not a delete.
  await rest(base, key, "runner_before_images", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify([{
      cycle_id: cycleId,
      session_name: null,
      table_name: "runner_items",
      pk_value: id,
      row_data: null,
      decision_id: decision,
    }]),
  }, `image card (decision ${decision})`);

  // 3 -- the card, READ BACK. An INSERT PostgREST accepted but did not apply answers without the
  // row, and a logged card id nobody can open is the false green this read-back exists to stop.
  const back = await rest(base, key, "runner_items", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify([{ ...card, id, cycle_id: cycleId }]),
  }, `file card (decision ${decision})`);
  const filed = Array.isArray(back) ? back[0] : null;
  if (!filed || filed.id !== id) {
    fail(`file card (decision ${decision}): the INSERT returned ${JSON.stringify(filed ? filed.id : null)}, expected ${id}`);
  }

  log(`  card filed: ${filed.id} \`${filed.kind}\` on ${ticket}, decision ${decision}, 1 before-image (row_data null — the row did not exist)\n`);
  return { decision, id: filed.id, card: filed };
}

// AGT-167 -- `--resettle`: NOTHING RE-SETTLED A ROW WHEN ITS CARD WAS RULED, AND THIS IS THAT WRITE.
//
// THE DEFECT, measured this cycle rather than recalled. One script, one kickoff, one ticket, one
// cycle, 23 minutes apart, opposite answers, and the only input that moved was the card census:
// `runner_decisions 0555f4f6` (12:08:05Z) settled `AGT-167` `delivered` -- "no open card" -- three
// minutes before `runner_items e221020c` was filed against it; the same script re-run by hand at
// 12:31:39Z (`1d6a2bb4`) settled it `partial`. It sat `delivered` under an open card for 23 minutes,
// out of the pick path (`scripts/ticket-owner.js:227` reads `["open","partial"]`). The card was then
// stamped `rework` at 13:00:24Z and `public.apply_gate_rulings()` section 3b, read live, writes
// `scope_rationale` and `design_status` for that ruling and NEVER `status` -- only `retired` moves a
// status. `updated_at` moved; `status` did not. Detection already existed and could not write:
// `ticket-owner.js` check 12 re-derives the same answer with the same exported `decideStatus()` and
// is `judgment` with no `fix`.
//
// ONE DIRECTION, AND IT IS THE LOAD-BEARING CONSTRAINT. This acts only on `RESETTLE_FROM`
// (`delivered`); every other status prints and returns having written nothing. `partial -> delivered`
// is the move that needs a done-predicate nothing here owns, and writing it on a guess would push a
// row OUT of the pick path -- the exact harm the ticket exists to undo.
//
// THE KICKOFF COMES FROM THE ROW, NEVER THE COMMAND LINE. The status is read from the document the
// row itself links, so `--kickoff` is refused beside `--resettle`: a re-settle that let the operator
// hand in a different document would be deciding against a record the board does not hold. A NULL or
// unopenable `kickoff_link` is an HONEST ABSENCE -- it throws (exit 2 at the CLI) and writes nothing,
// rather than settling a status from a document nobody could read.
//
// THE CENSUS HAS NO `decided_at` FILTER, which is the whole difference from `main()`'s read. `main()`
// asks "is a card still open?" and a stamped card correctly drops out of that question. This asks
// BOTH questions of the same rows: `gatedOpen` = `decided_at` is NULL (trigger 3), `gateReworked` =
// `decision` is `rework` (trigger 5). `k_stamp` maps `needs-desktop` onto the `rework` stamp too, so
// the one word covers both rulings.
export async function resettleTicket({
  base, key, ticket, cycleId = null, sessionName = null, apply = false,
  log = s => process.stdout.write(s),
} = {}) {
  if (typeof ticket !== "string" || ticket.trim() === "") {
    fail("resettle: --ticket=<ID> is required — a re-settle acts on exactly one ticket.");
  }
  const rows = await rest(base, key, `backlog_items?backlog_id=eq.${encodeURIComponent(ticket)}&select=*`, {}, "resettle read row");
  if (!Array.isArray(rows) || rows.length !== 1) {
    fail(`resettle read row: ${ticket} matched ${Array.isArray(rows) ? rows.length : 0} rows — one is the only number that can be re-settled.`);
  }
  const row = rows[0];

  if (!canResettle(row)) {
    log(`settle-ship --resettle: ${ticket} reads \`${row.status}\` — no change. ONE DIRECTION: only \`${RESETTLE_FROM}\` is re-settled here.\n`);
    return { ticket, from: row.status, to: row.status, changed: false, decision: null, note: `reads \`${row.status}\`, not \`${RESETTLE_FROM}\`` };
  }

  const link = typeof row.kickoff_link === "string" ? row.kickoff_link.trim() : "";
  if (link === "") {
    fail(`resettle: ${ticket} carries no \`kickoff_link\` — the status is read from the document, so an absent one is an honest absence and nothing is written.`);
  }
  const abs = path.isAbsolute(link) ? link : path.join(ROOT, link);
  let kickoffText;
  try {
    kickoffText = fs.readFileSync(abs, "utf8");
  } catch (e) {
    fail(`resettle: ${ticket}'s kickoff_link ${link} could not be read: ${e.message} — nothing is written.`);
  }

  const cards = await rest(base, key,
    `runner_items?select=id,kind,decision,decided_at,backlog_id&kind=eq.gated_before_build&backlog_id=eq.${encodeURIComponent(ticket)}&limit=10000`,
    {}, "resettle read cards");
  if (!Array.isArray(cards)) {
    fail("resettle read cards: the card census came back non-array — refusing to decide a status on a census that was not read.");
  }
  const gatedOpen = cards.some(c => c.decided_at === null || c.decided_at === undefined);
  const gateReworked = cards.some(c => c.decision === "rework");

  const decided = decideStatus({ kickoffText, ticketId: ticket, gatedOpen, gateReworked });

  log(`settle-ship --resettle: ${ticket} — ${row.status} → ${decided.status}\n`);
  log(`  kickoff (from the row) ${link}\n`);
  log(`  gated_before_build cards on this ticket: ${cards.length}\n`);
  log(`  open gated_before_build card: ${gatedOpen ? "yes" : "no"}\n`);
  log(`  card ruled rework: ${gateReworked ? "yes" : "no"}\n`);
  for (const r of decided.reasons) log(`  · ${r}\n`);

  if (decided.status === row.status) {
    log(`  no change — the record still settles \`${row.status}\`; nothing was written.\n`);
    return { ticket, from: row.status, to: row.status, changed: false, decision: null, note: "the record still settles the same way" };
  }
  if (!apply) {
    log("  (no --apply; nothing was written)\n");
    return { ticket, from: row.status, to: decided.status, changed: false, decision: null, note: "plan only — no --apply" };
  }

  // `kickoffPath` is the row's OWN link, so `planSettle()` writes `kickoff_link` back unchanged.
  const { decision } = await applySettle({
    base, key, cycleId, sessionName, ticket, row,
    kickoffPath: link, status: decided.status, reasons: decided.reasons, log,
  });
  return { ticket, from: row.status, to: decided.status, changed: true, decision, note: "re-settled" };
}

// AGT-454 -- the write half. One GET, one RPC per planned row, and NOTHING on the `partial` side.
//
// IT RUNS AFTER THE STATUS WRITE AND AFTER THE COST WRITE, on purpose and in that order: settling
// the ticket is this script's primary job (`applySettle()`), and a directive close that failed must
// never take the status or the ledger figure with it.
//
// CLOSED STAYS CLOSED (SES-129). `close_directive()` is itself idempotent -- a row already `done`
// WITH an outcome comes back untouched carrying `already_closed = true` -- and the plan above
// filters those rows out before the RPC is ever reached. Both guards are kept: the plan is what
// makes a second settle cost ZERO calls, and `already_closed` is what keeps a row that closed
// between the GET and the POST from having its verdict overwritten. Neither one reopens anything;
// this file has no path that moves a directive OFF `done`.
export async function closeDirectives({
  base, key, cycleId, ticket, row, status, kickoffPath, log = s => process.stdout.write(s),
} = {}) {
  if (status !== DIRECTIVE_CLOSES_AT) {
    log(`  directives: not read — ${ticket} settles \`${status}\`, and only \`${DIRECTIVE_CLOSES_AT}\` closes a directive\n`);
    return [];
  }
  if (typeof cycleId !== "string" || cycleId === "") {
    log("  directives: not read — no --cycle-id, and `close_directive()` images the row against the cycle that closed it\n");
    return [];
  }
  if (!row || typeof row.id !== "string" || row.id === "") {
    log("  directives: not read — the ticket row carries no id to match `ticket_ref` against\n");
    return [];
  }

  const rows = await rest(base, key,
    `runner_directives?select=id,type,status,outcome,ticket_ref&ticket_ref=eq.${encodeURIComponent(row.id)}&limit=100`,
    {}, "read directives");
  if (!Array.isArray(rows)) fail("read directives: the runner_directives read came back non-array — refusing to close a directive on a set that was not read.");

  const plans = planDirectiveClose({ directives: rows, ticket, ticketRowId: row.id, status, kickoffPath });
  if (plans.length === 0) {
    log(`  directives: none open (${rows.length} row(s) link \`ticket_ref\` = ${row.id})\n`);
    return [];
  }

  const closed = [];
  for (const plan of plans) {
    const answer = await rest(base, key, "rpc/close_directive", {
      method: "POST",
      body: JSON.stringify({
        p_cycle: cycleId,
        p_directive: plan.id,
        p_outcome: plan.outcome,
        p_note: plan.note,
      }),
    }, `close_directive ${plan.id}`);
    const back = Array.isArray(answer) ? answer[0] : answer;
    const already = Boolean(back && back.already_closed);
    log(`  directive ${String(plan.id).slice(0, 8)}: ${already ? "already closed, untouched" : "closed shipped"}\n`);
    closed.push({ id: plan.id, already_closed: already, outcome: back ? back.outcome ?? null : null });
  }
  return closed;
}

async function main() {
  const argv = process.argv.slice(2);
  for (const a of argv) {
    const name = a.startsWith("--") ? a.slice(2).split("=")[0] : a;
    if (!a.startsWith("--") || !ALLOWED_FLAGS.has(name)) {
      fail(`unknown flag ${a} — this script takes --ticket=<ID>, --kickoff=<path>, --cycle-id=<uuid>, --remainder=<text>, --defer-reason=<condition>, --resettle, --ship, --release, --builder=<path|none>, --may-push and --apply.`);
    }
  }

  const ticket = arg(argv, "ticket");
  const kickoffArg = arg(argv, "kickoff");
  const cycleId = arg(argv, "cycle-id");
  const remainderArg = arg(argv, "remainder");
  const applyArg = arg(argv, "apply");
  const resettleArg = arg(argv, "resettle");
  const shipArg = arg(argv, "ship");
  const releaseArg = arg(argv, "release");
  // AGT-582 -- branch (c) is DECLARED, never read out of prose. A bare `--defer-reason` (no `=`)
  // reads `true`, which is not a condition, so it falls to `null` and nothing is deferred; the
  // trim in `planSettle()` does the same for `--defer-reason=""`.
  const deferReasonArg = arg(argv, "defer-reason");
  const deferReason = typeof deferReasonArg === "string" ? deferReasonArg : null;

  // AGT-591 -- THE FIFTH DOOR: the ship point's gate, chained ahead of the push. No ticket, no
  // credentials, no read but the file: exit 0 lets the `&&` chain reach `git push`, exit 2 stops it.
  if (arg(argv, "may-push") !== undefined) {
    const refusal = pushRefusal(readBuilderReturn(loadBuilder(arg(argv, "builder"))));
    if (refusal) fail(`--may-push refused: ${refusal}`);
    process.stdout.write("settle-ship: push allowed — no Builder return of `blocked` on this cycle\n");
    process.exit(0);
  }

  if (typeof ticket !== "string" || ticket === "") fail("--ticket=<ID> is required — this script settles exactly one ticket.");

  // AGT-506 -- THE THIRD DOOR, and the one the runbook's step 7 SQL block now points at. It takes
  // no `--kickoff`: the ship decision is keyed by (cycle, ticket) and reads the ticket's SETTLED
  // status off the board, so a kickoff path handed in here would invite a reader to think this door
  // re-decides the status. It does not -- it records a handle for a status the first door already
  // wrote. `--resettle` is refused for the mirror reason: that door moves a row OFF `delivered`,
  // and recording a ship decision for a delivery in the same breath as un-delivering it is two
  // answers to one question. Both refusals raise before any read.
  if (shipArg !== undefined) {
    if (kickoffArg !== undefined) {
      fail("--kickoff is refused beside --ship — the ship decision is keyed by (cycle, ticket) and reads the status the close-out already wrote; it never re-decides it from a document.");
    }
    if (resettleArg !== undefined) {
      fail("--resettle is refused beside --ship — one moves the row OFF `delivered` and the other records the handle for a delivery; they are two answers to one question.");
    }
    if (typeof cycleId !== "string" || cycleId === "") {
      fail("--ship needs --cycle-id=<uuid> — the decision is keyed by (cycle, ticket) and the cycle row carries the push sha it records.");
    }
    const sbase = process.env.SUPABASE_URL;
    const skey = process.env.SUPABASE_SERVICE_KEY;
    if (!sbase) fail("SUPABASE_URL is not set — the ship decision is planned and recorded over REST.");
    if (!skey) fail("SUPABASE_SERVICE_KEY is not set — the ship decision is planned and recorded over REST.");
    const shipRows = await rest(sbase, skey,
      `backlog_items?backlog_id=eq.${encodeURIComponent(ticket)}&select=id,backlog_id,status`, {}, "ship read row");
    if (!Array.isArray(shipRows) || shipRows.length !== 1) {
      fail(`ship read row: ${ticket} matched ${Array.isArray(shipRows) ? shipRows.length : 0} rows — one is the only number whose delivery can be handed a Reverse.`);
    }
    const shipInputs = await readShipInputs({ base: sbase, key: skey, cycleId, ticket });
    const shipPlan = planShip({ status: shipRows[0].status, ticket, ...shipInputs });
    process.stdout.write(`settle-ship: ${ticket} — ship decision on cycle ${cycleId}\n`);
    process.stdout.write(`  would ${shipPlan.action} — ${shipPlan.reason}\n`);
    if (applyArg === undefined) {
      // The three non-writing actions report themselves through `recordShip()` on the dry run too,
      // so the words a reader sees here are the words `--apply` would print rather than a second
      // copy of them (pattern:14). It cannot write: only the `record` branch POSTs.
      if (shipPlan.action !== "record" && shipPlan.action !== "refuse") {
        await recordShip({ base: sbase, key: skey, plan: shipPlan });
      }
      process.stdout.write("  (no --apply; nothing was written)\n");
      process.exit(0);
    }
    // A `refuse` under `--apply` is exit 2 BEFORE the write, never a warning over one.
    if (shipPlan.action === "refuse") fail(`ship: ${shipPlan.reason}`);
    await recordShip({ base: sbase, key: skey, plan: shipPlan });
    process.exit(0);
  }

  // AGT-595 -- THE FOURTH DOOR: the claim release. It was hand-typed SQL at step 7 and nothing
  // else (`grep claimed_by scripts/settle-ship.js` read 0 on tree 7f696e5), which is AGT-506's
  // defect in a second place.
  //
  // IT IS ITS OWN DOOR AND NOT A TAIL OF THE ORDINARY SETTLE, DELIBERATELY. The settle runs
  // BEFORE the push and the release must happen AFTER it (`SES-106`, John's
  // `q-claim-release-order`), so folding it into the close-out would free the ticket one step
  // early on every cycle -- the exact ordering bug the rule exists to prevent. The three flag
  // refusals below keep the doors apart; `--ship` is matched first, so that one is this door's
  // second line of defence rather than its reachable path.
  if (releaseArg !== undefined) {
    if (kickoffArg !== undefined) {
      fail("--kickoff is refused beside --release — a release moves the two coordination cells and reads no document; it never decides a status.");
    }
    if (shipArg !== undefined) {
      fail("--ship is refused beside --release — one records the delivery's Reverse handle and the other frees the ticket; they are two writes with two subjects.");
    }
    if (resettleArg !== undefined) {
      fail("--resettle is refused beside --release — one moves the row OFF `delivered` and the other frees the claim; run them in one breath and a reader cannot tell which write they are looking at.");
    }
    if (typeof cycleId !== "string" || cycleId === "") {
      fail("--release needs --cycle-id=<uuid> — the release is holder-guarded, so without the cycle id there is nothing to guard it with and it could clear a successor's claim.");
    }
    const lbase = process.env.SUPABASE_URL;
    const lkey = process.env.SUPABASE_SERVICE_KEY;
    if (!lbase) fail("SUPABASE_URL is not set — the claim is read and cleared over REST.");
    if (!lkey) fail("SUPABASE_SERVICE_KEY is not set — the claim is read and cleared over REST.");
    const claimRows = await rest(lbase, lkey,
      `backlog_items?backlog_id=eq.${encodeURIComponent(ticket)}&select=id,backlog_id,status,claimed_by,claimed_at`,
      {}, "release read row");
    if (!Array.isArray(claimRows) || claimRows.length !== 1) {
      fail(`release read row: ${ticket} matched ${Array.isArray(claimRows) ? claimRows.length : 0} rows — one is the only number whose claim can be released.`);
    }
    const claimRow = claimRows[0];
    const relPlan = planRelease(claimRow, cycleId);
    process.stdout.write(`settle-ship: ${ticket} — claim release on cycle ${cycleId}\n`);
    process.stdout.write(`  would ${relPlan.action} — ${relPlan.reason}\n`);
    if (applyArg === undefined) {
      process.stdout.write("  (no --apply; nothing was written)\n");
      process.exit(0);
    }
    // ONLY `release` WRITES. A `none` is the correct and final answer for a ticket this cycle does
    // not hold, so it exits 0 having reported itself -- never exit 2, which would turn another
    // cycle's legitimate claim into a failed close-out.
    if (relPlan.action === "release") {
      const relDecision = await rest(lbase, lkey, "rpc/record_decision", {
        method: "POST",
        body: JSON.stringify({
          p_cycle_id: cycleId,
          p_session_name: null,
          p_kind: "concurrency",
          p_backlog_id: ticket,
          p_summary: `Close-out: ${ticket}'s claim released by this cycle`,
          p_reasoning:
            `${relPlan.reason}. Holder-guarded in the PATCH predicate as well as the plan, and with NO \`updated_at\` ` +
            "(`SES-316`) — a release that stamped it would make the decisions this cycle recorded un-restorable one " +
            "statement after its own push. AGT-595. pattern:9",
          p_ladder_work_class: null,
        }),
      }, "record_decision (release)");
      if (typeof relDecision !== "string" || relDecision.length !== 36) {
        fail(`record_decision (release): returned ${JSON.stringify(relDecision)}, which is not a decision id`);
      }
      // The image is SCOPED to the cells this write moves, and that is a reasoned exception to this
      // file's `select=*` rule at the top: a release touches `claimed_by` / `claimed_at` only, and a
      // full-row image would make a Reverse OF THE RELEASE rewrite every cell of the ticket,
      // including a status a later decision had properly moved.
      await rest(lbase, lkey, "runner_before_images", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify([{
          cycle_id: cycleId,
          session_name: null,
          table_name: "backlog_items",
          pk_value: claimRow.id,
          row_data: claimRow,
          decision_id: relDecision,
        }]),
      }, `image claim (decision ${relDecision})`);
      const relBack = await rest(lbase, lkey,
        `backlog_items?id=eq.${claimRow.id}&claimed_by=eq.${encodeURIComponent(cycleId)}`, {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(relPlan.patch),
        }, `release patch (decision ${relDecision})`);
      const relAfter = Array.isArray(relBack) ? relBack[0] : null;
      if (!relAfter) {
        fail(`release patch (decision ${relDecision}): 0 rows — the claim was re-taken between the read and the write, so the guard held. Leave the new holder alone.`);
      }
      for (const k of Object.keys(relPlan.patch)) {
        if (relAfter[k] !== null) {
          fail(`release patch (decision ${relDecision}): ${k} read ${JSON.stringify(relAfter[k])}, expected null`);
        }
      }
      process.stdout.write(`  released: decision ${relDecision}, 1 before-image, ${ticket} \`claimed_by\` and \`claimed_at\` now NULL\n`);
    }
    process.exit(0);
  }

  // AGT-167 -- THE SECOND DOOR, and it takes no `--kickoff`. A re-settle reads the document the ROW
  // links, so a path handed in on the command line would decide a status against a record the board
  // does not hold; the two flags are refused together rather than one quietly winning.
  if (resettleArg !== undefined) {
    if (kickoffArg !== undefined) {
      fail("--kickoff is refused beside --resettle — a re-settle reads the row's OWN `kickoff_link`, never a path handed in on the command line.");
    }
    if (applyArg !== undefined && (typeof cycleId !== "string" || cycleId === "")) {
      fail("--apply needs --cycle-id=<uuid> — every write is attributed to the cycle that made it.");
    }
    const rbase = process.env.SUPABASE_URL;
    const rkey = process.env.SUPABASE_SERVICE_KEY;
    if (!rbase) fail("SUPABASE_URL is not set — the ticket row is read over REST.");
    if (!rkey) fail("SUPABASE_SERVICE_KEY is not set — the ticket row is read over REST.");
    await resettleTicket({
      base: rbase, key: rkey, ticket,
      cycleId: typeof cycleId === "string" && cycleId !== "" ? cycleId : null,
      sessionName: null,
      apply: applyArg !== undefined,
    });
    process.exit(0);
  }

  if (typeof kickoffArg !== "string" || kickoffArg === "") fail("--kickoff=<path> is required — the kickoff's own words decide the status, and its path is the link this write sets.");
  // The attribution constraint (`ck_decision_attribution`) takes exactly one of cycle_id /
  // session_name and this script is always a cycle. Refusing here beats a 400 after the read.
  if (applyArg !== undefined && (typeof cycleId !== "string" || cycleId === "")) {
    fail("--apply needs --cycle-id=<uuid> — every write is attributed to the cycle that made it.");
  }
  const builderAnswer = loadBuilder(arg(argv, "builder"));
  const remainder = typeof remainderArg === "string" ? remainderArg : null;

  const kickoffAbs = path.isAbsolute(kickoffArg) ? kickoffArg : path.join(ROOT, kickoffArg);
  let kickoffText;
  try {
    kickoffText = fs.readFileSync(kickoffAbs, "utf8");
  } catch (e) {
    fail(`could not read the kickoff at ${kickoffArg}: ${e.message} — the status is read from the document, so a missing one is never settled as \`delivered\`.`);
  }

  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!base) fail("SUPABASE_URL is not set — the ticket row is read over REST.");
  if (!key) fail("SUPABASE_SERVICE_KEY is not set — the ticket row is read over REST.");
  const owed = builderAnswer && typeof cycleId === "string" && cycleId ? await owedFor(cycleId) : [];
  if (owed.length) fail(`refused — the Builder's return owes ${owed.join("; ")}; run scripts/builder-return.js first (AGT-599).`);

  // AGT-718 -- A FINDING THIS KICKOFF HANDED OVER HAS TO HAVE REACHED THE TABLE. The grader lives
  // in scripts/check-findings-intake.js, which already pins the single filing path, so this file
  // holds the exit code and not a second copy of the rule (pattern:14). It reads the ids THIS
  // kickoff named against THIS cycle's `audit_findings` rows -- never the table at large, which is
  // what makes it a check on the change and not on the live world (pattern:162).
  //
  // DECIDED HERE, ABOVE THE TICKET READ, AND TAKEN ON THE DRY RUN EXACTLY AS UNDER `--apply` -- the
  // same position AGT-595's refusal takes and for the same reason: a refusal decided after the
  // write is a report, not a gate, and a dry run that printed a plan the write would refuse teaches
  // the operator the wrong thing. Nothing has been written when it fires.
  //
  // INERT UNTIL A KICKOFF DECLARES A BLOCK. `gradeHanded()` returns `ok: true` without a query when
  // the document hands nothing over, so every legacy kickoff settles exactly as it does today; a
  // fail-closed settle that refused them all would be a new way for every old cycle to die at
  // close-out. `ok: null` (a block with no `--cycle-id`) is ungraded, never a refusal (§19v).
  const handed = await gradeHanded({
    kickoffText, cycleId: typeof cycleId === "string" && cycleId ? cycleId : null,
    get: q => rest(base, key, q, {}, "read handed findings"),
  });
  process.stdout.write(`  handed findings: ${handedLine(handed)}\n`);
  if (handed.ok === false) fail(handed.refusal);

  const rows = await rest(base, key, `backlog_items?backlog_id=eq.${encodeURIComponent(ticket)}&select=*`, {}, "read row");
  if (!Array.isArray(rows) || rows.length !== 1) {
    fail(`read row: ${ticket} matched ${Array.isArray(rows) ? rows.length : 0} rows — one is the only number that can be settled.`);
  }
  const row = rows[0];

  const cards = await rest(base, key,
    "runner_items?select=backlog_id,kind,decided_at&kind=eq.gated_before_build&decided_at=is.null&limit=10000", {}, "read cards");
  if (!Array.isArray(cards)) fail("read cards: the undecided-card read came back non-array — refusing to decide a status on a board that was not read.");
  const gatedOpen = cards.some(c => c.backlog_id === ticket);

  // AGT-128 -- the `--ticket` value read at :404, so trigger 2 knows which ticket the STOP LINE
  // has to be talking about. Without it the reader is id-blind and settles on anyone's `partial`.
  let decided = decideStatus({ kickoffText, ticketId: ticket, gatedOpen, remainder, builder: readBuilderReturn(builderAnswer, kickoffText) });
  let plan;
  try {
    plan = planSettle(row, kickoffArg, decided.status, deferReason);
  } catch (e) {
    fail(e.message);
  }

  process.stdout.write(renderPlan({ ticket, kickoffRel: kickoffArg, row, decided, plan, gatedOpen }));

  // AGT-506 -- A `delivered` SETTLE NEEDS THE VERDICT ITS SHIP DECISION ATTACHES TO, and that is
  // the half of the ticket that DOES belong in this statement's path. The verdict is still not an
  // input to the STATUS (`decideStatus()` has no verdict parameter and keeps none): a `delivered`
  // decided off a record that names no unbuilt work stays `delivered`. What is refused is writing
  // it while the evidence the ship decision requires does not exist -- an `approve` carrying no
  // verdict row, in the ticket's own words. The refusal is decided BEFORE `applySettle()`, so the
  // decision row, the before-image and the PATCH have not happened when it fires. `partial` is
  // untouched: it records no ship decision and needs no verdict.
  //
  // AGT-595 CHANGED WHAT THE REFUSAL DOES, NOT WHEN IT IS DECIDED. It used to `fail()` here,
  // which threw over an untouched row and left the ticket `open` + `designed` with no branch in
  // the runbook to read. It now re-decides the settle as `partial` and files the card that
  // carries the ungraded delivery to John; `planNoVerdict()` holds that reasoning in full.
  // AGT-595 -- the card the refusal files, built here and written after the status write. `null`
  // on every ordinary close-out, which is the condition the two call sites below read.
  let noVerdictCard = null;
  if (decided.status === "delivered") {
    if (typeof cycleId === "string" && cycleId !== "") {
      const { verdict: settleVerdict } = await readShipInputs({ base, key, cycleId, ticket });
      process.stdout.write(settleVerdict
        ? `  verdict ${settleVerdict.id} \`${settleVerdict.verdict}\` ${settleVerdict.version} graded_sha ${settleVerdict.graded_sha}\n`
        : "  verdict (none on this cycle for this ticket)\n");
      if (!settleVerdict) {
        // The sentence lives HERE, in `main()`, ABOVE the status write -- `agt-506` asserts that
        // position by index, because a refusal decided after the write is a report, not a gate.
        // It is no longer `applyArg`-gated: the dry run must print the same answer the write
        // would take, or the operator reads a `delivered` plan the command will not write.
        const why = `a \`delivered\` settle needs the verdict its ship decision attaches to — this cycle holds no \`runner_verdicts\` row for ${ticket}, so it settles \`partial\` and a \`gated_before_build\` card carries it to John (AGT-595).`;
        const refused = planNoVerdict({ decided, row, ticket, kickoffPath: kickoffArg, why });
        decided = refused.decided;
        plan = refused.plan;
        noVerdictCard = refused.card;
        process.stdout.write(`  refused → \`${plan.patch.status}\` + one \`gated_before_build\` card: ${why}\n`);
      }
    } else {
      process.stdout.write("  verdict (not read — no --cycle-id given)\n");
    }
  }

  // AGT-176 (part c) -- the cycle's OWN cost, resolved from the log rows it wrote, printed on the
  // dry run too so `cost_usd` can be read before anything is written. `visitor_id` is the column
  // lib/request-context.js puts the cycle id in, so it is the cycle's own row set.
  // NOT-subscription, never a positive `executor` filter: an `executor` match reads 0 rows
  // platform-wide and would ship green while summing nothing. See lib/activity-log.js.
  let cost = null;
  if (typeof cycleId === "string" && cycleId !== "") {
    const logRows = await rest(base, key,
      `ai_activity_log?select=call_source,cost_usd&visitor_id=eq.${encodeURIComponent(cycleId)}`, {}, "read cost rows");
    if (!Array.isArray(logRows)) fail("read cost rows: the ai_activity_log read came back non-array — refusing to resolve a cost from a set that was not read.");
    cost = resolveCycleCost(logRows);
    process.stdout.write(`  cost_usd=${cost.usd === null ? "null" : cost.usd} cost_basis=${cost.basis}\n`);
    process.stdout.write(`  · ${logRows.length} ai_activity_log row(s) at visitor_id=${cycleId}; ${cost.billable} billable (lanes billing nothing: ${[...SUBSCRIPTION_LANES].join(", ")}), ${cost.priced} priced\n`);
  } else {
    process.stdout.write("  cost_usd=(not read) cost_basis=(no --cycle-id given)\n");
  }

  if (applyArg === undefined) {
    process.stdout.write("  (no --apply; nothing was written)\n");
    process.exit(0);
  }

  await applySettle({
    base, key, cycleId, sessionName: null, ticket, row,
    kickoffPath: kickoffArg, status: plan.patch.status, reasons: decided.reasons,
    deferReason,
  });


  // AGT-595 -- the card that carries an ungraded live change to John, written only when the
  // `delivered` refusal above fired. After the status write, for `writeCost()`'s reason.
  if (noVerdictCard) {
    await fileNoVerdictCard({ base, key, cycleId, ticket, card: noVerdictCard });
  }

  // 4 -- AGT-176 (part c): the ledger figure, its own decision and its own before-images, in the same
  // decision -> image -> read-back-PATCH order as the status write above. It runs AFTER the status
  // write on purpose: settling the ticket is this script's primary job, and a cost write that failed
  // must not take the status with it.
  if (cost) await writeCost({ base, key, cycleId, cost });

  // 5 -- AGT-454: John's directive closes with the ticket that carried it. `delivered` only.
  await closeDirectives({ base, key, cycleId, ticket, row, status: plan.patch.status, kickoffPath: kickoffArg });

  // 6 -- AGT-459: the stale ship cards close as receipts. NON-FATAL BY CONSTRUCTION, and that is
  // the whole reason it is wrapped here rather than left to throw: v7.0.889's version of this
  // sweep was called fatally and a housekeeping failure could take the close-out's exit code --
  // and with it the settle this script exists to make -- down with it. A sweep that cannot run
  // SAYS SO on stdout and the cycle carries on; the cards stay undecided until the next settle.
  try {
    const swept = await retireStaleShipCards({ base, key, cycleId, apply: true });
    if (swept.skipped) console.log(`  ship cards: ${swept.skipped}`);
    console.log(`  ship cards: stale ${swept.stale}, retired ${swept.retired}, decision ${swept.decision ?? "none"}`);
  } catch (e) {
    console.log(`  ship cards: sweep NOT RUN — ${e && e.message ? e.message : e}`);
  }

  process.exit(0);
}

// SES-176's contract: importing this module for its exports must never run the CLI.
// AGT-167: `fail()` throws now (see its header), so the exit code it used to take itself is taken
// HERE -- exit 2 for a refusal this script recognises, exit 1 with a stack for one it does not.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch(e => {
    if (e instanceof SettleShipError) {
      process.stderr.write(`settle-ship: ${e.message}\n`);
      process.exit(2);
    }
    process.stderr.write(`settle-ship: ${e.stack || e.message}\n`);
    process.exit(1);
  });
}
