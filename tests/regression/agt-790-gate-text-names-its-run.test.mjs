// DeepBench v7.0.1167 | tests/regression/agt-790-gate-text-names-its-run.test.mjs | AGT-790 -- arms I-K.
// DeepBench v7.0.1128 | tests/regression/agt-790-gate-text-names-its-run.test.mjs | AGT-790 -- arms E-H: the green arm.
// DeepBench v7.0.1126 | tests/regression/agt-790-gate-text-names-its-run.test.mjs | AGT-790
//
// A RED GATE'S DETAIL NAMES ITS NOT-RUN COUNT, AND THE CI GATE CANNOT CERTIFY ITSELF.
//
// WHY THE CONTROL IN CLAUSE (A) IS THE WHOLE TEST. The retired `summarizeGateOutput` built one
// `summary` array -- pass lines THEN notice lines -- and kept `summary.slice(0, 1)`. Whenever a run
// printed both, the pass count won the single slot and `NOT A FULL RUN:` was dropped, so no red
// verdict in the ledger ever carried the count of parts that did not run. Asserting only that the
// new text CONTAINS the notice would also pass under an implementation that merely reordered the
// two lines and dropped the pass count instead, which is the same defect wearing the other hat. So
// (A) asserts the exact full string AND replays the retired expression on the same trimmed lines,
// demanding that the old form does NOT name the notice. One clause, both directions.
//
// (B) IS THE CAP, SPENT IN THE RIGHT PLACE. The two summary lines are short and they anchor the
// verdict, so the 600-byte cap is taken out of `[FAIL]` text and never out of them. With four
// 222-byte failures the result must be EXACTLY `DETAIL_CAP`, must still start with the first
// failure's name, and must still END on both counts -- an implementation that capped the whole
// joined string would truncate the tail and lose them, which is the pre-change behaviour in a
// different disguise.
//
// (D) IS A SEPARATE CONSTANT ON PURPOSE (kickoff call D1). The two CI files are NOT appended to
// `SELF_CERTIFYING_PATHS`: `tests/regression/agt-67-verifier.test.mjs` clause (5) requires every
// entry of that list to be named in the live `vf-guardrails` Skill text, and no Skill row is
// written by this ticket. So (D) pins BOTH constants' contents -- a future edit that moves a CI
// file into the first list turns agt-67 red, and one that drops it from the second turns this file
// red. The near-miss fixtures matter as much as the hits: `selfCertificationBlock` matches by exact
// array membership, never by substring, so `scripts/ci-new-reds.js.bak` and a second workflow file
// must stay unblocked. Without them a substring implementation would pass.
//
// PURE AND READ-ONLY: no network, no credentials, no database, no model call, no writes.

import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun } from "./_lib/self-run.js";
import {
  summarizeGateOutput,
  DETAIL_CAP,
  selfCertificationBlock,
  SELF_CERTIFYING_PATHS,
  SELF_CERTIFYING_CI_FILES,
  ownTestRunLine,
  suiteTests,
} from "../../scripts/verifier.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const sum = summarizeGateOutput;

// The fixtures are the real shapes: run-all.js indents `[FAIL]` two spaces, prints the pass count
// unindented, and appends the not-run notice with its name list in parentheses.
const PASS = "regression suite: 2/4 passed";
const HEAD = "NOT A FULL RUN: 6 parts declared not-run across 3 tests";
const NOTICE = HEAD + " (a.test.mjs, b.test.mjs, c.test.mjs). Those parts are UNVERIFIED -- a green suite does not cover them.";
const F1 = "  [FAIL] a.test.mjs -- 1 arm(s) failed:";
const F2 = "  [FAIL] b.test.mjs -- 1 arm(s) failed:";

// The retired expression, replayed verbatim as the negative control for clause (A).
function retiredForm(lines) {
  const fails = lines.filter(l => l.startsWith("[FAIL]"));
  const summary = lines.filter(l => /^regression suite:/.test(l))
    .concat(lines.filter(l => /^NOT A FULL RUN:/.test(l)));
  const chosen = fails.length ? [...fails.slice(0, 4), ...summary.slice(0, 1)] : lines.slice(-3);
  return chosen.join(" | ");
}

async function run() {
  // --- (A) both counts survive beside the failures, and the retired form loses the notice -------
  const aOut = sum({ stdout: [F1, F2, "", PASS, NOTICE].join("\n"), stderr: "WARN: x" });
  assert.equal(aOut, [F1.trim(), F2.trim(), PASS, HEAD].join(" | "),
    "a red gate's detail must carry BOTH the pass count and the not-run count, the notice cut at its name list");

  const aLines = [F1, F2, "", PASS, NOTICE, "WARN: x"].map(l => l.trim()).filter(Boolean);
  const control = retiredForm(aLines);
  assert.ok(!control.includes("NOT A FULL RUN"),
    "negative control is broken: the retired form must DROP the not-run notice on these same lines -- " +
    "if it keeps it, this test no longer discriminates the fix from the pre-change code");
  assert.ok(aOut.includes("NOT A FULL RUN") && aOut.includes(PASS),
    "the shipped form keeps both lines the retired form could not");

  // --- (B) the cap is spent on [FAIL] text, never on the two counts ------------------------------
  const long = [0, 1, 2, 3].map(i => `  [FAIL] t${i}.test.mjs -- ` + "x".repeat(200));
  const bOut = sum({ stdout: [...long, PASS, NOTICE].join("\n"), stderr: "" });
  assert.equal(bOut.length, DETAIL_CAP,
    `an over-cap detail must land exactly on DETAIL_CAP (${DETAIL_CAP}), got ${bOut.length}`);
  assert.ok(bOut.startsWith("[FAIL] t0.test.mjs"),
    "the capped detail still opens on the first failure, so a reader sees what blocked");
  assert.ok(bOut.endsWith(" | " + PASS + " | " + HEAD),
    "the two counts are the LAST thing the cap gives up -- they must survive a truncated [FAIL] run");

  // --- (C) the shapes with no notice, no summary, and no [FAIL] vocabulary at all ----------------
  assert.equal(sum({ stdout: [F1, PASS].join("\n"), stderr: "" }), F1.trim() + " | " + PASS,
    "a failure with only a pass count keeps that count");
  assert.equal(sum({ stdout: F1, stderr: "" }), F1.trim(),
    "a failure with no summary line at all is the failure alone -- no stray separator");
  assert.equal(sum({ stdout: "a\nb\nc\nd", stderr: "npm ERR! build broke" }), "c | d | npm ERR! build broke",
    "output with no [FAIL] vocabulary (npm build, the hygiene tripwire) still falls back to the last three COMBINED lines");

  // --- (E)-(H) THE GREEN ARM: the counts LEAD, and the cap is cut from the tail ----------------
  //
  // The retired green arm was `lines.slice(-3)` -- position, not evidence, which is the same defect
  // clause (A) caught on the red arm wearing its other hat. A green run whose last lines are one
  // long [NOT RUN] line or three stderr warnings reached the ledger carrying NEITHER count, which
  // is 8 of the 16 countless green texts live (and both of the two newest ships). So each arm below
  // REPLAYS the retired expression on the same lines as its own negative control: if the old form
  // would have kept the counts, the arm proves nothing.
  const GP = "regression suite: 4/4 passed";
  const LONG = "[NOT RUN] z.test.mjs part W -- " + "y".repeat(700);
  const P1 = "  [PASS] a.test.mjs";
  const P2 = "  [PASS] b.test.mjs";
  const names = Array.from({ length: 30 }, (_, i) => "agt-" + (100 + i) + "-some-long-test-name.test.mjs").join(", ");
  const BIGHEAD = "NOT A FULL RUN: 40 parts declared not-run across 30 tests";
  const BIG = BIGHEAD + " (" + names + "). Those parts are UNVERIFIED -- a green suite does not cover them.";
  const retiredGreen = ls => ls.map(l => l.trim()).filter(Boolean).slice(-3).join(" | ").slice(0, DETAIL_CAP);

  // (E) one 700-byte [NOT RUN] line used to spend the whole cap. The counts lead; the cap bites the tail.
  const eIn = [P1, "  " + LONG, "", GP, NOTICE];
  const eOut = sum({ stdout: eIn.join("\n"), stderr: "" });
  assert.equal(eOut.length, DETAIL_CAP,
    `an over-cap green detail must land exactly on DETAIL_CAP (${DETAIL_CAP}), got ${eOut.length}`);
  assert.ok(eOut.startsWith(GP + " | " + NOTICE + " | [PASS] a.test.mjs | [NOT RUN] z.test."),
    "a green detail opens on the pass count and the WHOLE notice, then the run's own lines -- the " +
    "700-byte [NOT RUN] line is what the cap cuts, never the counts");
  const eControl = retiredGreen(eIn);
  assert.ok(!/regression suite:/.test(eControl) && !/NOT A FULL RUN/.test(eControl),
    "negative control is broken: the retired last-three form must carry NEITHER count on these same " +
    "lines -- if it carries one, this arm no longer discriminates the fix from the pre-change code");

  // (F) stderr warnings came last, so they were the whole detail. Now they are the tail, not the head.
  assert.equal(sum({ stdout: [P1, GP, NOTICE].join("\n"), stderr: "w1\nw2\nw3" }),
    [GP, NOTICE, "w1", "w2", "w3"].join(" | "),
    "both counts lead a green detail even when three stderr lines came last");
  assert.equal(retiredGreen([P1, GP, NOTICE, "w1", "w2", "w3"]), "w1 | w2 | w3",
    "negative control is broken: the retired form must return the three warnings ALONE here");

  // (G) a notice too long to keep whole falls back to its count clause -- never to no clause at all.
  assert.equal(sum({ stdout: [P1, P2, GP, BIG].join("\n"), stderr: "" }),
    [GP, BIGHEAD, "[PASS] a.test.mjs", "[PASS] b.test.mjs"].join(" | "),
    "when pass line + whole notice exceed the cap the notice is cut at its name list (D2/D5): the " +
    "count clause is what is guaranteed, and the detail still names the run's own lines");

  // (H) a green run with no notice at all: the pass count and nothing invented.
  assert.equal(sum({ stdout: [P1, GP].join("\n"), stderr: "" }), GP + " | [PASS] a.test.mjs",
    "a green run that declared nothing not-run leads with its pass count and adds no stray separator");

  // --- (I)-(K) THE OWN-TEST CLAUSE: which of THIS run's lines the ticket's own test got ---------
  //
  // (I) IS THE ID FENCE ON A LIVE PAIR, not a fixture one. `agt-79-ticket-owner.test.mjs` and
  // `agt-790-gate-text-names-its-run.test.mjs` both sit in tests/regression right now, so a
  // prefix match without the trailing `-` hands AGT-79 this very file's result -- and the control
  // measures that collision rather than asserting it is impossible. (I) also fixes the
  // LAST-LINE-WINS rule: OUT prints a [NOT RUN] PART line for this file BEFORE its [PASS] file
  // line, which is run-all.js's real order, and the clause must report [PASS].
  const OWN790 = "agt-790-gate-text-names-its-run.test.mjs";
  const OWN79 = "agt-79-ticket-owner.test.mjs";
  const SUITE = [OWN79, OWN790, "SES-181-verifier.js"];
  const OUT = [
    `  [NOT RUN] ${OWN790} part W -- transport: x`,
    `  [PASS] ${OWN790}`,
    `  [FAIL] ${OWN79} -- 1 arm(s) failed:`,
    "  [NOT RUN] regression suite -- transport: x",
  ].join("\n");

  const live = suiteTests(ROOT);
  assert.ok(live.includes(OWN790) && live.includes(OWN79),
    "the id fence is measured on a LIVE pair: both files must be in tests/regression for (I) to mean anything");
  assert.equal(ownTestRunLine("AGT-79", SUITE, OUT), `own test (AGT-79): ${OWN79} [FAIL]`,
    "AGT-79 gets ITS own test's result, never AGT-790's -- the `-` after the id is the fence");
  assert.equal(ownTestRunLine("AGT-790", SUITE, OUT), `own test (AGT-790): ${OWN790} [PASS]`,
    "the LAST line for a file wins: the [NOT RUN] part line came first, the [PASS] file line is the run's answer");
  assert.equal(SUITE.filter(n => n.toLowerCase().startsWith("agt-79")).length, 2,
    "control: a hyphen-less prefix claims BOTH files, which is the collision the `-` exists to stop");

  // (J) a file the run never printed is NOT IN THIS RUN, and a file the run declared not-run says so.
  assert.equal(ownTestRunLine("AGT-790", SUITE, ""), `own test (AGT-790): ${OWN790} [NOT IN THIS RUN]`,
    "a run whose output never names the own test must say so -- silence is not a pass");
  assert.equal(ownTestRunLine("AGT-790", SUITE, "  [NOT RUN] " + OWN790 + " -- transport: no slot"),
    `own test (AGT-790): ${OWN790} [NOT RUN]`,
    "a declared not-run is reported as NOT RUN, distinct from a file the run never reached");

  // (K) no own test, no listing, no ticket -- three different answers, none of them a false green.
  assert.equal(ownTestRunLine("AGT-999", SUITE, OUT),
    "own test (AGT-999): NONE -- no tests/regression file is named for this ticket",
    "a ticket with no own test says NONE: the 9 of 47 rows that carried nothing now carry this");
  assert.equal(ownTestRunLine("AGT-790", null, OUT),
    "own test (AGT-790): NOT MEASURED -- tests/regression could not be listed",
    "an unlistable tree is NOT MEASURED, never NONE -- a failed listing must not read as a missing test");
  assert.equal(ownTestRunLine("", SUITE, OUT), "",
    "no ticket, no clause -- the gate text gains nothing rather than an empty parenthesis");

  // --- (D) the CI gate is in its own constant, and it cannot take the auto-done bar --------------
  assert.deepEqual(SELF_CERTIFYING_CI_FILES, [".github/workflows/ci.yml", "scripts/ci-new-reds.js"],
    "the CI half of the verification is these two files");
  assert.deepEqual(SELF_CERTIFYING_PATHS, ["scripts/verifier.js", "scripts/check-session-docs.js", "tests/regression/run-all.js"],
    "the CI files must NOT be appended to SELF_CERTIFYING_PATHS -- agt-67-verifier.test.mjs clause (5) " +
    "binds every entry of THIS list to the live vf-guardrails text, and this ticket writes no Skill row (D1)");

  for (const p of SELF_CERTIFYING_CI_FILES) {
    const got = selfCertificationBlock(["docs/SESSIONS.md", p]);
    assert.equal(got.blocked, true, `a diff touching ${p} grades itself and must be refused the auto-done bar`);
    assert.ok(got.reason.includes(p),
      `the refusal must NAME ${p} -- a blanket refusal reads the same in the ledger as a real hit`);
  }

  for (const clean of [".github/workflows/meter-reader.yml", "scripts/ci-new-reds.js.bak", "docs/SESSIONS.md"]) {
    assert.equal(selfCertificationBlock([clean]).blocked, false,
      `${clean} is not the verification: the match is exact array membership, never substring, so this must stay unblocked`);
  }

  console.log("  AGT-790: (A) both counts survive a red gate and the retired form provably drops the " +
    "not-run notice; (B) the 600-byte cap is spent on [FAIL] text, landing exactly on DETAIL_CAP with " +
    "both counts still at the tail; (C) no-notice / no-summary / no-[FAIL] shapes unchanged; (D) the " +
    "two CI files block the auto-done bar by name from their own constant, SELF_CERTIFYING_PATHS is " +
    "untouched, and three near-miss paths stay unblocked; (E)-(H) a green detail LEADS with its " +
    "pass count and not-run notice -- the cap cuts the tail (E), stderr lines follow rather than " +
    "replace the counts (F), an over-long notice falls back to its count clause (G), a notice-less " +
    "run adds nothing (H), each against the retired last-three form as its control; (I)-(K) the " +
    "own-test clause names the ticket's own test and what THIS run did with it -- the id fence on " +
    "the live agt-79/agt-790 pair with last-line-wins (I), NOT IN THIS RUN vs NOT RUN (J), and " +
    "NONE / NOT MEASURED / no-clause as three distinct answers (K).");
}

export default run;
selfRun(import.meta.url, run);
