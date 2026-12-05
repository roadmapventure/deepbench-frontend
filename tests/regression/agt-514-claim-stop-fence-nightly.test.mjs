// DeepBench v7.0.1175 | tests/regression/agt-514-claim-stop-fence-nightly.test.mjs | AGT-514 --
// CHECK 6 KEEPS JOHN'S STOP. `claim-expired` fired on any live row whose claim was older than 24 h
// and whose holder was not a running cycle, and that predicate reads nothing about WHO placed the
// claim -- so the three rows John stopped on 2026-09-29 (AGT-020, AGT-159, PRO-3, all `partial`,
// 67 days old) were filed `derivable` every night with `fix {claimed_by: null, claimed_at: null}`:
// a PATCH that clears John's own stop. A degrade does not remove a stop (pattern:166), so the
// fenced row is COUNTED and never filed -- a finding here would re-propose the same clear every
// night, which is the carried-row circling AGT-166 already paid for.
//
// PURE AND CREDENTIAL-FREE: hand-built rows through the real classifyBoard / planWrites /
// censusLine, no network, no ledger, nothing written.
//
// THE DISCRIMINATOR IS ARM (e). Arms (a)-(d) are red on the unchanged tree -- `claim-expired` reads
// ["O-1","S-1"] and `claim_stop_fenced` is undefined. Arm (e) is green BEFORE and AFTER: the same
// board with an ordinary holder on both rows files both and fences nothing, so a "fix" that simply
// stopped filing `claim-expired` for everybody fails here rather than passing as a fence. Arm (f)
// pins the prefix to the ONE shared declaration, so a renamed constant reddens this test instead of
// silently opening the fence.

import assert from "node:assert/strict";
import { selfRun } from "./_lib/self-run.js";
import { classifyBoard, planWrites, censusLine } from "../../scripts/ticket-owner.js";
import { STOP_CLAIM_PREFIX } from "../../scripts/lib/session-db.mjs";

const NOW = "2026-12-05T16:41:00Z";
const RATE = 0.5;
// The live board's own stamp on AGT-020 and PRO-3: 67 days before NOW, so check 6's 24 h window is
// not the variable under test here (D2 -- the hours stay 24).
const STOPPED_AT = "2026-09-29T14:48:57.557061+00:00";

// A LIVE row that trips check 6 and nothing else: `predicted_cycles` and `size_stamp` are present
// (checks 1 and 2), `type` is on the taxonomy (check 9), `revalidated_at` is stamped and the status
// is `partial` rather than `open` (check 13 and the unrevalidated counter), and the board below
// supplies no `epicProjects` or `pickExclusions` at all (checks 14 and 15). Every other check reads
// a CLOSED row. So a findings count here that is not the claim count is another check leaking in.
const row = (id, claimedBy) => ({
  id: `00000000-0000-4000-8000-0000000005${id === "S-1" ? "14" : "15"}`,
  backlog_id: id,
  status: "partial",
  type: "Bug",
  claimed_by: claimedBy,
  claimed_at: STOPPED_AT,
  predicted_cycles: 2,
  size_stamp: "M",
  revalidated_at: NOW,
  cost_pct_snapshot: null,
  design_status: null,
  filed_at: "2026-09-01T00:00:00Z",
  created_at: "2026-09-01T00:00:00Z",
  updated_at: "2026-09-29T14:48:57.557061+00:00",
  actual_tokens_attended: null,
  need_source: null,
  need_score: null,
  epic_id: null,
});

// `openCycles: []` is the other half of check 6's predicate: no running cycle holds either id, so
// both rows reach the fence rather than being excused as a live claim.
const board = items => ({
  items, matrix: [], verdicts: [], accepts: [], decisions: [], openCycles: [],
  ownerFindings: [], premises: [],
});

// `retired: new Map()` and not the standing map: the standing retirement (`actual-unknown`) would
// put ` · retired 1 check / 0 rows` on the census line, and arm (d) asserts the tail this change
// must NOT have moved.
const run1 = items => classifyBoard(board(items), { now: NOW, rate: RATE, retired: new Map() });
const expiredIds = r => r.findings.filter(f => f.check === "claim-expired").map(f => f.backlog_id).sort();

async function run() {
  // --- the fence: one stopped row, one ordinary dead claim, same clock, same claimed_at ---------
  const STOPPED = row("S-1", "STOPPED-BY-JOHN-2026-09-29");
  const ORDINARY = row("O-1", "cycle-dead-1");
  const fenced = run1([STOPPED, ORDINARY]);

  // (a) only the ordinary dead claim is filed.
  assert.deepStrictEqual(expiredIds(fenced), ["O-1"],
    "check 6 must file the ordinary dead claim and NOT the row John stopped");
  assert.deepStrictEqual(fenced.findings.map(f => f.check), ["claim-expired"],
    "no other check may fire on these two rows -- a second finding here is another check leaking in");
  assert.deepStrictEqual(fenced.findings[0].fix, { claimed_by: null, claimed_at: null },
    "the ordinary row keeps the clear it always had: the fence narrows WHO is filed, never the fix");

  // (b) no planned write names the stopped row. This is the actual harm: `fixes` is what applyPlan
  // PATCHes, so a fix naming S-1 is John's stop being cleared by the night.
  const items = [STOPPED, ORDINARY].map(r => ({ backlog_id: r.backlog_id, id: r.id }));
  const plan = planWrites(fenced, [], items, { rate: RATE });
  assert.deepStrictEqual(plan.fixes.map(f => f.backlog_id), ["O-1"],
    "the night may plan no write at all against a STOPPED-BY-JOHN claim");
  assert.ok(!JSON.stringify(plan.fixes).includes("S-1"),
    "no planned patch may name the stopped row, under any key");
  // Counted, never filed (D3): no ledger row and no removal proposal, so the night cannot
  // re-propose the clear tomorrow.
  assert.deepStrictEqual(plan.ledger.insert, [], "a fenced stop files no ledger row");
  assert.deepStrictEqual(plan.proposals, [], "a fenced stop raises no removal proposal");

  // (c) it is counted instead.
  assert.strictEqual(fenced.backlog.claim_stop_fenced, 1,
    "the fenced stop must be reported as a number -- a stop declined silently is indistinguishable from a cleared board");

  // (d) the census line carries the count, and the line's existing shape is untouched. THE SEGMENT
  // SITS IN THE FENCES BLOCK, not after ` · revalidation` where this ticket's kickoff put it:
  // agt-166-board-burn-down.test.mjs:462 pins the LIVE headline with
  // / · revalidation ... · retired ...$/, so those two must stay adjacent and last, and agt-169's
  // three `endsWith` pins forbid anything after `retired`. That adjacency is re-asserted here, on a
  // pure board, so the next segment added to this line fails in THIS file -- beside the change that
  // would break it -- instead of only in a credentialed live arm nobody re-measures first.
  const line = censusLine(fenced);
  assert.ok(line.includes(" · attended-actual null 0 · John stops fenced 1 · revalidation "),
    `the fenced count belongs in the fences block, after attended-actual null; got: ${line}`);
  assert.match(line, / · revalidation \d+ left \(batch \d+, carried \d+\) · retired \d+ checks? \/ \d+ rows?$/,
    `revalidation and retired must stay adjacent and last (agt-166:462); got: ${line.slice(-120)}`);
  assert.ok(line.endsWith(" · retired 0 checks / 0 rows"),
    `the retired tail must not move (agt-169's pins); got: ${line.slice(-90)}`);

  // (e) CONTROL -- the same two rows with an ordinary holder on BOTH. Green before AND after this
  // change: it is what tells a fence from a check that merely stopped filing.
  const control = run1([{ ...STOPPED, claimed_by: "cycle-dead-2" }, ORDINARY]);
  assert.deepStrictEqual(expiredIds(control), ["O-1", "S-1"],
    "with no stop on the board check 6 still files BOTH dead claims -- the fence is the prefix, not the row");
  assert.strictEqual(control.backlog.claim_stop_fenced, 0,
    "nothing is fenced when nothing was stopped");
  assert.strictEqual(
    planWrites(control, [], items, { rate: RATE }).fixes.length, 2,
    "both ordinary claims are still cleared: the change narrows one holder, not the check");

  // (f) the prefix is the ONE shared declaration, not a literal at the branch.
  assert.strictEqual(STOP_CLAIM_PREFIX, "STOPPED-BY-JOHN",
    "the fence reads scripts/lib/session-db.mjs's constant (D1) -- a rename must redden here, never open the fence");
  assert.ok(STOPPED.claimed_by.startsWith(STOP_CLAIM_PREFIX),
    "the fixture's holder is the live board's own spelling of that prefix");

  process.stdout.write(
    `[AGT-514] check 6: 1 of 2 dead claims filed (${expiredIds(fenced).join(",")}),` +
    ` claim_stop_fenced ${fenced.backlog.claim_stop_fenced}, 0 planned writes naming the stop;` +
    ` control files ${expiredIds(control).join(",")} with ${control.backlog.claim_stop_fenced} fenced\n`);
}

selfRun(import.meta.url, run);
export default run;
