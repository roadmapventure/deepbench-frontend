// DeepBench v7.0.494 | tests/regression/ses-394-agent-row-gate.test.mjs | SES-394
//
// Pins scripts/agent-row-gate.js — the callable form of governance rule AGENT-ROW-AGREED-TICKET
// (public.governance_rules, canonical home .claude/rules/agent-roster-inert.md, rendered into
// docs/ARCHITECTURE.md §19v). The rule says an agent-row write named by a ticket John agreed to is
// BUILD WORK with a before-image, not an approval card — and keeps three things gated. This file
// exists to stop the three gated ones quietly becoming two.
//
// WHY THE MATRIX IS SHAPED IN PAIRS, and why it must not be "tidied" into a list of passing cases.
// STANDARDS.md Section 4's LOO-013 lesson: a test must assert WHICH BRANCH FIRED, and the only way
// to do that for a classifier is to hold everything constant but the one input under test and show
// the verdict MOVES. So every gated case below has a build twin differing in exactly one field:
//
//   {create,       john-named} build   ⟷ {create,       discovered}                    gated
//   {edit-active,  john-named} build   ⟷ {edit-active,  discovered}                    gated
//   {create,  discovered, decisionNamesTicket:true, decisionNamesChange:true}   build
//                                      ⟷ {create, discovered, decisionNamesTicket:true} undecided
//                                      ⟷ {create, …, decisionNamesTicket:true, decisionNamesChange:false} gated
//                                      ⟷ {create,       discovered}                    gated
//   {create,       john-named} build   ⟷ {activate,     john-named}                    gated
//   {create,       john-named} build   ⟷ {create, john-named, agentKnownToJohn:false}  gated
//
// A suite that only asserted the five `build` rows would pass against a classifier that returns
// "build" unconditionally — the exact vacuous green SES-28 was written about.
//
// THE NEGATIVE FIXTURE IS A LIVE BOARD VALUE, not an invented string: `discovered` is what
// public.backlog_items.scope_origin actually reads on DAT-27/DAT-28/DAT-29 today. A fixture of
// "not-john-named" would pass while proving nothing about the values the CLI will really see.
//
// CREDENTIAL SPLIT. Parts A and B run everywhere and are the substance of the pin. Part C reaches
// the live board and DECLARES itself not-run where credentials are absent (SES-180's notRun), never
// silently skipping — an invisible gap is indistinguishable from coverage.

import { spawnSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun, notRun } from "./_lib/self-run.js";
import {
  classifyAgentRowWrite, RULE_ID, ACTIONS,
  EXIT_FOR, buildUndecidedCard, withOpenAskCheck, CARD_DISPLAY_PREFIX,
} from "../../scripts/agent-row-gate.js";

// AGT-759 (v7.0.1164) — THE SECOND LIMB IS TWO HALVES, AND THE PIN NOW SAYS WHICH ONE CARRIED.
// The rule's words are "an unreversed runner_decisions row names both the ticket and the change".
// Before AGT-759 only the ticket half existed as an input, and `if (!byScope && !byDecision)` put a
// ticket carrying the ticket half ALONE through the SAME door as one carrying both — AGT-160 read
// `build`/`agreed-ticket` on `scope_origin = 'discovered'` with no part of the decision's prose
// read by anybody. `decisionNamesChange` is now the fifth input, tri-state exactly as
// `agentKnownToJohn` is, so the three outcomes below are three different facts and the matrix holds
// a twin for each: `true` builds, `false` is John's again (`change-denied`), and UNREAD is a
// QUESTION (`undecided`/`change-unread`, exit 3) rather than either answer. A matrix that kept only
// the `true` row would pass against a classifier that ignored the input entirely.

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const GATE = path.join(REPO, "scripts", "agent-row-gate.js");

function eq(actual, expected, what) {
  if (actual !== expected) {
    throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// --- Part A: the helper matrix (kickoff §6) ----------------------------------------------------

function partA() {
  const matrix = [
    { label: "{create, john-named}",
      input: { action: "create", scopeOrigin: "john-named" }, expect: "build" },
    { label: "{create, discovered} — the SAME seed, one field moved",
      input: { action: "create", scopeOrigin: "discovered" }, expect: "gated" },
    { label: "{edit-active, john-named}",
      input: { action: "edit-active", scopeOrigin: "john-named" }, expect: "build" },
    { label: "{edit-active, discovered}",
      input: { action: "edit-active", scopeOrigin: "discovered" }, expect: "gated" },
    { label: "{create, discovered, decisionNamesTicket:true} — the second limb carries it alone",
      input: { action: "create", scopeOrigin: "discovered", decisionNamesTicket: true }, expect: "undecided" },
    { label: "{…, decisionNamesChange:true} — the SAME row, the change half READ and affirmed",
      input: { action: "create", scopeOrigin: "discovered", decisionNamesTicket: true, decisionNamesChange: true },
      expect: "build" },
    { label: "{…, decisionNamesChange:false} — the SAME row, the change half READ and denied",
      input: { action: "create", scopeOrigin: "discovered", decisionNamesTicket: true, decisionNamesChange: false },
      expect: "gated" },
    { label: "{create, john-named, decisionNamesTicket:true} — the FIRST limb stands alone; the change half is never asked of it",
      input: { action: "create", scopeOrigin: "john-named", decisionNamesTicket: true }, expect: "build" },
    { label: "{activate, john-named} — the hire card survives the strongest authority",
      input: { action: "activate", scopeOrigin: "john-named" }, expect: "gated" },
    { label: "{create, john-named, agentKnownToJohn:false} — an agent John has not seen",
      input: { action: "create", scopeOrigin: "john-named", agentKnownToJohn: false }, expect: "gated" },
  ];

  for (const c of matrix) {
    const got = classifyAgentRowWrite(c.input);
    eq(got.verdict, c.expect, `classifyAgentRowWrite ${c.label}`);
    eq(got.rule, RULE_ID, `classifyAgentRowWrite ${c.label} names the deciding rule`);
    if (!got.reason || typeof got.reason !== "string" || got.reason.length < 20) {
      throw new Error(`classifyAgentRowWrite ${c.label}: reason must name the deciding clause, got ${JSON.stringify(got.reason)}`);
    }
  }

  // WHICH CLAUSE DECIDED, not merely which verdict — the LOO-013 assertion. Three inputs below all
  // return "gated", and a verdict-only check cannot tell them apart; that indistinguishability is
  // exactly how a collapsed precedence order would hide. If `activate` ever fell through to the
  // authority clause, {activate, john-named} would STILL read "gated" while the hire card had quietly
  // stopped being the reason — and a later ticket that made the authority clause more permissive
  // would then silently unlock activation. Asserted on the machine-readable `clause`, never by
  // pattern-matching the English `reason` (a second reader of an unversioned format, SES-45).
  eq(classifyAgentRowWrite({ action: "activate", scopeOrigin: "john-named" }).clause,
    "hire-card", "{activate, john-named} must be gated BY THE HIRE-CARD clause");
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "john-named", agentKnownToJohn: false }).clause,
    "unseen-agent", "{create, john-named, agentKnownToJohn:false} must be gated BY THE UNSEEN-AGENT clause");
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "discovered" }).clause,
    "no-authority", "{create, discovered} must be gated BY THE AUTHORITY clause");
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "john-named" }).clause,
    "agreed-ticket", "{create, john-named} must be built BY THE AGREED-TICKET clause");
  // WHICH HALF OF THE SECOND LIMB, not merely which verdict (AGT-759). All four rows below hold
  // `decisionNamesTicket: true` and differ ONLY in `decisionNamesChange`, so a classifier that
  // dropped the fifth input would answer one of them wrongly — and a verdict-only check on the
  // `undecided` row could not tell `change-unread` from the open-ask clause further down.
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "discovered", decisionNamesTicket: true }).clause,
    "change-unread", "the ticket half ALONE reaches the unread-change clause, never the authority one");
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "discovered", decisionNamesTicket: true, decisionNamesChange: true }).clause,
    "agreed-ticket", "both halves of the decision limb reach the same clause as the scope_origin limb");
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "discovered", decisionNamesTicket: true, decisionNamesChange: false }).clause,
    "change-denied", "a READ-AND-DENIED change half is John's again, and says so in its own clause");
  // `undefined` must not gate the way `false` does on this input either — the same asymmetry as
  // `agentKnownToJohn`, read in the other direction: unread is a question, denied is a refusal.
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "discovered", decisionNamesTicket: true, decisionNamesChange: undefined }).verdict,
    "undecided", "decisionNamesChange undefined is not an assertion of false");
  // The reason on the built row names BOTH halves, which is the fact a reviewer reconstructing the
  // decision needs — "it was allowed" is not that fact (the classifier's own rule, one file over).
  if (!classifyAgentRowWrite({ action: "create", scopeOrigin: "discovered", decisionNamesTicket: true, decisionNamesChange: true })
    .reason.includes("names this ticket AND the change")) {
    throw new Error("a build carried by the decision limb alone must name BOTH halves in its reason");
  }
  // A `john-named` ticket never reaches the change-half clauses at all: the first limb stands alone,
  // so a reader's `false` on the change half cannot subtract from an authority it is not part of.
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "john-named", decisionNamesChange: false }).clause,
    "agreed-ticket", "scope_origin = 'john-named' is the rule's FIRST limb and is not conditioned on the change half");

  // THE OPEN-ASK CROSS-CHECK, by value (AGT-759 QA 3). A `build` is the one verdict that lets an
  // unattended cycle write an active agent's row, so it must not stand while an OPEN
  // runner_questions row already names that ticket. The two controls are what make this a real
  // check rather than a constant: `AGT-16` is a SUBSTRING of `AGT-160`, so a plain `includes()`
  // would block the wrong ticket forever, and an `answered` row is an ask that has already landed.
  const built = classifyAgentRowWrite({ action: "create", scopeOrigin: "john-named" });
  eq(built.verdict, "build", "the open-ask controls start from a real build verdict");
  const asked = withOpenAskCheck(built, "AGT-160",
    [{ qid: "gate-card-1", question: "Does AGT-160's decision name this change?", status: "open" }]);
  eq(asked.verdict, "undecided", "an OPEN ask naming the ticket turns a build into a question");
  eq(asked.clause, "open-ask", "and names its own clause, not the rule's");
  eq(asked.rule, null, "and does not attribute itself to the rule — the ask said this, not AGENT-ROW-AGREED-TICKET");
  if (!asked.reason.includes("gate-card-1")) {
    throw new Error(`an open-ask undecided must name the qid that caused it, got ${JSON.stringify(asked.reason)}`);
  }
  eq(withOpenAskCheck(built, "AGT-160", [{ qid: "q-near", question: "what about AGT-16 then", status: "open" }]).verdict,
    "build", "a near-miss ticket id (AGT-16 inside AGT-160) must leave the build standing");
  eq(withOpenAskCheck(built, "AGT-160", [{ qid: "q-done", question: "Does AGT-160 ship?", status: "answered" }]).verdict,
    "build", "an ANSWERED ask is not an open one and must leave the build standing");
  eq(withOpenAskCheck(built, "AGT-160", []).verdict, "build", "an empty ask board leaves the build standing");
  // It only ever moves a `build`: a gated verdict is already John's, and re-labelling it a question
  // would make a refusal look answerable by somebody other than him.
  eq(withOpenAskCheck(classifyAgentRowWrite({ action: "activate", scopeOrigin: "john-named" }), "AGT-160",
    [{ qid: "x", question: "AGT-160", status: "open" }]).clause,
    "hire-card", "an open ask must not re-label a gated verdict as a question");

  // THE EXIT MAP AND THE CARD. 3 is scripts/decide-gated-card.js's "awaiting the answer" code, and
  // the card is what makes exit 3 answerable rather than silent.
  eq(EXIT_FOR.build, 0, "EXIT_FOR.build");
  eq(EXIT_FOR.gated, 1, "EXIT_FOR.gated — doubles as cannot-run");
  eq(EXIT_FOR.undecided, 3, "EXIT_FOR.undecided — decide-gated-card.js's awaiting-the-answer code");
  eq(Object.isFrozen(EXIT_FOR), true, "EXIT_FOR is frozen — a caller must read the same table emit() does");
  const card = buildUndecidedCard({ ticket: "AGT-160", action: "edit-active", clause: "change-unread", reason: "the change half is unread" });
  eq(card.kind, "gated_before_build", "the card kind runner_items_kind_check admits and build-briefing.mjs §6 renders");
  eq(card.backlog_id, "AGT-160", "the card names its ticket");
  // `ck_runner_items_epic_id_review_only` admits an epic_id only on a card whose backlog_id is NULL.
  eq(card.epic_id, null, "a card naming a ticket keeps epic_id NULL by constraint, not by omission");
  eq(card.display_ref.startsWith(CARD_DISPLAY_PREFIX), true,
    `the display_ref carries the prefix the already-filed check searches on, got ${JSON.stringify(card.display_ref)}`);
  for (const k of ["title", "value_case", "before_after", "qa_evidence", "plain_cant", "plain_after", "plain_worth"]) {
    if (typeof card[k] !== "string" || card[k].trim() === "") {
      throw new Error(`buildUndecidedCard must fill ${k} — a card John cannot read asks him nothing`);
    }
  }
  let threw = false;
  try { buildUndecidedCard({ action: "edit-active" }); } catch { threw = true; }
  eq(threw, true, "a card with no ticket asks John about nothing and must refuse to exist");

  // `undefined` must NOT gate the way `false` does — the asymmetry the CLI depends on. If this ever
  // became a plain falsy test, every CLI call would return gated and the script would be a constant.
  eq(classifyAgentRowWrite({ action: "create", scopeOrigin: "john-named", agentKnownToJohn: undefined }).verdict,
    "build", "agentKnownToJohn undefined is not an assertion of false");

  // An action outside the three fails closed and does NOT claim the rule decided it.
  const bogus = classifyAgentRowWrite({ action: "delete-agent", scopeOrigin: "john-named" });
  eq(bogus.verdict, "gated", "an unrecognised action fails closed");
  eq(bogus.rule, null, "an unrecognised action does not attribute itself to the rule");
  eq(bogus.clause, "unknown-action", "an unrecognised action names its own clause, not the rule's");
  eq(ACTIONS.join(","), "create,edit-active,activate", "the action vocabulary is the kickoff's three");
}

// --- Part B: the CLI, credential-free half -----------------------------------------------------
//
// The contract's own words: "missing env var → exit 1 naming it, never a silent pass." Asserted by
// running the real CLI with both variables REMOVED from the child's environment — a deleted key,
// not an empty string, because an unattended cloud cycle has the key absent rather than blank and a
// test that only covers "" would miss the live shape (the SES-215 lesson, one file over).
function partB() {
  const env = { ...process.env };
  delete env.SUPABASE_URL;
  delete env.SUPABASE_SERVICE_KEY;

  const r = spawnSync(process.execPath, [GATE, "--ticket=AGT-70", "--action=create"], { env, encoding: "utf8" });
  eq(r.status, 1, "CLI with no credentials must exit 1 (gated), never 0");
  const out = `${r.stdout}${r.stderr}`;
  if (!out.includes("SUPABASE_URL") || !out.includes("SUPABASE_SERVICE_KEY")) {
    throw new Error(`CLI with no credentials must NAME the missing env var(s); printed: ${out.trim()}`);
  }
  if (!/NOT a pass/i.test(out)) {
    throw new Error(`CLI with no credentials must say it is not a pass; printed: ${out.trim()}`);
  }

  // A missing flag is the same fail-closed direction, and must not be reported as a verdict.
  const noFlags = spawnSync(process.execPath, [GATE], { env, encoding: "utf8" });
  eq(noFlags.status, 1, "CLI with no flags must exit 1");
}

// --- Part C: the CLI against the live board, both directions -----------------------------------

async function partC() {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!base || !key) {
    notRun("SES-394 part C — the live CLI both directions",
      "SUPABASE_URL / SUPABASE_SERVICE_KEY are absent, so the CLI could not read backlog_items.scope_origin. " +
      "Run the suite with credentials exported (STANDARDS.md Section 2 rule 5) to cover this half.");
    return;
  }

  // `extra` narrows the pick, and the `discovered` direction NEEDS it as of AGT-759: a discovered
  // ticket that cites an unreversed John decision now answers `undecided`, not `gated`, so the
  // gated-direction fixture must be a discovered ticket with NO citation or this arm would go red
  // the day the first such ticket by id happens to carry one. The `john-named` pick needs no
  // narrowing — the first limb stands alone whatever `need_source` reads.
  async function ticketWith(scopeOrigin, extra = "") {
    const url = `${base.replace(/\/+$/, "")}/rest/v1/backlog_items` +
      `?select=backlog_id&scope_origin=eq.${encodeURIComponent(scopeOrigin)}${extra}&order=backlog_id.asc&limit=1`;
    const res = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`backlog_items read failed: HTTP ${res.status} ${res.statusText}`);
    const rows = await res.json();
    return Array.isArray(rows) && rows.length ? rows[0].backlog_id : null;
  }

  // Read the fixtures off the live board rather than hardcoding two ticket ids: a ticket's
  // scope_origin is editable, so a pinned id is a test that silently stops testing the direction it
  // was written for the day somebody retypes that field.
  const named = await ticketWith("john-named");
  const discovered = await ticketWith("discovered", "&need_source=is.null");

  if (!named || !discovered) {
    notRun("SES-394 part C — the live CLI both directions",
      `the board currently has ${named ? "" : "no john-named ticket"}${!named && !discovered ? " and " : ""}` +
      `${discovered ? "" : "no discovered ticket"}, so one direction has no fixture to run against.`);
    return;
  }

  const run = (ticket) => spawnSync(process.execPath, [GATE, `--ticket=${ticket}`, "--action=create"], { encoding: "utf8" });

  const ok = run(named);
  eq(ok.status, 0, `CLI --ticket=${named} --action=create (scope_origin john-named) must exit 0`);
  if (!ok.stdout.includes("BUILD") || !ok.stdout.includes("john-named")) {
    throw new Error(`CLI on ${named} must print a BUILD verdict naming the scope_origin it read; printed: ${ok.stdout.trim()}`);
  }

  const gated = run(discovered);
  eq(gated.status, 1, `CLI --ticket=${discovered} --action=create (scope_origin discovered) must exit 1`);
  const gatedOut = `${gated.stdout}${gated.stderr}`;
  if (!gatedOut.includes("GATED") || !gatedOut.includes("discovered")) {
    throw new Error(`CLI on ${discovered} must print a GATED verdict naming the scope_origin it read; printed: ${gatedOut.trim()}`);
  }

  // The footnote is true only of the no-authority clause, so it must appear there and NOWHERE else:
  // an `activate` is never build work however the ticket was agreed, and telling a reader a decision
  // row "would still make it build work" about a hire card would be a false statement printed by the
  // gate itself.
  if (!gatedOut.includes("judged on scope_origin alone")) {
    throw new Error(`a no-authority GATED line must carry the scope_origin-alone footnote; printed: ${gatedOut.trim()}`);
  }
  const act = spawnSync(process.execPath, [GATE, `--ticket=${named}`, "--action=activate"], { encoding: "utf8" });
  eq(act.status, 1, `CLI --ticket=${named} --action=activate must exit 1 even on a john-named ticket`);
  const actOut = `${act.stdout}${act.stderr}`;
  if (actOut.includes("judged on scope_origin alone")) {
    throw new Error(`a hire-card GATED line must NOT claim a decision row could make it build work; printed: ${actOut.trim()}`);
  }

  // The two runs differ ONLY in the ticket id, and the board value they each printed is in the
  // output above — so the exit codes cannot both be explained by anything but the classifier.
  const unknown = run("SES-000-NOT-A-TICKET");
  eq(unknown.status, 1, "CLI on a ticket with no row must exit 1 rather than pass");

  // AGT-759 — THE THIRD VERDICT, LIVE. AGT-160 is the row the defect was measured on: it reads
  // `scope_origin = 'discovered'` and cites an unreversed John decision, so it carries the TICKET
  // half of the second limb and nothing has read the change half. On origin/dev this exact command
  // exits 0 `build`/`agreed-ticket`; it must now exit 3. The row's SHAPE is read rather than
  // assumed, and a shape that has moved is declared not-run instead of failing as a mystery —
  // `scope_origin` and `need_source` are both editable cells, which is why the two fixtures above
  // are read off the board rather than hardcoded.
  const shapeRes = await fetch(
    `${base.replace(/\/+$/, "")}/rest/v1/backlog_items?backlog_id=eq.AGT-160&select=scope_origin,need_source`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!shapeRes.ok) throw new Error(`AGT-160's row must read: HTTP ${shapeRes.status} ${shapeRes.statusText}`);
  const shape = (await shapeRes.json())[0] ?? null;
  const halfRead = shape && shape.scope_origin !== "john-named" &&
    /^john:runner_decisions:[0-9a-f-]{36}$/.test(String(shape.need_source ?? ""));
  if (!halfRead) {
    notRun("SES-394 part C — the AGT-759 third verdict, live on AGT-160",
      `AGT-160 now reads ${JSON.stringify(shape)}, which no longer carries the ticket half of the ` +
      "second limb alone, so an exit-3 run on it would be measuring a different row than the one " +
      "AGT-759 was measured against.");
  } else {
    const undecided = spawnSync(process.execPath,
      [GATE, "--ticket=AGT-160", "--action=edit-active", "--json"], { encoding: "utf8" });
    eq(undecided.status, 3,
      `CLI --ticket=AGT-160 --action=edit-active must exit 3 (undecided), not 0; printed: ${undecided.stdout}${undecided.stderr}`);
    const uj = JSON.parse(undecided.stdout.trim());
    eq(uj.verdict, "undecided", "AGT-160's live verdict");
    eq(uj.clause, "change-unread", "and the clause is the unread change half, not the open-ask one");
    eq(uj.decision_names_ticket, true, "read unreversed, live, this run — the ticket half IS carried");
    eq(uj.exitCode, 3, "and the JSON reports the same code the process exited with");
    // NO `--cycle-id` IS PASSED, and that is the assertion: this suite must not file a card on a
    // real ticket. The card's shape is covered by value in Part A; the write path is covered by the
    // kickoff's QA 2, which files one against AGT-160 and removes it by the id the run prints.
  }
}

async function run() {
  partA();
  partB();
  await partC();
}

selfRun(import.meta.url, run);
export default run;
