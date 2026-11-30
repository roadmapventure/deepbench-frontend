// DeepBench v7.0.1133 | tests/regression/agt-508-classify-ticket-driver.test.mjs | AGT-508
//
// STEP 5's FIRST STATEMENT HAS A COMMAND, AND A RULED TICKET NEVER REACHES THE WRITER.
//
// WHAT THIS GUARDS, measured on tree 1a15a7b before the change rather than recalled: since
// 2026-11-06, 46 cycles picked 41 tickets; 40 of them hold `supports_class` NULL and NONE carries a
// Prioritizer ruling. `docs/runbooks/runner-cycle.md` step 5 layer (3) statement (1) ordered the
// pass -- "class the top of the queue ONLY if it has never been served-classed ... through the
// executor, capability `classify-ticket`, agent `prioritizer`" -- and no script classed ONE ticket,
// so the instruction ran on prose. `scripts/classify-ticket.js` is that command.
//
// WHY THE ASSERTIONS ARE SHAPED THIS WAY. The decision this driver makes is a SPLIT -- write, or
// refuse to write -- and a guard that only proved the write would pass against a build that
// re-rules every ruled ticket on every cycle, which is the exact harm statement (1) names
// (overwriting a standing ruling with a cheaper one). So C1 proves the write happens EXACTLY ONCE
// on a never-ruled row, and C2/C3 prove the writer is NEVER CALLED for each of the two ways a
// ticket is already ruled -- counted against an injected writer rather than assumed from a return
// value (pattern:74's shape: the refusal is the thing under test, both directions). C4 pins the
// identity refusal: a schema-valid answer about a DIFFERENT ticket is refused by name. C5 pins the
// in-process seam (SES-423) in the source, because a bare handler call still writes the row and
// still lands `call_source` NULL -- a defect no return value shows. C6 pins the runbook pointer and
// its byte size, because SES-377 couples that file to its generated card.
//
// WRITES NOTHING, READS NO NETWORK. Every assertion is a value, an injected stub, or a file read;
// there is no credentialed half and nothing to clean up (pattern:76).

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import {
  alreadyRuled, answerErrors, classify, contentFor, taskContextFor,
  CAPABILITY, INTENT, AGENT, EXIT_AWAITING_ANSWER, EXIT_CANNOT_RUN, EXIT_OK,
} from "../../scripts/classify-ticket.js";
// THE BYTE PIN HAS ONE HOME. ses-413d measured the runbook at its last editing ship; importing it
// keeps this file from becoming a second number to move when the runbook next changes (one home per
// fact, agt-175). This change is byte-NEUTRAL, so the pin is not re-pinned here.
import { BYTES_AT_SHIP } from "./ses-413d-questions-scoreboard.test.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, "..", "..", "scripts", "classify-ticket.js");
const RUNBOOK = path.join(HERE, "..", "..", "docs", "runbooks", "runner-cycle.md");

// The never-ruled row: a stored class, NO served class. This is the only state statement (1) permits
// a cycle to class.
const ROW = { backlog_id: "AGT-1", priority_class: "P10 - Tooling", supports_class: null };

// The Prioritizer's ruling, and it DISAGREES with the stored class on purpose (P9 vs P10): C1's
// content assertion is what proves SES-332's substitution guard is mechanical here too.
const A = {
  backlog_id: "AGT-1",
  priority_class: "P9 - Bug Fixes",
  supports_class: "P2 - Inventive",
  supports_reason: "r",
  type: "Bug",
  claim_refs: ["V"],
  confidence: "high",
  account: "a",
};

/** The injected writer. COUNTS its calls, because "never called" is half of what is under test. */
function writer() {
  const w = async content => {
    w.calls += 1;
    w.content = content;
    return { handler_result: { written: true, decision_id: "d1" } };
  };
  w.calls = 0;
  w.content = null;
  return w;
}

// --- C1: a never-ruled NULL ticket is written ONCE, with the STORED class and no `type` ---------
async function c1() {
  const W = writer();
  const result = await classify({ row: ROW, decisions: [], answer: A, write: W });

  assert.strictEqual(W.calls, 1,
    `the writer must be called exactly once for a never-ruled ticket — got ${W.calls}. Zero means ` +
    "step 5's statement (1) still classes nothing; two means one cycle filed two rulings on one row");
  assert.strictEqual(W.content.priority_class, "P10 - Tooling",
    "the payload must carry the STORED priority_class, not the ruling's. The ruling says " +
    `"${A.priority_class}" and the row says "${ROW.priority_class}"; writing the ruling's would let a ` +
    "classification pass overwrite a class John set (SES-332's guard, mechanical and not instructional)");
  assert.ok(!Object.prototype.hasOwnProperty.call(W.content, "type"),
    "the payload must carry NO `type` key at all — prioritizer-write.js only patches `type` when the " +
    "key is present, so its absence is the whole protection for a stored type during a class pass");
  assert.strictEqual(W.content.supports_class, "P2 - Inventive",
    "the served class the Prioritizer ruled is the one fact this pass exists to write");
  assert.strictEqual(W.content.supports_reason, "r",
    "a non-null supports_class ships with its reason — ck_backlog_supports_reason_with_class requires the pair");
  assert.strictEqual(result.written, true, "`written` is read off the handler's own handler_result");
  assert.strictEqual(result.decision_id, "d1",
    "the decision id is reported back off handler_result — a write with no reversible decision to name is not reportable as a ruling");
}

// --- C2: a stored served class is a ruling, and the writer is never reached ----------------------
async function c2() {
  const W = writer();
  const row = { ...ROW, supports_class: "P2 - Inventive" };
  const result = await classify({ row, decisions: [], answer: A, write: W });

  assert.strictEqual(W.calls, 0,
    "a ticket that already carries a served class must NEVER reach the writer — re-ruling it " +
    "replaces a standing ruling with a cheaper one, which is the harm step 5's statement (1) names");
  assert.strictEqual(result.written, false, "nothing was written, and the result must say so");
  assert.strictEqual(result.reason, 'already ruled (supports_class "P2 - Inventive")',
    "the reason must name WHICH of the two preconditions stopped the run, verbatim — a bare " +
    `"already ruled" leaves the reader unable to tell a stored class from a standing decision. Got: ${result.reason}`);
  assert.strictEqual(alreadyRuled(row, []).ruled, true, "alreadyRuled() decides it by value, with no driver around it");
}

// --- C3: a standing Prioritizer decision is a ruling of `serves none`, not a gap -----------------
async function c3() {
  const W = writer();
  const result = await classify({ row: ROW, decisions: [{ id: "e02320bc-de18" }], answer: A, write: W });

  assert.strictEqual(W.calls, 0,
    "a NULL supports_class with a standing Prioritizer classification decision is a RULING " +
    "(`serves none`), not an omission — reaching the writer here re-rules a ticket the Prioritizer already judged");
  assert.strictEqual(result.reason, "already ruled (decision e02320bc, serves none)",
    "the reason must name the decision by its first 8 characters so the reader can find the row. " +
    `Got: ${result.reason}`);
  // The two preconditions are independent: neither one is doing the other's work.
  assert.strictEqual(alreadyRuled(ROW, []).ruled, false,
    "with no stored class and NO decision the ticket is unruled — if this were true, nothing would ever be classed");
}

// --- C4: a schema-valid answer about a DIFFERENT ticket is refused by name ----------------------
function c4() {
  const schema = { type: "object", required: Object.keys(A) };
  assert.strictEqual(Object.keys(A).length, 8, "the Intent's ruling carries eight keys; this schema must require all of them");

  const mismatch = answerErrors(A, { schema, backlog_id: "AGT-2" });
  assert.deepStrictEqual(mismatch, ['the answer rules "AGT-1", this run classed "AGT-2"'],
    "a ruling that validates perfectly but names another ticket must be refused, and the refusal " +
    "must name BOTH ids — an answer file left over from an earlier ticket is the live way this " +
    `happens (rank-backlog.js item (3)). Got: ${JSON.stringify(mismatch)}`);

  const ok = answerErrors(A, { schema, backlog_id: "AGT-1" });
  assert.deepStrictEqual(ok, [],
    `the matching ruling must be accepted with no problems at all — a gate that refuses everything ` +
    `is not a gate. Got: ${JSON.stringify(ok)}`);

  // The other direction of the same gate: a missing required key is caught before identity is.
  const { account, ...short } = A;
  assert.ok(answerErrors(short, { schema, backlog_id: "AGT-1" }).length > 0,
    "a ruling missing a required key must be refused by the Intent's own stored schema");

  // The task_context is the seven facts the Intent names, blanks declared rather than dropped.
  const ctx = taskContextFor({ backlog_id: "AGT-1" }, null);
  assert.strictEqual(ctx.epic, "(none)", "no epic is declared as `(none)`, never omitted");
  assert.strictEqual(ctx.title, "(blank)", "a blank fact is declared as `(blank)` — an omitted key renders as a missing line the model cannot read");
  assert.deepStrictEqual(Object.keys(ctx),
    ["backlog_id", "title", "description", "type", "priority_class", "scope_origin", "epic"],
    "the seven facts in the Intent Skill's own order");

  // contentFor() falls back to the ruling's class only where the row has none.
  assert.strictEqual(contentFor(A, { backlog_id: "AGT-1", priority_class: null }).priority_class, "P9 - Bug Fixes",
    "an unclassed row takes the ruling's class — the guard substitutes a STORED class, it does not refuse to class");
  assert.strictEqual(contentFor({ ...A, supports_class: null }, ROW).supports_reason, null,
    "a null served class ships a null reason — the pair moves together in both directions");
}

// --- C5: the in-process seam, pinned in the source ---------------------------------------------
function c5() {
  const src = fs.readFileSync(SCRIPT, "utf8");
  assert.ok(src.includes("runWithCallSource('session', () => prioritizerWrite("),
    "the handler must be called INSIDE runWithCallSource('session', ...) (SES-423). Called bare it " +
    "still writes the row and still lands `call_source` NULL — 1,216 of 1,216 Prioritizer rows did, " +
    "and no return value shows it. This is the one defect only the source can prove");
  assert.ok(src.includes("assemblePrompt(") && !src.includes("`=== ROLE"),
    "the prompt must come from the executor's own assemblePrompt() — the runbook's line forbids a prompt this driver composes (SES-331)");
  assert.strictEqual(`${CAPABILITY}|${AGENT}|${INTENT}`, "classify-ticket|prioritizer|pz-classify-intent",
    "the four slugs are the runbook's own; a drifted capability assembles a different agent");
  assert.deepStrictEqual([EXIT_OK, EXIT_CANNOT_RUN, EXIT_AWAITING_ANSWER], [0, 2, 3],
    "three states: ran, cannot run, awaiting the ruling. Collapsing 3 into 2 makes pass one look like a failure");
}

// --- C6: the runbook points at the command, once, and is byte-neutral ---------------------------
function c6() {
  const text = fs.readFileSync(RUNBOOK, "utf8");
  const pointer = "node scripts/classify-ticket.js --ticket=<ID> --cycle=<uuid>";
  const hits = text.split(pointer).length - 1;
  assert.strictEqual(hits, 1,
    `${path.basename(RUNBOOK)} must name the command exactly once — got ${hits}. Zero means step 5's ` +
    "statement (1) is prose again; two means a cycle has two instructions for one pass");
  assert.ok(!/Run it through the executor, capability `classify-ticket`/.test(text),
    "the old prose-only instruction must be GONE, not sitting beside the command — two homes for one rule is how a cycle picks the wrong one");

  const bytes = fs.statSync(RUNBOOK).size;
  assert.strictEqual(bytes, BYTES_AT_SHIP,
    `the runbook must still read exactly ${BYTES_AT_SHIP} B: this edit is byte-NEUTRAL by ` +
    "construction, so agt-138's one-way ratchet and ses-413d's equality pin both hold without being " +
    `moved. It reads ${bytes} B. A non-neutral edit here costs five test files and a re-rendered card (SES-377)`);
}

export default async function run() {
  await c1();
  await c2();
  await c3();
  c4();
  c5();
  c6();
}

selfRun(import.meta.url, run);
