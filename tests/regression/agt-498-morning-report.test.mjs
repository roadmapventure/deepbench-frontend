// DeepBench v7.0.1191 | tests/regression/agt-498-morning-report.test.mjs | AGT-498 -- the morning
// report has ONE layout, and this file is the copy of it that a change has to agree with.
//
// WHY THIS TEST EXISTS. Before AGT-498 nothing rendered the morning report: every session
// re-derived it, so the same morning produced a different page depending on which of the eight
// sources the session remembered. A fixed layout only stays fixed if something grades it, and the
// thing being graded here is the PAGE, byte for byte -- not "a page was produced". Arm A holds the
// expected 26 lines and compares `render(FX)` to them exactly, which is why `render` was built
// pure: it takes `d` and reaches for no clock, no network and no environment, so the same fixture
// renders the same bytes on every machine and in every timezone.
//
// THE SUBJECT IS IMPORTED, NEVER RECREATED (STANDARDS.md Section 4, the SES-45 rule). `render`,
// `OUTCOME_SLUGS` and the section list come out of `scripts/morning-report.js` itself. A copy of
// the rendering logic in here would be a second implementation agreeing with itself, and it would
// go green against the very drift the file exists to catch.
//
// ARMS, each graded on its own:
//   A LAYOUT   -- `render(FX)` equals the expected block, byte for byte, one final newline.
//   B ABSENCE  -- a failed read says so under its own heading, and a check with no rows is
//                 `silent`; both sections still print rather than vanishing.
//   C STATIC   -- `CLAUDE.md` routes a session to the script, and the script carries no run-record
//                 identifiers (it reads the night, it does not write one).
//
// BASELINE / DISCRIMINATOR: on the pre-build tree `scripts/morning-report.js` does not exist, so
// the import below cannot resolve and this file exits 1 -- it cannot pass vacuously. With T1 and T2
// but T3 reverted, arm C fails on the `CLAUDE.md` needle while A and B pass, so the Pointers row is
// graded separately from the renderer.
//
// NO NETWORK, NO CREDENTIALS. Arms A and B are pure calls on a literal fixture and arm C is two
// file reads, so this file runs identically in a credentialed cycle and in a bare clone. Line
// endings are normalised before every match: this repo checks out CRLF while git blobs are LF
// (SES-300's false green).
//
// Invocation: node tests/regression/agt-498-morning-report.test.mjs

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { OUTCOME_SLUGS, SECTIONS, render } from "../../scripts/morning-report.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const SCRIPT_REL = "scripts/morning-report.js";
const CLAUDE_REL = "CLAUDE.md";

// The file's text with line endings normalised, or null when it is not there.
export function read(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
}

// --- the fixture -------------------------------------------------------------------------------
//
// Deliberately awkward in five places, because a fixture that is tidy everywhere grades nothing:
// `countable` arrives OUT of slug order (zed before alpha) so the sort is exercised; Victoria has a
// SECOND row on the previous Chicago day that must be dropped; `flow` answers one slug and not the
// other; `drains` is empty; `finaliser` mixes a row with an error and a row without, and its
// `refused` values must be SUMMED (2 + 1 = 3) rather than counted; `load` mixes one measured call
// with two that carry no token counts at all.
const N = "SCHEDULED-AGENT: victoria-reorg — ";

export const FX = {
  now: "2026-12-06T12:05:00Z",
  countable: { rows: [
    { project_slug: "zed", countable: 12, backlog_ids: ["Z-1"] },
    { project_slug: "alpha", countable: 2, backlog_ids: ["A-1", "A-2"] },
  ] },
  daily: { rows: [{ detail: { below: ["alpha"] } }] },
  victoria: { rows: [
    { started_at: "2026-12-05T11:30:00Z", notes: `${N}alpha: run dry` },
    { started_at: "2026-12-04T11:00:00Z", notes: `${N}old: 1 items` },
  ] },
  flow: { rows: [{ check_slug: "flow-nothing-produced", locations: [{ text: "SENTENCE 7" }] }] },
  scheduled: { rows: [{}, {}, {}] },
  drains: { rows: [] },
  finaliser: { rows: [
    { ran_at: "2026-12-06T10:17:00Z", error: "boom", refused: 2 },
    { ran_at: "2026-12-06T09:17:00Z", refused: 1 },
  ] },
  load: { rows: [
    { agent_id: "bo", input_tokens: 10, output_tokens: 5 },
    { agent_id: "bo" },
    { agent_id: "al" },
  ] },
};

// --- A LAYOUT ----------------------------------------------------------------------------------
//
// ONE LINE PER LINE OF THE PAGE, written out rather than assembled, because the point of this arm
// is that a human can read the expected page here and see what John sees. The stamps are Chicago
// (12:05Z is 6:05 AM CST), which is also what proves the report is not rendering UTC at him.
export const EXPECTED_LINES = [
  "MORNING REPORT - Dec 6, 6:05 AM CST",
  "",
  "1. PROJECTS [countable_tickets_per_project(); LOW from victoria_daily_check()]",
  "  alpha - 2 countable - LOW: A-1, A-2",
  "  zed - 12 countable: Z-1",
  "",
  "2. VICTORIA [runner_cycles.notes, victoria-reorg, newest run day]",
  "  named dry: alpha",
  "  Dec 5, 5:30 AM CST | alpha: run dry",
  "",
  "3. CYCLES [audit_flow_checks(); runner_cycles.notes SCHEDULED-AGENT:, 24 h]",
  "  flow-nothing-produced: SENTENCE 7",
  "  flow-wasted-cycles: silent",
  "  scheduled-agent rows: 3",
  "",
  "4. DRAIN [runner_directives, drain-epic, queued, oldest first]",
  "  no drain standing",
  "",
  "5. FINALISER [runner_finaliser_runs, 24 h]",
  "  runs 2, errors 1, refused 3",
  "  Dec 6, 4:17 AM CST | boom",
  "",
  "6. AGENT LOAD [ai_activity_log, 7 days]",
  "  bo - 2 calls, 15 tokens, 1 unmeasured",
  "  al - 1 calls, 0 tokens, 1 unmeasured",
  "  total: 3 calls",
];

export const EXPECTED = `${EXPECTED_LINES.join("\n")}\n`;

// The first place two renderings diverge, named by line number -- `assert.strictEqual` on a
// 26-line page prints a diff a reader has to hunt through, and the line number is the answer.
export function firstDifference(actual, expected) {
  const a = actual.split("\n");
  const b = expected.split("\n");
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) {
      return `line ${i + 1}: got ${JSON.stringify(a[i])}, expected ${JSON.stringify(b[i])}`;
    }
  }
  return null;
}

function armLayout() {
  const out = render(FX);
  const diff = firstDifference(out, EXPECTED);
  assert.strictEqual(
    diff, null,
    `render(FX) must equal the fixed layout byte for byte -- ${diff}`,
  );
  // Asserted on its own, because a join() that lost the final newline would still match every line
  // above and would hand the next paste a page that runs into whatever follows it.
  assert.ok(out.endsWith("\n") && !out.endsWith("\n\n"),
    `the page must end with exactly one newline, got ${JSON.stringify(out.slice(-3))}`);
  assert.strictEqual(
    SECTIONS.length, 6,
    `all six headings always print, so SECTIONS must hold 6 entries, got ${SECTIONS.length}`,
  );
}

// --- B ABSENCE ---------------------------------------------------------------------------------
//
// THE TWO FACTS ARE OPPOSITE AND MUST NOT SHARE A WORD. "The read failed" (`- not read:`) and
// "the check found nothing" (`silent`) are different mornings, and a page that printed the second
// when it meant the first would publish a clean night nobody measured. Both sections still print
// their heading: a section that vanished on a failed read is the defect this arm guards.
function armAbsence() {
  const out = render({ ...FX, countable: { error: "HTTP 500" }, flow: { rows: [] } });
  assert.ok(out.includes("  - not read: HTTP 500"),
    "a section whose read failed must say `  - not read: HTTP 500` under its own heading");
  assert.ok(out.includes("  flow-nothing-produced: silent"),
    "a check with no rows must read `silent`, never be omitted");
  for (const slug of OUTCOME_SLUGS) {
    assert.ok(out.includes(`  ${slug}: silent`),
      `every outcome slug is asked after every morning -- ${slug} must print, got no line for it`);
  }
  for (const [heading] of SECTIONS) {
    assert.ok(out.includes(`\n${heading}\n`),
      `all six headings always print -- ${JSON.stringify(heading)} is missing with a read failed`);
  }
  // The failed section prints ONLY its one line: the stale project rows must not survive the error.
  assert.ok(!out.includes("  alpha - 2 countable"),
    "a section whose read failed prints only the not-read line, never rows from the fixture");
}

// --- C STATIC ----------------------------------------------------------------------------------
//
// The Pointers row is the ONLY route from a session's first read to this report -- there is no
// Skill and no loader (kickoff section 7 (a)), so without the row the script exists and nothing
// finds it. The second half is the boundary: this script READS the night, it never writes a run
// record, so a run-record identifier appearing in its source means it grew a write path.
export const CLAUDE_NEEDLE = "`node scripts/morning-report.js`";
export const FORBIDDEN_IN_SCRIPT = ["push_sha", "backlog_item_id"];

function armStatic() {
  const claude = read(CLAUDE_REL);
  assert.ok(claude !== null, `${CLAUDE_REL} must exist`);
  assert.ok(
    claude.includes(CLAUDE_NEEDLE),
    `${CLAUDE_REL}'s Pointers table must name ${CLAUDE_NEEDLE} -- with no Skill wired, that row is ` +
      "the only way a session finds the morning report",
  );
  const src = read(SCRIPT_REL);
  assert.ok(src !== null, `${SCRIPT_REL} must exist`);
  for (const needle of FORBIDDEN_IN_SCRIPT) {
    assert.ok(
      !src.includes(needle),
      `${SCRIPT_REL} must not mention ${JSON.stringify(needle)} -- it reads the night and reports ` +
        "it; a run-record identifier here means it acquired a write path",
    );
  }
}

const ARMS = {
  "A LAYOUT": armLayout,
  "B ABSENCE": armAbsence,
  "C STATIC": armStatic,
};

async function run() {
  const failed = [];
  let passed = 0;
  for (const [name, fn] of Object.entries(ARMS)) {
    try {
      await fn();
      passed++;
      console.log(`  [PASS] ${name}`);
    } catch (e) {
      const message = String(e && e.message ? e.message : e).split("\n")[0];
      failed.push(`${name}: ${message}`);
      console.log(`  [FAIL] ${name}: ${message}`);
    }
  }
  console.log(`  ${passed}/${Object.keys(ARMS).length} arms passed`);
  if (failed.length) assert.fail(`${failed.length} arm(s) failed -- ${failed.join(" | ")}`);
  return Object.keys(ARMS);
}

selfRun(import.meta.url, run);
export default run;
