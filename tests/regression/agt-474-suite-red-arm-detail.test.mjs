// DeepBench v7.0.1135 | tests/regression/agt-474-suite-red-arm-detail.test.mjs | AGT-474
//
// FEATURE: AGT-474 -- A SUITE-RED FINDING NAMES THE ARMS THAT FAILED.
//
// THE DEFECT, measured live 2026-11-30 (kickoff v7.0.1135 section 2). `public.audit_findings`,
// check `suite-red`: 82 of 456 rows -- 4 of the 20 filed in 2026-W48 -- hold a `text` that ends at
// a colon, and NOT ONE holds a second line. `run-all.js` prints a failing test's whole multi-line
// message through one `console.log` after `  [FAIL] <file> -- `, while `audit-suite-reds.js` read
// the transcript line by line and kept line ONE. Reproduced on this tree before the edit:
// `agt-151-build-trial.test.mjs` filed 58 characters ("3 arm(s) failed:") and dropped 5 body lines,
// so the Development Manager received a repair ticket naming no arm at all.
//
// WHY THE RUNNER MARKS THE END, and not the parser folding forward to the next `[FAIL]` (D1 in the
// kickoff's stop line): nothing in the transcript ends a message today -- the next line is simply
// the next test's own output. A fold-to-the-next-marker parser would file `c-chatter.test.mjs`'s
// console.log, or an inner suite's `[FAIL]`, as the outer test's arm detail. One `[END] <file>` line,
// printed only when the message is multi-line, makes the boundary a STATED FACT rather than a guess
// -- the same reasoning AGT-698 used for not-run.
//
// ARMS (kickoff v7.0.1135 section 5, T3). FX is a fixture directory in os.tmpdir(): three tiny test
// modules, one multi-line failure, one single-line failure, one chatty pass. The real runner and the
// real CLI are spawned over it, so this grades the SHIPPED pair, not a copy of their logic.
//   C1  the runner closes the multi-line failure, and ONLY that one.
//   C2  the filed finding carries all three arms -- THE DISCRIMINATOR.
//   C3  a single-line failure reads exactly as it does today.
//   C4  the fingerprint is unchanged by the richer text, so each red still re-files under its own.
//   C5  control: strip the end line and the text collapses back to the defect's 16 characters.
//   C6  the two caps: 200 a line, 2000 a body.
//   C7  control: an INNER suite's `[FAIL]` inside the body is body text, never a second finding.
//
// OFFLINE BY CONSTRUCTION (pattern:76): no network, no credentials, nothing written inside the repo
// tree. The child runner is spawned with `DEEPBENCH_TEST_SLOT=held` and with `SUPABASE_URL` /
// `SUPABASE_SERVICE_KEY` deleted from its environment, so it never queues for the test slot and
// never opens a socket; FX is removed in `finally`.
//
// BASELINE: ABSENT pre-build -- this file does not exist on the unchanged tree (cycle
// 146b6514-70eb-4507-a0b6-4e7ae8e11ae4's baseline block, tree a9e75cc).

import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { suiteReds, bodyText, endMark, GOVERNING_FACT } from "../../scripts/audit-suite-reds.js";
import { fingerprint } from "../../scripts/audit-ledger.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// The live shape, from `agt-151-build-trial.test.mjs`'s own failure: a header line ending in a
// colon and one indented line per failed arm. Everything after the colon is what used to be lost.
const MULTI_MSG = "3 arm(s) failed:\n  - arm-one: first message\n  - arm-two: second message\n  - arm-three: third message";
const EXPECTED_MULTI = "3 arm(s) failed: | - arm-one: first message | - arm-two: second message | - arm-three: third message";

function writeFixtures(fx) {
  const mod = body => `export default async function run() { ${body} }\n`;
  fs.writeFileSync(path.join(fx, "a-multi.test.mjs"), mod(`throw new Error(${JSON.stringify(MULTI_MSG)});`));
  fs.writeFileSync(path.join(fx, "b-single.test.mjs"), mod('throw new Error("boom one line");'));
  // The chatter is the reason the runner marks the end rather than the parser folding forward:
  // a fold would attribute this line to a-multi.test.mjs.
  fs.writeFileSync(path.join(fx, "c-chatter.test.mjs"), mod('console.log("chatter from the next test");'));
}

function runSuite(fx) {
  const env = { ...process.env, DEEPBENCH_TEST_SLOT: "held" };
  delete env.SUPABASE_URL;
  delete env.SUPABASE_SERVICE_KEY;
  return spawnSync(process.execPath, ["tests/regression/run-all.js", `--dir=${fx}`],
    { cwd: ROOT, encoding: "utf8", env, timeout: 120000 });
}

async function run() {
  const fx = fs.mkdtempSync(path.join(os.tmpdir(), "agt474-"));
  try {
    writeFixtures(fx);

    const suite = runSuite(fx);
    const stdout = String(suite.stdout ?? "").replace(/\r\n/g, "\n");
    const suiteTxt = path.join(fx, "suite.txt");
    fs.writeFileSync(suiteTxt, stdout);

    // ---- C1: the runner closes the multi-line failure, and only that one -----------------------
    assert.strictEqual(suite.status, 1,
      `two fixture tests failed, so the runner exits 1: got ${suite.status}: ${stdout}${suite.stderr}`);
    const endLines = stdout.split("\n").filter(l => l === endMark("a-multi.test.mjs"));
    assert.strictEqual(endLines.length, 1,
      `exactly one line must equal ${JSON.stringify(endMark("a-multi.test.mjs"))}, closing the multi-line failure: got ${endLines.length} in ${stdout}`);
    assert.ok(!stdout.includes("[END] b-single.test.mjs"),
      `a SINGLE-line failure gets no end line -- the old transcript shape is untouched for it: ${stdout}`);

    // ---- C2: THE DISCRIMINATOR -- the filed finding names all three arms -----------------------
    const outJson = path.join(fx, "suite.json");
    const cli = spawnSync(process.execPath,
      ["scripts/audit-suite-reds.js", `--suite=${suiteTxt}`, `--out=${outJson}`, "--week=2026-W49"],
      { cwd: ROOT, encoding: "utf8", timeout: 120000 });
    assert.strictEqual(cli.status, 0,
      `the CLI must write the findings file: got ${cli.status}: ${cli.stdout}${cli.stderr}`);
    const doc = JSON.parse(fs.readFileSync(outJson, "utf8"));
    assert.strictEqual(doc.findings.length, 2,
      `one finding per red test, and the chatty pass is not one: ${JSON.stringify(doc.findings.map(f => f.locations[0].location))}`);
    assert.strictEqual(doc.findings[0].locations.length, 1,
      "the body is ONE location's text (D2), never one location per arm");
    assert.strictEqual(doc.findings[0].locations[0].location, "tests/regression/a-multi.test.mjs",
      `and it is the failing test's own path: ${JSON.stringify(doc.findings[0].locations[0])}`);
    assert.strictEqual(doc.findings[0].locations[0].text, EXPECTED_MULTI,
      `the filed text must name every failed arm -- this is the whole ticket: ${JSON.stringify(doc.findings[0].locations[0].text)}`);

    // ---- C3: a one-line failure reads exactly as it does today ---------------------------------
    assert.strictEqual(doc.findings[1].locations[0].text, "boom one line",
      `a single-line failure is unchanged, with no separator added: ${JSON.stringify(doc.findings[1].locations[0].text)}`);

    // ---- C4: the fingerprint ignores text, so a red still re-files under its own ---------------
    assert.strictEqual(
      fingerprint(doc.findings[0]),
      fingerprint({ kind: "other", locations: [{ location: "tests/regression/a-multi.test.mjs" }], governing_fact: GOVERNING_FACT }),
      "the richer text must NOT move the fingerprint -- the ledger would otherwise read every existing suite-red as new");

    // ---- C5: control -- without the end line the text collapses to the defect ------------------
    const stripped = suiteReds(stdout.replace(endMark("a-multi.test.mjs") + "\n", ""));
    assert.strictEqual(stripped.findings[0].locations[0].text, "3 arm(s) failed:",
      `control: a transcript with no end line reads as it did before this ticket -- 16 characters, no arm: ${JSON.stringify(stripped.findings[0].locations[0].text)}`);

    // ---- C6: the two caps ----------------------------------------------------------------------
    assert.strictEqual(bodyText("x".repeat(300)).length, 200,
      "a single-line message is still capped at TEXT_MAX");
    assert.strictEqual(bodyText("h:\n" + Array(30).fill("y".repeat(300)).join("\n")).length, 2000,
      "a body is capped at BODY_MAX after each of its lines is capped at TEXT_MAX");

    // ---- C7: control -- an inner [FAIL] inside the body is body text, not a finding ------------
    const nested = suiteReds("  [FAIL] o.test.mjs -- outer:\n  [FAIL] inner.test.mjs -- x\n  [END] o.test.mjs\n\nregression suite: 0/1 passed\n");
    assert.strictEqual(nested.findings.length, 1,
      `a [FAIL] line inside a closed body belongs to that body, never a second finding: ${JSON.stringify(nested.findings.map(f => f.locations[0].location))}`);
    assert.strictEqual(nested.findings[0].locations[0].text, "outer: | [FAIL] inner.test.mjs -- x",
      `and it is carried as text: ${JSON.stringify(nested.findings[0].locations[0].text)}`);
  } finally {
    fs.rmSync(fx, { recursive: true, force: true });
  }
}

export default run;

selfRun(import.meta.url, run);
