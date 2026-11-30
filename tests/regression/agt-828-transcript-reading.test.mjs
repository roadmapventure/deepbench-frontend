// DeepBench v7.0.1141 | tests/regression/agt-828-transcript-reading.test.mjs | AGT-828 -- a cycle's
// spend is read from its own transcripts, each model call counted once, and no calls is NULL.
//
// THE DEFECT THIS GUARDS, measured live 2026-11-30 and not reasoned about. All 12 of the 12 cycles
// that ran that day closed with `est_tokens_dev` AND `est_tokens_qa` NULL, because step 9's only
// instrument was `get_session` and this container publishes no `usage` object for most sessions
// (`AGT-554` counted 74 of 145). `scripts/day-token-wall.js` then has to fail closed on every one of
// them, so a day of real work grades itself not-known. The transcript the harness is already writing
// holds every call's own `usage`, timestamped -- 519 assistant records over 391 message ids in the
// session that designed this ticket.
//
// THE DISCRIMINATOR IS THE PAIR OF DIRECTIONS, and either alone proves nothing:
//   W1 / W4  calls in the window write REAL NUMBERS, and arm G shows the day wall then clearing.
//   W3 / W5  no readable call writes NULL -- never 0. This is the direction that must NOT turn
//            green: a 0 here reads as "measured, free" and hands the wall a free day, which is the
//            `AGT-321` defect shipped backwards.
//
// EACH MESSAGE ONCE IS THE WHOLE NUMBER (W4). The harness writes one assistant record per streamed
// block under ONE `message.id`, so a reader that does not merge by id multiplies the spend: W4's
// fixture reads 480 merged and 850 unmerged, and the live session this test ran in collapsed 266
// records to 128 calls. W4 asserting 480 is what makes the Map non-vacuous.
//
// THE FIELD SPELLING IS LOAD-BEARING (W5). The API's usage object spells its cache fields
// `cache_read_input_tokens` / `cache_creation_input_tokens`; the runbook's step 9 prose spells them
// `cache_read_tokens` / `cache_write_tokens`. A record in the second spelling is a record this script
// cannot read -- calls 0 -- never a partial sum over the fields it did recognise, because the cache
// term is the largest one (`AGT-554`: 16,377,492 of 16,903,235).

import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { BYTES_AT_SHIP } from "./ses-413d-questions-scoreboard.test.mjs";
import { callsOf, closeLines, windowSpend } from "../../scripts/transcript-reading.js";
import { gradeDayTokenWall } from "../../scripts/day-token-wall.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SCRIPT_REL = "scripts/transcript-reading.js";
const CYCLE_REL = "docs/runbooks/runner-cycle.md";
const RUNBOOK_COMMAND = "node scripts/transcript-reading.js";
// T3's three writers: each must now write a TRUE ZERO into est_tokens_qa rather than leave it NULL.
const ZERO_WRITERS = ["scripts/rank-backlog.js", "scripts/requirement-check.js", "scripts/ticket-owner.js"];
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

// --- fixtures: the shape this container's own transcripts carry ---------------------------------
const at = hms => `2026-11-30T${hms}Z`;
const ms = hms => Date.parse(at(hms));
const rec = (id, hms, [i, o, r, c]) => JSON.stringify({
  type: "assistant",
  timestamp: at(hms),
  message: { id, usage: { input_tokens: i, output_tokens: o, cache_read_input_tokens: r, cache_creation_input_tokens: c } },
});

// `m1` twice -- same call, two streamed blocks (370 tokens, not 740). A `type:"user"` line, which is
// a tool result and not a model call. A half-written last line, which a LIVE transcript always has.
const MAIN = [
  rec("m1", "10:00:00", [10, 20, 300, 40]),
  rec("m1", "10:00:01", [10, 20, 300, 40]),
  JSON.stringify({ type: "user", timestamp: at("10:00:02"), message: { role: "user", content: "tool result" } }),
  rec("m2", "10:10:00", [1, 2, 3, 4]),
  rec("m3", "10:20:00", [5, 5, 90, 0]),
  '{"type":"assist',
].join("\n");
const SUB = rec("s1", "10:05:00", [0, 7, 1000, 0]);

// --- W1: a window with a reading 1 splits dev / qa -------------------------------------------
function aWindowWithAMidSplitsTheSpend() {
  const r = windowSpend([MAIN, SUB], { fromMs: ms("10:00:00"), midMs: ms("10:15:00"), toMs: ms("10:30:00") });
  assert.deepStrictEqual(r, { dev: 1387, qa: 100, calls: 4, split: "measured" },
    "the four calls in the window are m1 (370), s1 (1007) and m2 (10) before reading 1 and m3 (100) " +
    "after it -- the sub-agent's call is the Builder's spend and belongs in dev, which is why the " +
    "sub-agent transcripts are merged in rather than read separately");
  assert.deepStrictEqual(closeLines(r), [
    "est_tokens_dev: 1387",
    "est_tokens_qa: 100",
    "tokens_basis: transcript; tokens_split: measured; calls: 4",
  ], "step 9 writes two numbers, the basis and the call count it measured them over");
}

// --- W2: no reading 1 -- the spend is still known, the split is not ---------------------------
function noMidChargesTheWholeWindowToDev() {
  const r = windowSpend([MAIN, SUB], { fromMs: ms("10:00:00"), toMs: ms("10:30:00") });
  assert.deepStrictEqual(closeLines(r), [
    "est_tokens_dev: 1487",
    "est_tokens_qa: 0",
    "tokens_basis: transcript; tokens_split: unmeasured (reading 1 missed); calls: 4",
  ], "with no reading 1 the window's TOTAL is still measured, so dev takes it and qa is a true 0 -- " +
     "NULLing a spend that is known is what hands the day wall a free day (AGT-321)");
  assert.strictEqual(r.dev + r.qa, 1487, "and the two columns must still sum to the window");
}

// --- W3: THE DIRECTION THAT MUST STAY NULL ----------------------------------------------------
function anEmptyWindowIsNullNeverZero() {
  const r = windowSpend([MAIN, SUB], { fromMs: ms("11:00:00"), toMs: ms("11:30:00") });
  assert.deepStrictEqual(r, { dev: null, qa: null, calls: 0, split: "unavailable (no-calls-in-window)" },
    "a window the transcripts hold no call for is UNMEASURED: both columns NULL and the split names why");
  assert.strictEqual(r.dev, null, "est_tokens_dev must be null, never 0 -- 0 means measured-free");
  assert.strictEqual(r.qa, null, "est_tokens_qa must be null, never 0");
  assert.deepStrictEqual(closeLines(r).slice(0, 2), ["est_tokens_dev: NULL", "est_tokens_qa: NULL"],
    "and the printed lines must say NULL, which is what step 9 writes into the row");
}

// --- W4: each message once, and no bounds means the whole transcript --------------------------
function eachMessageIsCountedOnce() {
  const r = windowSpend([MAIN], {});
  assert.strictEqual(r.calls, 3,
    "MAIN holds four assistant records but THREE calls: m1's two streamed blocks are one call. " +
    "A reader that counted records would say 4 here and 850 below");
  assert.strictEqual(r.dev, 480,
    "370 + 10 + 100. 850 is the same fixture with the id Map dropped, so this number is the " +
    "merge's own discriminator, not a restatement of W1");
  assert.strictEqual(r.qa, 0, "no mid: the whole unbounded window is dev");
}

// --- W5: a usage object this reader cannot read is not a partial sum --------------------------
function anUnknownCacheSpellingIsNoCallAtAll() {
  const wrong = JSON.stringify({
    type: "assistant", timestamp: at("10:00:00"),
    message: { id: "m9", usage: { input_tokens: 10, output_tokens: 20, cache_read_tokens: 300, cache_creation_input_tokens: 40 } },
  });
  assert.deepStrictEqual(callsOf(wrong), [],
    "`cache_read_tokens` is the runbook's prose spelling, not the API's: the record is unreadable");
  assert.strictEqual(windowSpend([wrong], {}).calls, 0,
    "so the window holds no call and closes NULL -- never 30, the sum of the three fields it did " +
    "recognise, which would under-report by the largest term");
  assert.strictEqual(windowSpend([wrong], {}).dev, null, "and the column stays NULL, not 0");
}

// --- C1: the CLI's contract, over real files on disk ------------------------------------------
function theCliReadsThisSessionsTranscriptsAndRefusesAHalfAnswer() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agt828-"));
  try {
    const proj = path.join(tmp, "projects", "p");
    fs.mkdirSync(path.join(proj, "s1", "subagents"), { recursive: true });
    fs.writeFileSync(path.join(proj, "s1.jsonl"), MAIN + "\n");
    fs.writeFileSync(path.join(proj, "s1", "subagents", "agent-a1.jsonl"), SUB + "\n");
    const env = { ...process.env, CLAUDE_CONFIG_DIR: tmp, CLAUDE_CODE_SESSION_ID: "s1" };
    const run = (args, e = env) => spawnSync(process.execPath, [SCRIPT_REL, ...args], { cwd: ROOT, encoding: "utf8", env: e });

    const ok = run(["--from=start", "--to=2026-11-30T10:30:00Z"]);
    assert.strictEqual(ok.status, 0, `a well-formed window must exit 0; got ${ok.status}: ${ok.stderr}`);
    assert.deepStrictEqual(ok.stdout.trim().split("\n"), [
      "est_tokens_dev: 1487",
      "est_tokens_qa: 0",
      "tokens_basis: transcript; tokens_split: unmeasured (reading 1 missed); calls: 4",
    ], "the CLI must find BOTH the main transcript and the sub-agent's under this session id and " +
       "print W2's lines -- one missing file is a silently smaller number");

    const blank = run(["--from=start"], { ...env, CLAUDE_CODE_SESSION_ID: "" });
    assert.strictEqual(blank.status, 0, "a missing session id is an answerable question, not a refusal");
    assert.deepStrictEqual(blank.stdout.trim().split("\n"), [
      "est_tokens_dev: NULL",
      "est_tokens_qa: NULL",
      "tokens_basis: transcript; tokens_split: unavailable (no-session-id); calls: 0",
    ], "with no session id no transcript can be tied to this cycle: NULL, and the split says which " +
       "of the two absences it was");

    const bad = run([]);
    assert.strictEqual(bad.status, 2, `no --from cannot be answered and must exit 2; got ${bad.status}`);
    assert.strictEqual(bad.stdout, "",
      `exit 2 must print NOTHING on stdout -- step 9 pipes stdout into \`notes\`, so a half-answer ` +
      `would be written into the row; got ${JSON.stringify(bad.stdout)}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// --- G: what the reading does to the day wall -- the point of the whole ticket ----------------
function aMeasuredRowClearsTheDayWallAndACapReachedRowStopsIt() {
  const nowMs = Date.now();
  const stamp = new Date(nowMs).toISOString();
  const day = (dev, qa) => gradeDayTokenWall({
    cycles: [{ id: "6979e146-6223-4e3c-a869-dfa32a774947", started_at: stamp, ended_at: stamp, outcome: "shipped", est_tokens_dev: dev, est_tokens_qa: qa }],
    dayCap: 196000000, capSource: "default", nowMs, meter: null,
  });
  const measured = day(1387, 0);
  assert.strictEqual(measured.verdict, "clear",
    "W2's own numbers on the day's one ran row: the wall CLEARS on the reading, which is the ticket. " +
    `Got ${measured.verdict} -- ${measured.reason}`);
  assert.strictEqual(measured.exitCode, 0, "and a clear day exits 0");

  const half = day(1387, null);
  assert.strictEqual(half.verdict, "not-known",
    "one NULL column is still UNMEASURED and the wall must still stand -- this is the arm that " +
    "proves the `clear` above came from the reading and not from the grader going soft");
  assert.strictEqual(half.exitCode, 1, "and a not-known day exits 1");

  const spent = day(196000000, 0);
  assert.strictEqual(spent.verdict, "spent",
    "a measured day AT the cap stops every lane -- the reading cuts both ways, and the kickoff's " +
    "own CONSEQUENCE line is this verdict");
  assert.strictEqual(spent.exitCode, 1, "and a spent day exits 1");
}

// --- S: the three writers now write a true zero ------------------------------------------------
function everyNightlyWriterWritesATrueZero() {
  for (const rel of ZERO_WRITERS) {
    assert.ok(read(rel).includes("est_tokens_qa: 0,"),
      `${rel} writes a runner_cycles row for a pass that has no QA half at all, so its ` +
      `est_tokens_qa must be a MEASURED 0 (kickoff D3). Left NULL, every routine row it writes ` +
      `makes its whole Chicago day not-known in scripts/day-token-wall.js.`);
  }
}

// --- D1: the runbook hands step 9 the command, and did not grow -------------------------------
function theRunbookNamesTheCommandOnceAndIsByteNeutral(md) {
  const hits = md.split(RUNBOOK_COMMAND).length - 1;
  assert.strictEqual(hits, 1,
    `${CYCLE_REL} must hold \`${RUNBOOK_COMMAND}\` exactly once -- step 9 owns it. Found ${hits}. ` +
    "A cycle that is not handed the command takes no reading at all, which is the 12-of-12 defect; " +
    "two copies is a second home for one fact (AGT-175).");
  // The pin is IMPORTED, never re-stated: ses-413d owns BYTES_AT_SHIP, and T4 is a byte-neutral
  // rewrite, so this guard must hold with no re-pin at all.
  const bytes = fs.statSync(path.join(ROOT, CYCLE_REL)).size;
  assert.strictEqual(bytes, BYTES_AT_SHIP,
    `${CYCLE_REL} must still read exactly ${BYTES_AT_SHIP} B -- AGT-828's edit is byte-neutral by ` +
    `construction and nothing re-pinned it. It reads ${bytes} B.`);
}

async function run() {
  const md = read(CYCLE_REL);
  aWindowWithAMidSplitsTheSpend();
  noMidChargesTheWholeWindowToDev();
  anEmptyWindowIsNullNeverZero();
  eachMessageIsCountedOnce();
  anUnknownCacheSpellingIsNoCallAtAll();
  theCliReadsThisSessionsTranscriptsAndRefusesAHalfAnswer();
  aMeasuredRowClearsTheDayWallAndACapReachedRowStopsIt();
  everyNightlyWriterWritesATrueZero();
  theRunbookNamesTheCommandOnceAndIsByteNeutral(md);
  console.log(`[AGT-828] a 10:00-10:30 window over a main and a sub-agent transcript reads ` +
    `1387 / 100 measured over 4 calls, 1487 / 0 "unmeasured (reading 1 missed)" with no reading 1, ` +
    `and NULL / NULL "unavailable (no-calls-in-window)" at 11:00; m1's two streamed blocks are ONE ` +
    `call (480, not 850) and a cache_read_tokens spelling is none; the CLI finds both transcripts ` +
    `under one session id, answers NULL "(no-session-id)" with none, and exits 2 with empty stdout ` +
    `on no --from; the day wall reads 1387 / 0 clear, 1387 / NULL not-known and 196,000,000 / 0 ` +
    `spent; ${ZERO_WRITERS.length} writers write est_tokens_qa: 0; ${CYCLE_REL} holds the command ` +
    `once at ${BYTES_AT_SHIP} B`);
}

selfRun(import.meta.url, run);
export default run;
