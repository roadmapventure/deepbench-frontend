// DeepBench v7.0.1140 | tests/regression/agt-789-rank-cost-declared.test.mjs | AGT-789 -- pass two
// takes ONE cost flag or exits 2, and an unreported run reaches the audit row as NOTHING, never 0.
//
// THE DEFECT THIS GUARDS, measured live 2026-11-30 and not reasoned about. In the 14 days to
// 2026-11-30, 30 session rows of `ai_activity_log` store tokens 0/0 -- 12 `audit-board`, 11
// `rank-backlog`, 6 `classify-ticket`, 1 hand-typed -- because three audit-row call sites
// interpolated `${tokens.input ?? 0}`: three copies of one defect, each turning "nobody measured
// this turn" into "this turn was free". Over the same window 11 of the 12 shipped re-ranks wrote
// `tokens unreported` into their own cycle notes, because `SES-386` made the `--input-tokens=` /
// `--output-tokens=` pair OPTIONAL and the Agent tool reports one total (`subagent_tokens`), never
// the pair step 4c asked for. A note nobody reads is not a measurement.
//
// THE DISCRIMINATOR IS THE PAIR OF DIRECTIONS, and either one alone proves nothing:
//   C1/C2  an unreported cost and an Agent-tool TOTAL both reach `agent-log.js` as NO token flags,
//          so the row stores NULL -- the direction that must not "helpfully" become 0, and the
//          reason `--total-tokens` is never split across a pair nobody measured.
//   C3     a REPORTED pair still arrives in full, zeros included: a measured `0`/`0` is a different
//          fact from an unmeasured one (SES-147's "NULL is not zero"), so the fix must not have
//          bought its silence by dropping real zeros.
// B2 proves the refusal's PLACEMENT rather than its wording: with no cost flag the driver exits 2
// naming COST_REFUSAL and never reaches the state file, and with a cost flag the very next refusal
// is the state file -- so the gate sits ahead of every read and writes nothing at all.
//
// Pre-build this file fails on import: `costDeclaration` and `auditTokenFlags` did not exist.
//
// READ-ONLY, and no credentials. The pure arms drive the real exported functions with no network;
// B2 spawns the driver with an unroutable SUPABASE_URL (port 9) over an empty temp directory, so
// the refusal it asserts is the only thing that can happen. The one thing written anywhere is that
// temp directory, created and removed inside B2.

import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { BYTES_AT_SHIP } from "./ses-413d-questions-scoreboard.test.mjs";
import {
  COST_REFUSAL, auditTokenFlags, costDeclaration, costNote, parseArgs, runTokens,
} from "../../scripts/rank-backlog.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RANK_REL = "scripts/rank-backlog.js";
const CLASSIFY_REL = "scripts/classify-ticket.js";
const OWNER_REL = "scripts/ticket-owner.js";
const CYCLE_REL = "docs/runbooks/runner-cycle.md";
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

// The three flags are only ever reachable through the parser the driver itself runs, so every arm
// below starts there rather than hand-building an args object the CLI could never produce.
const P = x => parseArgs(["--cycle=c1", "--answer=a.json", ...x]);
const D = x => costDeclaration(P(x));
const T = x => runTokens(D(x), {});

// --- C1: an unreported cost is DECLARED, and arrives as nothing -------------------------------
function anUnreportedCostSendsNoFlagsAndNamesItsReason() {
  const x = ["--tokens-unreported=agent-tool-gave-none"];
  assert.strictEqual(D(x).kind, "unreported", `--tokens-unreported must declare the unreported kind: ${D(x).error}`);
  assert.deepStrictEqual(auditTokenFlags(T(x)), [],
    "an unreported run must send NO token flags to agent-log.js -- absence is what stores NULL, and " +
    "the `?? 0` this ticket removes is how 30 rows in 14 days came to say the runs were free");
  assert.strictEqual(T(x).total, null,
    "an unreported run's total must stay null -- a 0 in est_tokens_dev says the re-rank cost nothing");
  assert.strictEqual(costNote(D(x), T(x)), "tokens unreported (agent-tool-gave-none)",
    "the cycle note must carry the DECLARED reason, so the record says why it is unmeasured");
}

// --- C2: the Agent tool's own total, and a pair it must not invent ----------------------------
function anAgentToolTotalFillsTheCycleRowAndLeavesThePairNull() {
  const x = ["--total-tokens=100985"];
  assert.deepStrictEqual(T(x), { input: null, output: null, total: 100985 },
    "--total-tokens must fill the total and leave BOTH halves null: `subagent_tokens` is one number " +
    "and splitting it would store a figure nobody measured");
  assert.deepStrictEqual(auditTokenFlags(T(x)), [],
    "a total must reach the audit row as NO flags -- the log row's pair stays NULL by construction");
  assert.strictEqual(costNote(D(x), T(x)), "100985 tokens (Agent tool total; pair unreported)",
    "the note must say the number is a total and the pair is unreported, never plain `100985 tokens`");
}

// --- C3: a REPORTED pair still arrives, zeros included -----------------------------------------
function aReportedPairStillArrivesIncludingZeros() {
  const x = ["--input-tokens=6707", "--output-tokens=1651"];
  assert.strictEqual(T(x).total, 8358, "a reported pair must sum -- SES-334's own first live numbers");
  assert.deepStrictEqual(auditTokenFlags(T(x)), ["--input-tokens=6707", "--output-tokens=1651"],
    "a measured pair must reach agent-log.js as itself; a fix that silenced real measurements too " +
    "would pass C1 and C2 and lose the only readings the platform has");
  assert.strictEqual(costNote(D(x), T(x)), "8358 tokens", "a measured pair's note is the plain total");

  const zeros = ["--input-tokens=0", "--output-tokens=0"];
  assert.deepStrictEqual(auditTokenFlags(T(zeros)), ["--input-tokens=0", "--output-tokens=0"],
    "a REPORTED 0/0 is a measurement and must still travel -- this is the arm that keeps the fix " +
    "from becoming `drop anything that looks like zero` (SES-147)");
  assert.strictEqual(T(zeros).total, 0, "a reported zero total is 0, not null");
}

// --- B1: not exactly one declaration is a refusal, and a bad value never parses ---------------
function everyNonDeclarationIsRefused() {
  assert.strictEqual(D([]).error, COST_REFUSAL,
    "no cost flag at all must be REFUSED -- optional is what 11 of 12 shipped re-ranks did with it");
  assert.strictEqual(D(["--input-tokens=5"]).error, COST_REFUSAL,
    "half a pair must be refused, never completed with a 0 output nobody measured");
  assert.strictEqual(D(["--total-tokens=5", "--tokens-unreported=agent-tool-gave-none"]).error, COST_REFUSAL,
    "two kinds at once must be refused: they disagree about one run, and quietly preferring one is " +
    "the decision the refusal exists to refuse to make");

  assert.ok(P(["--tokens-unreported="]).error,
    "an EMPTY reason must be refused by the parser -- `unreported, reason blank` is the " +
    "non-declaration this flag replaces");
  assert.ok(P(["--tokens-unreported=No Reason"]).error,
    "a reason must be one lower-case slug: it lands in the cycle notes and is grepped there");
  assert.ok(P(["--total-tokens=-1"]).error,
    "--total-tokens=-1 must be refused on the TEXT: Number('-1') is a perfectly good number and a " +
    "negative token count stored as one is a measurement nobody made");
}

// --- B2: the CLI refuses BEFORE the state file, and the next refusal is the state file ---------
function theDriverRefusesAheadOfEveryRead() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agt789-"));
  try {
    // Unroutable on purpose (port 9 discards): if either arm below ever reached the network, it
    // would hang or fail differently, and the placement this arm proves would be unproven.
    const env = { ...process.env, SUPABASE_URL: "http://127.0.0.1:9", SUPABASE_SERVICE_KEY: "x" };
    const run = extra => spawnSync(process.execPath,
      [RANK_REL, "--cycle=agt789", "--answer=none.json", `--scratch=${dir}`, ...extra],
      { cwd: ROOT, encoding: "utf8", env });

    const bare = run([]);
    assert.strictEqual(bare.status, 2, `no cost flag must exit 2; got ${bare.status}: ${bare.stderr}`);
    assert.ok(bare.stderr.includes(COST_REFUSAL),
      `the refusal must name all three accepted forms, not just say no; got ${JSON.stringify(bare.stderr)}`);
    assert.ok(!bare.stderr.includes("no state file"),
      "the cost gate must sit AHEAD of the state file: a run whose cost nobody declared must be " +
      `refused before anything is read; got ${JSON.stringify(bare.stderr)}`);

    const declared = run(["--total-tokens=5"]);
    assert.strictEqual(declared.status, 2,
      `the control still exits 2 on the absent state file; got ${declared.status}: ${declared.stderr}`);
    assert.ok(declared.stderr.includes("no state file"),
      `with a cost declared, the NEXT refusal must be the state file -- otherwise the arm above ` +
      `would pass for a driver that refuses everything; got ${JSON.stringify(declared.stderr)}`);
    assert.ok(!declared.stderr.includes(COST_REFUSAL),
      `a declared total must get PAST the cost gate; got ${JSON.stringify(declared.stderr)}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// --- S1: the `?? 0` is gone from all three call sites, and the one helper is at each -----------
function noCallSiteKeepsTheZeroFallback() {
  for (const rel of [RANK_REL, CLASSIFY_REL, OWNER_REL]) {
    assert.ok(!read(rel).includes("input ?? 0}"),
      `${rel} must not interpolate \`input ?? 0\` into an agent-log.js flag -- that fallback is how ` +
      "an unmeasured turn was logged as a free one, and it existed in three copies");
  }
  for (const rel of [CLASSIFY_REL, OWNER_REL]) {
    assert.ok(read(rel).includes("...auditTokenFlags("),
      `${rel} must build its token flags through auditTokenFlags() -- one home for "absent, not 0" ` +
      "(pattern:14), never a fourth hand-written pair");
  }
}

// --- D1: the runbook hands the cycle the flag it can actually report, and did not grow ---------
function theRunbookNamesTheTotalFlagOnceAndDidNotGrow() {
  const cmd = "--total-tokens=<its subagent_tokens>";
  const hits = read(CYCLE_REL).split(cmd).length - 1;
  assert.strictEqual(hits, 1,
    `${CYCLE_REL} must hold \`${cmd}\` exactly once -- step 4c is the one place the cycle is handed ` +
    `the flag, and the Agent tool reports that total and never the pair; found ${hits}`);
  // The pin is IMPORTED, never re-stated: ses-413d owns BYTES_AT_SHIP, and T4 is a byte-neutral
  // rewrite, so this guard must hold with no re-pin at all.
  const bytes = fs.statSync(path.join(ROOT, CYCLE_REL)).size;
  assert.strictEqual(bytes, BYTES_AT_SHIP,
    `${CYCLE_REL} must still read exactly ${BYTES_AT_SHIP} B -- AGT-789's step 4c edit is ` +
    `byte-neutral by construction and nothing re-pinned it. It reads ${bytes} B.`);
}

async function run() {
  anUnreportedCostSendsNoFlagsAndNamesItsReason();
  anAgentToolTotalFillsTheCycleRowAndLeavesThePairNull();
  aReportedPairStillArrivesIncludingZeros();
  everyNonDeclarationIsRefused();
  theDriverRefusesAheadOfEveryRead();
  noCallSiteKeepsTheZeroFallback();
  theRunbookNamesTheTotalFlagOnceAndDidNotGrow();
  console.log(`[AGT-789] pass two takes ONE of three declarations: --total-tokens=100985 stores the ` +
    `total and sends NO audit flags (pair NULL), --tokens-unreported=agent-tool-gave-none stores ` +
    `NULL and names why, and a reported 6707/1651 -- or a measured 0/0 -- still reaches the row in ` +
    `full; no flag, half a pair and two kinds each exit 2 on COST_REFUSAL before the state file is ` +
    `read, while --total-tokens=5 gets past it to "no state file"; none of the three drivers keeps ` +
    `\`input ?? 0\` and ${CYCLE_REL} holds --total-tokens=<its subagent_tokens> once at ${BYTES_AT_SHIP} B`);
}

selfRun(import.meta.url, run);
export default run;
