#!/usr/bin/env node
// DeepBench v7.0.1164 | scripts/agent-row-gate.js | AGT-759 — the gate answers a THIRD verdict.
// Rule AGENT-ROW-AGREED-TICKET's second limb is two halves: an unreversed runner_decisions row
// names THE TICKET, and it names THE CHANGE. AGT-309 below taught the first half to read itself off
// `need_source`; the second half was never read at all, and `if (!byScope && !byDecision)` put a
// limb-2-only ticket through the same door as a both-limbs one — AGT-160 came back `build` on
// `scope_origin = 'discovered'` with nobody having read a word of the decision's prose. It no
// longer does. A FIFTH input, `decisionNamesChange`, splits that door three ways: `true` builds,
// `false` is `gated` (`change-denied`), and UNREAD is `undecided` (`change-unread`) — exit 3, a
// question rather than a pass or a refusal.
//
// THE CLI PASSES NOTHING FOR IT, for the reason it passes nothing for `agentKnownToJohn`: whether a
// decision names the change is a READING, and a process holding a ticket id has performed no
// reading. So the CLI's job is not to guess the answer but to make the question answerable — it
// cross-checks the open asks (`runner_questions`) so a `build` cannot stand while John is already
// being asked about that very ticket, and under `--cycle-id` it files ONE `gated_before_build`
// card per undecided ticket and prints the statement that removes it. An `undecided` that filed
// nothing would be a silent exit code, which is the failure mode this ticket exists to end.
//
// DeepBench v7.0.743 | scripts/agent-row-gate.js | AGT-309 — the CLI's second limb stops being a
// hardcoded `false`. `backlog_items.need_source` (AGT-280) is a COLUMN, so the one authority a ticket
// id CAN settle is now read instead of understated: a `need_source` of the text
// `john:runner_decisions:<uuid>` whose row reads back with `reversed_at IS NULL` is an unreversed John
// decision cited BY the ticket, which is exactly the rule's second limb, and `decisionNamesTicket`
// comes back true. A reversed row, a row that does not read back, and any other `who:table` are each
// named in the printed line and carry nothing. The classifier is untouched: this is a new READER of
// an existing input, never a new clause (§19v, rule AGENT-ROW-AGREED-TICKET).
//
// DeepBench v7.0.494 | scripts/agent-row-gate.js | SES-394 — is this agent-row write build work, or a card?
//
// WHAT THIS DECIDES, and why it is a script rather than one more sentence in a rule file. Before
// today the roster rule said one thing — "Automated-mode sessions never edit rows belonging to an
// active agent (gated, §19v P5)" — and John had already ruled twice that it says too much:
//
//   20a06cf3 (2026-09-14): "If we agree on an agent ticket ahead of the build, go ahead and create
//   without my approval and make it so. Only save my approval if you create an agent i don't know
//   about."
//   38a1c566 (2026-09-15, backlog_id SES-394): "you don't need my permission for tickets to change
//   guardrails if we have already discussed. just like making an agent active".
//
// Both are unreversed `runner_decisions` rows, read live this cycle rather than recalled. The rule
// they produced is `public.governance_rules.id = 'AGENT-ROW-AGREED-TICKET'` (canonical home
// `.claude/rules/agent-roster-inert.md`, rendered into `docs/ARCHITECTURE.md` §19v); this file is
// the callable form of it, so a cycle standing in front of an agent-row write asks a function
// instead of remembering a paragraph.
//
// THE THREE THINGS STILL RESERVED TO JOHN are the whole reason the classifier has three gating
// clauses and not one, and an editor must not collapse them:
//   1. `activate` — flipping `agents.is_active` on is John signing the hire card (§19v P7). It is
//      gated EVEN ON A john-named TICKET. That is the case most likely to be "simplified" away by
//      someone reading the rule as "agreed ticket ⇒ go ahead", and it is exactly the case John's
//      own words preserved ("just like making an agent active" — the analogy only works because
//      activation stays his).
//   2. `agentKnownToJohn === false` — "Only save my approval if you create an agent i don't know
//      about", verbatim. An agreed ticket does not launder an agent he has never seen.
//   3. No authority at all — the ticket is not `scope_origin = 'john-named'` AND no unreversed
//      decision names it. This is the default, and it is the pre-SES-394 behaviour unchanged.
//
// FAIL-CLOSED ON `agentKnownToJohn`, ONE WAY ONLY: `=== false` gates, `undefined` does not. That
// asymmetry is deliberate and is the difference between a usable gate and an unusable one. The CLI
// cannot learn from a ticket id whether John has seen an agent, so it passes nothing; if `undefined`
// gated, every CLI call would return `gated` and the script would be a constant, not a classifier.
// A caller that KNOWS the agent is new says so explicitly, and that assertion is what gates.
//
// `verdict='build'` IS NEVER A LICENCE TO SKIP THE BEFORE-IMAGE. The rule's own statement carries
// it: "every such row is written with its own runner_before_images row (row_data NULL for an
// INSERT) under one decision handle." This script answers "card or no card", never "reversible or
// not" — §19v's before-image regime is untouched by it, and a build-verdict write with no image is
// still a write that does not happen.
//
// Usage:
//   node scripts/agent-row-gate.js --ticket=AGT-70 --action=create
//   node scripts/agent-row-gate.js --ticket=DAT-27 --action=edit-active --json
//
// Flags:
//   --ticket=<ID>   The backlog id whose row carries the authority. Required.
//   --action=<a>    create | edit-active | activate. Required.
//   --json          One line of machine-readable JSON instead of prose.
//
// Exit codes (the convention scripts/check-version-claim.js and export-governance-snapshot.js set):
//   0  verdict `build` — this write is build work under the ticket, no approval card
//   1  verdict `gated` — John decides this one; ALSO the code for "cannot run" (missing env var,
//      missing/unknown flag, ticket not found, REST failure). Unlike those two scripts this file
//      does NOT reserve a separate exit 2 for unrunnable, and the kickoff's contract says why:
//      "missing env var → exit 1 naming it, never a silent pass". A gate that cannot read the board
//      must land on the SAFE side of its own question, and the safe side here is `gated`. The
//      printed line always distinguishes the two ("cannot run" vs a real verdict), so the
//      information is not lost — only the exit code is deliberately merged toward safety.
//   3  verdict `undecided` — the rule's second limb is HALF-READ (AGT-759): a decision names the
//      ticket, and whether it names THE CHANGE has not been read. This is neither a pass nor
//      John's refusal, and it must not be reported as either: 3 is the code
//      scripts/decide-gated-card.js already uses for "awaiting the answer", reused deliberately so
//      an undecided gate and an unruled card read the same to a caller. `--cycle-id=<uuid>` files
//      the card that carries the question; without it the card is printed and nothing is written.
//
// Env (read from process.env only — never hardcoded, never printed):
//   SUPABASE_URL           Project REST base.
//   SUPABASE_SERVICE_KEY   Service-role key. backlog_items is service_role-only.
//
// THE RESULT CARRIES `clause` AS WELL AS `reason`, and that is not redundancy. `reason` is prose for
// a human; `clause` is the machine-readable name of the branch that fired, so neither the CLI nor the
// regression test has to re-derive the precedence order by pattern-matching English — a second
// implementation agreeing with itself is exactly what SES-45 forbids. The CLI uses it to decide
// whether its "judged on scope_origin alone" footnote is even true (it is true only of the
// no-authority clause; an `activate` is never build work however the ticket was agreed).
//
// classifyAgentRowWrite() is pure and exported so tests/regression/ses-394-agent-row-gate.test.mjs
// exercises every branch with no network — the seam-proof convention this repo's other checkers
// use. The network/CLI path runs only when this file is the process entry point.

import { pathToFileURL } from "url";

export const RULE_ID = "AGENT-ROW-AGREED-TICKET";
export const ACTIONS = ["create", "edit-active", "activate"];

// THE VERDICT-TO-EXIT MAP IS DATA, not three ternaries spread through the CLI (pattern:2). 3 is
// scripts/decide-gated-card.js's "awaiting the answer"; 1 doubles as "cannot run" for the reason
// the header gives. Frozen because a caller reading it must be reading the same table `emit()` is.
export const EXIT_FOR = Object.freeze({ build: 0, gated: 1, undecided: 3 });

// ---------------------------------------------------------------------------
// The classifier — pure
// ---------------------------------------------------------------------------
//
// ORDER IS PART OF THE CONTRACT, not an implementation detail. `activate` is tested FIRST so that
// {activate, john-named} can never fall through to the authority clause and come back `build`: the
// hire card must survive the strongest possible authority. Likewise `agentKnownToJohn === false` is
// tested BEFORE the authority clause, so an agreed ticket cannot outvote "an agent i don't know
// about". Both orderings are pinned by the regression test's matrix.
export function classifyAgentRowWrite({ action, scopeOrigin, decisionNamesTicket, decisionNamesChange, agentKnownToJohn } = {}) {
  if (!ACTIONS.includes(action)) {
    // Not one of the three, so no clause of the rule applies to it and the rule is not what decided
    // this. Fail closed rather than bless an action nobody specified — `rule` is null precisely so a
    // reader cannot mistake this for the rule having ruled.
    return {
      verdict: "gated",
      rule: null,
      clause: "unknown-action",
      reason: `action ${JSON.stringify(action ?? null)} is not one of ${ACTIONS.join(" | ")} — ` +
        `rule ${RULE_ID} classifies no other action, so this falls back to John.`,
    };
  }

  if (action === "activate") {
    return {
      verdict: "gated",
      rule: RULE_ID,
      clause: "hire-card",
      reason: `action 'activate' — flipping agents.is_active on is John signing the hire card ` +
        `(§19v P7); ${RULE_ID} leaves it gated however the ticket was agreed.`,
    };
  }

  if (agentKnownToJohn === false) {
    return {
      verdict: "gated",
      rule: RULE_ID,
      clause: "unseen-agent",
      reason: `agentKnownToJohn is false — ${RULE_ID} reserves the creation of an agent John has ` +
        `not seen to him, and an agreed ticket does not substitute for his having seen it.`,
    };
  }

  const byScope = scopeOrigin === "john-named";
  const byDecision = decisionNamesTicket === true;
  if (!byScope && !byDecision) {
    return {
      verdict: "gated",
      rule: RULE_ID,
      clause: "no-authority",
      reason: `no agreed-ticket authority — scope_origin is ${JSON.stringify(scopeOrigin ?? null)} ` +
        `(not 'john-named') and no unreversed runner_decisions row was asserted to name this ticket; ` +
        `${RULE_ID} gates an agent-row write no agreed ticket names.`,
    };
  }

  // AGT-759 — THE SECOND LIMB'S OTHER HALF, and the two clauses that stop it being skipped. Past
  // this point the ticket has SOME authority, but if it is not `john-named` then the only authority
  // it has is a decision row, and the rule's own words require that row to name "both the ticket
  // and the change". `decisionNamesChange` is tri-state exactly like `agentKnownToJohn` and for the
  // same reason, only in the other direction: `false` is a reader's assertion that the decision
  // does NOT cover this change, which is John's to re-decide (`gated`); `undefined` is nobody
  // having looked, which is a QUESTION, not an answer (`undecided`). Neither may be flattened into
  // the other, and neither may be read as `build` — that flattening IS the defect AGT-759 closes.
  //
  // A `john-named` ticket never reaches either clause: `scope_origin` is the rule's FIRST limb and
  // stands alone, so the change-half question is not asked of it at all.
  if (!byScope && decisionNamesChange === false) {
    return {
      verdict: "gated",
      rule: RULE_ID,
      clause: "change-denied",
      reason: `the only authority is an unreversed runner_decisions row naming this ticket, and ` +
        `decisionNamesChange is false — that row was read and does NOT name this change, so ` +
        `${RULE_ID}'s second limb is unsatisfied and this write is John's.`,
    };
  }
  if (!byScope && decisionNamesChange !== true) {
    return {
      verdict: "undecided",
      rule: RULE_ID,
      clause: "change-unread",
      reason: `the only authority is an unreversed runner_decisions row naming this ticket, and ` +
        `whether it names THE CHANGE has not been read — ${RULE_ID}'s second limb needs both ` +
        `halves, so this is a question for John, not a verdict either way.`,
    };
  }

  // Both limbs are named in the reason when both are present: which one carried the write is the
  // fact a reviewer reconstructing the decision needs, and "it was allowed" is not that fact.
  const limb = byScope && byDecision
    ? `scope_origin = 'john-named' AND an unreversed runner_decisions row names this ticket`
    : byScope
      ? `scope_origin = 'john-named'`
      : `an unreversed runner_decisions row names this ticket AND the change`;
  return {
    verdict: "build",
    rule: RULE_ID,
    clause: "agreed-ticket",
    reason: `action '${action}' under ${limb} — ${RULE_ID} makes this build work under the ticket, ` +
      `no approval card. It still owes its own runner_before_images row under one decision handle.`,
  };
}

// ---------------------------------------------------------------------------
// AGT-759 — the open-ask cross-check and the card, both pure
// ---------------------------------------------------------------------------

// The `display_ref` prefix that makes this gate's own card findable without a second column. One
// constant, because the writer and the already-filed check must agree by construction.
export const CARD_DISPLAY_PREFIX = "AGT-759 unread limb — ";

// WHY A WORD BOUNDARY AND NOT `includes()`: `AGT-16` is a substring of `AGT-160`, so a plain
// `includes` would let an ask about one ticket block a write on another — a false `undecided` that
// no amount of re-running clears. The boundary class excludes the hyphen as well as alphanumerics,
// so `AGT-16` cannot match inside `AGT-160` and `AGT-160` cannot match inside `AGT-160-b`.
export function openAskNamingTicket(ticket, rows) {
  if (typeof ticket !== "string" || ticket.trim() === "") return null;
  const re = new RegExp(`(^|[^A-Za-z0-9-])${ticket.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z0-9-]|$)`);
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || typeof r !== "object" || r.status !== "open") continue;
    const qid = typeof r.qid === "string" ? r.qid : "";
    const question = typeof r.question === "string" ? r.question : "";
    if (re.test(qid) || re.test(question)) return r;
  }
  return null;
}

// A `build` is the ONE verdict that lets an unattended cycle write an active agent's row, so it is
// the one verdict that must not stand while John is already holding an open question about this
// ticket. The result is `undecided`, never `gated`: nobody refused anything, the answer has not
// arrived. `rule` is null for the same reason `unknown-action`'s is — AGENT-ROW-AGREED-TICKET did
// not say this; the open ask did, and a reader must not be able to mistake one for the other.
export function withOpenAskCheck(v, ticket, rows) {
  if (!v || typeof v !== "object" || v.verdict !== "build") return v;
  const hit = openAskNamingTicket(ticket, rows);
  if (!hit) return v;
  return {
    verdict: "undecided",
    rule: null,
    clause: "open-ask",
    reason: `${hit.qid ?? "(an open runner_questions row)"} — an OPEN ask naming ${ticket} is ` +
      `already in front of John, so the authority this ticket carries is not yet settled; the ` +
      `write waits for that answer rather than proceeding on it.`,
  };
}

// The card an `undecided` files, shaped exactly as settle-ship.js's planNoVerdict() shapes its own
// (same kind, same NULL `epic_id` by `ck_runner_items_epic_id_review_only`, same three plain_*
// sentences) — pattern:17, because a second card shape would be a second surface for John to learn.
// Pure and exported so the regression test reads the card without a database.
export function buildUndecidedCard({ ticket = null, action = null, clause = null, reason = "" } = {}) {
  if (typeof ticket !== "string" || ticket.trim() === "") {
    throw new Error("buildUndecidedCard: the ticket id is the card's whole subject — a card with no backlog_id asks John about nothing");
  }
  return {
    kind: "gated_before_build",
    backlog_id: ticket,
    // `ck_runner_items_epic_id_review_only` admits an `epic_id` only on a card whose `backlog_id`
    // is NULL. This card names its ticket, so the epic cell stays NULL by rule, not by omission.
    epic_id: null,
    display_ref: `${CARD_DISPLAY_PREFIX}${ticket}`,
    title: `${ticket}: an agent-row \`${action}\` whose authority is half-read — does your decision name THIS change?`,
    value_case: reason,
    before_after:
      `Before and after: nothing was written. ${ticket} carries authority on one half of ` +
      `${RULE_ID}'s second limb (an unreversed runner_decisions row names the ticket) and the other ` +
      `half — whether that decision names THIS change — has not been read, so the gate answered ` +
      `\`undecided\` (clause \`${clause}\`, exit ${EXIT_FOR.undecided}) and the agent-row write did not happen.`,
    qa_evidence: [
      `Verdict: \`node scripts/agent-row-gate.js --ticket=${ticket} --action=${action} --json\` answers ` +
        `\`undecided\`/\`${clause}\` and exits ${EXIT_FOR.undecided}; before AGT-759 the same command exited ` +
        `${EXIT_FOR.build} \`build\`/\`agreed-ticket\` with the change half unread.`,
      `Card: \`gated_before_build\`, the one kind \`runner_items_kind_check\` admits alongside \`ship\` and the ` +
        "one build-briefing.mjs §6 renders; filed once per ticket, found again by its \`display_ref\` prefix.",
      "Write: a plain INSERT with no decision and no before-image — nothing is overwritten and no decision is " +
        "reversed (precedent scripts/check-findings-intake.js fileCard()). The run prints the statement that removes it.",
    ].join("\n"),
    plain_cant: `A build is standing in front of one of your agents' rows on ${ticket} and cannot tell whether the ` +
      "decision you already made covers this particular change, so it will not touch the row and cannot ask you in place.",
    plain_after: "You answer once — your decision does or does not cover this change — and the build either proceeds " +
      "under it or stays yours, with no guessing either way.",
    plain_worth: "No agent of yours is edited on a decision nobody read.",
  };
}

// ---------------------------------------------------------------------------
// Network + CLI
// ---------------------------------------------------------------------------

// ONE transport for both verbs (pattern:14): the card's INSERT reads its own failures back through
// the same three branches every GET in this file already lands on, so a POST cannot grow a second,
// quieter error path. A body implies `return=representation`, which is how the INSERT learns the id
// it must print the undo statement for.
async function rest(base, key, pathAndQuery, { method = "GET", body } = {}) {
  const url = `${base.replace(/\/+$/, "")}/rest/v1/${pathAndQuery}`;
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: {
        apikey: key, Authorization: `Bearer ${key}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json", Prefer: "return=representation" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    return { error: `could not reach the Supabase REST endpoint: ${e.message}` };
  }
  if (!res.ok) {
    let body = "";
    try { body = await res.text(); } catch { /* an unreadable body is still a failure */ }
    return { error: `Supabase REST returned HTTP ${res.status} ${res.statusText}: ${body}` };
  }
  try {
    const rows = await res.json();
    if (!Array.isArray(rows)) return { error: `Supabase REST returned a non-array payload for ${pathAndQuery}` };
    return { rows };
  } catch (e) {
    return { error: `Supabase REST returned unparseable JSON: ${e.message}` };
  }
}

function arg(name, fallback) {
  const prefix = `--${name}=`;
  const hit = process.argv.find(a => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

function emit(line, code, json) {
  if (process.argv.includes("--json")) console.log(JSON.stringify(json));
  // `code !== 1` rather than `code === 0` (AGT-759): exit 3 is a verdict the gate reached and
  // printed, not a failure to run, so it belongs on stdout with `build` — only 1, which doubles as
  // "cannot run", goes to stderr.
  else if (code !== 1) console.log(line);
  else console.error(line);
  process.exit(code);
}

async function main() {
  const ticket = arg("ticket", "");
  const action = arg("action", "");

  if (!ticket || !action) {
    const missing = [!ticket && "--ticket=<ID>", !action && "--action=<create|edit-active|activate>"].filter(Boolean).join(", ");
    return emit(
      `agent-row-gate: cannot run — missing required flag(s): ${missing}. Exiting 1 (gated), which is NOT a verdict: nothing was read.`,
      1, { ok: false, exitCode: 1, kind: "missing-flag", ticket, action, missing });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    const missing = [!supabaseUrl && "SUPABASE_URL", !supabaseKey && "SUPABASE_SERVICE_KEY"].filter(Boolean).join(", ");
    return emit(
      `agent-row-gate: cannot run — missing required env var(s): ${missing}. Exiting 1 (gated), which is NOT a pass: ${ticket}'s row was never read.`,
      1, { ok: false, exitCode: 1, kind: "missing-env", ticket, action, missing });
  }

  const res = await rest(supabaseUrl, supabaseKey,
    `backlog_items?select=backlog_id,scope_origin,need_source&backlog_id=eq.${encodeURIComponent(ticket)}&limit=1`);
  if (res.error) {
    return emit(
      `agent-row-gate: cannot run — ${res.error}. Exiting 1 (gated), which is NOT a pass: ${ticket}'s row was never read.`,
      1, { ok: false, exitCode: 1, kind: "rest-failed", ticket, action, error: res.error });
  }
  if (!res.rows.length) {
    return emit(
      `agent-row-gate: cannot run — no backlog_items row for ticket ${ticket}. Exiting 1 (gated): a write no ticket names is John's by ${RULE_ID}.`,
      1, { ok: false, exitCode: 1, kind: "ticket-not-found", ticket, action });
  }

  const scopeOrigin = res.rows[0].scope_origin ?? null;
  const needSource = res.rows[0].need_source ?? null;

  // AGT-309: THE SECOND LIMB, READ RATHER THAN ASSUMED ABSENT. The rule's second limb is "an
  // unreversed runner_decisions row names both the ticket and the change". Which row names the
  // TICKET is now a column — `need_source` (AGT-280) is the text `who:table:id`, and a ticket whose
  // own row cites `john:runner_decisions:<uuid>` has named that decision itself, which is a stronger
  // statement than any reading of the decision's prose. So the id is resolved and
  // `reversed_at IS NULL` is the test. A `john:runner_decisions` citation that reads back REVERSED,
  // or does not read back at all, carries nothing: that is the fail-closed direction, and the tag in
  // the printed line says which of the three it was so a reader is never left guessing.
  //
  // WHAT THIS STILL DOES NOT READ, and what AGT-759 changed about saying so: whether the decision
  // names THE CHANGE. That is a reading, not a column, so `decisionNamesChange` is left undefined
  // here — exactly as `agentKnownToJohn` is, and for the same reason: both are unknowable from a
  // ticket id, and this file's whole fail-closed-one-way argument is that a CLI must not assert
  // what it has not read. The difference is what the classifier now DOES with that silence. Before
  // AGT-759 it was indistinguishable from a decision that had been read and did cover the change,
  // and the gate said `build`; now it returns `undecided`/`change-unread` and the CLI files the
  // question. The footnote below is unchanged and still true only of the no-authority clause: a
  // `gated` line on a ticket with NO need_source means "no authority in scope_origin", never "no
  // authority exists".
  const JOHN_DECISION = /^john:runner_decisions:([0-9a-f-]{36})$/;
  let decisionNamesTicket = false;
  let sourceTag = null;
  if (needSource !== null) {
    const m = JOHN_DECISION.exec(needSource);
    if (!m) {
      sourceTag = "not a John decision";
    } else {
      const dec = await rest(supabaseUrl, supabaseKey,
        `runner_decisions?id=eq.${encodeURIComponent(m[1])}&select=id,reversed_at`);
      // A read that failed and a read that came back empty are the same fact for this gate — the row
      // did not read back — and both land on the safe side, carrying no authority.
      if (dec.error || !dec.rows.length) sourceTag = "not a John decision";
      else if (dec.rows[0].reversed_at === null) { decisionNamesTicket = true; sourceTag = "unreversed John decision"; }
      else sourceTag = "reversed";
    }
  }

  // AGT-759 (i) — THE OPEN-ASK CROSS-CHECK. A read that FAILED is not an empty ask board, and the
  // two must never collapse into each other: an unreadable board exits 1 "cannot run", the same
  // fail-closed direction every other unread input in this file lands on.
  const asks = await rest(supabaseUrl, supabaseKey, "runner_questions?status=eq.open&select=qid,question,status");
  if (asks.error) {
    return emit(
      `agent-row-gate: cannot run — ${asks.error}. Exiting 1 (gated), which is NOT a pass: the open asks naming ${ticket} were never read.`,
      1, { ok: false, exitCode: 1, kind: "rest-failed", ticket, action, error: asks.error });
  }

  const v = withOpenAskCheck(
    classifyAgentRowWrite({ action, scopeOrigin, decisionNamesTicket }), ticket, asks.rows);
  const code = EXIT_FOR[v.verdict];

  const line = `agent-row-gate: ${ticket} · action=${action} · scope_origin=${JSON.stringify(scopeOrigin)} ` +
    `→ ${v.verdict.toUpperCase()} — ${v.reason}` +
    (needSource === null
      ? (v.clause === "no-authority"
        ? ` (judged on scope_origin alone; an unreversed runner_decisions row naming this ticket AND this change would still make it build work.)`
        : "")
      : ` · need_source=${needSource} (${sourceTag})`);

  // AGT-759 (ii) — THE CARD, so an `undecided` leaves a question John can answer rather than an
  // exit code nobody sees. Every line below goes to STDERR on purpose: stdout is the `--json`
  // contract, one parseable line, and a caller doing JSON.parse(stdout) must not have the card
  // spliced into it.
  if (v.verdict === "undecided") {
    const card = buildUndecidedCard({ ticket, action, clause: v.clause, reason: v.reason });
    const cycleId = arg("cycle-id", "");
    if (!cycleId) {
      // No cycle to attribute the row to, so nothing is written — a card with no `cycle_id` is a
      // card no close-out can find again. The shape is printed instead, which is what makes this
      // runnable as a dry run.
      console.error(`agent-row-gate: verdict \`undecided\` and no --cycle-id=<uuid>, so NOTHING was filed. The card this run would file:`);
      console.error(JSON.stringify(card, null, 2));
    } else {
      // ONE card per ticket, found by the `display_ref` prefix rather than by kind alone: AGT-160
      // can carry a `gated_before_build` card from another source entirely (AGT-595's ungraded
      // delivery files the same kind), and treating one of those as this gate's own would leave
      // this question unasked forever.
      const held = await rest(supabaseUrl, supabaseKey,
        `runner_items?kind=eq.gated_before_build&backlog_id=eq.${encodeURIComponent(ticket)}&decision=is.null&select=id,display_ref`);
      if (held.error) {
        return emit(
          `agent-row-gate: cannot run — ${held.error}. Exiting 1, which is NOT the verdict (${v.verdict}): ${ticket}'s standing cards were never read, so a second card might have been filed.`,
          1, { ok: false, exitCode: 1, kind: "rest-failed", ticket, action, error: held.error });
      }
      const mine = (held.rows ?? []).find(r => typeof r.display_ref === "string" && r.display_ref.startsWith(CARD_DISPLAY_PREFIX));
      if (mine) {
        console.error(`agent-row-gate: ${ticket} already carries an undecided "${CARD_DISPLAY_PREFIX.trim()}" card — runner_items.id = ${mine.id}. NOTHING was filed.`);
      } else {
        const ins = await rest(supabaseUrl, supabaseKey, "runner_items?select=id",
          { method: "POST", body: { ...card, cycle_id: cycleId } });
        const newId = ins.error ? null : ins.rows?.[0]?.id ?? null;
        if (ins.error || !newId) {
          return emit(
            `agent-row-gate: cannot run — the ${CARD_DISPLAY_PREFIX.trim()} card did not file: ${ins.error ?? "the INSERT returned no id"}. Exiting 1, which is NOT the verdict (${v.verdict}).`,
            1, { ok: false, exitCode: 1, kind: "card-failed", ticket, action, error: ins.error ?? "the INSERT returned no id" });
        }
        // Read it back rather than trusting the write's own echo, and print the one statement that
        // removes it — the reversal has to be in the run's own output, not reconstructed later.
        const back = await rest(supabaseUrl, supabaseKey,
          `runner_items?id=eq.${encodeURIComponent(newId)}&select=id,kind,backlog_id,epic_id,decision,display_ref,cycle_id`);
        if (back.error || !back.rows.length) {
          return emit(
            `agent-row-gate: cannot run — the card filed as ${newId} did not read back: ${back.error ?? "no row"}. Exiting 1, which is NOT the verdict (${v.verdict}). Undo: delete from public.runner_items where id = '${newId}';`,
            1, { ok: false, exitCode: 1, kind: "card-failed", ticket, action, error: back.error ?? "the card did not read back" });
        }
        const r0 = back.rows[0];
        console.error(`agent-row-gate: filed runner_items.id = ${r0.id} · kind=${r0.kind} · backlog_id=${r0.backlog_id} · epic_id=${JSON.stringify(r0.epic_id)} · decision=${JSON.stringify(r0.decision)} · display_ref=${JSON.stringify(r0.display_ref)} · cycle_id=${r0.cycle_id}`);
        console.error(`delete from public.runner_items where id = '${r0.id}';`);
      }
    }
  }

  return emit(line, code,
    { ok: v.verdict === "build", exitCode: code, kind: "verdict",
      ticket, action, scope_origin: scopeOrigin, need_source: needSource,
      decision_names_ticket: decisionNamesTicket,
      verdict: v.verdict, rule: v.rule, clause: v.clause, reason: v.reason });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
