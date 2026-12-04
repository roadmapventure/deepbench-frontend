// DeepBench v7.0.1157 | tests/regression/agt-461-cost-sensor.test.mjs | AGT-461 -- a session becomes
// one row of what it cost, a worsening cost measure files a finding, and a measured window writes
// itself onto the cycle row.
//
// THE DEFECT THIS GUARDS, measured live 2026-12-04 and not reasoned about. `public.session_costs`
// did not exist: no table in `public` held one row per session with its tickets, its turns, its
// active minutes and its token total, so an attended session's cost was invisible and the
// lean-lane comparison the 2026-10-08/09 review asked for could not be read at all.
// `routine_turn_timings` (AGT-317) is keyed per TRANSCRIPT and carries `output_tokens` only -- not
// the input and cache tokens that ARE the spend (147,266,689 cache-read of 149,995,626 total in the
// session that designed this). And `docs/runbooks/auditor-routine.md` named three weekly job
// sub-agents; `grep -c efficien` over the runbook was 0.
//
// THE DISCRIMINATOR IS THE PAIR OF DIRECTIONS IN EVERY ARM, and either half alone proves nothing:
//   M / R  a session becomes ONE merged row -- and a session with no readable transcript makes NO
//          request at all, rather than a row of zeroes (`AGT-321`: a 0 reads as "measured, free").
//   F      a WORSENED week files three findings and the SAME data flattened files exactly one. The
//          flat direction is the one that must not turn green: a comparison that always fires is a
//          comparison that measures nothing.
//   W      too little history is `null` -- NO JUDGMENT -- and never `worse: false`, which would
//          read as "compared and found fine".
//   C      a measured window PATCHes the two columns; an unmeasured one makes NO request. A NULL is
//          never written over a number a session typed (kickoff D5).
//
// EACH TOOL_USE ID ONCE (M). The harness writes one assistant record per streamed block, so the
// same `tool_use` id appears on several lines; `sql_calls` counting records rather than ids is how
// a measure of database work silently doubles itself. M's fixture carries two distinct ids.
//
// OFFLINE. Every fetch here is a fake that records its calls; nothing in this file reaches the
// network or the database, so it runs in the Auditor's credential-free clone too.

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { intakeProblems } from "../../scripts/audit-ledger.js";
import { measureSession, mergeRow, recordSessionCost } from "../../scripts/session-cost.js";
import { findingsFor, measures, worsened } from "../../scripts/audit-efficiency.js";
import { writeCycle } from "../../scripts/transcript-reading.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const CYCLE_ID = "0269dd9c-ed79-4305-9b78-d5076f1f1ea6";

// --- M's fixture: the shape this container's own transcripts carry ------------------------------
const u = (i, o, r, c) => ({ input_tokens: i, output_tokens: o, cache_read_input_tokens: r, cache_creation_input_tokens: c });
const T = s => "2026-12-01T10:" + s + "Z";
const sql = (id, query) => ({ type: "tool_use", id, name: "mcp__Supabase__execute_sql", input: { query } });
const jsonl = objs => objs.map(o => JSON.stringify(o)).join("\n") + "\n";

const MAIN = jsonl([
  { type: "user", timestamp: T("00:00") },
  { type: "assistant", timestamp: T("00:10"), message: { id: "m1", model: "claude-opus-5", usage: u(10, 20, 100, 30), content: [sql("t1", "update runner_cycles set last_step = 'x'")] } },
  { type: "user", timestamp: T("00:20") },
  { type: "assistant", timestamp: T("00:30"), message: { id: "m2", model: "claude-opus-5", usage: u(5, 40, 400, 0), content: [sql("t2", "select 1")] } },
  { type: "user", timestamp: T("20:00") },
  { type: "assistant", timestamp: T("20:30"), message: { id: "m3", model: "claude-opus-5", usage: u(5, 10, 600, 0), content: [] } },
]);
const SUB = jsonl([
  { type: "assistant", timestamp: T("00:25"), message: { id: "s1", model: "claude-sonnet-5", usage: u(1, 1, 1, 1), content: [] } },
]);

// --- M: one session, one row's numbers ---------------------------------------------------------
function aSessionsTranscriptsBecomeOneRowsNumbers() {
  assert.deepStrictEqual(measureSession(MAIN, [SUB]), {
    model: "claude-opus-5",
    first_at: "2026-12-01T10:00:00.000Z",
    last_at: "2026-12-01T10:20:30.000Z",
    turns: 3,
    // Gaps 10 + 10 + 5 + 5 s across main AND the sub-agent, then 30 s; the 1,170 s gap is over
    // ACTIVE_GAP_MS and is NOT billed as active time. 60 s = 1.00 minute.
    active_minutes: 1,
    // Four calls -- the sub-agent's spend IS this session's spend.
    calls: 4,
    tokens_total: 1224,
    context_first: 140,
    context_peak: 605,
    sql_calls: 2,
    bookkeeping_sql_calls: 1,
  }, "the whole row: the sub-agent counted, the idle gap not billed, the context window's first " +
     "and peak size, and 1 of 2 SQL calls recognised as the runner's own bookkeeping");

  assert.strictEqual(measureSession(""), null,
    "THE OTHER DIRECTION: no readable call is NULL, never a row of zeroes -- a zero row would " +
    "report this session as measured and free, which is the AGT-321 defect in a new table");
}

// --- R: the one merged upsert, and the directions that make no request at all ------------------
function recordingUpsertsOneMergedRowAndRefusesToInventOne() {
  const env = { SUPABASE_URL: "http://x", SUPABASE_SERVICE_KEY: "k" };
  const now = () => new Date("2026-12-04T09:00:00.000Z");
  const read = () => ({ sessionId: "sess-1", main: MAIN, subs: [SUB] });
  const fakeFetch = (postStatus = 201) => {
    const calls = [];
    const answer = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body, text: async () => "" });
    const doFetch = async (url, opts = {}) => {
      calls.push({ url, method: opts.method, body: opts.body });
      if (url.includes("session_costs?session_id=")) return answer(200, []);
      if (url.includes("runner_cycles?id=")) return answer(200, [{ trigger: "scheduled", item_id: "AGT-461" }]);
      return answer(postStatus, []);
    };
    return { calls, doFetch };
  };

  const ok = fakeFetch();
  return recordSessionCost({ cycle: CYCLE_ID, env, doFetch: ok.doFetch, read, now }).then(r => {
    assert.deepStrictEqual(r, { ok: true, reason: null }, "a credentialed session with a transcript records");
    assert.strictEqual(ok.calls.length, 3,
      `exactly three requests: the existing row, the cycle row that names the lane and the ticket, ` +
      `and the upsert. Got ${ok.calls.length}`);
    const post = ok.calls[2];
    assert.ok(String(post.url).includes("session_costs?on_conflict=session_id"),
      "the write is an upsert keyed on session_id alone -- one row per SESSION is the ticket (D2)");
    const body = JSON.parse(post.body);
    assert.strictEqual(body.length, 1, "one row, not one per transcript");
    assert.strictEqual(body[0].session_id, "sess-1");
    assert.strictEqual(body[0].lane, "routine",
      "trigger `scheduled` is not `supervised`, so this is the routine lane");
    assert.deepStrictEqual(body[0].tickets, ["AGT-461"],
      "the ticket comes from the cycle row the caller NAMED, never from a time overlap -- four " +
      "lanes run at once, so a window names several cycles");
    assert.strictEqual(body[0].tokens_total, 1224);
    assert.strictEqual(body[0].recorded_at, "2026-12-04T09:00:00.000Z");
    assert.ok(!("session_name" in body[0]),
      "agent-log.js passes no name, and a nameless call must never blank the name close-session.js " +
      "already stored");

    const bad = fakeFetch(404);
    return recordSessionCost({ cycle: CYCLE_ID, env, doFetch: bad.doFetch, read, now });
  }).then(r => {
    assert.deepStrictEqual(r, { ok: false, reason: "HTTP 404" },
      "a refused upsert is reported, never thrown: telemetry never blocks the path it measures " +
      "(ARCHITECTURE.md 19k). Until T1's table is applied this is exactly what the hooks print.");

    const none = fakeFetch();
    return recordSessionCost({ cycle: CYCLE_ID, env, doFetch: none.doFetch, read: () => null, now })
      .then(r2 => {
        assert.deepStrictEqual(r2, { ok: false, reason: "no transcript" });
        assert.strictEqual(none.calls.length, 0,
          "THE OTHER DIRECTION: with nothing measured NO request is made at all -- not a request " +
          `that writes nulls. Got ${none.calls.length}`);
      });
  }).then(() => {
    const merged = mergeRow({ lane: "attended", tickets: ["AGT-1"] }, {}, { tickets: ["x y"], trigger: "supervised" });
    assert.strictEqual(merged.lane, "attended", "a supervised trigger is the attended lane");
    assert.deepStrictEqual(merged.tickets, ["AGT-1"],
      "`x y` is not a backlog id and is dropped -- `tickets` is the efficiency job's denominator, " +
      "so free text there is a silent miscount");
    assert.strictEqual(
      mergeRow({ lane: "routine", tickets: [] }, {}, { trigger: "supervised" }).lane, "routine",
      "THE RATCHET: a row already in the routine lane never falls back to attended, or a routine " +
      "session that later runs a nameless hook would re-label its own lane");
  });
}

// --- W: too little history is no judgment, never a pass ---------------------------------------
function worseIsOverAQuarterAgainAndTooLittleHistoryIsNoJudgment() {
  assert.deepStrictEqual(worsened(55, [40, 42, 38, null]), { base: 40, worse: true },
    "55 against a mean of 40 is over 1.25x -- the nulls are weeks with nothing to compare and are " +
    "dropped, not counted as 0");
  assert.strictEqual(worsened(50, [40, 42, 38, null]).worse, false,
    "THE OTHER DIRECTION: exactly 1.25x does NOT file. A threshold that fires at its own boundary " +
    "files on noise every week and stops being read.");
  assert.strictEqual(worsened(55, [40, null]), null,
    "one prior week is not a mean: NO JUDGMENT, which is `null` and never `worse: false` -- a " +
    "week nobody could compare has not been found fine (kickoff D4)");
}

// --- F's fixture: one worsening week over two flat ones ---------------------------------------
const day = { "2026-W49": "2026-12-01", "2026-W48": "2026-11-24", "2026-W47": "2026-11-17" };
const cyc = (id, w, outcome, dev, extra = {}) => ({
  id, started_at: day[w] + "T08:00:00Z", trigger: "scheduled", stamp: "R", outcome,
  est_tokens_dev: dev, est_tokens_qa: dev == null ? null : 0, ...extra,
});
const flatten = fix => ({
  ...fix,
  cycles: fix.cycles.map(c => (c.id === "a" ? { ...c, est_tokens_dev: 100 } : c)),
  steps: fix.steps.map(s => (s.cycle_id === "a" && s.minutes_since_cycle_start === 60
    ? { ...s, minutes_since_cycle_start: 30 }
    : s.cycle_id === "b" ? { ...s, minutes_since_cycle_start: 30 } : s)),
});
const FIX = {
  cycles: [
    cyc("a", "2026-W49", "shipped", 300),
    cyc("b", "2026-W49", "shipped", null),
    cyc("g", "2026-W49", "gated_before_build", 5),
    // Excluded: a supervised cycle is the attended lane, not the routine measure.
    cyc("x", "2026-W49", "shipped", 999, { trigger: "supervised" }),
    // Excluded: a scheduled-agent sub-row's spend lies INSIDE cycle a's window -- summing it
    // beside its parent counts the same minutes twice.
    cyc("y", "2026-W49", "shipped", 999, { stamp: "session rank-backlog (in cycle a)" }),
    cyc("c", "2026-W48", "shipped", 100),
    cyc("d", "2026-W47", "shipped", 100),
  ],
  steps: [
    { cycle_id: "a", minutes_since_cycle_start: 10 },
    { cycle_id: "a", minutes_since_cycle_start: 60 },
    { cycle_id: "b", minutes_since_cycle_start: 40 },
    { cycle_id: "g", minutes_since_cycle_start: 30 },
    { cycle_id: "c", minutes_since_cycle_start: 30 },
    { cycle_id: "d", minutes_since_cycle_start: 30 },
  ],
  sessions: [
    { lane: "attended", first_at: "2026-12-01T09:00:00Z", tickets: ["AGT-1", "AGT-2"], active_minutes: 16, tokens_total: 1000, turns: 30, context_first: 100, context_peak: 250, sql_calls: 10, bookkeeping_sql_calls: 4 },
    { lane: "attended", first_at: "2026-12-02T09:00:00Z", tickets: [], active_minutes: 9, tokens_total: 50, turns: 10, context_first: 100, context_peak: 150, sql_calls: 0, bookkeeping_sql_calls: 0 },
  ],
};

// --- F: the fourteen measures, and the two directions of the comparison -----------------------
function theFourteenMeasuresAndAWorsenedWeekAgainstAFlatOne() {
  assert.deepStrictEqual(measures(FIX, "2026-W49"), {
    "routine/minutes-per-ship": 50,
    "routine/tokens-per-ship": 300,
    "routine/gated-minutes": 30,
    "routine/unmeasured-ship-share": 0.5,
    "attended/session-minutes-per-ticket": 8,
    "attended/session-tokens-per-ticket": 500,
    "attended/turns-per-session": 20,
    "attended/context-growth": 2,
    "attended/bookkeeping-sql-share": 0.4,
    // Five nulls, not five zeroes: no routine session recorded a cost that week, and `0 minutes
    // per ticket` would report the cheapest lane the platform has ever run.
    "routine/session-minutes-per-ticket": null,
    "routine/session-tokens-per-ticket": null,
    "routine/turns-per-session": null,
    "routine/context-growth": null,
    "routine/bookkeeping-sql-share": null,
  }, "the supervised cycle and the scheduled-agent sub-row are both out of the routine measure, " +
     "and a shipped cycle with no token reading still counts in the unmeasured share");

  const from = new Date("2026-12-04T12:00:00Z");
  const doc = findingsFor(FIX, "2026-W49", from);
  assert.strictEqual(doc.week, "2026-W49");
  assert.strictEqual(doc.found_by, "auditor:efficiency");
  assert.deepStrictEqual(doc.findings.map(f => [f.locations[0].location, f.locations[0].text]), [
    ["efficiency/routine/minutes-per-ship", "2026-W49: 50 against a prior-week mean of 30"],
    ["efficiency/routine/tokens-per-ship", "2026-W49: 300 against a prior-week mean of 100"],
    ["efficiency/routine/unmeasured-ship-share", "2026-W49: 0.5 against a prior-week mean of 0"],
  ], "three findings, each naming its own number and the mean it is being judged against");
  for (const f of doc.findings) {
    assert.strictEqual(f.check_slug, "efficiency-worsened");
    assert.strictEqual(f.finding_type, "gap");
    assert.strictEqual(f.kind, "other");
    assert.strictEqual(f.confidence, "high");
    assert.ok(f.governing_fact && f.proposed_resolution, "every finding carries both sentences");
  }

  const flat = findingsFor(flatten(FIX), "2026-W49", from);
  assert.deepStrictEqual(flat.findings.map(f => f.locations[0].location),
    ["efficiency/routine/unmeasured-ship-share"],
    "THE OTHER DIRECTION, and the arm that must not turn green: with cycle a's tokens at 100 and " +
    "both W49 ships at 30 minutes, the two cost measures stop filing. Only the share -- which the " +
    "flattening did not touch -- survives.");

  assert.deepStrictEqual(
    intakeProblems({ week: doc.week, findings: doc.findings, thisWeek: "2026-W49" }), [],
    "the ledger's own validator admits these findings as written -- a job whose output the intake " +
    "rejects has measured the platform and told nobody (AGT-553)");
}

// --- C: a measured window writes the two columns; an unmeasured one writes nothing ------------
function aMeasuredWindowWritesTheCycleRowAndAnUnmeasuredOneWritesNothing() {
  const env = { SUPABASE_URL: "http://x", SUPABASE_SERVICE_KEY: "k" };
  const fake = answers => {
    const calls = [];
    const doFetch = async (url, opts = {}) => {
      calls.push({ url, method: opts.method, body: opts.body });
      if (!answers.length) return { ok: false, status: 500, json: async () => null };
      return { ok: true, status: 200, json: async () => answers.shift() };
    };
    return { calls, doFetch };
  };

  const one = fake([[{}]]);
  return writeCycle(CYCLE_ID, { dev: 7, qa: 3 }, env, one.doFetch).then(r => {
    assert.strictEqual(one.calls.length, 1, `one PATCH, no read-back round trip. Got ${one.calls.length}`);
    assert.strictEqual(one.calls[0].method, "PATCH");
    assert.strictEqual(one.calls[0].url, `http://x/rest/v1/runner_cycles?id=eq.${CYCLE_ID}`,
      "the row the caller named, by id -- never a filter that could match two rows");
    assert.strictEqual(one.calls[0].body, '{"est_tokens_dev":7,"est_tokens_qa":3}',
      "exactly the two token columns: no trigger fires on either, and a wider body would touch " +
      "last_step / outcome / notes, which all have triggers");
    assert.deepStrictEqual(r, { code: 0, line: `written: runner_cycles ${CYCLE_ID}` });

    const skip = fake([[{}]]);
    return writeCycle(CYCLE_ID, { dev: null, qa: null }, env, skip.doFetch).then(r2 => {
      assert.strictEqual(skip.calls.length, 0,
        "THE OTHER DIRECTION: nothing measured makes NO request. A NULL is never written over a " +
        `number a session typed, and a 0 is never invented (kickoff D5, AGT-321). Got ${skip.calls.length}`);
      assert.deepStrictEqual(r2, { code: 0, line: "written: none (not measured)" },
        "and that is exit 0 -- a window with no calls in it is an answer, not a failure");
    });
  }).then(() => {
    const empty = fake([[]]);
    return writeCycle(CYCLE_ID, { dev: 7, qa: 3 }, env, empty.doFetch).then(r3 => {
      assert.deepStrictEqual(r3, { code: 1, line: "written: none (no such cycle)" },
        "PostgREST answers 2xx with `[]` for an id that matches nothing, so a mistyped cycle id " +
        "must be a named failure and not a silent success");
    });
  });
}

// --- H: the hook is wired in the source, where the kickoff put it -----------------------------
function theAgentLogHookSitsBetweenTheSweepAndThePrintedLine() {
  const src = read("scripts/agent-log.js");
  const sweepAt = src.indexOf("sweep(");
  const printAt = src.indexOf("if (args.json) {");
  assert.ok(sweepAt > 0 && printAt > sweepAt, "both landmarks are present and in order");
  const between = src.slice(sweepAt, printAt);
  assert.ok(between.includes("const cost = await recordSessionCost({ cycle: args.cycle });"),
    "the cost is recorded AFTER the turn-timings sweep and BEFORE the printed line -- a hook above " +
    "the row's own write would measure a session whose work had not landed");
  assert.ok(between.includes("session-cost: ${cost.ok ? 'recorded' : `not recorded -- ${cost.reason}`}"),
    "and it announces itself on stderr only: the printed line and every exit code of agent-log.js " +
    "are its contract and stay untouched");
}

async function run() {
  aSessionsTranscriptsBecomeOneRowsNumbers();
  await recordingUpsertsOneMergedRowAndRefusesToInventOne();
  worseIsOverAQuarterAgainAndTooLittleHistoryIsNoJudgment();
  theFourteenMeasuresAndAWorsenedWeekAgainstAFlatOne();
  await aMeasuredWindowWritesTheCycleRowAndAnUnmeasuredOneWritesNothing();
  theAgentLogHookSitsBetweenTheSweepAndThePrintedLine();
  console.log(`[AGT-461] one session's two transcripts read 3 turns / 1.00 active minute / 4 calls ` +
    `/ 1224 tokens / context 140 -> 605 / 1 of 2 SQL calls bookkeeping, and upsert as ONE routine ` +
    `row carrying AGT-461; a worsened 2026-W49 files 3 of 14 measures and the same data flattened ` +
    `files 1; a measured window PATCHes est_tokens_dev/qa and an unmeasured one sends nothing.`);
}

export default run;
selfRun(import.meta.url, run);
