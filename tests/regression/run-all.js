#!/usr/bin/env node
// DeepBench v7.0.1135 | tests/regression/run-all.js | AGT-474 -- an [END] <file> line closes a multi-line failure
// DeepBench v7.0.888 | tests/regression/run-all.js | AGT-428 -- DIR's commit count read before the first import and after the last test; a change is REPORTED
// DeepBench v7.0.876 | tests/regression/run-all.js | AGT-304 slice 16 -- fetch restored per test beside the env restore
// DeepBench v7.0.793 | tests/regression/run-all.js | AGT-391 -- `--only=<csv>` / `--only-from=<file>`
// run a SELECTIVE set, by basename: the build's related set (scripts/related-tests.js). Checked FIRST
// in main(), before any slot is taken: an empty set, or a name not in DIR, prints `run-all: --only
// names <k> file(s) not in <DIR>: <names>. Nothing was run.` and exits 2 -- a run that did not
// happen, never a green over fewer files than asked for. A selective run says so on its first line
// (`SELECTIVE RUN: k of N files ...`) and its summary counts k. The full suite runs weekly (the
// Auditor routine) and before a production release (docs/runbooks/release-to-main.md).
//
// DeepBench v7.0.689 | tests/regression/run-all.js | AGT-265 -- the suite waits in ONE line for a
// green database. Right after the transport watch, takeTestSlot() (scripts/test-slot.js, through
// self-run.js so SES-215's relocated control still resolves) queues for public.test_slots: no slot
// inside DEFAULT_MAX_MINUTES, or the line not deployed, prints `[NOT RUN] regression suite --
// transport: <why>` and exits 2 (a run that did not happen, never a verdict). A granted slot sets
// DEEPBENCH_TEST_SLOT=held BEFORE the first per-test snapshot, so every child suite a test spawns
// skips the line instead of queueing behind its own parent; it is released in `finally`.
// DEEPBENCH_TEST_SLOT=off opts a run out; no credentials skips it.
//
// DeepBench v7.0.657 | tests/regression/run-all.js | AGT-116 -- transport is not a verdict. A test
// that THREW while its database calls got no answer (502/503/504, a >=500 PGRST002/57014 body, or a
// connect/timeout error on the SUPABASE_URL origin -- observed by _lib/transport-watch.js, never
// matched in the message) is printed `[NOT RUN] <file> -- transport ...`, declared through notRun(),
// and NOT counted in failCount. Exit is 1 if anything failed, else 2 if any test was transport
// not-run, else 0 -- so an outage still blocks a ship (gateStatus reads 2 as red) while the FAIL
// list stays the same between two runs of one commit. Measured before: 296/320 then 295/320 on one
// tree, differing by LOG-132's wall clock. The watcher is installed BEFORE the first env snapshot so
// SES-215's restore keeps DEEPBENCH_TRANSPORT_LOG and NODE_OPTIONS (which carries it to children).
//
// DeepBench v7.0.305 | tests/regression/run-all.js | SES-215 -- process.env is snapshotted before
// each test and restored after it settles, so one test's mutation can never be another test's
// answer. John's directive 52c41c2d, verbatim: "stop the cross-test env pollution (isolate or
// restore the env var around the offending tests...)".
//
// THE DEFECT, measured on this tree before the edit rather than recalled from the ticket: seven
// tests set `process.env.VITE_SUPABASE_ANON_KEY = "regression-placeholder"` at the top of their own
// run() so a client constructor will not throw. LOG-41 then reads that same variable to decide
// whether its anon-grant arm can run, sees a value, takes the branch, and POSTs the literal string
// `regression-placeholder` to PostgREST as an API key -- HTTP 401. The suite reported 98/100 with
// `[FAIL] LOG-41 ... anon cannot SELECT ai_pattern_agent_hop_rollup`, accusing a grant that is
// demonstrably present; the SAME test run standalone PASSED, with that arm correctly declared
// NOT RUN. Red in the suite, green alone, same commit.
//
// WHY THE RESTORE LIVES HERE AND NOT IN THE SEVEN WRITERS. It fixes the CLASS -- any variable, any
// pair of tests -- in one place, and it does not have to be remembered seven more times the next
// time a test needs a placeholder. It is also the contract the suite already claims: SES-28's
// self-run guard requires every test to pass under a direct `node <file>` run, and a per-test
// restore is exactly what makes the in-suite environment equal that standalone one.
//
// THREE PROPERTIES ARE LOAD-BEARING; tests/regression/SES-215-env-isolation.js pins each with its
// own negative control, so do not "simplify" any of them away:
//   1. The snapshot is taken BEFORE the import. A snapshot taken after the test ran captures the
//      polluted env and restores nothing.
//   2. Keys the test ADDED are deleted, not merely reassigned. This is the shape of the live
//      defect: VITE_SUPABASE_ANON_KEY is absent from an unattended cloud env and is CREATED by the
//      setter, so a restore that only re-assigns remembered keys is a no-op against it.
//   3. The restore runs on BOTH arms. Same reasoning the notRun drain below already carries: a
//      test that THREW still owns whatever it wrote to the environment first.
//
// WHAT THIS IS NOT. It is not process isolation (the ticket's option (c)). That would put
// takeNotRun()'s module-level buffer across a process boundary and force the runner to re-read its
// own declarations by parsing stdout -- a second reader of an unversioned format, SES-45's
// "a second implementation agreeing with itself". The buffer stays in-process and untouched.
//
// DeepBench v7.0.300 | tests/regression/run-all.js | SES-207 -- installHintRepair() at the top of
// main(), so a skip hint announced through a plain console.log gets the same repair renderNotRun()
// gives a notRun() declaration. Rationale and the 8 -> 4 -> 0 measurement: _lib/self-run.js and
// docs/kickoffs/v7.0.300-SES-207-skip-hint-invocation.md.
//
// DeepBench v7.0.224 | tests/regression/run-all.js | SES-180 (b) -- the suite reports parts it
// could not run, instead of counting them as passes. SES-180's own ship notes name this as the
// first of three things still owed and the only one that is the runner's to do.
//
// WHAT CHANGED AND WHAT DID NOT. The pass/fail semantics are untouched: exit 1 iff something
// FAILED. A declared not-run part is information, never a failure -- gating on it would paint CI
// permanently red wherever credentials are absent, which is the exact outcome SES-180 shipped the
// regression job `continue-on-error` to avoid. What changes is that the run now SAYS it was
// partial. Measured in this clone before the edit: with no credentials the suite printed
// "50/50 passed" and nothing else, while five tests (AGT-44, CHI-31, DAT-003, DAT-11, DAT-12) had
// each skipped a credentialed half and announced it only through a console.log this file could not
// see. That 50/50 is the number SES-180 says it cannot yet gate on.
//
// THE DRAIN RUNS ON BOTH ARMS, and that is not defensive tidying: takeNotRun() empties a
// module-level buffer, so a declaration left behind by a test that THREW would be attributed to
// the next test in the sorted order. Pass and fail both drain, immediately, before the next import.
//
// DeepBench v6.3.208 | tests/regression/run-all.js | SES-009a
//
// Persistent regression suite runner. Unlike scripts/check-session-docs.js
// (a report-only tripwire, always exit 0), this is a real gate: exit 1 if
// any regression test fails. STANDARDS.md Section 2 rule 5 requires this to
// pass before any commit for Category K/M sessions, same as the session's
// own Node.js test.
//
// Each file in this directory (except this one and any `_`-prefixed helper)
// is a regression test module. It must export a default async function that
// returns/resolves on pass, or throws an Error (with a descriptive message)
// on fail, *and* call `selfRun(import.meta.url, fn)` from `_lib/self-run.js`
// (SES-28) so a direct `node <file>` run is real rather than vacuous.
//
// Usage: node tests/regression/run-all.js [--dir=<path>]
// --dir overrides the directory scanned (used by this session's own
// meta-test to point at a fixture directory instead of the real suite).

import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { spawnSync } from "child_process";
// AGT-116: the transport helpers come THROUGH self-run.js, so this file keeps exactly one relative
// import -- SES-215's control relocates a copy of this runner by rewriting that one specifier.
import {
  takeNotRun, renderNotRun, installHintRepair, notRun,
  ensureTransportWatch, incidentsSince, logSize, removeTransportLog, takeTestSlot,
} from "./_lib/self-run.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function arg(name, fallback) {
  const prefix = `--${name}=`;
  const hit = process.argv.find(a => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

const DIR = arg("dir", __dirname);

function listTests() {
  return fs.readdirSync(DIR)
    .filter(f => (f.endsWith(".js") || f.endsWith(".mjs")) && f !== "run-all.js" && !f.startsWith("_"))
    .sort();
}

// AGT-391: the selective set, or null when neither flag was passed. An unreadable --only-from file
// is an EMPTY set, which main() refuses -- never a silent fall-back to the full suite.
function readOnly() {
  const csv = arg("only", null);
  const from = arg("only-from", null);
  if (csv === null && from === null) return null;
  let raw = csv ?? "";
  if (from !== null) {
    try { raw = `${raw},${fs.readFileSync(from, "utf8")}`; } catch { /* empty: refused below */ }
  }
  return [...new Set(raw.split(/[,\r\n]+/).map(s => s.trim()).filter(Boolean).map(s => path.basename(s)))];
}
const ONLY = readOnly();

// AGT-428: DIR's repository, counted. null outside a repository or when git is unusable -- a
// null is never reported as a change.
function commitCount() {
  const r = spawnSync("git", ["-C", DIR, "rev-list", "--count", "HEAD"], { encoding: "utf8" });
  const n = r.status === 0 ? parseInt(String(r.stdout).trim(), 10) : NaN;
  return Number.isFinite(n) ? n : null;
}

// SES-215. A shallow copy is the whole snapshot: process.env is a flat string map whose values are
// strings, so there is nothing deeper to clone.
//
// DELIBERATELY NOT EXPORTED, and this is the edit to refuse: this module calls main() at the bottom
// with no import guard, so any test that imported these helpers to unit-test them would re-run the
// entire suite inside itself. SES-215-env-isolation.js therefore reads this file as source and
// spawns it as a subprocess -- which is the stronger proof anyway, because it exercises the runner
// rather than a function lifted out of it.
function snapshotEnv() {
  return { ...process.env };
}

// The inverse. Deleting keys the test ADDED is the half that matters against the live defect and is
// the half a "restore" written from memory omits -- see property 2 in the header.
function restoreEnv(before) {
  for (const key of Object.keys(process.env)) {
    if (!Object.prototype.hasOwnProperty.call(before, key)) delete process.env[key];
  }
  for (const key of Object.keys(before)) {
    if (process.env[key] !== before[key]) process.env[key] = before[key];
  }
}

async function main() {
  // AGT-391: FIRST, before the hint repair, the transport watch and the slot -- nothing runs.
  if (ONLY !== null) {
    const all = listTests();
    const missing = ONLY.length ? ONLY.filter(n => !all.includes(n)) : [];
    if (!ONLY.length || missing.length) {
      const names = ONLY.length ? missing.join(", ") : "(an empty set)";
      console.log(`run-all: --only names ${missing.length} file(s) not in ${DIR}: ${names}. Nothing was run.`);
      process.exit(2);
    }
  }

  // SES-207 (v7.0.300): tests that predate notRun() announce a skipped half with a plain
  // console.log carrying `--env-file=` -- the form that hard-errors wherever .env.local is absent,
  // which is every unattended cloud cycle. Those lines never reach renderNotRun(), so the repair
  // is installed at the sink too. Installed once, for the whole run, and never restored: the
  // process exits at the end of main(), and a restore point would only be a thing to forget.
  installHintRepair();

  // AGT-116: BEFORE any per-test snapshot, so every snapshot carries the log path and NODE_OPTIONS.
  const transport = ensureTransportWatch();

  // AGT-265: one line for the database, BEFORE the first snapshot -- see the header.
  const slot = await takeTestSlot(process.env);
  if (slot.notRun) {
    console.log(`  [NOT RUN] regression suite -- transport: ${slot.notRun}`);
    if (transport.created) removeTransportLog(transport.file);
    process.exit(2);
  }
  if (slot.holder) process.env.DEEPBENCH_TEST_SLOT = "held";

  // The lease is 10 minutes and a full suite runs longer: beat it every 60 s while the tests run
  // (unref'd, so a beat never holds the process open).
  const beat = slot.beat ? setInterval(() => { slot.beat().catch(() => null); }, 60_000) : null;
  if (beat) beat.unref();
  let code = 0;
  try {
    code = await runSuite(transport);
  } finally {
    if (beat) clearInterval(beat);
    if (slot.release) await slot.release();
  }
  process.exit(code);
}

async function runSuite(transport) {
  const all = listTests();
  const files = ONLY === null ? all : all.filter(f => ONLY.includes(f));
  const historyBefore = commitCount();
  if (ONLY !== null) {
    console.log(`SELECTIVE RUN: ${files.length} of ${all.length} files (--only; the full suite runs weekly and before a production release, AGT-391)`);
  }

  if (files.length === 0) {
    console.log("regression suite: no test files found in " + DIR);
    return 0;
  }

  let failCount = 0;
  let transportNotRun = 0;
  let notRunParts = 0;
  const partialTests = [];

  for (const file of files) {
    const fullPath = path.join(DIR, file);
    // SES-215: taken BEFORE the import, because a module's env writes are import-time side effects
    // in several of these tests, not run() bodies. A snapshot taken any later has already lost.
    const envBefore = snapshotEnv();
    const fetchBefore = globalThis.fetch;
    const logOffset = logSize(transport.file);
    try {
      const mod = await import(pathToFileURL(fullPath).href);
      if (typeof mod.default !== "function") {
        throw new Error(`${file} does not export a default async function`);
      }
      await mod.default();
      console.log(`  [PASS] ${file}`);
    } catch (e) {
      const incidents = incidentsSince(logOffset, transport.file);
      if (incidents.length) {
        // AGT-116: the database never answered, so this is a run that did not happen, not a verdict.
        transportNotRun++;
        const why = `transport: ${incidents.length} incident(s); first: ${incidents[0]}`;
        notRun(`${file} (whole test)`, why);
        console.log(`  [NOT RUN] ${file} -- ${why}`);
      } else {
        failCount++;
        console.log(`  [FAIL] ${file} -- ${e.message}`);
        if (String(e.message).includes("\n")) console.log(`  [END] ${file}`);
      }
    }
    // SES-215, and OUTSIDE the try/catch on purpose: a test that threw still owns whatever it wrote
    // to process.env before it threw. Same both-arms reasoning as the notRun drain below.
    restoreEnv(envBefore);
    globalThis.fetch = fetchBefore;
    // Drained on BOTH arms -- see the header. A throw must not hand its declaration to the
    // next file, and a test that declared a part and then failed still owns that declaration.
    const declared = takeNotRun();
    if (declared.length) {
      notRunParts += declared.length;
      partialTests.push(file);
      console.log(renderNotRun(declared));
    }
  }

  console.log(`\nregression suite: ${files.length - failCount - transportNotRun}/${files.length} passed`);
  if (notRunParts > 0) {
    // Deliberately loud, and deliberately not an error. The pass count above is true; it is just
    // not the whole story, and "50/50" read alone is what SES-180 could not gate on.
    const p = notRunParts === 1 ? "part" : "parts";
    const t = partialTests.length === 1 ? "test" : "tests";
    console.log(
      `NOT A FULL RUN: ${notRunParts} ${p} declared not-run across ${partialTests.length} ${t} ` +
      `(${partialTests.join(", ")}). Those parts are UNVERIFIED -- a green suite does not cover them.`
    );
  }
  const historyAfter = commitCount();
  if (historyBefore !== null && historyAfter !== null && historyAfter !== historyBefore)
    console.log(
      `HISTORY CHANGED MID-RUN: ${historyBefore} -> ${historyAfter} commits in ${DIR}'s repository (AGT-428) -- this run and a baseline captured before it graded different histories.`
    );
  if (transport.created) removeTransportLog(transport.file);
  return failCount > 0 ? 1 : transportNotRun > 0 ? 2 : 0;
}

main();
