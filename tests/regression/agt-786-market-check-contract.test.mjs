// DeepBench v7.0.1166 | tests/regression/agt-786-market-check-contract.test.mjs | AGT-786 -- the market_check contract has ONE home: the guard requires no field the contract omits (A1), the render states every field, ships value and verdict the guard reads (A2), and each strategy capability's assembled prompt carries that same line or declares its honest absence (A3).
//
// WHAT THIS GRADES, and why it is three arms rather than one. `marketCheckErrors()` refuses a whole
// strategy answer on an offer or roadmap record whose `data.market_check` is the wrong shape, and
// before this ticket the shape was in no prompt source at all -- the guard was a rule that existed
// only in code the model never sees. The fix is ONE home (`MARKET_CHECK` + `marketCheckContract()`
// in scripts/personal-agent.js) with two readers: the guard, and the Intent rows the strategy
// capabilities assemble from. These arms grade the pair, never one side of it.
//
//   A1 (pure) THE DISCRIMINATOR -- three records keyed ONLY from `MARKET_CHECK.fields` pass the
//      guard clean. A sixth required field added to the guard alone turns this red with no row and
//      no credentials, which is the whole point: a guard that outgrows its contract is caught here
//      rather than by a refused answer in an unattended weekly review. Per-field REFUSALS are not
//      repeated -- agt-650-harry-mentor-path.test.mjs:154-162 already grades each one against a
//      passing control that differs only in the broken field.
//   A2 (pure) -- the render is ONE line, starts with `CONTRACT_PREFIX`, and holds every string in
//      `MARKET_CHECK.fields`, `.ships` and `.verdicts`. Every one of those strings arrives through
//      the import; none is written out here, because a test that restates the contract grades its
//      own copy of it (SES-45).
//   A3 (live, else notRun) -- `node scripts/agent-prompt.js --agent=harry --capability=<slug>`
//      exits 0 for both strategy writers, and any line of the assembled prompt that starts with
//      `CONTRACT_PREFIX` equals the render byte for byte. Neither carrying one is REPORTED, never
//      failed: the Skill-row write is gated under AGENT-ROW-AGREED-TICKET and has not happened, so
//      an assertion here would grade the gate instead of the change (pattern:162).

import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import {
  marketCheckErrors, marketCheckContract, CONTRACT_PREFIX, MARKET_CHECK,
} from "../../scripts/personal-agent.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PROMPT = path.join(ROOT, "scripts", "agent-prompt.js");
// The two capabilities whose Intent rows are the contract's home -- the slugs that write `offer`
// and `roadmap` records, and therefore the two prompts the guard is enforced against.
const CAPABILITIES = ["strategy-advise", "strategy-weekly-review"];

const C = { name: "A", url: "u", ships: "partial" };
const D = "2026-12-05";

async function run() {
  const failures = [];
  const arm = async (name, fn) => {
    try { await fn(); console.log(`    [arm ${name}] ok`); }
    catch (e) { failures.push(`${name}: ${e.message}`); console.log(`    [arm ${name}] FAIL -- ${e.message}`); }
  };

  await arm("A1 the guard requires no field the contract omits", async () => {
    // Keys ONLY from MARKET_CHECK.fields, asserted rather than eyeballed: if one of these records
    // ever carried a key the contract does not name, the arm would be grading something else.
    const records = [
      { competitors: [C], searched: "s", verdict: "crowded", checked_on: D, differentiator: "d" },
      { competitors: [], searched: "s", verdict: "white_space", checked_on: D },
      { competitors: [C], verdict: "parity", checked_on: D },
    ];
    for (const [i, mc] of records.entries()) {
      const stray = Object.keys(mc).filter(k => !MARKET_CHECK.fields.includes(k));
      assert.deepEqual(stray, [], `record ${i} is keyed only from MARKET_CHECK.fields (stray: ${JSON.stringify(stray)})`);
    }
    // All three graded in ONE assertion, so a guard that outgrew its contract shows up on EVERY
    // record it broke rather than only the first -- the failure message is the diagnosis.
    assert.deepEqual(records.map(mc => marketCheckErrors(mc)), [[], [], []],
      `all three contract-keyed records pass the guard clean (${records.map(mc => Object.keys(mc).join("+")).join(" / ")}) -- a field the guard requires and the contract omits shows up here`);
    // The contract's own shape, so a field quietly dropped from MARKET_CHECK cannot make A1 vacuous.
    assert.equal(MARKET_CHECK.fields.length, 5, `the contract names five fields (got ${JSON.stringify(MARKET_CHECK.fields)})`);
    assert.equal(MARKET_CHECK.ships.length, 3, "three ships values");
    assert.equal(MARKET_CHECK.verdicts.length, 3, "three verdicts");
    // Control, from the same home: an empty record is still refused, so `[]` above is a pass and
    // not a guard that stopped checking.
    assert.ok(marketCheckErrors({}).length > 0, "control: an empty market_check is still refused");
  });

  await arm("A2 the render states the whole contract", async () => {
    const line = marketCheckContract();
    assert.equal(line.split("\n").length, 1, `the render is one line (got ${line.split("\n").length})`);
    assert.ok(line.startsWith(CONTRACT_PREFIX), `the render starts with CONTRACT_PREFIX (got ${JSON.stringify(line.slice(0, 60))})`);
    for (const key of ["fields", "ships", "verdicts"]) {
      for (const value of MARKET_CHECK[key]) {
        assert.ok(line.includes(value), `the render states MARKET_CHECK.${key} "${value}"`);
      }
    }
    assert.equal(marketCheckContract(), line, "the render is stable across calls");
  });

  await arm("A3 live renders", async () => {
    const line = marketCheckContract();
    const url = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
    const key = process.env.SUPABASE_SERVICE_KEY ?? "";
    if (!url || !key) {
      notRun("AGT-786 arm A3",
        "SUPABASE_URL + SUPABASE_SERVICE_KEY absent -- the Skill rows are unreadable here, so the assembled prompts are UNVERIFIED. Arms A1-A2 DID run. Credentialed run: STANDARDS.md Section 2 rule 5");
      return;
    }
    let carried = 0;
    for (const capability of CAPABILITIES) {
      const r = spawnSync(process.execPath, [PROMPT, "--agent=harry", `--capability=${capability}`],
        { encoding: "utf8", maxBuffer: 1 << 26, timeout: 240000 });
      assert.equal(r.status, 0, `${capability} assembles (got ${r.status}: ${(r.stderr ?? "").slice(-400)})`);
      const found = String(r.stdout ?? "").split("\n").filter(l => l.startsWith(CONTRACT_PREFIX));
      for (const got of found) {
        assert.equal(got, line, `${capability}'s contract line is the render, byte for byte`);
      }
      carried += found.length;
      console.log(`      ${capability}: ${Buffer.byteLength(String(r.stdout ?? ""), "utf8")} B assembled, ${found.length} contract line(s)`);
    }
    if (!carried) {
      notRun("AGT-786 arm A3",
        "neither strategy-advise nor strategy-weekly-review carries a CONTRACT_PREFIX line -- the Skill-row " +
        "write is gated (AGENT-ROW-AGREED-TICKET; agent-row-gate answers undecided/change-unread, exit 3): " +
        "reported, not failed");
    }
  });

  if (failures.length) throw new Error(failures.join(" | "));
}

export default run;
selfRun(import.meta.url, run);
