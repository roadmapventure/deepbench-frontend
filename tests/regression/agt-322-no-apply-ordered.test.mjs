// DeepBench v7.0.1186 | tests/regression/agt-322-no-apply-ordered.test.mjs | AGT-322
//
// FEATURE: AGT-322 -- step 4a of the runner-cycle runbook stops ORDERING the denied flag, so the
// hold is actually written.
//
// WHAT WAS BROKEN. `AGT-180` (`v7.0.624`) shipped `holdWriteFor()`: the no-apply dry run composes
// the hold and hands it back as `holdSql` for the cycle to run through its own Supabase tool. The
// runbook never caught up. Step 4a's one invocation still read `--apply`, so every cycle that
// reached a card-only outcome issued the flag that has been denied twice in this chain, and the
// hand-back went unused: the runbook held `holdSql` 0 times and cycle `dd72eb62` wrote 0
// `kind='rollback'` rows.
//
// WHAT SHIPPED. Three edits in step 4a and nothing else: the fenced command loses `--apply`; a new
// paragraph names the hand-back, the ONE statement to run, and that permission is NOT promised
// (`AGT-859` measured 2026-12-04 that the deny is per-SESSION, so this removes the ordered deny,
// never the possibility); and `SES-373`'s self-recording claim is scoped `UNDER --apply ONLY`,
// because the dry run files no card and `--settle --card-id=<uuid>` needs one.
//
// `SES-019` IS UNTOUCHED, and that is the distinction this file exists to hold. Routing a denied
// action through a different tool stays forbidden. What moved is the WRITER -- the cycle performs
// the write with the Supabase tool every other `record_decision()` on this platform goes through --
// not the command, which is a dry run on purpose.
//
// THREE ARMS, source-only. No credentials, no network, no model call (pattern:9), so this file
// never declares a not-run part.
//   * (A) the ordered flag is GONE from the runbook, and exactly one `--json` invocation remains.
//     CONTROL: `docs/runbooks/rollback-drill.md` still carries the `--apply` form, so arm (A)
//     proves the flag was retired HERE rather than that the string is unmatchable anywhere.
//   * (B) the paragraph that replaces it is reachable from the command -- all four load-bearing
//     literals within 1,200 characters after it, the longest of them read OUT OF the engine
//     (`SES-45`: the runbook's promise is graded against the string the engine actually prints,
//     never against a retyped copy that can drift).
//   * (C) the hand-back the paragraph orders exists: `holdWriteFor` is still an exported function.
//
// IT PINS NO BYTE COUNT. T3 owns the runbook's size, in three homes already
// (`ses-413d`'s `BYTES_AT_SHIP`, `agt-253`'s, `agt-525`'s `RUNBOOK_BYTES`); a fourth would be a
// fourth home for one fact.
//
// DRY-RUN RESULT (STANDARDS.md Section 4, the SES-76 rule), measured rather than reasoned: run
// against the unedited tree this file exits 1 at arm (A) -- `docs/runbooks/runner-cycle.md` orders
// `rollback-on-red.js --apply` 1 time, expected 0 -- and arm (B) finds no `holdSql` and no
// `AGT-859` in the window. Reverting T1's command edit alone leaves (B) and (C) green and (A) red,
// so (A)'s green is the retired flag and not the new prose.

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { selfRun } from "./_lib/self-run.js";
import { holdWriteFor } from "../../scripts/rollback-on-red.js";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const CYCLE_REL = path.join("docs", "runbooks", "runner-cycle.md");
const DRILL_REL = path.join("docs", "runbooks", "rollback-drill.md");
const ENGINE_REL = path.join("scripts", "rollback-on-red.js");

const read = (rel) => fs.readFileSync(path.join(REPO, rel), "utf8");
const count = (hay, needle) => hay.split(needle).length - 1;

// The flag step 4a must no longer order, and the dry run that replaces it. The trailing backslash is
// part of the match on purpose: it is the first line of a continued shell command, so a bare
// `--json` elsewhere in the prose cannot satisfy arm (A).
export const ORDERED_APPLY = "rollback-on-red.js --apply";
export const DRY_RUN_COMMAND = "node scripts/rollback-on-red.js --json \\\n";

// How far after the command a reader still counts as reading the same step.
export const WINDOW = 1200;

// Read out of the engine, never retyped: the exact text the no-apply finish prints when it hands the
// statement back. If a later edit rewords it, arm (B) fails here rather than grading a stale copy.
export function holdNoticeFrom(engineSrc) {
  const m = engineSrc.match(/HOLD NOT WRITTEN[^$`]*/);
  return m ? m[0] : null;
}

// ---------------------------------------------------------------------------
// (A) the ordered flag is gone from step 4a -- and still present in the drill.
// ---------------------------------------------------------------------------

function theRunbookNoLongerOrdersTheDeniedFlag() {
  const cycle = read(CYCLE_REL);

  assert.strictEqual(count(cycle, ORDERED_APPLY), 0,
    `${CYCLE_REL} must order \`${ORDERED_APPLY}\` 0 times -- it reads ` +
    `${count(cycle, ORDERED_APPLY)}. That flag has been denied twice in this chain, and the ` +
    "hold is written by the CYCLE from the dry run's holdSql (AGT-180). Ordering it leaves the " +
    "hand-back unused, which is the ticket");

  assert.strictEqual(count(cycle, DRY_RUN_COMMAND), 1,
    `${CYCLE_REL} must carry exactly ONE \`${DRY_RUN_COMMAND.trim()}\` invocation -- it reads ` +
    `${count(cycle, DRY_RUN_COMMAND)}. Two invocations are two homes for one order (pattern:163), ` +
    "and zero means step 4a stopped telling the cycle what to run");

  // CONTROL WITH TEETH (SES-158): the retired form is still SOMEWHERE, so the clause above proves
  // the flag was retired on the hold path rather than that `--apply` simply never appears in docs.
  const drill = read(DRILL_REL);
  assert.ok(count(drill, ORDERED_APPLY) > 0,
    `${DRILL_REL} must still carry the \`${ORDERED_APPLY}\` form -- the drill exercises the engine ` +
    "UNMODIFIED including its write path, and it is the control that gives the clause above teeth. " +
    "If this ever goes to 0, arm (A) would pass on a tree where the string was merely renamed");
}

// ---------------------------------------------------------------------------
// (B) the paragraph that replaces the flag is reachable from the command.
// ---------------------------------------------------------------------------

function theStepTellsTheCycleWhatToDoInstead() {
  const cycle = read(CYCLE_REL);
  const engine = read(ENGINE_REL);

  const notice = holdNoticeFrom(engine);
  assert.ok(notice && notice.startsWith("HOLD NOT WRITTEN"),
    `${ENGINE_REL} must still print its HOLD NOT WRITTEN notice -- arm (B) grades the runbook ` +
    "against the engine's own string, so losing it here means the promise has nothing to grade");

  const at = cycle.indexOf(DRY_RUN_COMMAND);
  assert.ok(at >= 0, `${CYCLE_REL} must carry the dry-run command (arm (A) says how many)`);
  const window = cycle.slice(at + DRY_RUN_COMMAND.length, at + DRY_RUN_COMMAND.length + WINDOW);

  const required = [
    ["holdSql", "the JSON key the cycle reads the statement out of"],
    ["AGT-859", "permission is NOT promised -- the deny is per-SESSION, measured 2026-12-04"],
    ["revert-and-card", "the branch that still carries --apply, and files the card --settle needs"],
    [notice, `the engine's own notice, read out of ${ENGINE_REL}`],
  ];
  for (const [literal, why] of required) {
    assert.ok(window.includes(literal),
      `within ${WINDOW} characters after the dry-run command, ${CYCLE_REL} must hold ` +
      `\`${literal}\` (${why}). A cycle reading the command and stopping must not have to hunt ` +
      "for what to do with the hold it just got back");
  }

  // CONTROL WITH TEETH: the same four literals must NOT all be reachable from a command that is not
  // there, or `includes` over a long enough window would pass for any offset in the file.
  const decoy = cycle.slice(0, WINDOW);
  assert.ok(!required.every(([literal]) => decoy.includes(literal)),
    "the window must be anchored to the command -- if the file's opening also satisfied every " +
    "clause above, this arm would be measuring the runbook's length, not step 4a");
}

// ---------------------------------------------------------------------------
// (C) the hand-back the paragraph orders still exists.
// ---------------------------------------------------------------------------

function theHandBackTheStepReliesOnIsStillExported() {
  assert.strictEqual(typeof holdWriteFor, "function",
    `${ENGINE_REL} must still export holdWriteFor() as a function -- step 4a's new paragraph ` +
    "orders the cycle to run the statement it composes (AGT-180's hand-back). Without it the " +
    "dry run carries no holdSql and the step orders something that cannot happen");
}

async function run() {
  theRunbookNoLongerOrdersTheDeniedFlag();
  theStepTellsTheCycleWhatToDoInstead();
  theHandBackTheStepReliesOnIsStillExported();
}

selfRun(import.meta.url, run);
export default run;
