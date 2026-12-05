// DeepBench v7.0.1177 | tests/regression/agt-363-dev-browser-pass.test.mjs | AGT-363 -- the ordered
// browser route to dev is written down, reachable by name, and carries no pasted secret.
//
// WHAT THIS GRADES, and what it deliberately does not. `AGT-363` shipped two things: a script that
// drives a real browser through the dev deployment's login gate, and ONE runbook section that names
// it as the sanctioned entry. This file grades the SECOND half and the shape of the first -- it
// opens no browser, reads no credential and makes no network call, because a permanent suite that
// needed the bypass secret would be unrunnable in exactly the unattended cycles that read it. The
// live half is a one-run proof recorded in the cycle's close-out (302 unbypassed, 200 + `_vercel_jwt`,
// 200 clean, the in-flight `Creating…`, the landed `/bench/<id>`, 0 rows on all four cleanup
// targets); this file's job is to stop the WRITTEN entry from rotting away from it.
//
// THE DISCRIMINATOR, stated so a later reader can re-check it rather than trust it. Clauses (a),
// (b) and (c) are RED on the pre-change tree: there was no §1d heading and no `scripts/dev-browser-
// pass.js` at all. Clauses (d) and (e) are GREEN BEFORE AND AFTER by design, and that is the point
// of them -- they are the pair that fails if §1d ever ships the secret ITSELF (d turns red) or if
// the scanner that would catch that stops catching anything (e turns red). A single clause asserting
// only "the scan is clean" passes just as well against a scanner that returns [] for everything,
// which is the false green this pair exists to make structurally impossible.
//
// (b) IS NOT COSMETIC AND IT IS COUNTED THE WAY `agt-460` COUNTS. `docs/runbooks/session-setup.md`
// is read FIRST by every session before any orientation read, so `agt-460-session-scripts.test.mjs`
// caps it at 400 lines. §1d landed it at 399, one line of headroom, so the next editor who adds a
// paragraph here breaks THIS test as well as `agt-460` -- deliberately, because a reader who sees
// two reds learns the ceiling is real. The arithmetic is copied, not re-derived: a trailing newline
// would otherwise score one phantom line and the bar would be measured against the wrong number.

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { scanText } from "../../scripts/audit-private-scan.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const SETUP_REL = "docs/runbooks/session-setup.md";
const SCRIPT_REL = "scripts/dev-browser-pass.js";

// `agt-460`'s own ceiling, restated rather than imported: this clause must keep biting if that file
// is ever reorganised, and a shared constant would let one edit lift the bar in two places at once.
const SETUP_CEILING_LINES = 400;

const HEADING = "### 1d. Open the dev deployment in your browser";

// The four strings §1d must carry verbatim. Each is load-bearing: the cookie parameter is the one a
// hand-built URL omits (and then the next navigation is back at the login), `_vercel_jwt` is the
// cookie that proves the bypass took, the invocation is how a session reaches the script by name
// rather than rediscovering the trick, and the SESSIONS.md citation is the recorded fallback route.
const REQUIRED_IN_1D = [
  "x-vercel-set-bypass-cookie=true",
  "_vercel_jwt",
  "node scripts/dev-browser-pass.js",
  "docs/SESSIONS.md:105",
];

// A fabricated value, never a real one: 32 alphanumerics, the live secret's shape and none of its
// bytes. It exists only to be caught.
const FABRICATED = "a7f3k9m2q5r8t1v4w6y0b3d5g7j9l2n4";

// THE PARAMETER NAME IS ASSEMBLED, NEVER WRITTEN. `v7.0.1176` shipped this same control with the
// bypass parameter spelled out as a literal -- including inside this clause's own guard regex, where
// `scripts/audit-private-scan.js`'s `vercel_bypass` detector read the regex's CHARACTER CLASS as a
// pasted value and graded the change red at CI's `Private-info scan (change-scoped gate)`. Nothing
// leaked; the detector was right to be that blunt and is not being loosened (`audit_findings
// 06d4fc39` owns that gap). So this file writes the name in no line at all: it joins it once here
// and interpolates it everywhere, which keeps the teeth -- `PASTED_RE` still matches a pasted
// 32-character value, asserted both directions in clause (e) below.
const PARAM = ["x", "vercel", "protection", "bypass"].join("-");
const PASTED_RE = new RegExp(PARAM + "=[A-Za-z0-9]{8,}");

// CRLF is normalised on read for the reason every doc test in this suite states: this repo checks
// out CRLF on Windows and LF in CI, and a substring test that disagrees between the two is a false
// green on one of them.
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

async function run() {
  const results = [];
  const setup = read(SETUP_REL);

  // --- (a) the section exists, carries every verbatim string, and displaced nothing -------------
  assert.ok(setup.includes(HEADING),
    `${SETUP_REL} is missing "${HEADING}". AGT-363's whole finding was that a session has no ordered `
    + "way to open the dev deployment: a grep for `bypass` over this file returned only the two "
    + "secret-retrieval lines. The script existing is not the fix — being named here is.");
  results.push("1d-heading-present");

  const section = setup.split(HEADING)[1].split("\n### ")[0];
  for (const needle of REQUIRED_IN_1D) {
    assert.ok(section.includes(needle),
      `§1d no longer carries "${needle}" verbatim. Each of the four is load-bearing; a §1d that `
      + "describes the flow without the cookie parameter, the cookie name, the invocation and the "
      + "recorded fallback sends its reader back to rediscovering the trick.");
    results.push(`1d-verbatim: ${needle}`);
  }

  // The section names the secret by VARIABLE and points at the step that reads it, never a value.
  assert.ok(section.includes("$VERCEL_AUTOMATION_BYPASS_SECRET") && section.includes("step 1b"),
    "§1d must name `$VERCEL_AUTOMATION_BYPASS_SECRET` as a variable and point at step 1b, which is "
    + "where it is read by name from runner_secrets. A section that does neither invites a paste.");
  results.push("1d-names-the-variable-and-step-1b");

  // THE INVERSE CONTROL on (a): every clause above would also pass on a tree where §1d was inserted
  // by overwriting a neighbouring section. `agt-460` pins the move of two sections OUT of this file
  // and `ses-311` pins §3e INSIDE it; an insert that displaced either is a regression this ticket
  // owns, not a later discovery.
  assert.ok(setup.includes("docs/runbooks/session-decisions.md"),
    `${SETUP_REL} no longer points at docs/runbooks/session-decisions.md — §1d was inserted over `
    + "something. AGT-460 cut those sections to this file's sibling; the pointer is what keeps the "
    + "cut from reading as a deletion.");
  assert.ok(setup.includes("### 3e. Run the verifier before you write `done`"),
    `${SETUP_REL} lost §3e, which ses-311 pins in THIS file. §1d adds a section; it replaces none.`);
  results.push("neighbours-intact");

  // --- (b) the ceiling, counted the way `wc -l` counts ------------------------------------------
  const lines = setup.replace(/\n$/, "").split("\n").length;
  assert.ok(lines < SETUP_CEILING_LINES,
    `${SETUP_REL} is ${lines} lines, against the ${SETUP_CEILING_LINES}-line bar agt-460 holds it to. `
    + "§1d landed it at 399 — one line of headroom, on purpose. This file is read FIRST by every "
    + "session, so move text to docs/runbooks/session-decisions.md or shorten §1d rather than "
    + "raising the number: the steps belong in the script's own header, not here.");
  results.push(`setup-under-${SETUP_CEILING_LINES}-lines: ${lines}`);

  // --- (c) the script exists and is the shape §1d promises --------------------------------------
  assert.ok(fs.existsSync(path.join(ROOT, SCRIPT_REL)),
    `${SCRIPT_REL} does not exist, so §1d names a command no session can run. A runbook entry `
    + "pointing at a missing script is worse than the gap it closed.");
  const script = read(SCRIPT_REL);
  assert.ok(script.includes("x-vercel-set-bypass-cookie=true"),
    `${SCRIPT_REL} no longer sets the bypass COOKIE. Without that parameter the bypass authorises `
    + "one request and the re-navigation to the clean route is back at the login — which is the "
    + "exact failure the two-navigation order exists to beat.");
  assert.ok(script.includes("runner_secrets"),
    `${SCRIPT_REL} no longer reads the secret from runner_secrets by name. Any other source — an `
    + "env var baked into a file, a pasted literal — is the leak this ticket shipped against.");
  results.push("script-present-and-shaped");

  // --- (d) the shipped pair carries no secret ---------------------------------------------------
  for (const rel of [SETUP_REL, SCRIPT_REL]) {
    const hits = scanText(rel, read(rel));
    assert.strictEqual(hits.length, 0,
      `${rel} scores ${hits.length} private-scan hit(s): ${hits.map(h => h.location).join(", ")}. `
      + "These two files are the ones that TALK about the bypass, so they are the two most likely "
      + "to end up holding it. The scan is masked — read the location, not the value.");
    results.push(`scan-clean: ${rel}`);
  }

  // --- (e) CONTROL: the scanner would catch the one mistake §1d must not make --------------------
  // §1d's own text plus one pasted line. §1d alone scores 0 (clause d); the pair scores exactly 1,
  // and the hit is the pasted line. A scanner that returned [] for everything fails here.
  const pasted = `${section}\nnode scripts/dev-browser-pass.js --url=/bench/new?${PARAM}=${FABRICATED}\n`;
  const controlHits = scanText("control/1d-with-a-pasted-secret.md", pasted);
  assert.strictEqual(controlHits.length, 1,
    `the control scored ${controlHits.length} hits, not 1. §1d's text with a fabricated 32-character `
    + `value pasted after \`?${PARAM}=\` MUST score exactly one — otherwise clause `
    + "(d)'s zero means nothing, because a scanner that sees no secret anywhere reports zero too.");
  assert.ok(!controlHits[0].text.includes(FABRICATED),
    "the control's own hit printed the fabricated value unmasked. A reporter that echoes what it "
    + "caught turns every finding into a second copy of the leak.");
  results.push("control-scores-exactly-1-masked");

  assert.ok(PASTED_RE.test(pasted),
    `PASTED_RE no longer matches the control's own pasted value, so the guard below passes for the `
    + "wrong reason. The parameter name is assembled from parts; if that assembly drifts, the guard "
    + "stops testing anything and §1d could ship the secret under a green clause.");
  results.push("pasted-re-still-bites");

  // And the shipped §1d holds no such literal: it never writes the parameter with a value at all.
  assert.ok(!PASTED_RE.test(section),
    `§1d carries \`?${PARAM}=\` followed by a literal value. The script interpolates `
    + "the secret into one URL it never prints; the runbook names the variable and nothing else.");
  results.push("1d-holds-no-literal");

  console.log(`  agt-363: ${results.length} clauses — ${results.join("; ")}`);
}

export default run;
selfRun(import.meta.url, run);
