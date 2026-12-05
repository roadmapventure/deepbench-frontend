// DeepBench v7.0.1169 | tests/regression/agt-561-atomic-id-claim.test.mjs | AGT-561 -- an id is
// claimed by the statement that files the row, and a kickoff that claims one says so.
//
// FEATURE: AGT-561 T1/T2/T3. Measured live 2026-12-05 on tree a675902, read-only: both executing
// projects hold 4 epics, every one `locked_at` not null and `accepts_findings` false, so
// `epic_lock_guard()` refuses a build's board INSERT outright, and `backlog_requires_finding()`
// (AGT-238) refuses a row with no `audit_findings` row behind it. A counter claimed in its OWN
// statement has already committed by the time that refusal lands, so the ids are burned for good:
// `generate_series(530,557)` against the board misses AGT-539, AGT-545 and AGT-557 -- 3 of 3 with a
// reproduced cause (cycles 4c3df00f, 68372c07, 366641f0), 0 unexplained, and nothing backfills
// them. The fix is shape, not diligence: the claim rides inside the filing statement as a CTE, so a
// refused INSERT rolls the counter advance back with it.
//
// WHAT THIS FILE GUARDS, and where the lazy version passes vacuously.
//
// (A) THE CLAUSE, pure, over four fixtures that differ by ONE fact each. A kickoff naming
//     `feature_id_counter` with no Board line refuses with clause `board`; the SAME bytes plus
//     BOARD_LINE are null; bytes naming no counter are null; and the stamp boundary (pattern:162 --
//     a check grades the change, never the live world) keeps v7.0.1167 NOT GRADED, which is what
//     keeps the whole pre-v7.0.1168 kickoff corpus green. The control is the anchoring itself:
//     BOARD_LINE must open its line, so the same sentence quoted mid-paragraph is NOT a declaration
//     -- a clause matching anywhere would read the kickoff's own prose as a promise.
//     DISCRIMINATOR: `kickoffBoardFinding` does not exist on origin/dev, so this arm cannot even
//     import against a no-op ship.
//
// (B) THE SQL SHAPE the claim now has, through `claimIds()` -- the one function `open-session.js`
//     hands a session. `WITH claimed AS (` opens it, the filing INSERT selects `FROM claimed`, and
//     `RETURNING last_issued_number` is NOT terminated: a trailing `;` there is exactly the
//     two-statement form that burned AGT-539/545/557, and it is invisible from a test that only
//     checks the CTE opened. `.rollback` must say so in words a session reads.
//
// (C) ONE HOME, byte for byte: `docs/runbooks/session-setup.md` §3b and `SQL.claimIds` are two
//     copies of one procedure (SES-200 reads them as one home), and a ship that moves one and not
//     the other leaves a session reading the burned shape out of the runbook. Equality ALONE is
//     vacuous -- the two copies were already byte-identical on origin/dev -- so this arm also
//     asserts the shared text IS §4's atomic SQL. Both halves together are what a no-op fails.
//
// SCOPE DEVIATION, recorded rather than silently taken: the kickoff words arm C as "the first
// fenced ```sql block of docs/runbooks/session-setup.md". Measured on tree d210e63, that file holds
// 8 `sql` fences and the first is §2c's ticket claim (`UPDATE public.backlog_items`), not the id
// claim; the literal reading compares two unrelated statements and can never pass. This arm takes
// the clause's intent -- the first `sql` fence AFTER the `### 3b.` heading, which is the id-claim
// home §3b and T1 name -- and asserts the heading is really there, so the scoping cannot drift
// into some other block later.
//
// Fixtures only. No credentials, no network, no Supabase: every arm here is bytes in hand.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun } from "./_lib/self-run.js";
import { BOARD_CLAUSE, BOARD_LINE, kickoffBoardFinding } from "../../scripts/verifier.js";
import { SQL, claimIds } from "../../scripts/lib/session-db.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RUNBOOK_REL = "docs/runbooks/session-setup.md";
const HEADING = "### 3b. Claim feature/backlog IDs atomically (when you create one)";
const DECISIONS_REL = "docs/runbooks/session-decisions.md";
const EXCEPTION_HEADING = "## Exception \u2014 lightweight bookkeeping path (`SES-011`)";
const OWED_LINE = "The `backlog_id` is claimed BY this statement, never before it (`AGT-561`)";
const BURNED_ORDER = "Claim the `backlog_id` first";

// One fixture, assembled from parts, so each arm differs from the refusing case by ONE fact.
const stamp = v => `<!-- DeepBench ${v} | kickoff | AGT-561 -->`;
const BODY = [
  "**Lanes:** session `orchestrator`; executor none. **Model:** `claude-opus-5`.",
  "",
  "## 5. TASKS",
  "",
  "**T1** -- claim the block from `feature_id_counter` and file the rows it is for.",
  "",
].join("\n");

const kickoff = ({ v = "v7.0.1168", board = false, counter = true } = {}) => {
  const body = counter ? BODY : BODY.replace("`feature_id_counter`", "`dev_version_counter`");
  return [stamp(v), ...(board ? [BOARD_LINE] : []), body].join("\n");
};

// ---- ARM A: the clause ------------------------------------------------------------------------
function armA() {
  const refusedOut = {};
  const refused = kickoffBoardFinding(kickoff(), refusedOut);
  assert.ok(refused, "a v7.0.1168 kickoff naming feature_id_counter with no Board line must refuse");
  assert.equal(refused.kind, "kickoff-no-lanes", "kind");
  assert.equal(refused.clause, "board", "clause");
  assert.equal(refused.clause, BOARD_CLAUSE, "the clause name is the exported constant, not a copy");
  assert.ok(refused.remedy_owner, "a refusal names who remedies it");
  assert.match(refused.reason, /AGT-539/, "the reason cites a burned id, not just a rule");
  assert.match(refused.reason, /AGT-545/, "the reason cites AGT-545");
  assert.match(refused.reason, /AGT-557/, "the reason cites AGT-557");

  const declaredOut = {};
  assert.equal(kickoffBoardFinding(kickoff({ board: true }), declaredOut), null,
    "the same bytes plus the Board line are declared, so the clause is quiet");
  assert.match(String(declaredOut.note ?? ""), /board/, "a quiet clause still says why (AGT-561)");

  const noClaimOut = {};
  assert.equal(kickoffBoardFinding(kickoff({ counter: false }), noClaimOut), null,
    "a kickoff that claims no id block is not this clause's business");

  const staleOut = {};
  assert.equal(kickoffBoardFinding(kickoff({ v: "v7.0.1167" }), staleOut), null,
    "v7.0.1167 predates the floor: NOT GRADED, never refused");
  assert.ok(String(staleOut.note ?? "").startsWith("NOT GRADED"),
    `the stale note must start NOT GRADED, got ${JSON.stringify(staleOut.note)}`);

  // CONTROL: the declaration is an anchored LINE. The same sentence inside a paragraph is prose.
  const quoted = kickoff().replace("## 5. TASKS", `A build must say that ${BOARD_LINE} before it claims one.`);
  assert.ok(kickoffBoardFinding(quoted, {}),
    "BOARD_LINE quoted mid-line is not a declaration -- the clause must anchor at line start");
}

// ---- ARM B: the SQL is atomic -----------------------------------------------------------------
function armB() {
  const claim = claimIds("AGT", 3);
  assert.equal(claim.error, undefined, `claimIds("AGT", 3) must not error: ${claim.error}`);
  const sql = String(claim.sql ?? "");
  assert.ok(sql.includes("WITH claimed AS ("), "the claim opens the CTE that the filing INSERT reads");
  assert.ok(sql.includes("FROM claimed"), "the filing INSERT selects its ids FROM claimed");
  assert.ok(sql.includes("RETURNING last_issued_number"), "the counter still returns the block's last id");
  assert.ok(!sql.includes("RETURNING last_issued_number;"),
    "a `;` after RETURNING last_issued_number IS the two-statement form that burned AGT-539/545/557");
  assert.ok(sql.trimEnd().endsWith("RETURNING backlog_id;"),
    "one statement, terminated once, by the filing INSERT");
  assert.ok(String(claim.rollback ?? "").length > 0, "`rollback` must say what a refused INSERT does");
  assert.match(String(claim.why), /AGT-539/, "`why` names the gaps the two-statement form burned");
  assert.equal(claim.n, 3, "one call claims ONE block of N -- N is still the caller's count");
  assert.ok(sql.includes("'AGT'") && sql.includes("+ 3,"),
    "the session's own values are filled in, and the fill tokens stay byte-exact in SQL.claimIds");
}

// ---- ARM C: one home --------------------------------------------------------------------------
function armC() {
  const md = fs.readFileSync(path.join(ROOT, RUNBOOK_REL), "utf8");
  const at = md.indexOf(HEADING);
  assert.ok(at >= 0, `${RUNBOOK_REL} must still carry ${HEADING} -- the id claim's documented home`);
  const fence = /\n```sql\n([\s\S]*?)\n```\n/.exec(md.slice(at));
  assert.ok(fence, "§3b must still carry a fenced sql block");
  assert.equal(fence[1], SQL.claimIds,
    `${RUNBOOK_REL} §3b and SQL.claimIds are ONE home: they must match byte for byte`);
  // Equality alone is vacuous -- both copies matched before this ship too. The shared text must BE
  // the atomic statement, which is what a no-op ship fails.
  assert.ok(SQL.claimIds.startsWith("WITH claimed AS ("), "the one home holds the atomic form");
  assert.ok(SQL.claimIds.includes("FROM claimed"), "the one home files the rows the ids are for");
  assert.ok(SQL.claimIds.trimEnd().endsWith("RETURNING backlog_id;"), "the one home is one statement");
}

// ---- ARM D: the moved section has exactly one home --------------------------------------------
// AGT-460's bar (`session-setup.md` under 400 lines) is what forced T2/T3: the Exception section
// LEAVES `session-setup.md` and lands verbatim in `session-decisions.md`, and §3c's opening
// sentence stops teaching the burned "claim first, file after" order. A half-done move is two
// homes (SES-200) or none, and both halves of each pair are asserted so neither is vacuous.
// No line count is asserted here -- `agt-460-session-scripts.test.mjs` owns that bar.
function armD() {
  const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
  const setup = read(RUNBOOK_REL);
  const decisions = read(DECISIONS_REL);

  assert.ok(decisions.includes(EXCEPTION_HEADING),
    `${DECISIONS_REL} must carry ${EXCEPTION_HEADING} -- the Exception's new and only home`);
  assert.ok(!setup.includes(EXCEPTION_HEADING),
    `${RUNBOOK_REL} must NOT still carry ${EXCEPTION_HEADING} -- a move, not a copy`);

  assert.ok(decisions.includes(OWED_LINE),
    `${DECISIONS_REL} §3c must say the id is claimed BY the filing statement (AGT-561)`);
  assert.ok(!decisions.includes(BURNED_ORDER),
    `${DECISIONS_REL} must NOT still say ${JSON.stringify(BURNED_ORDER)} -- that is the burned order`);

  assert.ok(!setup.includes("ingestFindings()"),
    `${RUNBOOK_REL} must NOT carry ingestFindings() -- that sentence's home is ${DECISIONS_REL}`);
}

const ARMS = { "a-clause": armA, "b-atomic": armB, "c-one-home": armC, "d-runbook-pair": armD };

export async function run() {
  const passed = [], failed = [];
  for (const [name, fn] of Object.entries(ARMS)) {
    try { await fn(); passed.push(name); }
    catch (e) { failed.push(`${name}: ${e.message.split("\n")[0]}`); }
  }
  console.log(`  [AGT-561] ${passed.length} of ${Object.keys(ARMS).length} arms passed: ${passed.map(n => n.split("-")[0]).join(",") || "none"}`);
  if (failed.length) assert.fail(`${failed.length} arm(s) failed -- ` + failed.join(" | "));
  console.log("  [AGT-561] a kickoff naming feature_id_counter declares the Board line or refuses " +
    "with clause `board` (v7.0.1167 stays NOT GRADED), `claimIds()` claims the block inside the " +
    "statement that files the rows -- no `;` after RETURNING last_issued_number -- and §3b's block " +
    "is that same atomic SQL byte for byte, whose sentence and the `SES-011` Exception each have " +
    "exactly one runbook home.");
}

export default run;

selfRun(import.meta.url, run);
