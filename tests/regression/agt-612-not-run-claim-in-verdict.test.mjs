// DeepBench v7.0.1139 | tests/regression/agt-612-not-run-claim-in-verdict.test.mjs | AGT-612
//
// A DECLARED NOT-RUN PART REACHES THE VERDICT'S REASONING BY NAME.
//
// WHAT WAS WRONG. `AGT-790` (`v7.0.1128`) already puts the `NOT A FULL RUN:` line in the GATE
// DETAIL. Of the 15 `runner_verdicts` rows since that ship (all approve) 7 carry that notice, and in
// all 7 the HEADLINE -- the text before `\nGates:`, the sentence a reader of the board actually sees
// -- reads plain `approve: all 3 mechanical gates green` and names NO part. Row `0c2aac7a`
// (`v7.0.1136`) names the test FILE and never arm D. So a verdict could approve over a part that was
// never verified and say nothing about it anywhere a reader looks first.
//
// WHY ARM C IS THE WHOLE TEST, AND WHY ITS CONTROL IS HALF OF IT. The two pure functions could be
// correct and the wiring still dead: the headline is assembled in `gradeDelivery`, five appends deep,
// and an implementation that exported both functions and never called the second would pass arms A
// and B completely. (C) therefore grades the REASONING THE GRADING PATH RETURNS and pins it to the
// byte -- `PLAIN + note([D])` -- with the inequality against `PLAIN` asserted FIRST under the message
// `DISCRIMINATOR`, because that single assertion is what the shipped line has to earn. Its control is
// the same call with the `[NOT RUN]` line removed: that reasoning must be BYTE-IDENTICAL to `PLAIN`,
// so a note appended unconditionally -- which would also satisfy the equality above -- is red here.
//
// THE FIXTURE IS READ, NOT RESTATED (kickoff T2). `D` is lifted by regex out of
// `tests/regression/agt-239-outcomes-first.test.mjs`'s own `notRun(` call, and `LINE` is rendered by
// the suite's own `renderNotRun()`. A hand-typed copy of either would keep passing after somebody
// changed the declaration or the renderer, and the parse this ticket ships is a parse of EXACTLY
// what that renderer prints. Arm D is also the live subject: half (1) of `AGT-612` --
// `VITE_SUPABASE_ANON_KEY` in the runner environment -- is OWED, not built (open home `AGT-247`), so
// arm D runs on no unattended cycle and this is the verdict text that has to say so.
//
// TEXT ONLY, NO GATE (kickoff call D1; `AGT-520`). Nothing reads the sentence: there is no fourth
// gate state, no new column, no exit code, no delta bucket and no rung input. (C) pins
// `gateResults` to three `green` beside the changed reasoning for precisely that reason, and the red
// arm proves a block's reasoning gains the same sentence while the block itself is untouched.
//
// OFFLINE AND READ-ONLY (pattern:76): two pure calls, one source read, and a `gradeDelivery` whose
// gate runner is injected -- `npm run build` and the real suite never spawn. No network, no
// credentials, no database, no model call, no write to the repo tree.
//
// BASELINE: ABSENT pre-build -- this file does not exist on the unchanged tree (cycle
// 2ac5ceeb-1e2a-4e5c-acbe-9557ff395955's baseline block, tree ff7d0294, AGT-629's declaration).

import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun, renderNotRun } from "./_lib/self-run.js";
import {
  notRunClaimsFrom,
  notRunVerdictNote,
  gradeDelivery,
  runGate,
  verdictFor,
} from "../../scripts/verifier.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const note = notRunVerdictNote;

// ---- the fixture, lifted out of the declaring test rather than restated ------------------------
const SRC = path.join(repoRoot, "tests/regression/agt-239-outcomes-first.test.mjs");
// Pinned to arm D's own declaration by name -- that file declares TWO parts (arm C's is the live
// service-key arm) and an unpinned regex would silently grade the first one it met.
const m = /notRun\(\s*"(AGT-239 live arm \(D\))"\s*,\s*"([^"]+)"\s*\)/.exec(
  fs.readFileSync(SRC, "utf8").replace(/\r\n/g, "\n"));
assert.ok(m, `the fixture must be READ from ${SRC}: arm D's notRun("part", "reason") call did not ` +
  "match, so this test would be grading a hand-typed copy of a declaration that may have changed");
const D = { part: m[1], reason: m[2] };

// The suite's OWN renderer prints the line this ticket parses -- never a hand-built string.
const LINE = renderNotRun([D]);

// run-all.js's own vocabulary, verbatim: the green summary, the not-run NOTICE (which is NOT a
// `[NOT RUN]` line and must not be parsed as one), a pass line and a fail line.
const GP = "regression suite: 4/4 passed";
const N = "NOT A FULL RUN: 1 part declared not-run across 1 test (a.test.mjs).";
const P = "  [PASS] a.test.mjs";
const F = "  [FAIL] b.test.mjs -- boom";

const PLAIN = verdictFor({ build: "green", regression: "green", hygiene: "green" }).reasoning;

// ---- the grading path, with its gate runner injected ------------------------------------------
function grade(lines, code = 0) {
  const ok = 'console.log("ok");process.exit(0);';
  const script = `console.log(${JSON.stringify(lines.join("\n"))});process.exit(${code});`;
  return gradeDelivery({
    repoRoot,
    graded: null,
    baselineRead: {},
    slot: async (_e, fn) => ({ ran: true, value: await fn() }),
    run: (gate, root, env) => runGate(
      { ...gate, cmd: process.execPath, argv: ["-e", gate.key === "regression" ? script : ok] },
      root, env),
  });
}

// ---- A: the parse -- what IS a claim, and what is not ------------------------------------------
function armA() {
  assert.deepEqual(notRunClaimsFrom([P, LINE, LINE, "", GP, N].join("\n")), [D],
    "a rendered [NOT RUN] line is parsed into { part, reason } by name, the DUPLICATE is collapsed, " +
    "and neither the [PASS] line nor run-all.js's NOT A FULL RUN notice is mistaken for a claim");
  assert.deepEqual(notRunClaimsFrom([P, F, GP, N].join("\n")), [],
    "control: a run that declared nothing yields NO claims -- a [FAIL] is not a not-run part");
  assert.deepEqual(notRunClaimsFrom(null), [],
    "control: no output at all is an empty list, never a throw and never a phantom claim");
}

// ---- B: the sentence -- silence, singular, plural, and the cap ---------------------------------
function armB() {
  assert.equal(note([]), "", "no claims is SILENT: a verdict over a full run is byte-identical to before");
  assert.equal(note(null), "", "control: and so is a caller that graded nothing at all");

  const one = note([D]);
  assert.ok(one.startsWith(" NOT A FULL RUN: 1 declared not-run part is"),
    `one claim reads singular and leads with the count: ${one}`);
  assert.ok(one.endsWith(`: [${D.part} -- ${D.reason}] (AGT-612).`),
    `and names the part WITH its reason while the whole sentence fits the cap: ${one}`);

  const many = Array.from({ length: 12 }, (_, i) => ({ part: "part-" + i, reason: "r".repeat(80) }));
  const big = note(many);
  assert.ok(big.startsWith(" NOT A FULL RUN: 12 declared not-run parts are"),
    `twelve claims read plural and still lead with the count: ${big}`);
  assert.ok(big.endsWith(`: [${many.map(c => c.part).join("; ")}] (AGT-612).`),
    "over the cap the REASONS are what is given up and every PART is still named -- a count with " +
    `no names sends the reader back to re-run the suite: ${big}`);
}

// ---- C: the wiring -- the headline the grading path actually returns ---------------------------
async function armC() {
  const p = await grade([P, LINE, "", GP, N]);

  assert.notEqual(p.reasoning, PLAIN,
    "DISCRIMINATOR: a verdict graded over a declared not-run part must NOT read as a plain all-green " +
    `approve -- that is the whole defect (7 of 15 live rows read exactly this): ${p.reasoning}`);
  assert.equal(p.reasoning, PLAIN + note([D]),
    `the headline is the plain approve with the note APPENDED, byte for byte: ${p.reasoning}`);
  assert.ok(p.reasoning.includes("AGT-239 live arm (D)"),
    `and the part is named IN the headline, not only in the gate detail: ${p.reasoning}`);

  // TEXT ONLY (D1, AGT-520): no gate state moves, so the verdict is the same approve as before.
  assert.equal(p.verdict, "approve", `the note changes no verdict: ${p.verdict}`);
  assert.deepEqual(p.gateResults, { build: "green", regression: "green", hygiene: "green" },
    `and no gate state: ${JSON.stringify(p.gateResults)}`);

  // CONTROL: the same call with the declaration removed must be BYTE-IDENTICAL to the plain
  // approve. Without this, a note appended unconditionally satisfies the equality above.
  const clean = await grade([P, "", GP]);
  assert.equal(clean.reasoning, PLAIN,
    "control: a full run's reasoning is unchanged to the byte -- the note is CONDITIONAL on a " +
    `declaration, never appended on every ship: ${clean.reasoning}`);

  // RED: a block gains the same sentence (D3) and is still a block.
  const red = await grade([F, LINE, "regression suite: 0/1 passed"], 1);
  assert.equal(red.verdict, "block", `a red suite still blocks: ${red.verdict}`);
  assert.ok(red.reasoning.endsWith(note([D])),
    `and its reasoning carries the note too, appended last: ${red.reasoning}`);
}

async function run() {
  armA();
  armB();
  await armC();
}

export default run;

selfRun(import.meta.url, run);
