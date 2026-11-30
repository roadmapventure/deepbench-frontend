// DeepBench v7.0.1132 | tests/regression/agt-554-token-reading.test.mjs | AGT-554 -- reading 0 has
// a fallback and every unmeasured reading carries a named reason.
//
// THE DEFECT THIS GUARDS, measured live 2026-11-30 and not reasoned about. Of 145 cycles that ran
// in the 14 days to 2026-11-30, ONE closed a measured dev/QA split (`8e27046f`, the R1 arm below is
// its own row). 74 wrote `tokens_at_open: unmeasured` because `get_session` had published no
// `usage` object at step 1, and with no rule for that case 67 closed BOTH token columns NULL and 7
// improvised a number. `scripts/day-token-wall.js` then reads a day on which nobody measured as
// free (`AGT-321`), so the whole day wall rests on this reading.
//
// THE DISCRIMINATOR IS THE PAIR OF DIRECTIONS, and either one alone proves nothing:
//   R2  a FRESH session -- no `usage`, `context_usage.used_tokens` 0, not a chain -- opens at 0 and
//       closes with a REAL NUMBER in BOTH columns. This is the 67-row case turning green.
//   R3  a session that NEVER exposes `usage` still closes NULL / NULL, and now says WHY
//       (`reading 1 missed; reading 2 no-usage-object`). This is the direction that must NOT turn
//       green: a fallback that invented a number here would be the 7-row case, shipped.
// Negative control, run at design rather than claimed: with rule (3) of openReading() removed, R2
// fails (`tokens_at_open: unmeasured (no-usage-object)`, both columns NULL) while R3 still passes.
// Pre-build, the file fails on import -- `scripts/token-reading.js` did not exist.
//
// THE FIELD SPELLING IS LOAD-BEARING (R4's middle arm). The runbook's step 9 sums
// `cache_read_tokens` / `cache_write_tokens`; the Anthropic API's own usage object spells the same
// two `cache_read_input_tokens` / `cache_creation_input_tokens`. A reading that silently skipped a
// field it could not find would under-report by the largest term in the sum -- 16,377,492 of
// 16,903,235 on U1 -- so an unknown spelling is `usage-field-missing`, never a partial sum.

import assert from "assert";
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { BYTES_AT_SHIP } from "./ses-413d-questions-scoreboard.test.mjs";
import { closeLines, openLine, openReading, readingOf, split } from "../../scripts/token-reading.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SCRIPT_REL = "scripts/token-reading.js";
const CYCLE_REL = "docs/runbooks/runner-cycle.md";
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

// --- fixtures: shapes taken from this cycle's own get_session answers ---------------------------
//
// The usage object sits at `ccr.external_metadata.usage` -- a nesting the runbook does not mention
// and which every reader must survive, so every fixture here carries it.
export const FRESH = { ccr: { external_metadata: { context_usage: { used_tokens: 0 } } } };

const session = (usage, used_tokens = 263622) => ({
  ccr: { external_metadata: { context_usage: { used_tokens }, usage } },
});

export const U1 = session({
  input_tokens: 232, output_tokens: 67120, cache_read_tokens: 16377492, cache_write_tokens: 458391,
});
export const U2 = session({
  input_tokens: 312, output_tokens: 95337, cache_read_tokens: 24278147, cache_write_tokens: 580629,
});
const NO_USAGE = { ccr: { external_metadata: { context_usage: { used_tokens: 263622 } } } };
const WRONG_SPELLING = session({
  input_tokens: 232, output_tokens: 67120, cache_read_input_tokens: 16377492, cache_write_tokens: 458391,
});

const count = n => ({ tokens: n, reason: null });
const MISSED = { tokens: null, reason: "missed" };

// --- R1: the one row that already measured, replayed through the script ------------------------
function theMeasuredSplitStillMeasures() {
  const s = split({ r0: count(91571440), r1: count(117414970), r2: count(126961671) });
  assert.deepStrictEqual(s, { dev: 25843530, qa: 9546701, split: "measured" },
    "8e27046f's own three readings must still produce its own shipped split -- if the script " +
    "disagrees with the single row that got this right, the script is wrong, not the row");
}

// --- R2: THE DIRECTION THAT MUST TURN GREEN ----------------------------------------------------
function aFreshSessionOpensAtZeroAndClosesMeasured() {
  const open = openReading({ session: FRESH, trigger: "scheduled" });
  assert.deepStrictEqual(open, { tokens: 0, basis: "fresh-session", reason: null },
    "no `usage`, `used_tokens` 0 and not a chain is a FRESH session: all it can spend is this " +
    "cycle's, so reading 0 is a measured 0 (kickoff D1)");
  assert.strictEqual(openLine(open), "tokens_at_open: 0 (basis fresh-session)",
    "the basis must be named in `notes`, or a later reader cannot tell this 0 from an unmeasured one");

  const s = split({ r0: count(0), r1: readingOf(U1), r2: readingOf(U2) });
  assert.deepStrictEqual(s, { dev: 16903235, qa: 8051190, split: "measured" },
    "the 67-row case: a fresh open plus two real readings must put a NUMBER in both columns " +
    "(16,903,235 is this cycle's own 12-minute sum)");
  assert.deepStrictEqual(closeLines(s), [
    "est_tokens_dev: 16903235",
    "est_tokens_qa: 8051190",
    "tokens_basis: get_session; tokens_split: measured",
  ], "step 9 writes two numbers and a basis line");
}

// --- R3: THE DIRECTION THAT MUST STAY NULL -----------------------------------------------------
function aSessionWithNoUsageEverStaysNullWithItsReason() {
  const s = split({ r0: count(0), r1: MISSED, r2: readingOf(FRESH) });
  assert.deepStrictEqual(closeLines(s), [
    "est_tokens_dev: NULL",
    "est_tokens_qa: NULL",
    "tokens_basis: get_session; tokens_split: unavailable (reading 1 missed; reading 2 no-usage-object)",
  ], "a reading that never arrives NULLs its columns and NAMES itself -- inventing a number here " +
     "is the 7-improvised-rows defect, and an unnamed NULL is the 67-row one");
  assert.strictEqual(s.dev, null, "est_tokens_dev must be null, never 0 -- 0 means measured-free");
  assert.strictEqual(s.qa, null, "est_tokens_qa must be null, never 0");
}

// --- R4: every open fallback, and the one that must refuse -------------------------------------
function everyOpenFallbackNamesItself() {
  assert.strictEqual(openLine(openReading({ session: NO_USAGE, trigger: "scheduled" })),
    "tokens_at_open: unmeasured (no-usage-object)",
    "`used_tokens` 263622 with no `usage` is NOT a fresh session -- tokens were already spent, so " +
    "the fresh-session 0 must not fire and the reason must say what was absent");

  assert.strictEqual(openLine(openReading({ session: WRONG_SPELLING, trigger: "scheduled" })),
    "tokens_at_open: unmeasured (usage-field-missing)",
    "a `usage` object spelling a field `cache_read_input_tokens` is a reading this script does not " +
    "understand: `usage-field-missing`, never a sum of the three fields it did recognise");

  assert.strictEqual(openLine(openReading({ session: FRESH, trigger: "chained (drain continuation)", predecessorClose: 7 })),
    "tokens_at_open: 7 (basis predecessor-close)",
    "a chain continuation opens on its predecessor's reading 2 (kickoff D2) -- the fresh-session 0 " +
    "would re-charge it for every cycle before it in the same session counter");

  assert.strictEqual(openLine(openReading({ session: FRESH, trigger: "chained (drain continuation)" })),
    "tokens_at_open: unmeasured (no-predecessor-reading)",
    "a chain with no predecessor reading is unmeasured, NOT 0 -- the ordering of rules (2) and (3) " +
    "is the whole difference, and this arm is what makes R4's third arm non-vacuous");

  assert.strictEqual(openLine(openReading({ session: null, trigger: "scheduled" })),
    "tokens_at_open: unmeasured (tool-unavailable)",
    "no answer from the tool is its own named reason, distinct from an answer with no `usage`");
}

// --- R5: a missed reading 1 charges the growth to dev, and says so -----------------------------
function aMissedReadingOneChargesTheWholeGrowthToDev() {
  const s = split({ r0: count(0), r1: MISSED, r2: readingOf(U2) });
  assert.deepStrictEqual(s, { dev: 24954425, qa: 0, split: "unmeasured (reading 1 missed)" },
    "AGT-321: with readings 0 and 2 in hand the day's spend IS known even though the split is not, " +
    "so dev takes the whole growth and qa 0 -- NULLing both would hand the day wall a free day");
  assert.strictEqual(closeLines(s)[2],
    "tokens_basis: get_session; tokens_split: unmeasured (reading 1 missed)",
    "the row must say the SPLIT was unmeasured even though both columns carry numbers");
}

// --- R6: the CLI's contract --------------------------------------------------------------------
function theCliRefusesAMissingFlagWithEmptyStdout() {
  const r = spawnSync(process.execPath, [SCRIPT_REL, "--close"], { cwd: ROOT, encoding: "utf8" });
  assert.strictEqual(r.status, 2,
    `--close with no readings cannot be answered and must exit 2; got ${r.status}: ${r.stdout}${r.stderr}`);
  assert.strictEqual(r.stdout, "",
    `exit 2 must print NOTHING on stdout -- a caller that pipes stdout into \`notes\` would otherwise ` +
    `write a half-answer; got ${JSON.stringify(r.stdout)}`);

  // The control: well-formed arguments must get PAST the parser, or the arm above would pass for a
  // script that refuses everything.
  const ok = spawnSync(process.execPath, [SCRIPT_REL, "--close", "--r0=0", "--r1=missed", "--r2=none"],
    { cwd: ROOT, encoding: "utf8" });
  assert.strictEqual(ok.status, 0, `a well-formed --close must exit 0; got ${ok.status}: ${ok.stderr}`);
  assert.ok(ok.stdout.includes("tokens_split: unavailable (reading 1 missed; reading 2 tool-unavailable)"),
    `the answer must name both absent readings; got ${JSON.stringify(ok.stdout)}`);

  const open = spawnSync(process.execPath, [SCRIPT_REL, "--open", "--session=none", "--trigger=scheduled"],
    { cwd: ROOT, encoding: "utf8" });
  assert.strictEqual(open.status, 0, `a well-formed --open must exit 0; got ${open.status}: ${open.stderr}`);
  assert.strictEqual(open.stdout.trim(), "tokens_at_open: unmeasured (tool-unavailable)",
    `--session=none is the tool that did not answer; got ${JSON.stringify(open.stdout)}`);
}

// --- D1: the runbook hands the cycle both commands, and did not grow -------------------------
export const RUNBOOK_COMMANDS = [
  "node scripts/token-reading.js --open --session=<file> --trigger=<trigger>",
  "node scripts/token-reading.js --close --r0=<n|unmeasured> --r1=<file|missed> --r2=<file>",
];

function theRunbookNamesBothCommandsExactlyOnce(md) {
  for (const cmd of RUNBOOK_COMMANDS) {
    const hits = md.split(cmd).length - 1;
    assert.strictEqual(hits, 1,
      `${CYCLE_REL} must hold \`${cmd}\` exactly once (steps 1 and 9 each own one); found ${hits}. ` +
      "A cycle that is not handed the command re-derives the arithmetic by hand, which is the " +
      "defect this ticket closes; two copies is a second home for one fact (AGT-175).");
  }
  // The pin is IMPORTED, never re-stated: ses-413d owns BYTES_AT_SHIP, and T3 is a byte-neutral
  // rewrite, so this guard must hold with no re-pin at all.
  const bytes = fs.statSync(path.join(ROOT, CYCLE_REL)).size;
  assert.strictEqual(bytes, BYTES_AT_SHIP,
    `${CYCLE_REL} must still read exactly ${BYTES_AT_SHIP} B -- AGT-554's edit is byte-neutral by ` +
    `construction and nothing re-pinned it. It reads ${bytes} B.`);
}

async function run() {
  const md = read(CYCLE_REL);
  theMeasuredSplitStillMeasures();
  aFreshSessionOpensAtZeroAndClosesMeasured();
  aSessionWithNoUsageEverStaysNullWithItsReason();
  everyOpenFallbackNamesItself();
  aMissedReadingOneChargesTheWholeGrowthToDev();
  theCliRefusesAMissingFlagWithEmptyStdout();
  theRunbookNamesBothCommandsExactlyOnce(md);
  console.log(`[AGT-554] 8e27046f's row replays 25,843,530 / 9,546,701 measured; a FRESH session ` +
    `opens 0 (basis fresh-session) and closes 16,903,235 / 8,051,190 measured, while one that never ` +
    `exposes \`usage\` closes NULL / NULL with "reading 1 missed; reading 2 no-usage-object"; the ` +
    `five open reasons (no-usage-object, usage-field-missing, predecessor-close, ` +
    `no-predecessor-reading, tool-unavailable) each name themselves; a missed reading 1 charges ` +
    `24,954,425 / 0; --close alone exits 2 with empty stdout; ${CYCLE_REL} holds both commands once ` +
    `at ${BYTES_AT_SHIP} B`);
}

selfRun(import.meta.url, run);
export default run;
