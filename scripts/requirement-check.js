#!/usr/bin/env node
// DeepBench v7.0.1064 | scripts/requirement-check.js | AGT-331 -- a .json --out receives the --json envelope, the prompt beside it; a prompt passed as --context is named.
// DeepBench v7.0.1020 | scripts/requirement-check.js | AGT-666 -- `--prepare-list --new-only`: the list door keeps only the tickets `public.victoria_new_waiting()` names for THIS slug (John, decision 572d2b06: she grades new waiting tickets; the window lives in that function, never here). Read once over `rpc/victoria_new_waiting`; `newOnlyFilter()` (pure, exported, also used by ticket-validation.js) is the whole filter. On an executing project's list the flag is a usage refusal (exit 2) -- the arm is waiting lists only; nothing left after the filter is exit 1. Without the flag the door is unchanged.
// DeepBench v7.0.982 | scripts/requirement-check.js | AGT-521 -- both doors carry the charters: --prepare reads victoria_charter_state() too (decision 17).
// DeepBench v7.0.973 | scripts/requirement-check.js | AGT-615 -- A RUNNING PROJECT'S LIST OFFERS ONLY UNGRADED TICKETS. John 2026-11-06 (decision 58934bfb): "why would victoria grade a ticket already graded? that was supposed to already be in her list of not to do". `listOffer()` (pure, exported) is the whole offer rule: `--rescore` offers every ticket (AGT-431); an executing project's list offers only ungraded tickets with a standing validation (a graded one is already home -- no move, no re-grade -- so a turn on it bought only a `hold`; tooling offered 29 for 1-3 ungraded); a waiting list is unchanged. `LIST_EXECUTING_NOTE` drops its `hold` clause.
// DeepBench v7.0.971 | scripts/requirement-check.js | AGT-613 -- A RUNNING PROJECT'S LIST IS GRADED IN PLACE. John's rule (decision 087d79ae, 2026-11-06): she grades in the active projects too, not only in the staging area. `prepareList()` reads the list project's `status` and the context carries `list_executing` (plus `list_note`, the constant `LIST_EXECUTING_NOTE`, only when true); the OFFER is unchanged (a graded 3+ ticket there is still offered and answered `hold`), so AGT-487 and AGT-431 read the list as before. `validateListVerdict()` V9: on an executing project's list a `move` is refused and a placement `home` (any answer that is not a park) is refused -- the ticket is already home, so a grade is a `pass` with home null; a `no-fit` must name where it waits (a parked home or a new project), because a stamp alone would leave it ungraded inside a running project, which is the stall AGT-608/609/610 sat in. V6's parent-home rule does not apply on such a list (the ticket is not leaving). Parks (P1-P5) are unchanged, so a 0 may still be parked out of a running project as `RESCORE_NOTE` already says.
// DeepBench v7.0.937 | scripts/requirement-check.js | AGT-431 -- THE RE-SCORE DOOR, AND THE ORDER JOHN JUDGES. `--prepare-list --rescore` is a MODE of the list door, not a second one (pattern:17): John's ruling `e9b5bfc5` reopened every grade on the executing projects, which is requirement d.13's own reopening condition, so the mode offers every open/partial ticket (nothing held back for carrying a grade) and hands each proposal `graded: false` plus `rescore_note` -- `validateListVerdict()`'s V2 then accepts the `pass` the run exists to collect and V3 still refuses a `move` on it. NOT ONE OF HER ROWS IS TOUCHED: `grade_standing()` still names every one of them and only this one context reads false. `--rescore-report --cycle-id=<uuid>` is the second half: it re-reads the two executing projects' open/partial tickets, their standing grades and `prime_directive_queue()`'s own order, and puts the PICK'S ORDER to John as ONE yes/no `runner_questions` row (`RESCORE_QID`), its creation imaged in `runner_before_images` BEFORE the row exists so one Reverse can take it away. Live before this: all 21 open/partial tickets of `tooling` (16) and `dev-manager-capabilities` (5) were graded, `--prepare-list` offered 12 of 16 on tooling (4 held back) and `validateListVerdict()` refused a `pass` on every one of them as `already graded` (2026-11-03). pattern:10, pattern:17, pattern:152.
// DeepBench v7.0.870 | scripts/requirement-check.js | AGT-493 -- A TICKET FILED MORE THAN 14 DAYS AGO IS NOT OFFERED UNTIL A VALIDATION STANDS. prepareList() reads needs_validation() once per list and drops what it names (the architect's validate-ticket door runs first: scripts/ticket-validation.js); each proposal carries needs_validation; V8 refuses a move or a homing pass on it. Live before this: 77 + 13 graded tickets older than 14 days in the two holding lists, every one placeable by a move (2026-10-20). d.8, d.30; pattern:9, pattern:10, pattern:17.
// DeepBench v7.0.866 | scripts/requirement-check.js | AGT-490 -- A PARKED 0 NAMES WHERE IT WAITS. `prepareList()` POSTs `rpc/victoria_parked_homes` once per run and the context carries `parked_homes` (`{slug, name, status}` of every paused and planned project), so a ticket the tree calls PARKED can be scored 0 AND say where it waits -- `home` a parked slug, or `new_project` the name of a PLANNED project created for it (capture only, John turns one on). `validateListVerdict()` holds the five rules offline (P1 a 0's reason begins `PARKED (0) until `; P2 a 0's home is a parked slug while V1 is byte-unchanged above 0; P3 `new_project` only on a 0 or a `no-fit`, 3-80 characters, never beside `home`, and never a slug she was already handed; P4 a `no-fit`'s home is a parked slug; P5 a ticket John named names neither, d.10), `applyList()` sends a pass's `new_project` beside its `home`, and a `no-fit` that named a destination POSTs the writer's new `park` verdict AFTER its `fit-stamp` -- its own `placement` decision, no grade, printed as `Parked: <id> -> <target>` and counted on the counts line. Live before this: 0 tickets on the whole board read `need_score` 0 though every validator has accepted one since `v7.0.844`, AGT-383 and AGT-252 both read 1 against John's 2026-10-08 ruling, and `home` reached `placement_target()`, which admits an `executing` project and nothing else (2026-10-19). pattern:2, pattern:10, pattern:17.
// DeepBench v7.0.865 | scripts/requirement-check.js | AGT-489 -- THE MOVE DOOR. The list turn now carries `graded` and `parent_home` per proposal and answers `move` (place a graded ticket, never re-grading it) or `hold` (graded, fits, waits) beside `pass`, `not-needed` and `no-fit`: `prepareList()` reads `grade_standing()` and `parent_project_of_blockers()` ONCE per list, drops a graded ticket scoring under 3 that no parent lifts (it cannot move and must not be re-graded), and `applyList()` sends a `pass`'s `home_project` from the row's own `home` and a `move` to `apply_requirement_verdict()`, which writes it as its own `placement` decision. Live before this: `applyList` sent NO `home_project` on any pass and `prepareList` had no notion of "already graded", so `auditor-findings` offered the same 35 graded tickets every run (43 open/partial = 8 ungraded + 35 graded; `dev-mgr-findings` 201 = 6 + 195) while `countable_tickets_per_project()` read 1/0/0 (2026-10-19). pattern:2, pattern:9, pattern:14.
// DeepBench v7.0.862 | scripts/requirement-check.js | AGT-487 -- A TICKET'S OWN JOHN SOURCE IS CITABLE ON ITS OWN ROW. `--prepare-list` reads the head of the row behind each listed ticket's OWN `need_source` and hands it over as that proposal's `need_source_head` -- per proposal, read only for a ticket already carrying a source that is not already a candidate key, and NEVER appended to the shared `candidates` pool, which stays John's unreversed rulings (`CANDIDATE_FILTER`): appending it would let any ticket cite a non-ruling decision and weaken AGT-432 without John's words (pattern:166). `validateListVerdict()` then accepts a `pass` whose `need_source` IS the key the ticket already holds -- every other value must still be one of the candidates it was handed, and AGT-432's rule that a `john:` source is echoed and never replaced is byte-unchanged. Live before this: AGT-237 held `john:runner_decisions:2c38d860-...`, a `kind='scope'` decision of John's that `CANDIDATE_FILTER` never hands over, so neither the membership rule nor the echo rule could be satisfied and the whole `tooling` list was refused with no write (2026-10-12, 10-13).
// DeepBench v7.0.861 | scripts/requirement-check.js | AGT-486 -- THE LIST TURN IS TOLD WHAT THE PROJECTS ARE FOR, AND A TICKET THAT FITS NONE IS READ ONCE. `--prepare-list` calls `public.victoria_charter_state()` after the project read, so the context carries `active_charters` (the `{slug, charter}` of every `executing` project) and `charter_fingerprint` (the md5 of that array) -- no project slug and no charter text is written into this file (requirements d.5, d.17). Her answer gains a third verdict, `no-fit`: `LIST_VERDICTS`, which `validateListVerdict()` enforces in place of the writer's two, refusing a context with no charter at all and a `no-fit` that still carries a `need_source` or a `need_score`. A `no-fit` reaches ONE writer and no other -- `rpc/record_decision` of kind `fit-stamp` whose summary IS `fitStampSummary(id, fingerprint)`; no status PATCH, no before-image, nothing on the ticket moves. `--prepare-list` then drops every ticket the rpc's `stamped` names, so a ticket that fits nothing is read once instead of every run, and any charter edit moves the fingerprint, matches no stamp and offers them all again.
// DeepBench v7.0.853 | scripts/requirement-check.js | AGT-480 -- `--home` asks ONE thing: is the project executing. Victoria's move door writes victoria-placed for every non-john source, so neither accepts_findings nor the john: limb may refuse what the lock now admits.
// DeepBench v7.0.846 | scripts/requirement-check.js | AGT-450 -- a john: source homes into ANY executing project.
// DeepBench v7.0.844 | scripts/requirement-check.js | AGT-433 slice 2 -- need_score 0 = PARKED: both validators take 0-5 like apply_requirement_verdict() (v7.0.826).
// DeepBench v7.0.828 | scripts/requirement-check.js | AGT-432 -- John's rulings are candidates, a john: need_source is never replaced, the block is John's VICTORIA-PRIORITIZE prompt (directive 0078af4d).
// DeepBench v7.0.743 | scripts/requirement-check.js | AGT-309 -- `--prepare` gains `--home=<slug>`,
// the destination the manager's review routed this ticket to. The slug is checked HERE, before any
// model turn, against `projects` (`status = 'executing'` AND `accepts_findings` -- AGT-240's own
// condition, so a locked list that does not accept findings is refused by this file instead of by a
// trigger after the spend), and it travels in the task_context so `--apply` can hand it to the one
// writer as `p.home_project`. A `pass` then MOVES the ticket (the function's own UPDATE, both BEFORE
// triggers firing) and prints `Homed: <id> -> <slug>`; a `not-needed` sends no home at all, because
// nothing on the ticket moved. This file still writes no table.
//
// DeepBench v7.0.741 | scripts/requirement-check.js | AGT-281 -- THE LIST DOORS. The two doors below
// rule ONE ticket against ONE named citation, which is the right grain for a filing as it happens
// and the wrong grain for the work Victoria is actually waiting on: measured live 2026-10-02,
// `need_source` is NULL on all 84 open/partial tickets of `dev-mgr-findings` (77) and
// `auditor-findings` (7), her `ai_activity_log` rows are 0 and `runner_cycles notes like
// 'SCHEDULED-AGENT: victoria%'` is 0. One turn per ticket is 84 turns. `--prepare-list` and
// `--apply-list` are the list grain: ONE turn per list, on the sibling Intent `vc-reorganize-intent`
// (migration `agt281_reorganize_intent`, mirror docs/design/agt-281-reorganize-intent.sql), through
// the SAME assemblePrompt() the single-ticket door uses -- the intent is a MODE CONSTANT here, never
// a flag (§19b).
//
// WHAT THE LIST TURN IS GIVEN, and what it is deliberately NOT given (the Designer's calls (b) and
// (d)): every open/partial ticket of the named project's epics with its `description` cut at
// DESC_CHARS, and the candidate need sources as `{key, head}` -- the first HEAD_CHARS characters of
// each row, never the whole row, because a list turn over 277 candidate rows is a budget question
// before it is a judgment one.
// John's rulings (kind john-ruling) ARE candidates since AGT-432: a ruling is a need he stated.
//
// WHAT AN ANSWER CAN DO, AND THE TWO WRITERS IT REACHES. `validateListVerdict()` runs FIRST and
// offline, and it holds the three rules neither writer can see: every ticket of the list is ruled
// EXACTLY ONCE, no row rules a ticket the list did not carry, and a `pass` names one of the
// candidate keys it was handed (never a key it composed). A refusal exits 1 and sends NOTHING. Then
// a `pass` goes to `apply_requirement_verdict()` exactly as the single-ticket door sends one, and a
// `not-needed` takes `scripts/ticket-owner.js` step 3b -- its own `removal-proposal` decision, a
// FULL-row before-image under that decision, then `status = 'removal proposed'`. `removed` is never
// written here (SES-113): the row lands in John's waiting room and stops being in the drain, and one
// Reverse puts it back. The run's one record is a `runner_cycles` row whose `notes` is runLine().
//
// A HELD LIST IS REFUSED AT THE DOOR. `builder-found-tickets` is in HELD_LISTS, so
// `--prepare-list --project=builder-found-tickets` exits 1 before any read: a list the platform is
// still arguing about is not a list to reorganize on a schedule.
//
// DeepBench v7.0.740 | scripts/requirement-check.js | AGT-280 slice 2 -- Victoria rules whether one
// proposed ticket's cited need source SUPPORTS it, as a client of public.apply_requirement_verdict().
// Spec: docs/kickoffs/v7.0.740-AGT-280-requirement-check-caller.md sections 4 and 5.
//
// WHY THIS EXISTS -- A GATE WITH NO DOOR. Slice 1 (v7.0.729) shipped the whole database half:
// `backlog_items.need_source` / `need_score`, `runner_settings.need_source_kinds`,
// `need_source_is_traceable()`, `apply_requirement_verdict()` and the `requirement_gate` trigger
// that RAISES `check_violation` on an untraceable row into an `executing` project's epic. Measured
// live 2026-09-29 on the unchanged tree: `need_source_is_traceable(NULL)` is false,
// `runner_decisions where kind='requirement-check'` is 0, `need_score is not null` is 0, and a grep
// of `scripts/ shared/ lib/ api/ src/` for `requirement-check|apply_requirement_verdict` hit only
// slice 1's test and docs. So every `discovered` filing into a running project's list was being
// refused with NOTHING in the repo able to satisfy the gate -- 16 such filings in 14 days. This file
// is the door: the one client that reads the cited row, puts it to Victoria, and hands her answer to
// the function that owns the write.
//
// THREE DOORS, ONE VALIDATOR -- the scripts/decide-gated-card.js shape, deliberately:
//   --prepare --ticket=<ID> --source=<who:table:id> [--home=<slug>] [--out=<path>] [--json]
//       reads the ticket, the `who:table` allowlist, and -- only if the citation is TRACEABLE -- the
//       cited row itself, then assembles her prompt through the SAME assemblePrompt() the executor
//       calls and renders it with agent-prompt.js's renderAssembly(). THIS FILE BUILDS NO PROMPT
//       TEXT (§19b, one assembly path). `--intent` is never a flag here: the intent comes off
//       `capabilities.default_intent_slug`, which is the row's own answer. Exit 3 -- awaiting her
//       answer.
//   --dry-run=<answer.json> --context=<prepare.json>
//       runs validateVerdict() and prints ok or every refusal. No network at all.
//   --apply=<answer.json> --context=<prepare.json> (--cycle-id=<uuid> | --session-name=<name>)
//       runs the SAME validateVerdict() FIRST -- a refusal exits 1 and sends nothing -- then POSTs
//       rpc/apply_requirement_verdict ONCE. THE FUNCTION OWNS THE WRITE, its before-image and its
//       one decision; this file writes no table itself.
//
// EXISTENCE IS CHECKED BEFORE THE MODEL, NOT BY IT (pattern:9, pattern:10). Whether the cited row is
// there is a lookup, so `--prepare` asks `need_source_is_traceable()` BEFORE it assembles anything:
// an untraceable claim costs zero tokens. Her question is only whether what the row SAYS supports
// what the proposal asks to build -- which is why the row's own words travel in the task context
// rather than a summary of them, and why `embedding` is deleted from it (a 1536-float vector is
// bytes she cannot read).
//
// SHE ECHOES A SOURCE, SHE NEVER INVENTS ONE. validateVerdict() refuses a `pass` whose `need_source`
// is not BYTE-EQUAL to the `--source` the prepare context carries. The function would also refuse an
// untraceable one, but it would happily write a DIFFERENT traceable citation than the one the ticket
// was screened against -- so the equality is this file's to hold, and it holds it offline.
//
// THE TWO HANDLES ARE NOT THE SAME KIND OF THING. A `pass` returns a `runner_decisions` id, which is
// reversible -- its `reverse_decision()` line is printed with the expiry. A `not-needed` returns an
// `audit_findings` id: no ticket row was written, `audit_findings` is append-only (AGT-70) and is not
// in `reversible_tables()`, so printing a reverse line for it would hand the reader a promise
// nothing can keep (pattern:169). It gets the findings-board handle and no undo line.
//
// EXIT CODES: 0 ok; 1 refused / request failed; 2 could not run (missing credentials or arguments --
// never a pass); 3 the prompt is printed and her answer is awaited.

import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { assemblePrompt } from "../api/prompt/db-assembly.js";
import { renderAssembly, resolveJudgmentModel } from "./agent-prompt.js";
// AGT-281: the decision kind a turned-down proposal is recorded under, imported rather than retyped
// -- `scripts/ticket-owner.js` step 3b is the home of this path and the two files must not be able
// to disagree about the kind John reverses a night by.
import { PROPOSAL_KIND } from "./ticket-owner.js";

// --- pure half (imported by tests/regression/agt-280-requirement-check.test.mjs; no network) ------

export const AGENT = "victoria";
export const CAPABILITY = "requirement-check";
export const TENANT = "global";

// The verdict vocabulary public.apply_requirement_verdict() enforces, in the function's own order.
export const VERDICTS = Object.freeze(["pass", "not-needed"]);

// The three keys every verdict carries, whichever way it goes -- `vc-requirement-intent`'s schema
// marks all seven required, and a `pass` still names the proposal it passed.
export const REQUIRED_TEXT = Object.freeze(["reason", "account", "proposal"]);

export const AWAITING_ANSWER =
  "prompt assembled and printed; exit 3 = awaiting Victoria's answer, then --dry-run and --apply";

const blank = v => String(v ?? "").trim() === "";

// A need source is the text `who:table:id`. Split on the FIRST two colons only: an id may itself
// contain a colon, and re-joining a split id would quietly change the citation.
export function parseSource(source) {
  const s = String(source ?? "");
  const a = s.indexOf(":");
  const b = a === -1 ? -1 : s.indexOf(":", a + 1);
  if (a <= 0 || b <= a + 1 || b === s.length - 1) return null;
  return { who: s.slice(0, a), table: s.slice(a + 1, b), id: s.slice(b + 1), pair: s.slice(0, b) };
}

// AGT-521: ONE shape for both doors (pattern:14).
export function charterContext({ charters, fingerprint }) {
  return {
    active_charters: (Array.isArray(charters) ? charters : []).map(c => ({
      slug: c?.slug ?? null, charter: c?.charter ?? null,
    })),
    // The md5 the rpc computed, echoed verbatim and never recomputed here: the stamp this run may
    // write has to carry the SAME fingerprint the function will match it against.
    charter_fingerprint: typeof fingerprint === "string" && fingerprint ? fingerprint : null,
  };
}

// Victoria's task_context. The cited row travels as ITS OWN COLUMNS (minus `embedding`) -- her
// objective is to read what it says, so a summary of it would be this file judging the source.
export function buildTaskContext({ ticket, source, source_row, kinds, home, charters, fingerprint }) {
  const t = Object(ticket) === ticket ? ticket : {};
  return {
    proposal: {
      backlog_id: t.backlog_id ?? null,
      title: t.title ?? null,
      description: t.description ?? null,
      status: t.status ?? null,
      tier: t.tier ?? null,
      type: t.type ?? null,
      priority_class: t.priority_class ?? null,
      scope_origin: t.scope_origin ?? null,
      scope_rationale: t.scope_rationale ?? null,
      enhancement_claim: t.enhancement_claim ?? null,
      epic_id: t.epic_id ?? null,
      need_source: t.need_source ?? null,
      need_score: t.need_score ?? null,
    },
    need_source: source ?? null,
    need_source_row: Object(source_row) === source_row ? source_row : null,
    need_source_kinds: Array.isArray(kinds) ? [...kinds] : [],
    // AGT-309: the destination the manager's review routed this ticket to, already checked against
    // `projects` by prepare(). NULL when `--home` was not given, and NULL is the ordinary case -- a
    // ticket that is only being SCORED is not being moved, and `--apply` sends no home for it.
    home: blank(home) ? null : String(home),
    ...charterContext({ charters, fingerprint }),
  };
}

// The prepare context, whether it came from `--json` (wrapped) or from a hand-written task_context.
export function contextBody(ctx) {
  if (Object(ctx) !== ctx) return {};
  if (Object(ctx.context) === ctx.context && ctx.context !== null) return ctx.context;
  return ctx;
}

// Mirrors apply_requirement_verdict()'s validation and adds the one rule the function CANNOT see --
// that the `need_source` she answered is the one she was handed -- and collects EVERY refusal rather
// than stopping at the first, so a dry-run shows her the whole list. Every refusal NAMES THE TICKET:
// this runs one ticket at a time, and a refusal that does not say which one is a refusal a reader
// has to go and look up.
export function validateVerdict(answer, ctx) {
  const refusals = [];
  const body = contextBody(ctx);
  const wantId = body.proposal && !blank(body.proposal.backlog_id) ? String(body.proposal.backlog_id) : null;
  const wantSource = blank(body.need_source) ? null : String(body.need_source);
  const a = Object(answer) === answer && answer !== null ? answer : {};
  const label = wantId ?? (blank(a.backlog_id) ? "<NULL>" : String(a.backlog_id));
  const no = msg => refusals.push(`${label}: ${msg}`);

  if (!VERDICTS.includes(a.verdict)) {
    no(`verdict ${blank(a.verdict) ? "<NULL>" : String(a.verdict)} is not one of ${VERDICTS.join(", ")}`);
  }
  if (blank(a.backlog_id)) no("the verdict names no backlog_id");
  else if (wantId !== null && String(a.backlog_id) !== wantId) {
    no(`the verdict names backlog_id ${String(a.backlog_id)}, which is not the one it was handed`);
  }
  for (const k of REQUIRED_TEXT) if (blank(a[k])) no(`the verdict needs a ${k}`);

  if (a.verdict === "pass") {
    // SHE ECHOES, NEVER INVENTS. Byte-equality against the --source the prepare read, not a
    // re-parse of it: a citation that differs by one character names a different row.
    if (wantSource === null) no("the context carries no need_source to check the pass against");
    else if (String(a.need_source ?? "") !== wantSource) {
      no(`a pass must echo the need_source it was handed (${wantSource}) unchanged; got ` +
        `${a.need_source === undefined || a.need_source === null ? "<NULL>" : JSON.stringify(String(a.need_source))}`);
    }
    const score = a.need_score;
    if (!Number.isInteger(score) || score < 0 || score > 5) {
      no(`need_score must be a whole number 0-5; got ${score === undefined ? "<NULL>" : JSON.stringify(score)}`);
    }
  }
  return { ok: refusals.length === 0, refusals };
}

// --- the list half, AGT-281 (also pure; same test file imports it) -------------------------------

// The sibling Intent the list turn fires. A MODE CONSTANT, not a flag (§19b, kickoff §3): the single
// -ticket door takes its intent off `capabilities.default_intent_slug` because that column is the
// row's own answer to "what does this capability do by default", and a second mode must not be able
// to change that answer for everyone else.
export const LIST_INTENT = "vc-reorganize-intent";

// The run's signature in `runner_cycles.notes`. A PREFIX, for the same reason ticket-owner's
// NIGHTLY_PREFIX is one: the brief finds the run by `notes like '<prefix>%'`, never by a column.
export const LIST_PREFIX = "SCHEDULED-AGENT: victoria-reorg";

// Lists this door refuses outright. `builder-found-tickets` is John's open question, not a list to
// reorganize unattended.
export const HELD_LISTS = Object.freeze(["builder-found-tickets"]);

// A candidate travels as a HEAD, never a body (the Designer's call (b)).
export const HEAD_CHARS = 200;
// A proposal's own description is cut here (the Designer's call (d)).
export const DESC_CHARS = 1500;
// The schema's own ceiling on a row's `reason` (`vc-reorganize-intent`, traits.schema).
export const LIST_REASON_CHARS = 400;
// How many passes runLine() names.
export const TOP_N = 3;

// AGT-431: a re-score run -- John reopened every grade (ruling e9b5bfc5, 2026-10-09).
export const RESCORE_NOTE = "John reopened every grade on this list (john-ruling e9b5bfc5-4f28-42b6-9ae8-6c2883496522): score each ticket afresh under the severity tree; answer pass with home null, or a PARKED 0 naming where it waits; never move or hold.";
export const RESCORE_QID = "q-agt-431-rescore";

// WHICH `who:table` PAIRS BECOME CANDIDATES, AND WHAT OF EACH ROW IS READ. The pairs themselves are
// DATA (`runner_settings.need_source_kinds`, pattern:2) -- this map only says which column of each
// table is the head, which is a fact about the table's shape and not a content judgment. A pair the
// allowlist names and this map does not is a REFUSAL, never a silent omission: a candidate source
// the list turn cannot see would read to her as a source that does not exist.
export const CANDIDATE_HEAD = Object.freeze({
  runner_directives: "body",
  napkin_ideas: "text",
  market_records: "title",
  knowledge_entries: "title",
  runner_decisions: "summary",
});

// WHICH ROWS OF A CANDIDATE TABLE ARE CANDIDATES AT ALL (AGT-432). `runner_decisions` holds 2,500
// rows and only the `john-ruling` ones that stand are John's own words -- the rest are the agents'
// records of calls already made. Like the head column above, this is a fact about which rows ARE
// John's rulings, not a content judgment; the allowlisted pairs themselves stay DATA (pattern:2).
export const CANDIDATE_FILTER = Object.freeze({
  runner_decisions: "kind=eq.john-ruling&reversed_at=is.null",
});

// EMPTY since AGT-432 (directive 0078af4d): John's rulings were the one excluded pair and they are
// candidates now, narrowed to his own rulings by CANDIDATE_FILTER rather than shut out. The export
// and the skip below stay, so a pair that must be excluded later is one line here.
export const EXCLUDED_KINDS = Object.freeze([]);

// The status a turned-down proposal lands on. ticket-owner.js:294's own value, which is NOT exported
// there; `tests/regression/agt-281-victoria-runs.test.mjs` asserts that file still reads this exact
// string, so a rename at its home fails this suite rather than drifting silently.
export const PROPOSED_STATUS = "removal proposed";

export const AWAITING_LIST_ANSWER =
  "prompt assembled and printed; exit 3 = awaiting Victoria's one answer for the whole list, then --apply-list";

// AGT-613: what the list turn is told when the list IS a running project's (`list_executing`). One
// string, read by the context and nowhere else restated (pattern:93), in the shape of RESCORE_NOTE.
// AGT-615: which tickets a list turn is OFFERED. Pure, so the rule is graded offline.
//   --rescore           -> every ticket (AGT-431: John's ruling reopened the grades).
//   a running project   -> only UNGRADED tickets with a standing validation: a graded ticket there is
//                          already home, so no answer on it is useful (no move, no re-grade).
//   a waiting list      -> ungraded, or graded 3+ (to be moved), or lifted by a parent (AGT-489/493).
export function listOffer(tickets, { rescore = false, executing = false } = {}) {
  const all = Array.isArray(tickets) ? tickets : [];
  if (rescore) return all;
  if (executing) return all.filter(t => !t.needs_validation && !t.graded);
  return all.filter(t => !t.needs_validation && (!t.graded || Number(t.need_score) >= 3 || t.parent_home !== null));
}

// AGT-666: `--new-only`. The rpc whose rows ARE "a new waiting ticket nobody has graded" -- its one
// home, window included (decision 572d2b06). Neither door restates a predicate or a number of it.
export const NEW_WAITING_RPC = "victoria_new_waiting";

// Pure: keep only the tickets the rpc names FOR THIS SLUG. A row of another list never admits a
// ticket here, and a ticket the rpc does not name is dropped. Order of `tickets` is kept.
export function newOnlyFilter(tickets, rows, slug) {
  const ids = new Set((Array.isArray(rows) ? rows : [])
    .filter(r => r && String(r.slug) === String(slug))
    .map(r => String(r.backlog_id)));
  return (Array.isArray(tickets) ? tickets : []).filter(t => t && ids.has(String(t.backlog_id)));
}

export const LIST_EXECUTING_NOTE = "This list is an ACTIVE (executing) project's own list: every ticket on it is already home. " +
  "Every ticket offered here is ungraded: grade each WHERE IT SITS -- pass with home null (or not-needed); never move, and never name an active project as home. " +
  "A PARKED 0 or a no-fit names the paused/planned project (or new_project) it waits in.";

// AGT-486: THE LIST TURN'S OWN VERDICT VOCABULARY, which is deliberately NOT `VERDICTS`. The two
// above are what `apply_requirement_verdict()` enforces, and nothing about that writer changed: a
// `no-fit` never reaches it. The third value exists only at the list grain, because only the list
// turn is handed the charters a fit is judged against -- so widening `VERDICTS` would tell the
// single-ticket door about an answer its one writer cannot take.
export const LIST_VERDICTS = Object.freeze(["pass", "not-needed", "no-fit", "move", "hold"]);

// AGT-489: THE `runner_decisions.kind` A MOVE IS RECORDED UNDER, and the whole reason a move is not
// a second `pass`. A `requirement-check` row IS a grade -- `countable_tickets_per_project()` counts
// it and `grade_standing()` reads it as the newest one -- so writing a placement under that kind
// would re-grade the very ticket this door exists to place without re-grading. The writer owns the
// row; this constant is what the guard and the reader here agree it is called.
export const MOVE_KIND = "placement";

// The `runner_decisions.kind` a `no-fit` is recorded under. A kind, never a status: nothing on the
// ticket moves, so there is no row to image and nothing to propose for removal.
export const FIT_STAMP_KIND = "fit-stamp";

// AGT-490: THE WRITER VERDICT A PARK IS SENT AS, and it is deliberately NOT in `LIST_VERDICTS`. She
// never types `park`: she answers a 0 or a `no-fit` and names where it waits, and this file turns
// that into the one call `apply_requirement_verdict()` takes. Widening her vocabulary would give
// her a fifth thing to choose between for no gain (pattern:10).
export const PARK_VERDICT = "park";

// The prefix a PARKED (0) reason begins with. One string, read by her row's `method`, by P1 here
// and by `countable_tickets_per_project()`'s own `PARKED` sensor (AGT-481) -- a second copy of it
// would be a second answer to "what marks a parked ticket" (pattern:93).
export const PARKED_PREFIX = "PARKED (0) until ";

// A new project's NAME is what she answers; its slug is DERIVED, here and in `park_target()`, by the
// same rule in both places: lowercase, every run of non-alphanumerics to one `-`, trimmed. This copy
// exists so the refusal "that slug already names a project" can be made offline, before a write --
// the function holds the same rule and is the one that enforces it (pattern:10).
export function projectSlug(name) {
  return String(name ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
export const NEW_PROJECT_MIN = 3;
export const NEW_PROJECT_MAX = 80;

// THE STAMP'S WHOLE LIFE IS THIS STRING, which is why one function builds it and both the writer
// here and `victoria_charter_state()`'s `stamped` predicate read the same shape. The fingerprint is
// INSIDE the summary on purpose: a stamp says "fits none of THESE charters", so a charter edit moves
// the fingerprint, the function's EXACT `=` matches nothing, and every stamped ticket is offered
// again -- requirement d.5's clearing condition with no job to run (pattern:9, pattern:16).
export function fitStampSummary(backlogId, fingerprint) {
  return `${backlogId} fits no active project (charters ${fingerprint})`;
}

const cut = (v, n) => (v === null || v === undefined ? null : String(v).slice(0, n));

// The list task_context. The tickets' own columns and the candidates' own keys -- this file judges
// nothing about either, it only decides how much of each travels.
export function buildListContext({ project, epics, tickets, candidates, kinds, charters, fingerprint, rescore,
  parked_homes, executing }) {
  return {
    list: project ?? null,
    // AGT-613: whether the list IS a running project's. `false` is the default reading, so a context
    // assembled without it is a waiting list exactly as before; the note travels only when true.
    list_executing: executing === true,
    ...(executing === true ? { list_note: LIST_EXECUTING_NOTE } : {}),
    epics: Array.isArray(epics) ? [...epics] : [],
    // AGT-490: WHERE A PARKED TICKET MAY WAIT -- the paused and planned projects, as
    // `victoria_parked_homes()` returned them. The other half of the board from `active_charters`,
    // and read the same way: the function owns which projects these are, this file writes no slug
    // of its own (requirements d.5, d.17). Empty is the safe reading -- a context assembled
    // without it accepts no parked home at all rather than accepting any.
    parked_homes: (Array.isArray(parked_homes) ? parked_homes : []).map(h => ({
      slug: h?.slug ?? null, name: h?.name ?? null, status: h?.status ?? null,
    })),
    // AGT-486: the charters themselves, as the rpc returned them -- this file names no slug and
    // carries no charter text of its own (requirements d.5, d.17), it only decides that the whole
    // charter travels rather than a head of it: a fit judged against 200 characters of a charter is
    // a fit judged against its first sentence.
    ...charterContext({ charters, fingerprint }),
    // AGT-431: THE RE-SCORE MODE, and it is a MODE OF THIS LIST DOOR rather than a second door --
    // ruling `e9b5bfc5` reopened every grade, which is the one condition requirement d.13 already
    // names as reopening one (pattern:17). Both keys are ABSENT unless the mode is on, so a context
    // assembled without it is byte-unchanged; the note is the constant above and no wording of it
    // lives here or in the runbook (pattern:93).
    ...(rescore === true ? { rescore: true, rescore_note: RESCORE_NOTE } : {}),
    proposals: (Array.isArray(tickets) ? tickets : []).map(t => ({
      backlog_id: t.backlog_id ?? null,
      title: t.title ?? null,
      description: cut(t.description, DESC_CHARS),
      status: t.status ?? null,
      tier: t.tier ?? null,
      type: t.type ?? null,
      priority_class: t.priority_class ?? null,
      scope_origin: t.scope_origin ?? null,
      scope_rationale: t.scope_rationale ?? null,
      enhancement_claim: t.enhancement_claim ?? null,
      epic_id: t.epic_id ?? null,
      need_source: t.need_source ?? null,
      need_score: t.need_score ?? null,
      // AGT-489: THE TWO FACTS SHE CANNOT DERIVE FROM THE TICKET'S OWN COLUMNS, both read once per
      // list from a function and carried per proposal. `graded` is `grade_standing()` -- the newest
      // `requirement-check` decision unreversed and its before-image's description still today's --
      // and it is what makes `move`/`hold` answerable and `pass`/`not-needed` refusable on this row.
      // `parent_home` is `parent_project_of_blockers()`: the project an open/partial ticket of an
      // executing project is blocked by this one, which is the home it must take (d.11). Both
      // default to the safe reading -- not graded, no parent -- so a context assembled without them
      // behaves exactly as it did before this ship. They are placed BEFORE `need_source_head`
      // deliberately: agt-487's guard pins that key as the proposal's LAST one.
      // AGT-431: and a re-score run hands every proposal `graded: false` -- John's ruling reopened
      // the grade, so V2 must not refuse the `pass` this run exists to collect, and V3 must refuse
      // a `move` on it. Her rows are untouched: `grade_standing()` still names them, and nothing
      // but this one context says otherwise.
      graded: rescore === true ? false : t.graded === true,
      parent_home: blank(t.parent_home) ? null : String(t.parent_home),
      // AGT-493: the THIRD fact she cannot read off the columns -- whether this ticket is older than
      // the validation window with no validation standing on it (`needs_validation()`, d.8/d.30).
      // `false` is the safe reading, so a context assembled without it behaves exactly as it did
      // before this ship; it is placed before `need_source_head`, which agt-487 pins last.
      needs_validation: t.needs_validation === true,
      // AGT-487: THE HEAD OF THE ROW THIS TICKET ALREADY CITES, travelling ON THE PROPOSAL and
      // nowhere else. `prepareList()` reads it per ticket; this file adds nothing to `candidates`,
      // because a held source in the shared pool would be a source EVERY ticket could cite --
      // which is AGT-432's rule (only John's unreversed rulings are candidates) widened without
      // John's words (pattern:166). Null is the ordinary case: a ticket with no source yet, a
      // source that is already a candidate key, or a pair with no readable head.
      need_source_head: t.need_source_head ?? null,
    })),
    candidates: (Array.isArray(candidates) ? candidates : []).map(c => ({
      key: c.key ?? null, head: c.head ?? null,
    })),
    need_source_kinds: Array.isArray(kinds) ? [...kinds] : [],
  };
}

// The three rules NEITHER WRITER CAN SEE, held offline and collected whole rather than stopped at the
// first: every ticket of the list ruled EXACTLY ONCE (a list half-answered is a list re-answered),
// no row ruling a ticket the list did not carry, and a `pass` naming one of the candidate keys it was
// handed. Every refusal NAMES ITS TICKET where there is one to name, and the list otherwise -- a
// refusal a reader has to go and look up is a refusal that costs another turn.
export function validateListVerdict(answer, ctx) {
  const refusals = [];
  const body = contextBody(ctx);
  const list = blank(body.list) ? null : String(body.list);
  const label = list ?? "<the list>";
  const no = (who, msg) => refusals.push(`${who}: ${msg}`);
  // AGT-613: a running project's own list -- every ticket on it is already home (V9).
  const executingList = body.list_executing === true;

  const want = new Map();
  for (const p of Array.isArray(body.proposals) ? body.proposals : []) {
    if (p && !blank(p.backlog_id)) want.set(String(p.backlog_id), p);
  }
  const keys = new Set((Array.isArray(body.candidates) ? body.candidates : [])
    .map(c => String(c?.key ?? "")).filter(k => k !== ""));

  // AGT-486: A FIT CANNOT BE JUDGED AGAINST NOTHING. `no-fit` means "none of the charters you were
  // handed", so a context carrying no charter makes every verdict on the list unanswerable -- not
  // just the `no-fit` ones. Refused here, offline, before any writer is reached.
  const charters = (Array.isArray(body.active_charters) ? body.active_charters : [])
    .filter(c => Object(c) === c && c !== null && !blank(c.slug) && !blank(c.charter));
  if (charters.length === 0) {
    no(label, "the context carries no active project charter to judge fit against");
  }
  // AGT-489: the destinations she may name, from the same charters and nowhere else -- this file
  // still writes no project slug of its own (requirements d.5, d.17).
  const slugs = charters.map(c => String(c.slug));
  // AGT-490: and the destinations a PARKED ticket may name, from `parked_homes` and nowhere else.
  // A separate set, never merged with `slugs`: a 0 that named an executing project would be a
  // placement wearing a park's clothes, and a 3 that named a paused one would be a ticket filed
  // where nothing runs. [] when the context carries none, which refuses every parked home rather
  // than accepting any.
  const parkedSlugs = (Array.isArray(body.parked_homes) ? body.parked_homes : [])
    .filter(h => Object(h) === h && h !== null && !blank(h.slug))
    .map(h => String(h.slug));

  const a = Object(answer) === answer && answer !== null ? answer : {};
  if (blank(a.list)) no(label, "the answer names no list");
  else if (list !== null && String(a.list) !== list) {
    no(label, `the answer names list ${String(a.list)}, which is not the one it was handed (${list})`);
  }
  if (blank(a.account)) no(label, "the answer needs an account");
  if (want.size === 0) no(label, "the context carries no proposals to rule on");
  if (!Array.isArray(a.rows)) {
    no(label, "the answer carries no rows array — one row per ticket is the whole output contract");
    return { ok: false, refusals };
  }

  const seen = new Map();
  for (const r of a.rows) {
    const row = Object(r) === r && r !== null ? r : {};
    if (blank(row.backlog_id)) { no(label, "a row names no backlog_id"); continue; }
    const id = String(row.backlog_id);
    seen.set(id, (seen.get(id) ?? 0) + 1);
    if (!want.has(id)) {
      no(id, "is not a ticket of this list — a row may only rule the tickets it was handed");
      continue;
    }
    // AGT-486: the LIST vocabulary, not the writer's two -- `no-fit` is answerable here and nowhere
    // else, because only this turn is handed the charters.
    if (!LIST_VERDICTS.includes(row.verdict)) {
      no(id, `verdict ${blank(row.verdict) ? "<NULL>" : String(row.verdict)} is not one of ${LIST_VERDICTS.join(", ")}`);
    }
    if (blank(row.reason)) no(id, "the verdict needs a reason");
    else if (String(row.reason).length > LIST_REASON_CHARS) {
      no(id, `the reason is ${String(row.reason).length} characters; the schema allows ${LIST_REASON_CHARS}`);
    }
    if (row.verdict === "pass") {
      // SHE CHOOSES FROM THE LIST, SHE NEVER COMPOSES A KEY. The single-ticket door checks byte
      // equality against the one source it handed over; here the same rule is membership of the
      // candidate set, which is the same rule over a set of one or many.
      const src = blank(row.need_source) ? null : String(row.need_source);
      // AGT-487: THE TICKET'S OWN SOURCE IS ALWAYS ONE OF ITS OPTIONS, which is why `held` is read
      // BEFORE the membership test rather than after it. A key already on the ticket was put there
      // by whoever filed it -- John himself, for a `john:` one -- so it is citable on that ticket
      // whether or not `CANDIDATE_FILTER` hands the same row to everyone. It is an EXEMPTION FOR
      // ONE ROW ONLY: every other value this ticket could name must still be a candidate it was
      // handed, and no other ticket gains anything from this one's source.
      const held = blank(want.get(id)?.need_source) ? null : String(want.get(id).need_source);
      if (src === null) no(id, "a pass names no need_source");
      else if (src !== held && !keys.has(src)) {
        no(id, `a pass must name one of the ${keys.size} candidate source(s) it was handed; ` +
          `${JSON.stringify(src)} is not one of them`);
      }
      // AND IT NEVER REPLACES ONE OF JOHN'S (AGT-432, directive 0078af4d): 8 tickets lost a
      // John-authored need_source to a market record on 2026-10-08. A `john:` source already on the
      // ticket may only be echoed; any other existing source may still be replaced, which is the
      // only tier the directive states.
      if (held !== null && held.startsWith("john:") && src !== null && src !== held) {
        no(id, `already carries John's own source ${held}; a pass must echo it; an existing ` +
          "John-authored need_source is never replaced (directive 0078af4d)");
      }
      const score = row.need_score;
      if (!Number.isInteger(score) || score < 0 || score > 5) {
        no(id, `need_score must be a whole number 0-5; got ${score === undefined ? "<NULL>" : JSON.stringify(score)}`);
      }
    }
    // AGT-486: A `no-fit` IS NOT A GRADE, AND IT MUST NOT CARRY ONE. The stamp is the only write a
    // `no-fit` reaches and it touches no ticket column at all -- so a `no-fit` that still names a
    // source or a score is an answer that graded a ticket it had just said it could not place, and
    // letting it through would hand `apply_requirement_verdict()` nothing while reading, to whoever
    // looks at it later, as a scored ticket (the Designer's call, harvest §2).
    if (row.verdict === "no-fit") {
      if (row.need_source !== null && row.need_source !== undefined) {
        no(id, `a no-fit carries need_source ${JSON.stringify(String(row.need_source))}; a ticket that ` +
          "fits no charter is not graded, so both need_source and need_score are null");
      }
      if (row.need_score !== null && row.need_score !== undefined) {
        no(id, `a no-fit carries need_score ${JSON.stringify(row.need_score)}; a ticket that fits no ` +
          "charter is not graded, so both need_source and need_score are null");
      }
    }

    // AGT-489, V1-V7: THE PLACEMENT RULES, held offline and in ONE block. Two of them -- a grade
    // stands, a parent lifts a blocker -- are facts the answer cannot see from the ticket's columns,
    // so they travel ON the proposal (`graded`, `parent_home`) and are read back off it here. The
    // writer refuses a `move` on an ungraded ticket and a `john-named` move of its own accord
    // (`grade_standing()`, `placement_target()`); these refusals are the same rules one turn
    // earlier, where a refusal costs no write and names the ticket (pattern:10).
    const want_p = want.get(id) ?? {};
    const graded = want_p.graded === true;
    const parentHome = blank(want_p.parent_home) ? null : String(want_p.parent_home);
    const home = blank(row.home) ? null : String(row.home);
    // AGT-490: the two facts that make this row a PARK rather than a placement -- a `pass` scoring
    // 0 and a `no-fit` are the only answers that may name a paused or planned project, and the only
    // ones that may name a project that does not exist yet.
    const parked = row.verdict === "pass" && row.need_score === 0;
    const parking = parked || row.verdict === "no-fit";
    const newProject = blank(row.new_project) ? null : String(row.new_project);

    // V1. A home is a slug of a project she was handed a charter for, or nothing at all. She never
    //     composes a destination, exactly as she never composes a candidate key. AGT-490: above 0
    //     this rule is byte-unchanged; a parked answer is judged by P2/P4 against `parked_homes`
    //     instead, because an executing project is exactly where a parked ticket must NOT go.
    if (!parking && home !== null && !slugs.includes(home)) {
      no(id, `home ${JSON.stringify(home)} is not an active project's slug (${slugs.join(", ")})`);
    }
    // V2. A GRADE IS NOT RE-ANSWERED. Its text changing or John reversing it are the only reopeners
    //     (requirements d.13); until then the two answers left on this ticket are where it goes.
    if (graded && (row.verdict === "pass" || row.verdict === "not-needed")) {
      no(id, "is already graded; a grade reopens only when its text changes or John reverses it " +
        "-- answer move or hold");
    }
    // V3. And the mirror of it: a move PLACES a grade, it does not make one.
    if (!graded && row.verdict === "move") {
      no(id, "is ungraded; it is graded first -- answer pass");
    }
    // V4. A move with nowhere to move to is not a move.
    if (row.verdict === "move" && home === null) {
      no(id, "a move names the home it moves into");
    }
    // V5. A hold is the answer for a graded ticket that fits and waits its turn -- so it is not an
    //     answer for an ungraded one, and it writes NOTHING: no home, no source, no score.
    if (!graded && row.verdict === "hold") {
      no(id, "is ungraded; hold is for a graded ticket -- answer pass with home null");
    }
    if (row.verdict === "hold" &&
        (home !== null ||
         (row.need_source !== null && row.need_source !== undefined) ||
         (row.need_score !== null && row.need_score !== undefined))) {
      no(id, "a hold moves nothing and grades nothing; home, need_source and need_score are null");
    }
    // V6/V7. A BLOCKER GOES WHERE ITS PARENT IS (requirements d.11). It may not be sent elsewhere,
    //     and it may not be held back or stamped no-fit either -- `effective_need_score()` already
    //     lifts its score, and leaving it behind is the thing d.11 names.
    //     AGT-613: not on a running project's own list -- the ticket is already in a running project
    //     and is not leaving it (V9), so "go where your parent is" has nothing to send.
    if (parentHome !== null && !executingList) {
      if ((row.verdict === "pass" || row.verdict === "move") && home !== parentHome) {
        no(id, `blocks a parent in ${parentHome}; its home is ${parentHome}`);
      }
      if (row.verdict === "hold" || row.verdict === "no-fit") {
        no(id, `blocks a parent in ${parentHome}; it cannot be held or left behind (d.11) ` +
          `-- answer ${graded ? "move" : "pass"} with that home`);
      }
    }

    // V8. AGT-493 (d.8, d.30): a ticket filed more than 14 days ago is validated before it moves.
    //     prepareList() does not offer one; this is the backstop for a context assembled elsewhere.
    if (want_p.needs_validation === true &&
        (row.verdict === "move" || (row.verdict === "pass" && home !== null && row.need_score !== 0))) {
      no(id, "was filed more than 14 days ago and no validation stands on it; it is validated first " +
        "(AGT-493) -- answer hold, or pass with home null");
    }

    // V9. AGT-613 (John, decision 087d79ae): ON A RUNNING PROJECT'S OWN LIST SHE GRADES IN PLACE.
    //     The ticket is already home, so a `move` is refused, and so is a placement home (a home on
    //     any answer that is not a park) -- the grade is a `pass` with home null. A park still names
    //     where it waits (P2-P5 below), and a `no-fit` MUST: a stamp alone leaves the ticket ungraded
    //     inside a running project, which the pick refuses forever (AGT-608/609/610's stall).
    if (executingList) {
      if (row.verdict === "move") {
        no(id, `is on ${label}, an active project's own list -- it is already home; grade it where ` +
          "it sits: answer pass with home null (AGT-613)");
      } else if (!parking && home !== null) {
        no(id, `is on ${label}, an active project's own list -- it is already home, so it names no ` +
          `home (${JSON.stringify(home)}); answer pass with home null (AGT-613)`);
      }
      if (row.verdict === "no-fit" && home === null && newProject === null) {
        no(id, `is on ${label}, an active project's own list; a no-fit there names the paused or ` +
          "planned project (home) or new_project it waits in, or a stamp leaves it ungraded inside a " +
          "running project (AGT-613)");
      }
    }

    // AGT-490, P1-P5: THE PARKED ANSWER. A 0 says "this is real and it waits"; the half that was
    // missing is WHERE. All five rules are held here, offline, where a refusal costs no write and
    // names its ticket (pattern:10) -- `park_target()` holds the same rules one layer down and is
    // what actually enforces them against a hand-written call.

    // P1. A 0 says so in its own words, in the one shape every reader of a parked ticket matches:
    //     `countable_tickets_per_project()` reads this prefix off the grade's reason (AGT-481).
    if (parked && !String(row.reason ?? "").startsWith(PARKED_PREFIX)) {
      no(id, `scores 0, so its reason begins ${JSON.stringify(PARKED_PREFIX)} and names the ` +
        `project it waits for; it begins ${JSON.stringify(String(row.reason ?? "").slice(0, 40))}`);
    }
    // P2 / P4. A parked home is a PAUSED or PLANNED project she was handed -- a 0 sent into an
    //     executing project is a placement wearing a park's clothes, and the pick skips it anyway.
    if (parking && home !== null && !parkedSlugs.includes(home)) {
      no(id, `home ${JSON.stringify(home)} is not a paused or planned project's slug ` +
        `(${parkedSlugs.join(", ") || "none"}); a parked ticket waits where nothing is running`);
    }
    // P3. A project named for the FIRST time. Only a 0 or a `no-fit` may name one; never beside a
    //     home (two destinations is not an answer); inside the length her row allows; and never a
    //     name whose slug is one she was already handed -- that project exists, so it is a home.
    if (newProject !== null) {
      if (!parking) {
        no(id, `names new_project ${JSON.stringify(newProject)}; only a pass at 0 or a no-fit ` +
          "names a project to wait in");
      }
      if (home !== null) {
        no(id, `names both home ${JSON.stringify(home)} and new_project ` +
          `${JSON.stringify(newProject)}; a ticket waits in one place`);
      }
      if (newProject.length < NEW_PROJECT_MIN || newProject.length > NEW_PROJECT_MAX) {
        no(id, `new_project is ${newProject.length} character(s); a project name is ` +
          `${NEW_PROJECT_MIN}-${NEW_PROJECT_MAX}`);
      }
      const made = projectSlug(newProject);
      if ([...slugs, ...parkedSlugs].includes(made)) {
        no(id, `new_project ${JSON.stringify(newProject)} makes the slug ${JSON.stringify(made)}, ` +
          "which already names a project she was handed; name it as home instead");
      }
    }
    // P5. AND A TICKET JOHN NAMED IS NEVER MOVED (d.10), parked or not. `park_target()` refuses it
    //     as well; this is the same refusal one turn earlier, before any write is attempted.
    if (parking && (home !== null || newProject !== null) &&
        String(want_p.scope_origin ?? "") === "john-named") {
      no(id, "is a ticket John named; it is never moved, so a parked answer on it names neither " +
        "home nor new_project (d.10)");
    }
  }
  for (const [id, n] of seen) {
    if (n > 1) no(id, `is ruled ${n} times; every ticket of the list is ruled exactly once`);
  }
  for (const id of want.keys()) {
    if (!seen.has(id)) no(id, "is a ticket of this list and the answer does not rule it");
  }
  return { ok: refusals.length === 0, refusals };
}

// The run's one line about itself, and the ONLY place the shape of that line lives. `M` is the
// DISTINCT sources among the passes, not the pass count: two tickets onto one directive is one need
// answered twice, and printing the pass count there would read as two. The top list is sorted by
// score then by id, so two runs over the same answer print the same line (pattern:127).
export function runLine(list, rows) {
  const all = (Array.isArray(rows) ? rows : []).filter(r => Object(r) === r && r !== null);
  const passes = all.filter(r => r.verdict === "pass");
  const down = all.filter(r => r.verdict === "not-needed");
  const needs = new Set(passes.map(r => String(r.need_source ?? ""))).size;
  const top = [...passes]
    .sort((x, y) => (Number(y.need_score) - Number(x.need_score)) ||
      String(x.backlog_id).localeCompare(String(y.backlog_id)))
    .slice(0, TOP_N)
    .map(r => `${r.backlog_id}(${r.need_score})`);
  return `${LIST_PREFIX} — ${list}: ${all.length} items into ${needs} needs, ` +
    `${down.length} turned down; top 3: ${top.length ? top.join(", ") : "none"}`;
}

// --- CLI -----------------------------------------------------------------------------------------

function parseArgs(argv) {
  const a = {};
  for (const s of argv) {
    const m = /^--([^=]+)(?:=(.*))?$/.exec(s);
    if (m) a[m[1]] = m[2] === undefined ? true : m[2];
  }
  return a;
}

class Exit extends Error {}
let fetched = false;
function die(code, msg) {
  (code === 0 ? process.stdout : process.stderr).write(msg.endsWith("\n") ? msg : msg + "\n");
  if (!fetched) process.exit(code);
  process.exitCode = code;
  throw new Exit(String(code));
}

export function outPlan(out) {
  if (typeof out !== "string" || !out) return { prompt: null, context: null };
  if (!/\.json$/i.test(out)) return { prompt: out, context: null };
  return { prompt: out.replace(/\.json$/i, ".prompt.md"), context: out };
}
export const PROMPT_NOT_CONTEXT = "is the rendered prompt --out wrote, not JSON: --context needs the --json output, or an --out path ending .json";

function readJson(p, what) {
  if (typeof p !== "string" || !p) die(2, `requirement-check: ${what} path missing`);
  let raw;
  try { raw = fs.readFileSync(path.resolve(p), "utf8"); return JSON.parse(raw); }
  catch (e) {
    if (what === "context" && raw?.trimStart().startsWith("#")) die(2, `requirement-check: ${what} ${p} ${PROMPT_NOT_CONTEXT}`);
    die(2, `requirement-check: cannot read ${what} ${p}: ${e.message}`);
  }
}

function creds() {
  const base = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY ?? "";
  if (!base || !key) {
    die(2, "requirement-check: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set (exit 2 = could not run, never a pass).");
  }
  return { base, key };
}

async function rest(base, key, method, q, body, prefer) {
  fetched = true;
  const res = await fetch(`${base}/rest/v1/${q}`, {
    method,
    headers: {
      apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text().catch(() => "");
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* not json */ }
  return { ok: res.ok, status: res.status, text, json };
}

// AGT-521: ONE read of the charters for both doors.
async function charterState(base, key, door) {
  const state = await rest(base, key, "POST", "rpc/victoria_charter_state", {});
  if (!state.ok) {
    die(1, `requirement-check ${door}: POST rpc/victoria_charter_state -> HTTP ${state.status} ${state.text.slice(0, 400)}`);
  }
  const cs = Array.isArray(state.json) ? state.json[0] : state.json;
  const charters = Array.isArray(cs?.charters) ? cs.charters : [];
  const fingerprint = typeof cs?.fingerprint === "string" ? cs.fingerprint : "";
  const stamped = new Set((Array.isArray(cs?.stamped) ? cs.stamped : []).map(String));
  if (charters.length === 0) {
    die(1, `requirement-check ${door}: victoria_charter_state() returns no active project charter — a fit ` +
      "cannot be judged against nothing, and no model turn is spent on a list whose destinations " +
      "are all closed");
  }
  return { charters, fingerprint, stamped };
}

async function prepare(args) {
  const ticketId = typeof args.ticket === "string" ? args.ticket : "";
  const source = typeof args.source === "string" ? args.source : "";
  // AGT-309: OPTIONAL. Absent means "score this ticket, do not move it" -- the AGT-280 behaviour
  // unchanged, and the ordinary case.
  const home = typeof args.home === "string" ? args.home.trim() : "";
  if (!ticketId || !source) {
    die(2, "requirement-check --prepare: --ticket=<ID> and --source=<who:table:id> are both required");
  }
  const { base, key } = creds();
  const get = async q => {
    const r = await rest(base, key, "GET", q);
    if (!r.ok) die(1, `requirement-check: GET ${q} -> HTTP ${r.status} ${r.text.slice(0, 400)}`);
    return r.json;
  };

  // 1. The ticket. One named ticket against one named claim (the Designer's call (c)) -- never a
  //    browse of the board, so a missing row is a refusal and not an empty run.
  const tickets = await get(`backlog_items?backlog_id=eq.${encodeURIComponent(ticketId)}&select=*&limit=1`);
  const ticket = Array.isArray(tickets) ? tickets[0] : null;
  if (!ticket) die(1, `requirement-check: no backlog_items row reads backlog_id ${ticketId}`);

  // 2. The allowlist, which is DATA John edits with an UPDATE (pattern:2). The `who:table` prefix is
  //    checked here so an unlisted pair is named in this file's own words before the round trip.
  const settings = await get("runner_settings?id=eq.1&select=need_source_kinds");
  const kinds = Array.isArray(settings) && Array.isArray(settings[0]?.need_source_kinds)
    ? settings[0].need_source_kinds : [];
  if (kinds.length === 0) die(1, "requirement-check: runner_settings.need_source_kinds is empty — nothing may be cited");
  const parsed = parseSource(source);
  if (!parsed) die(1, `requirement-check: --source ${JSON.stringify(source)} is not the text who:table:id`);
  if (!kinds.includes(parsed.pair)) {
    die(1, `requirement-check: ${parsed.pair} is not one of runner_settings.need_source_kinds ` +
      `(${kinds.join(", ")}) — ${ticketId} cites a source the platform does not recognise`);
  }

  // 2b. AGT-309: THE DESTINATION, BEFORE THE MODEL TOO. `--home` is where a `pass` will move the
  //     ticket, and AGT-240's condition on that is `status = 'executing' AND accepts_findings` --
  //     the same condition `finding_group_epic()` and `epic_lock_guard()` apply. Checked here so a
  //     locked list is refused for nothing rather than after a turn is spent and the function's
  //     UPDATE rolls the whole verdict back. A missing row and a present-but-wrong row are the same
  //     refusal: neither is a list a ticket may be moved onto.
  //
  //     AGT-450: `accepts_findings` is not the only door. A need_source JOHN HIMSELF wrote is John
  //     naming the ticket, and `epic_lock_guard()` has always admitted his naming outright
  //     (`scope_origin = 'john-named'` returns NEW before the lock is read) -- so for a `john:`
  //     source the lock will NOT refuse the move and refusing it here would be this file inventing
  //     a condition the database does not hold. `executing` still holds for every source, and so
  //     does the writer's one-epic rule: a project that is not running is not a destination at all.
  //     The first segment is the whole test (`parsed.who`), never a list of tables kept here --
  //     `runner_settings.need_source_kinds` above is the data that says which `john:` tables exist.
  //
  //     AGT-480: AND NEITHER LIMB IS LEFT. `epic_lock_guard()` now admits `scope_origin =
  //     'victoria-placed'` inside Victoria's move door, and `apply_requirement_verdict()` writes
  //     that value for EVERY source her pass homes -- John's own naming still writes `john-named`,
  //     everything else is her placement. So the source no longer decides whether the move is
  //     possible, and keeping either `accepts_findings` or the `john:` test here would refuse a
  //     move the database would now allow: this file would again be holding a condition the
  //     database does not (the AGT-450 defect, one layer along). `executing` is what remains, and
  //     it is unconditional -- a project that is not running is not a destination at all, and the
  //     writer's own one-epic rule still answers the rest. A missing row and a present-but-wrong
  //     row stay the same refusal.
  if (home !== "") {
    const projects = await get(`projects?slug=eq.${encodeURIComponent(home)}&select=slug,status,accepts_findings`);
    const proj = Array.isArray(projects) ? projects[0] : null;
    if (!proj || proj.status !== "executing") {
      die(1, `requirement-check --prepare: --home ${home} is not an executing project (AGT-240, AGT-480)`);
    }
  }

  // 3. EXISTENCE BEFORE THE MODEL. The function that the gate itself calls answers this, so the
  //    caller and the trigger cannot disagree about what is traceable. False here = no turn, no cost.
  const tr = await rest(base, key, "POST", "rpc/need_source_is_traceable", { p_source: source });
  if (!tr.ok) die(1, `requirement-check: rpc/need_source_is_traceable -> HTTP ${tr.status} ${tr.text.slice(0, 400)}`);
  if (tr.json !== true) {
    die(1, `requirement-check: ${source} cites no row that exists — ${ticketId} waits on the intake ` +
      "list and no model turn is spent on it (AGT-280 §4)");
  }

  // 4. The cited row's OWN WORDS. `embedding` is deleted: it is a vector, not something she reads.
  const rows = await get(`${parsed.table}?id=eq.${encodeURIComponent(parsed.id)}&select=*&limit=1`);
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) {
    die(1, `requirement-check: ${parsed.table} row ${parsed.id} did not read back, though ` +
      "need_source_is_traceable() called it traceable");
  }
  delete row.embedding;

  // 4b. AGT-521: the list door's charters, read AFTER the traceability check (decision 17).
  const { charters, fingerprint } = await charterState(base, key, "--prepare");

  const task_context = buildTaskContext({ ticket, source, source_row: row, kinds, home, charters, fingerprint });

  const caps = await get(`capabilities?slug=eq.${CAPABILITY}&tenant_id=eq.${TENANT}&select=default_intent_slug&limit=1`);
  const intentSlug = caps[0]?.default_intent_slug;
  if (!intentSlug) die(1, `requirement-check: capability "${CAPABILITY}" has no capabilities row or no default_intent_slug`);

  await assembleAndEmit({ base, key, args, task_context, intentSlug,
    head: { ticket: ticketId, source, home: home === "" ? null : home } });
  die(3, `requirement-check --prepare: ${ticketId} cites ${source}` +
    `${home === "" ? "" : ` and would be homed to ${home}`} — ${AWAITING_ANSWER}`);
}

// ONE ASSEMBLY PATH FOR BOTH DOORS (§19b). Extracted from prepare() by AGT-281 unchanged in every
// byte it produces -- the `--json` object still leads with whatever `head` the caller passes (the
// ticket and the source for `--prepare`, the list and its counts for `--prepare-list`), then the
// model, the prompt size and the context. This file still builds NO prompt text of its own.
async function assembleAndEmit({ base, key, args, task_context, intentSlug, head }) {
  let assembly;
  try {
    assembly = await assemblePrompt({
      capability_slug: CAPABILITY, agent_id: AGENT, tenant_id: TENANT, task_context,
      intent_slug: intentSlug,
    });
  } catch (e) { die(1, `requirement-check: ${e.message}`); }
  if (!assembly.agent_card) die(1, `requirement-check: no agents row for ${AGENT}`);

  const lane = await resolveJudgmentModel(assembly, {
    supabaseUrl: base, headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (lane.warning) console.error(`requirement-check: ${lane.warning}`);
  if (assembly.llm) { assembly.llm.model = lane.model; assembly.llm.lane_note = lane.reason; }

  const { system_prompt, omitted } = renderAssembly(assembly);
  if (!system_prompt) die(1, `requirement-check: capability "${CAPABILITY}" assembled zero renderable sections`);
  const header = `# ${assembly.agent_card.name} — ${assembly.agent_card.role} · capability ${assembly.capability_slug} · model ${assembly.llm?.model}`;
  const laneLine = lane.from ? `\n# lane: judgment degraded to ${lane.model} (${lane.reason})` : "";
  const text = `${header}${laneLine}\n${system_prompt}\n`;

  const envelope = `${JSON.stringify({
    ...head, model: assembly.llm?.model,
    prompt_bytes: Buffer.byteLength(text, "utf8"), context: task_context,
  }, null, 2)}\n`;
  const plan = outPlan(args.out);
  if (plan.prompt) fs.writeFileSync(path.resolve(plan.prompt), text, "utf8");
  if (plan.context) {
    fs.writeFileSync(path.resolve(plan.context), envelope, "utf8");
    process.stderr.write(`requirement-check --prepare: prompt -> ${plan.prompt}; --context reads ${plan.context}\n`);
  }
  if (args.json) {
    process.stdout.write(envelope);
  } else if (!args.out) {
    process.stdout.write(text);
  }
  if (omitted.length) console.error(`requirement-check: sections omitted (no stored content): ${omitted.join(", ")}`);
  return { model: assembly.llm?.model ?? null, text };
}

function refuse(refusals) {
  die(1, refusals.map(r => `refused: ${r}`).join("\n"));
}

function dryRun(args) {
  const answer = readJson(args["dry-run"], "answer");
  const ctx = readJson(args.context, "context");
  const v = validateVerdict(answer, ctx);
  if (!v.ok) refuse(v.refusals);
  die(0, "ok");
}

function chicago(ts) {
  if (!ts) return "(no expiry recorded)";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(ts));
}

async function apply(args) {
  const hasCycle = typeof args["cycle-id"] === "string" && args["cycle-id"] !== "";
  const hasSession = typeof args["session-name"] === "string" && args["session-name"] !== "";
  if (hasCycle === hasSession) die(2, "requirement-check --apply: exactly one of --cycle-id=<uuid> / --session-name=<name>");
  const answer = readJson(args.apply, "answer");
  const ctx = readJson(args.context, "context");
  const v = validateVerdict(answer, ctx);
  if (!v.ok) refuse(v.refusals); // nothing is sent

  // AGT-309: THE HOME COMES FROM THE PREPARE CONTEXT, NEVER FROM HER ANSWER. Where the ticket goes
  // is the manager's routing call, already checked against `projects` at --prepare time; what she
  // rules is whether the need holds. So `home_project` is added to the payload here rather than
  // being a key she could name, and it is added ONLY on a `pass` -- a `not-needed` moves nothing, so
  // it sends none and the ticket stays on its list.
  const homeSlug = blank(contextBody(ctx).home) ? null : String(contextBody(ctx).home);
  const homing = answer.verdict === "pass" && homeSlug !== null;

  const { base, key } = creds();
  const r = await rest(base, key, "POST", "rpc/apply_requirement_verdict", {
    p_cycle: hasCycle ? args["cycle-id"] : null,
    p_session: hasSession ? args["session-name"] : null,
    p: homing ? { ...answer, home_project: homeSlug } : answer,
  });
  if (!r.ok) die(1, `requirement-check --apply: HTTP ${r.status} ${r.text}`);
  const handle = typeof r.json === "string" ? r.json : r.json?.id ?? null;
  if (!handle) die(1, `requirement-check --apply: the writer returned no handle; got ${r.text.slice(0, 300)}`);

  if (answer.verdict === "pass") {
    const d = await rest(base, key, "GET", `runner_decisions?id=eq.${handle}&select=expires_at`);
    const expires = d.ok && Array.isArray(d.json) && d.json[0] ? d.json[0].expires_at : null;
    console.log(`${answer.backlog_id}: pass — need_source ${answer.need_source}, need_score ${answer.need_score}`);
    // AGT-309: printed only when the ticket actually MOVED. The function's UPDATE is inside the same
    // decision as the score, so the one reverse_decision line below puts the epic back with it.
    if (homing) console.log(`Homed: ${answer.backlog_id} -> ${homeSlug}`);
    console.log(`Decision ${handle} — reversible until ${chicago(expires)}: select * from public.reverse_decision('${handle}', 'John', '<why>');`);
  } else {
    // A findings id, not a decision: nothing on the ticket moved, so there is nothing to put back.
    console.log(`${answer.backlog_id}: not-needed — no ticket row written; the proposal is listed on the findings board.`);
    console.log(`audit_findings ${handle} (status listed, ruled_by victoria) — not a decision, so no reverse_decision line: audit_findings is append-only (AGT-70) and outside reversible_tables().`);
  }
  process.exitCode = 0;
}

// --- the list doors, AGT-281 ---------------------------------------------------------------------

const enc = encodeURIComponent;

// EVERY open/partial ticket of ONE list, with the candidate sources, in ONE prompt. The refusals come
// before the reads, cheapest first: a held slug and an unknown project cost nothing.
async function prepareList(args) {
  const project = typeof args.project === "string" ? args.project : "";
  // AGT-431: `--rescore`. One flag, two effects and no third: every ticket is offered (nothing is
  // held back for holding a grade John has reopened) and `graded` travels false. Off by default, so
  // an ordinary run of this door is byte-unchanged.
  const rescore = args.rescore === true;
  if (!project) {
    die(2, "requirement-check --prepare-list: --project=<slug> is required");
  }
  if (HELD_LISTS.includes(project)) {
    die(1, `requirement-check: ${project} is a HELD list (HELD_LISTS) — it is not reorganized on a ` +
      "schedule, and no model turn is spent on it");
  }
  const { base, key } = creds();
  const get = async q => {
    const r = await rest(base, key, "GET", q);
    if (!r.ok) die(1, `requirement-check: GET ${q} -> HTTP ${r.status} ${r.text.slice(0, 400)}`);
    return r.json;
  };

  // 1. The list itself. A slug that names no project is a refusal, never an empty run.
  const projects = await get(`projects?slug=eq.${enc(project)}&select=id,slug,name,status&limit=1`);
  const proj = Array.isArray(projects) ? projects[0] : null;
  if (!proj) die(1, `requirement-check: no projects row reads slug ${project}`);
  // AGT-666: `--new-only` is the waiting-list arm. An executing project's list is arm 3's (AGT-613),
  // so the flag there is a usage error, refused before any further read.
  const newOnly = args["new-only"] === true;
  if (newOnly && proj.status === "executing") {
    die(2, `requirement-check --prepare-list: --new-only is for a waiting list; ${project} is an executing ` +
      "project (its ungraded tickets are offered without the flag)");
  }

  // 1b. AGT-486: THE CHARTERS AND THE FINGERPRINT, in ONE call, before anything else is read. The
  //     function owns the whole answer -- which projects are active, what each is for, the md5 of
  //     that set, and which tickets already hold a live stamp taken under it -- so this file writes
  //     no slug and no charter text of its own (requirements d.5, d.17).
  const { charters, fingerprint, stamped } = await charterState(base, key, "--prepare-list");

  // 1c. AGT-490: WHERE A PARKED TICKET MAY WAIT. One read, beside the charters and never merged
  //     with them: `victoria_parked_homes()` owns which projects are paused or planned, so this
  //     file still names no slug of its own. An empty answer is NOT a refusal -- a list whose
  //     tickets all fit an active charter needs no parking place, and the validator refuses every
  //     parked home for a context that carries none.
  const parkedRpc = await rest(base, key, "POST", "rpc/victoria_parked_homes", {});
  if (!parkedRpc.ok) {
    die(1, `requirement-check: POST rpc/victoria_parked_homes -> HTTP ${parkedRpc.status} ${parkedRpc.text.slice(0, 400)}`);
  }
  const parkedHomes = Array.isArray(parkedRpc.json) ? parkedRpc.json : [];

  // 2. Its epics, or the one named. An `--epic` of another project is refused rather than silently
  //    reorganized under this list's name.
  let epicIds;
  if (typeof args.epic === "string" && args.epic) {
    const one = await get(`epics?id=eq.${enc(args.epic)}&select=id,project_id&limit=1`);
    const e = Array.isArray(one) ? one[0] : null;
    if (!e) die(1, `requirement-check: no epics row reads id ${args.epic}`);
    if (String(e.project_id) !== String(proj.id)) {
      die(1, `requirement-check: epic ${args.epic} belongs to another project, not ${project}`);
    }
    epicIds = [e.id];
  } else {
    const eps = await get(`epics?project_id=eq.${enc(proj.id)}&select=id&order=id.asc`);
    epicIds = (Array.isArray(eps) ? eps : []).map(r => r.id);
    if (epicIds.length === 0) die(1, `requirement-check: ${project} has no epics — there is no list to read`);
  }

  // 3. The tickets. `open` and `partial` only: a `done` row's need was answered by shipping it, and a
  //    `removal proposed` row is already in John's waiting room.
  const listed = await get(
    `backlog_items?epic_id=in.(${epicIds.map(enc).join(",")})&status=in.(open,partial)` +
    "&select=backlog_id,title,description,status,tier,type,priority_class,scope_origin," +
    "scope_rationale,enhancement_claim,epic_id,need_source,need_score&order=backlog_id.asc&limit=1000");
  if (!Array.isArray(listed) || listed.length === 0) {
    die(1, `requirement-check: ${project} has no open or partial tickets to reorganize`);
  }
  // AGT-486: READ ONCE, NOT EVERY RUN. A ticket holding a live `fit-stamp` taken under TODAY's
  // fingerprint has already been read against exactly these charters and placed nowhere, so putting
  // it to her again buys the same answer at the same cost. The count is printed on stderr, never on
  // stdout -- stdout is the prompt.
  let tickets = listed.filter(t => !stamped.has(String(t.backlog_id)));
  const dropped = listed.length - tickets.length;
  console.error(`requirement-check: ${dropped} of ${listed.length} ticket(s) dropped — a live ` +
    `${FIT_STAMP_KIND} at charter fingerprint ${fingerprint} already says they fit no active project`);
  if (tickets.length === 0) {
    die(1, `requirement-check: every open or partial ticket of ${project} already holds a live ` +
      `${FIT_STAMP_KIND} at charter fingerprint ${fingerprint} — there is nothing left to read, and ` +
      "a charter edit is what offers them again");
  }
  // AGT-666: `--new-only` -- ONE read of `victoria_new_waiting()`, and only this slug's rows count.
  if (newOnly) {
    const nw = await rest(base, key, "POST", `rpc/${NEW_WAITING_RPC}`, {});
    if (!nw.ok) {
      die(1, `requirement-check: POST rpc/${NEW_WAITING_RPC} -> HTTP ${nw.status} ${nw.text.slice(0, 400)}`);
    }
    const before = tickets.length;
    tickets = newOnlyFilter(tickets, nw.json, project);
    console.error(`requirement-check: --new-only kept ${tickets.length} of ${before} ticket(s) -- the ones ` +
      `${NEW_WAITING_RPC}() names for ${project}`);
    if (tickets.length === 0) {
      die(1, `requirement-check --prepare-list --new-only: ${project} holds no new waiting ticket that ` +
        `${NEW_WAITING_RPC}() names — there is nothing new to grade on this list`);
    }
  }

  // 3b. AGT-489: WHICH GRADES STAND, AND WHICH TICKETS A PARENT LIFTS. Two rpcs, read ONCE for the
  //     whole list and never per ticket, because both answer over the whole board in one pass and a
  //     per-ticket read would be 43 round trips for the same rows. `grade_standing()` is the
  //     newest `requirement-check` decision unreversed with its before-image's description still
  //     equal to today's (requirements d.13); `parent_project_of_blockers()` is the project an
  //     open/partial ticket of an executing project is blocked by this one (d.11).
  const gradedRpc = await rest(base, key, "POST", "rpc/grade_standing", {});
  if (!gradedRpc.ok) {
    die(1, `requirement-check: POST rpc/grade_standing -> HTTP ${gradedRpc.status} ${gradedRpc.text.slice(0, 400)}`);
  }
  const graded = new Map((Array.isArray(gradedRpc.json) ? gradedRpc.json : [])
    .map(r => [String(r?.backlog_id), r]));
  const parentRpc = await rest(base, key, "POST", "rpc/parent_project_of_blockers", {});
  if (!parentRpc.ok) {
    die(1, `requirement-check: POST rpc/parent_project_of_blockers -> HTTP ${parentRpc.status} ${parentRpc.text.slice(0, 400)}`);
  }
  const parents = new Map((Array.isArray(parentRpc.json) ? parentRpc.json : [])
    .map(r => [String(r?.backlog_id), r?.project_slug ?? null]));
  // AGT-493: AND WHICH OF THEM ARE TOO OLD TO MOVE UNVALIDATED. A third rpc, read ONCE for the
  // whole board like the two above it: `needs_validation()` names every open/partial non-john-named
  // ticket filed more than 14 days ago with no standing `ticket-validation` decision (d.8, d.30).
  // The age rule lives in the function, never here.
  const needsRpc = await rest(base, key, "POST", "rpc/needs_validation", {});
  if (!needsRpc.ok) {
    die(1, `requirement-check: POST rpc/needs_validation -> HTTP ${needsRpc.status} ${needsRpc.text.slice(0, 400)}`);
  }
  const needs = new Set((Array.isArray(needsRpc.json) ? needsRpc.json : [])
    .map(r => String(r?.backlog_id)));
  for (const t of tickets) {
    t.graded = graded.has(String(t.backlog_id));
    t.parent_home = parents.get(String(t.backlog_id)) ?? null;
    t.needs_validation = needs.has(String(t.backlog_id));
  }

  // AND THE ONE THE TURN CANNOT ANSWER IS NOT PUT TO HER. A graded ticket scoring under 3 that no
  // parent lifts cannot move (requirements d.3: only a 3 or more fills a project) and must not be
  // re-graded (d.13) -- so every answer left on it is one the validator would refuse, and the turn
  // buys nothing. It returns the moment its grade reopens or a parent claims it (pattern:9).
  // AGT-493: and neither is the one whose premise nobody has checked in 14 days. Every answer left
  // on it would be refused too -- V8 refuses a `move` and a homing `pass`, V7 refuses a `hold` on a
  // blocker -- so a list turn on it buys nothing; the architect's validation door is what offers it
  // again (d.30, pattern:9).
  // AGT-431: a re-score run holds NOTHING back. The one reason a graded ticket under 3 is not
  // offered is that it must not be re-graded (d.13) -- and John's ruling reopened exactly that, so
  // under `--rescore` the filter would hold back the very tickets the run exists to score.
  // AGT-613: whether this list IS a running project's own -- carried on the context (V9). The offer
  // below is unchanged: a graded 3+ ticket there is still offered and is answered `hold` (V9 refuses
  // a move), so AGT-487's tooling pair and AGT-431's re-score read the list exactly as before.
  // AGT-615 (John 2026-11-06, "why would victoria grade a ticket already graded?"): on a running
  // project's own list a graded ticket is already home -- nothing to move, nothing to re-grade -- so
  // it is NOT offered. `listOffer()` holds the whole rule; `--rescore` still offers every ticket.
  const executing = proj.status === "executing";
  const offered = listOffer(tickets, { rescore, executing });
  const unvalidated = tickets.filter(t => t.needs_validation).length;
  console.error(`requirement-check: ${unvalidated} ticket(s) filed more than 14 days ago hold no standing validation and are not offered -- node scripts/ticket-validation.js --prepare --list=${project}`);
  const heldBack = tickets.length - offered.length;
  tickets = offered;
  console.error(executing && !rescore
    ? `requirement-check: ${heldBack} ticket(s) held back on this running project's list (already graded -- home -- or no validation standing)`
    : `requirement-check: ${heldBack} graded ticket(s) under 3 held back (no re-grade, or ` +
      "no validation standing; offered again when the grade reopens)");
  if (tickets.length === 0) {
    die(1, executing && !rescore
      ? `requirement-check: every ticket on running project ${project} is already graded (or awaits validation) — nothing to grade here`
      : `requirement-check: every ticket left on ${project} is graded, scores under 3 and no ` +
        "parent lifts it — there is nothing a turn could answer, and a description change, John " +
        "reversing a grade or a new blocker offers them again");
  }

  // 4. The candidates, from the allowlist that is DATA (pattern:2). An allowlisted pair this file has
  //    no head column for is a refusal: a candidate she cannot see reads to her as one that is not there.
  const settings = await get("runner_settings?id=eq.1&select=need_source_kinds");
  const kinds = Array.isArray(settings) && Array.isArray(settings[0]?.need_source_kinds)
    ? settings[0].need_source_kinds : [];
  if (kinds.length === 0) die(1, "requirement-check: runner_settings.need_source_kinds is empty — nothing may be cited");
  const candidates = [];
  for (const pair of kinds) {
    if (EXCLUDED_KINDS.includes(pair)) continue;
    const at = String(pair).indexOf(":");
    const table = at === -1 ? "" : String(pair).slice(at + 1);
    const col = CANDIDATE_HEAD[table];
    if (!col) {
      die(1, `requirement-check: runner_settings.need_source_kinds names ${pair}, and this caller ` +
        `has no head column for ${table || "(no table)"} — add one to CANDIDATE_HEAD rather than ` +
        "letting a candidate source the list turn cannot read look like one that does not exist");
    }
    const rows = await get(`${enc(table)}?select=id,${enc(col)}${CANDIDATE_FILTER[table] ? "&" + CANDIDATE_FILTER[table] : ""}&order=id.asc&limit=5000`);
    for (const r of Array.isArray(rows) ? rows : []) {
      candidates.push({ key: `${pair}:${r.id}`, head: cut(r[col], HEAD_CHARS) });
    }
  }
  if (candidates.length === 0) {
    die(1, "requirement-check: the allowlist named no candidate rows at all — there is nothing for a " +
      "ticket to be matched against");
  }

  // 4b. AGT-487: THE SOURCE A TICKET ALREADY CARRIES, read PER TICKET and attached to its own
  //     proposal. A `john:` key John put on a ticket himself may name a row `CANDIDATE_FILTER`
  //     does not hand over (AGT-237's `kind='scope'` decision), and then neither the membership
  //     rule nor AGT-432's echo rule could be satisfied -- so the whole list was refused with no
  //     write. The head travels on the proposal and is NEVER pushed into `candidates`: the pool
  //     stays John's unreversed rulings, or every ticket could cite one ticket's non-ruling source.
  //     A pair the allowlist does not name, a table with no head column and a key naming no row
  //     are all left NULL with ONE stderr line each -- never a `die`, because a ticket whose own
  //     source cannot be read is still a ticket she can rule on the candidates she was handed.
  const candidateKeys = new Set(candidates.map(c => c.key));
  for (const t of tickets) {
    if (blank(t.need_source)) continue;
    const src = String(t.need_source);
    if (candidateKeys.has(src)) continue;          // already in the pool; the proposal needs no head
    const parsed = parseSource(src);
    const col = parsed ? CANDIDATE_HEAD[parsed.table] : null;
    if (!parsed || !kinds.includes(parsed.pair) || !col) {
      console.error(`requirement-check: ${t.backlog_id} carries need_source ${src}, which names ` +
        `${parsed ? `the pair ${parsed.pair}` : "no who:table:id pair"} — no head travels for it ` +
        "(the allowlist and CANDIDATE_HEAD decide what is readable, and this is not a refusal)");
      continue;
    }
    const held = await get(`${enc(parsed.table)}?id=eq.${enc(parsed.id)}&select=id,${enc(col)}&limit=1`);
    const row = Array.isArray(held) ? held[0] : null;
    if (!row) {
      console.error(`requirement-check: ${t.backlog_id} carries need_source ${src} and ` +
        `${parsed.table} holds no row with that id — no head travels for it`);
      continue;
    }
    t.need_source_head = cut(row[col], HEAD_CHARS);
  }

  const task_context = buildListContext({
    project, epics: epicIds, tickets, candidates, kinds, charters, fingerprint,
    parked_homes: parkedHomes, rescore, executing,
  });
  await assembleAndEmit({
    base, key, args, task_context, intentSlug: LIST_INTENT,
    head: {
      list: project, list_executing: executing,
      epics: epicIds.length, tickets: tickets.length, candidates: candidates.length,
      charters: charters.length, charter_fingerprint: fingerprint, dropped,
      // AGT-490: how many places a parked ticket may be sent to wait.
      parked_homes: parkedHomes.length,
      // AGT-489: how many of the tickets offered already hold a standing grade -- the half of the
      // list that can only be moved or held, never graded again.
      graded: tickets.filter(t => t.graded === true).length, held_back: heldBack,
      // AGT-493: how many of the list's tickets are waiting on the architect's validation door.
      needs_validation: unvalidated,
      // AGT-666: present only when the flag was passed, so a run without it prints what it did.
      ...(newOnly ? { new_only: true } : {}),
    },
  });
  die(3, `requirement-check --prepare-list: ${project} — ${tickets.length} ticket(s) against ` +
    `${candidates.length} candidate source(s) and ${charters.length} active charter(s) ` +
    `(fingerprint ${fingerprint}) — ${AWAITING_LIST_ANSWER}`);
}

// ONE answer, TWO writers, then ONE record of the run. The validator runs first and a refusal sends
// nothing at all -- not one pass, not one proposal.
async function applyList(args) {
  const hasCycle = typeof args["cycle-id"] === "string" && args["cycle-id"] !== "";
  const hasSession = typeof args["session-name"] === "string" && args["session-name"] !== "";
  if (hasCycle === hasSession) {
    die(2, "requirement-check --apply-list: exactly one of --cycle-id=<uuid> / --session-name=<name>");
  }
  const answer = readJson(args["apply-list"], "answer");
  const ctx = readJson(args.context, "context");
  const v = validateListVerdict(answer, ctx);
  if (!v.ok) refuse(v.refusals); // nothing is sent

  const { base, key } = creds();
  const body = contextBody(ctx);
  const list = String(body.list);
  const titles = new Map((Array.isArray(body.proposals) ? body.proposals : [])
    .map(p => [String(p?.backlog_id), p?.title ?? null]));
  const cycleId = hasCycle ? args["cycle-id"] : null;
  const sessionName = hasSession ? args["session-name"] : null;
  const startedAt = new Date().toISOString();
  const rows = answer.rows;

  // --- the passes. Each one is exactly what the single-ticket door sends: the row, the proposal it
  //     passed (the ticket's own title) and her account of the turn. THE FUNCTION OWNS THE WRITE.
  for (const row of rows.filter(r => r.verdict === "pass")) {
    const p = {
      ...row,
      proposal: blank(titles.get(String(row.backlog_id)))
        ? String(row.backlog_id) : String(titles.get(String(row.backlog_id))),
      account: answer.account,
      // AGT-489: AND WHERE IT GOES, which no list pass has ever carried -- before this ship only the
      // single-ticket door (`--home`) sent a `home_project`, so a list pass graded the ticket and
      // left it exactly where it was. A blank or absent `home` sends none, which is today's
      // behaviour byte for byte: the ticket is graded and stays on its list.
      ...(blank(row.home) ? {} : { home_project: String(row.home) }),
      // AGT-490: AND WHERE A PARKED (0) TICKET WAITS, when she named a project that does not exist
      // yet. The writer refuses a `new_project` above 0 and sends a 0 that names either one through
      // `park_target()` instead of `placement_target()` -- the choice is the SCORE's, not this
      // file's, so nothing here branches on it.
      ...(blank(row.new_project) ? {} : { new_project: String(row.new_project) }),
    };
    const r = await rest(base, key, "POST", "rpc/apply_requirement_verdict",
      { p_cycle: cycleId, p_session: sessionName, p });
    if (!r.ok) die(1, `requirement-check --apply-list: ${row.backlog_id} pass -> HTTP ${r.status} ${r.text}`);
    const handle = typeof r.json === "string" ? r.json : r.json?.id ?? null;
    if (!handle) die(1, `requirement-check --apply-list: ${row.backlog_id} — the writer returned no handle; got ${r.text.slice(0, 300)}`);
    const d = await rest(base, key, "GET", `runner_decisions?id=eq.${handle}&select=expires_at`);
    const expires = d.ok && Array.isArray(d.json) && d.json[0] ? d.json[0].expires_at : null;
    console.log(`${row.backlog_id}: pass — need_source ${row.need_source}, need_score ${row.need_score}`);
    // Printed only when the ticket actually MOVED, the single-ticket door's own shape. The move is
    // inside the same decision as the score, so the one reverse line below puts both back.
    if (!blank(row.home)) console.log(`Homed: ${row.backlog_id} -> ${row.home}`);
    console.log(`Decision ${handle} — reversible until ${chicago(expires)}: select * from public.reverse_decision('${handle}', 'John', '<why>');`);
  }

  // --- the turned-down rows, `scripts/ticket-owner.js` step 3b: its OWN `removal-proposal` decision,
  //     the FULL row imaged under that decision BEFORE the patch (an image taken afterwards restores
  //     the very status it was meant to undo), then `status = 'removal proposed'`. `removed` is never
  //     written here (SES-113) and `updated_at` is never named (a stamp later than the decision's own
  //     `decided_at` makes reverse_decision() refuse the row, SES-316).
  for (const row of rows.filter(r => r.verdict === "not-needed")) {
    const bid = String(row.backlog_id);
    const dec = await rest(base, key, "POST", "rpc/record_decision", {
      p_cycle_id: cycleId, p_session_name: sessionName,
      p_kind: PROPOSAL_KIND, p_backlog_id: bid,
      p_summary: `${bid} removal proposed: ${row.reason}`,
      p_reasoning: `AGT-281 list reorganization of ${list}, ${startedAt}: no candidate need source ` +
        `supports it — ${row.reason}.` +
        " Reverse this decision to return the row to the drain; removed stays John's (SES-113). pattern:0",
      p_ladder_work_class: null,
    });
    if (!dec.ok) die(1, `requirement-check --apply-list: ${bid} record_decision -> HTTP ${dec.status} ${dec.text}`);
    const handle = typeof dec.json === "string" ? dec.json : dec.json?.id ?? null;
    if (typeof handle !== "string" || handle.length !== 36) {
      die(1, `requirement-check --apply-list: ${bid} record_decision returned ${JSON.stringify(dec.json)}, which is not a decision id`);
    }
    const imaged = await rest(base, key, "GET", `backlog_items?backlog_id=eq.${enc(bid)}&select=*`);
    if (!imaged.ok || !Array.isArray(imaged.json) || imaged.json.length !== 1) {
      die(1, `requirement-check --apply-list: ${bid} read ${Array.isArray(imaged.json) ? imaged.json.length : 0} of 1 row to image`);
    }
    const img = await rest(base, key, "POST", "runner_before_images", [{
      cycle_id: cycleId, session_name: sessionName, table_name: "backlog_items",
      pk_value: imaged.json[0].id, row_data: imaged.json[0], decision_id: handle,
    }], "return=minimal");
    if (!img.ok) die(1, `requirement-check --apply-list: ${bid} before-image -> HTTP ${img.status} ${img.text}`);
    const back = await rest(base, key, "PATCH", `backlog_items?backlog_id=eq.${enc(bid)}`,
      { status: PROPOSED_STATUS }, "return=representation");
    if (!back.ok) die(1, `requirement-check --apply-list: ${bid} PATCH -> HTTP ${back.status} ${back.text}`);
    const patched = Array.isArray(back.json) ? back.json[0] : null;
    if (!patched || patched.status !== PROPOSED_STATUS) {
      die(1, `requirement-check --apply-list: ${bid} status read ${JSON.stringify(patched?.status)}, wanted ${JSON.stringify(PROPOSED_STATUS)}`);
    }
    console.log(`${bid}: not-needed — ${PROPOSED_STATUS}; no row removed (SES-113).`);
    console.log(`Decision ${handle} — one Reverse returns it to the drain: select * from public.reverse_decision('${handle}', 'John', '<why>');`);
  }

  // --- AGT-486: the `no-fit` rows. ONE `runner_decisions` row each and NOTHING ELSE -- no status
  //     PATCH, no before-image, no `audit_findings` row, no `need_source` and no `need_score`. There
  //     is no before-image because there is no "before": the stamp records that this ticket was read
  //     against THESE charters and placed nowhere, and the ticket itself is byte-unchanged. The
  //     summary carries the fingerprint the prepare context was handed, never a freshly read one: a
  //     stamp has to be matchable by the same charter set it was taken under, and a charter edited
  //     between the prepare and the apply must leave the ticket unstamped rather than stamped
  //     against a set she never saw.
  const fingerprint = blank(body.charter_fingerprint) ? null : String(body.charter_fingerprint);
  const noFits = rows.filter(r => r.verdict === "no-fit");
  // AGT-490: the tickets this run sent somewhere to WAIT, counted on the line below beside the
  // moves and the holds.
  const parked = [];
  if (noFits.length && fingerprint === null) {
    die(1, "requirement-check --apply-list: the context carries no charter_fingerprint, and a " +
      `${FIT_STAMP_KIND} without one is a stamp nothing can ever clear`);
  }
  for (const row of noFits) {
    const bid = String(row.backlog_id);
    const dec = await rest(base, key, "POST", "rpc/record_decision", {
      p_cycle_id: cycleId, p_session_name: sessionName,
      p_kind: FIT_STAMP_KIND, p_backlog_id: bid,
      p_summary: fitStampSummary(bid, fingerprint),
      p_reasoning: `AGT-486 list reorganization of ${list}, ${startedAt}: this ticket fits none of ` +
        `the ${(Array.isArray(body.active_charters) ? body.active_charters : []).length} active ` +
        `project charter(s) at fingerprint ${fingerprint} — ${row.reason}.` +
        " Nothing on the ticket changed and it is NOT proposed for removal; it is held out of this" +
        " list's turn while that fingerprint stands, and any charter edit, pause or newly executing" +
        " project offers it again. Reverse this decision to offer it again now. pattern:0",
      p_ladder_work_class: null,
    });
    if (!dec.ok) die(1, `requirement-check --apply-list: ${bid} ${FIT_STAMP_KIND} -> HTTP ${dec.status} ${dec.text}`);
    const handle = typeof dec.json === "string" ? dec.json : dec.json?.id ?? null;
    if (typeof handle !== "string" || handle.length !== 36) {
      die(1, `requirement-check --apply-list: ${bid} record_decision returned ${JSON.stringify(dec.json)}, which is not a decision id`);
    }
    console.log(`${bid}: no-fit — ${FIT_STAMP_KIND} recorded; nothing on the ticket changed, no removal proposed.`);
    console.log(`Decision ${handle} — one Reverse offers it again: select * from public.reverse_decision('${handle}', 'John', '<why>');`);

    // AGT-490: AND A `no-fit` MAY ALSO SAY WHERE IT WAITS. The stamp above is unchanged and comes
    // FIRST -- it records that this ticket was read against these charters and fits none of them,
    // which stays true whether or not it is parked. The park is a second, separate write under its
    // own `placement` decision: John's call is that a placed `no-fit` stays UNGRADED, so no
    // `need_source` and no `need_score` travel with it and the writer takes no grade check on it.
    if (blank(row.home) && blank(row.new_project)) continue;
    const target = blank(row.home) ? String(row.new_project) : String(row.home);
    const park = await rest(base, key, "POST", "rpc/apply_requirement_verdict", {
      p_cycle: cycleId, p_session: sessionName,
      p: {
        verdict: PARK_VERDICT, backlog_id: bid, reason: row.reason,
        ...(blank(row.home) ? { new_project: String(row.new_project) } : { home_project: String(row.home) }),
        account: answer.account,
      },
    });
    if (!park.ok) die(1, `requirement-check --apply-list: ${bid} ${PARK_VERDICT} -> HTTP ${park.status} ${park.text}`);
    const parkHandle = typeof park.json === "string" ? park.json : park.json?.id ?? null;
    if (!parkHandle) die(1, `requirement-check --apply-list: ${bid} — the writer returned no handle; got ${park.text.slice(0, 300)}`);
    const pd = await rest(base, key, "GET", `runner_decisions?id=eq.${parkHandle}&select=expires_at`);
    const parkExpires = pd.ok && Array.isArray(pd.json) && pd.json[0] ? pd.json[0].expires_at : null;
    parked.push(bid);
    console.log(`Parked: ${bid} -> ${target}`);
    console.log(`Decision ${parkHandle} — reversible until ${chicago(parkExpires)}: select * from public.reverse_decision('${parkHandle}', 'John', '<why>');`);
  }

  // --- AGT-489: the `move` rows. The SAME writer the passes use and the same one handle back, but
  //     under its own decision kind (`MOVE_KIND`) because a move is NOT a grade: it carries no
  //     need_source and no need_score, it re-reads neither, and `apply_requirement_verdict()`
  //     refuses it outright unless `grade_standing()` already names the ticket. Everything the
  //     placement turns on -- the ticket John named, the blocker whose parent decides for it, the
  //     executing project's oldest epic -- is `placement_target()`'s, not this file's.
  const moves = rows.filter(r => r.verdict === "move");
  for (const row of moves) {
    const bid = String(row.backlog_id);
    const r = await rest(base, key, "POST", "rpc/apply_requirement_verdict", {
      p_cycle: cycleId, p_session: sessionName,
      p: {
        verdict: "move", backlog_id: bid, reason: row.reason,
        home_project: String(row.home), account: answer.account,
      },
    });
    if (!r.ok) die(1, `requirement-check --apply-list: ${bid} move -> HTTP ${r.status} ${r.text}`);
    const handle = typeof r.json === "string" ? r.json : r.json?.id ?? null;
    if (!handle) die(1, `requirement-check --apply-list: ${bid} — the writer returned no handle; got ${r.text.slice(0, 300)}`);
    const d = await rest(base, key, "GET", `runner_decisions?id=eq.${handle}&select=expires_at`);
    const expires = d.ok && Array.isArray(d.json) && d.json[0] ? d.json[0].expires_at : null;
    console.log(`${bid}: move — ${row.reason}`);
    console.log(`Homed: ${bid} -> ${row.home}`);
    console.log(`Decision ${handle} — reversible until ${chicago(expires)}: select * from public.reverse_decision('${handle}', 'John', '<why>');`);
  }

  // --- AGT-489: the `hold` rows. NOTHING IS WRITTEN -- not a decision, not a stamp, not a column.
  //     A hold says the grade stands and the ticket waits its turn, and the record of that is the
  //     grade already on the board; a row written here would be a second copy of it (pattern:93).
  const holds = rows.filter(r => r.verdict === "hold");
  for (const row of holds) {
    console.log(`${String(row.backlog_id)}: hold — ${row.reason}`);
  }

  // --- THE RUN'S ONE RECORD, as ticket-owner's recordNightly() writes its own: the parent row is read
  //     for its `model` and nothing else where a cycle is the author, because this door calls no model
  //     itself and `model` is how the brief says which lane ruled. With `--session-name` the model
  //     comes from the prepare context, which is the model the turn actually ran on.
  let model = typeof ctx?.model === "string" && ctx.model ? ctx.model : null;
  if (cycleId) {
    const parent = await rest(base, key, "GET", `runner_cycles?id=eq.${enc(cycleId)}&select=model`);
    if (!parent.ok || !Array.isArray(parent.json) || parent.json.length !== 1) {
      die(1, `requirement-check --apply-list: parent cycle ${cycleId} not found — a run row attributed to a cycle that does not exist is worse than no row`);
    }
    model = parent.json[0].model ?? model;
  }
  if (!model) {
    die(1, "requirement-check --apply-list: the prepare context carries no model — the run row must say which model ruled the list");
  }
  const notes = runLine(list, rows);
  const cyc = await rest(base, key, "POST", "runner_cycles", {
    est_tokens_qa: 0,
    started_at: startedAt,
    ended_at: new Date().toISOString(),
    stamp: "session victoria-reorg",
    trigger: "scheduled",
    model,
    outcome: "shipped",
    item_id: null,
    notes,
  }, "return=representation");
  if (!cyc.ok) die(1, `requirement-check --apply-list: runner_cycles -> HTTP ${cyc.status} ${cyc.text}`);
  const cycRow = Array.isArray(cyc.json) ? cyc.json[0] : null;
  if (!cycRow) die(1, `requirement-check --apply-list: the runner_cycles POST returned no row; got ${cyc.text.slice(0, 300)}`);
  console.log(`${notes}`);
  // AGT-489: the placements, on their OWN line. `runLine()` is byte-unchanged (agt-281 pins that
  // string), and the two counts a run of this door now also has to report go beside it.
  console.log(`moves: ${moves.length}, holds: ${holds.length}, parked: ${parked.length}`);
  console.log(`runner_cycles ${cycRow.id} — the run's one record (model ${model}).`);
  process.exitCode = 0;
}

// --- AGT-431: THE RE-SCORE REPORT -------------------------------------------------------------
//
// ONE yes/no row for John, and the thing it asks about is the PICK'S OWN ORDER rather than any
// score of hers: the Designer's call (b). It writes no ticket column, no decision and no grade --
// the grades are already on the board from `--apply-list`, and a second copy of them here would be
// a second answer to "what does this ticket score" (pattern:93).
//
// EVERY NUMBER IS READ, NOT DERIVED HERE. The order is `prime_directive_queue()`'s own `pos` (the
// one SQL home the picker and the briefing both read, SES-236); the standing grade is
// `grade_standing()`; the date and her words are the decision row that function names. This file
// re-ranks nothing: a report that computed its own order would be asking John to accept an order
// nothing runs.
//
// THE CREATION IS IMAGED BEFORE THE ROW EXISTS. `row_data: null` under this cycle is what makes
// the question reversible at all -- there is no "before" for a row being created, and the image
// says so in the one shape `reverse_decision()`'s readers already take. It goes FIRST: an image
// written after the insert is an image of a row the Reverse was meant to undo.
//
// AND IT ASKS ONCE. An open `q-agt-431-rescore*` row means John has not answered the last one yet,
// and a second question about the same order is a second addressee for one decision -- refused
// here, before any read of the board.
async function rescoreReport(args) {
  // BEFORE creds(): a missing cycle id is an argument fault, and an argument fault that costs a
  // credential read reads as an environment fault to whoever runs it.
  const cycleId = typeof args["cycle-id"] === "string" ? args["cycle-id"] : "";
  if (!cycleId) die(2, "requirement-check --rescore-report: --cycle-id=<uuid> is required");

  const { base, key } = creds();
  const get = async q => {
    const r = await rest(base, key, "GET", q);
    if (!r.ok) die(1, `requirement-check: GET ${q} -> HTTP ${r.status} ${r.text.slice(0, 400)}`);
    return r.json;
  };
  const rpc = async name => {
    const r = await rest(base, key, "POST", `rpc/${name}`, {});
    if (!r.ok) die(1, `requirement-check: POST rpc/${name} -> HTTP ${r.status} ${r.text.slice(0, 400)}`);
    return Array.isArray(r.json) ? r.json : [];
  };

  const standing = await get(`runner_questions?qid=like.${RESCORE_QID}*&status=eq.open&select=id,qid,asked_at`);
  if (Array.isArray(standing) && standing.length) {
    die(1, `requirement-check --rescore-report: ${standing.length} open ${RESCORE_QID}* question(s) ` +
      `already stand (${standing.map(q => `${q.qid} ${q.id}`).join(", ")}) — John answers that one ` +
      "before the same order is put to him twice; nothing was written");
  }

  // The lists this run covers: the executing projects, in the priority order the picker runs them.
  const projects = await get("projects?status=eq.executing&select=id,slug,name,priority&order=priority");
  if (!Array.isArray(projects) || projects.length === 0) {
    die(1, "requirement-check --rescore-report: no project reads status executing — there is no " +
      "order to put to anyone");
  }

  // The two whole-board reads, ONCE each: which grade stands on which ticket, and where the pick
  // actually runs it.
  const grades = new Map((await rpc("grade_standing")).map(r => [String(r?.backlog_id), r?.decision_id ?? null]));
  const queue = new Map((await rpc("prime_directive_queue"))
    .filter(r => r?.lane !== "board" && r?.pos !== null && r?.pos !== undefined && r?.ref)
    .map(r => [String(r.ref), Number(r.pos)]));

  // The tickets, per project, in the order the board reads them: the highest score first, a ticket
  // with no score last, ties by id so two runs of this report print the same lines (pattern:127).
  const listed = [];
  for (const p of projects) {
    const eps = await get(`epics?project_id=eq.${enc(p.id)}&select=id&order=id.asc`);
    const epicIds = (Array.isArray(eps) ? eps : []).map(r => r.id);
    if (epicIds.length === 0) continue;
    const rows = await get(
      `backlog_items?epic_id=in.(${epicIds.map(enc).join(",")})&status=in.(open,partial)` +
      "&select=backlog_id,need_score&order=need_score.desc.nullslast,backlog_id.asc&limit=1000");
    for (const t of Array.isArray(rows) ? rows : []) listed.push({ slug: String(p.slug), ...t });
  }
  if (listed.length === 0) {
    die(1, "requirement-check --rescore-report: the executing projects hold no open or partial " +
      "ticket — there is no order to put to anyone");
  }

  // Her words and the day she wrote them, in ONE read of the decisions `grade_standing()` named.
  const ids = [...new Set(listed.map(t => grades.get(String(t.backlog_id))).filter(Boolean))];
  const decisions = new Map();
  if (ids.length) {
    const rows = await get(`runner_decisions?id=in.(${ids.map(enc).join(",")})&select=id,decided_at,reasoning&limit=1000`);
    for (const d of Array.isArray(rows) ? rows : []) decisions.set(String(d.id), d);
  }

  const lines = [];
  const picked = [];
  for (const t of listed) {
    const id = String(t.backlog_id);
    const pos = queue.has(id) ? queue.get(id) : null;
    if (pos !== null) picked.push({ id, pos });
    const dec = decisions.get(String(grades.get(id) ?? "")) ?? null;
    const reasoning = dec ? String(dec.reasoning ?? "") : null;
    const score = t.need_score === null || t.need_score === undefined ? "-" : String(t.need_score);
    // The Designer's call (e): a parked ticket is written 0. A 1 whose reason begins with the parked
    // prefix is a STAND-IN for that 0 -- flagged on its own line rather than silently read as a 1,
    // because `countable_tickets_per_project()` matches the prefix and the score separately.
    const standIn = Number(t.need_score) === 1 && reasoning !== null && reasoning.startsWith(PARKED_PREFIX)
      ? " (stand-in 1)" : "";
    const gradedOn = dec && dec.decided_at ? String(dec.decided_at).slice(0, 10) : "ungraded";
    lines.push(`${t.slug} | ${id} | ${pos === null ? "pick not offered" : `pick #${pos}`} | ` +
      `${score}${standIn} | ${gradedOn} | ${reasoning === null ? "(none)" : cut(reasoning, 160)}`);
  }

  picked.sort((a, b) => a.pos - b.pos);
  const order = picked.length ? picked.map(p => `#${p.pos} ${p.id}`).join(", ") : "(none offered)";
  const slugs = projects.map(p => String(p.slug)).join(", ");
  // The Central day, the stamp every write of this platform's days carries. One question per day:
  // a second run on the same day collides on `qid` rather than asking twice.
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  const qid = `${RESCORE_QID}-${today}`;
  const question = `Victoria re-scored the ${lines.length} open tickets of the executing projects ` +
    `(${slugs}) under her severity tree; the pick now runs them ${order}. Do you accept this order?`;
  const context = `Cycle ${cycleId}. project | ticket | pick | score | graded on | her reason\n` +
    lines.join("\n") +
    "\n\nYES means the order stands. NO means you re-score by your own word and the next pass echoes it.";

  const img = await rest(base, key, "POST", "runner_before_images", {
    cycle_id: cycleId, table_name: "runner_questions", pk_value: qid, row_data: null,
  }, "return=minimal");
  if (!img.ok) {
    die(1, `requirement-check --rescore-report: before-image -> HTTP ${img.status} ${img.text.slice(0, 400)} ` +
      "— the question is NOT asked without one; nothing was written");
  }
  const asked = await rest(base, key, "POST", "runner_questions", {
    qid, question, context, asked_cycle: cycleId, asked_at: new Date().toISOString(), status: "open",
  }, "return=representation");
  if (!asked.ok) {
    die(1, `requirement-check --rescore-report: runner_questions -> HTTP ${asked.status} ${asked.text.slice(0, 400)}`);
  }
  const row = Array.isArray(asked.json) ? asked.json[0] : asked.json;
  if (!row || !row.id) {
    die(1, `requirement-check --rescore-report: the insert returned no row; got ${asked.text.slice(0, 300)}`);
  }

  console.log(question);
  for (const line of lines) console.log(line);
  console.log(`runner_questions ${row.id} (${qid})`);
  process.exitCode = 0;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.prepare) return prepare(args);
  if (args["prepare-list"]) return prepareList(args);
  if (args["dry-run"]) return dryRun(args);
  if (args.apply) return apply(args);
  if (args["apply-list"]) return applyList(args);
  if (args["rescore-report"]) return rescoreReport(args);
  die(2, "usage: requirement-check.js --prepare --ticket=<ID> --source=<who:table:id> [--home=<slug>] [--out=<path>] [--json] | --dry-run=<answer.json> --context=<prepare.json> | --apply=<answer.json> --context=<prepare.json> (--cycle-id=<uuid> | --session-name=<name>) | --prepare-list --project=<slug> [--epic=<uuid>] [--rescore] [--new-only] [--out=<path>] [--json] | --rescore-report --cycle-id=<uuid> | --apply-list=<answer.json> --context=<prepare.json> (--cycle-id=<uuid> | --session-name=<name>)");
}

// Importing this module for its exports must never run the CLI (SES-45).
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch(e => {
    if (e instanceof Exit) return;
    process.stderr.write(`requirement-check: ${e.stack || e.message}\n`);
    process.exitCode = 1;
  });
}
