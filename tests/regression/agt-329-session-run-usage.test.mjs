// DeepBench v7.0.1190 | tests/regression/agt-329-session-run-usage.test.mjs | AGT-329
//
// FEATURE: AGT-329 -- a session-lane run's output of record. The usage half: when the caller passed
// no token flag, scripts/agent-log.js READS the four counts from this session's own sub-agent
// transcript and names that transcript in span_id, instead of storing NULL. 368 of 391 session rows
// in the 7 days to 2026-12-06 carried no token count while the transcript held one.
//
// OFFLINE BY CONSTRUCTION (pattern:76). Every arm runs runReading()/sessionRunUsage() in process
// over a fixture in os.tmpdir(), with CLAUDE_CONFIG_DIR pointed at it and `doFetch` a stub -- no
// credential, no network, no row written or read, and nothing in the real tree touched but two
// source files read. The fixture is removed in `finally`.
//
// THE HEADER IS BUILT, NEVER TYPED. The role-prompt header runReading() matches is assembled from
// `CAP` below rather than written out finished, so this file's own text can never read back as a
// transcript of a capability run -- a finished header here would be found by any later reading that
// happened to see this file's contents.
//
// ARMS (kickoff v7.0.1190 §5 T3):
//   A  SEAM PROOF -- runReading() over three assistant records (one id repeated: LAST WINS, not
//      summed), then sessionRunUsage() end to end with nothing claimed: measured, the spanId, and
//      the exact claim-read URL it asked for.
//   B  CONTROLS -- every measured:false reason in §4, each off a real fixture state: the run already
//      logged, TWO unclaimed runs (ambiguous -> NULL, never a guess), no session id, and a
//      capability no transcript ran. Then the claim doing its job: with a1 claimed, b2 is measured.
//   C  STATIC -- the logActivity() call reads `usage.`, not `args.`, and §19b carries the contract
//      sentences. Guards T2 and T1 separately: this arm is what goes red if either is reverted alone.
//
// BASELINE: RED on the unchanged tree -- scripts/agent-log.js exports no runReading.

import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import * as agentLog from "../../scripts/agent-log.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

const CAP = "cap-a";
// Built, never typed -- see the header.
const headerLine = cap => `# A — R · capability ${cap} · model m`;

const userLine = cap => JSON.stringify({ type: "user", message: { role: "user", content: headerLine(cap) } });
const asstLine = (id, inTok, outTok, create, cacheRead) => JSON.stringify({
  type: "assistant",
  message: {
    id,
    role: "assistant",
    usage: {
      input_tokens: inTok,
      output_tokens: outTok,
      cache_creation_input_tokens: create,
      cache_read_input_tokens: cacheRead,
    },
  },
});

// id repeated on purpose: a streamed record is re-emitted with its final usage, so m1 counts ONCE
// at 10/20/100/1000 (last wins) and summing the repeat would double-count the turn.
const TRANSCRIPT_A = [
  userLine(CAP),
  asstLine("m1", 10, 5, 100, 1000),
  asstLine("m1", 10, 20, 100, 1000),
  asstLine("m2", 7, 30, 0, 2000),
].join("\n") + "\n";

const TRANSCRIPT_B = [userLine(CAP), asstLine("n1", 1, 2, 3, 4)].join("\n") + "\n";

const READING_A = {
  capability: "cap-a",
  calls: 2,
  inputTokens: 17,
  outputTokens: 50,
  cacheCreationInputTokens: 100,
  cacheReadInputTokens: 3000,
};

function stub(rows) {
  const urls = [];
  return {
    urls,
    doFetch: async (url, init) => {
      urls.push(url);
      assert.strictEqual(init.headers.apikey, "k", "the claim read sends the service key as apikey");
      assert.strictEqual(init.headers.Authorization, "Bearer k", "...and as a bearer token");
      return { ok: true, json: async () => rows };
    },
  };
}

async function run() {
  const { runReading, sessionRunUsage, RUN_HEADER } = agentLog;
  for (const [name, fn] of [["RUN_HEADER", RUN_HEADER], ["runReading", runReading], ["sessionRunUsage", sessionRunUsage]]) {
    assert.ok(fn, `scripts/agent-log.js must export ${name} -- AGT-329 §4`);
  }

  const results = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agt329-"));
  const subs = path.join(dir, "projects", "p", "s1", "subagents");
  try {
    fs.mkdirSync(subs, { recursive: true });
    fs.writeFileSync(path.join(subs, "agent-a1.jsonl"), TRANSCRIPT_A);
    const env = {
      CLAUDE_CONFIG_DIR: dir,
      CLAUDE_CODE_SESSION_ID: "s1",
      SUPABASE_URL: "http://db",
      SUPABASE_SERVICE_KEY: "k",
    };

    // --- A  SEAM PROOF ---------------------------------------------------------------------------
    const reading = runReading(TRANSCRIPT_A);
    assert.deepStrictEqual(reading, READING_A, "runReading: last-wins per id, summed across ids");
    assert.deepStrictEqual(Object.keys(reading), Object.keys(READING_A), "runReading: the declared key order");
    assert.strictEqual(runReading("no header here\n").capability, null, "no header -> capability null");

    const a = stub([]);
    const measured = await sessionRunUsage({ capability: CAP, env, doFetch: a.doFetch });
    assert.deepStrictEqual(measured, { measured: true, ...READING_A, spanId: "s1/agent-a1" },
      "nothing claimed -> the one run is measured, and names its transcript");
    assert.deepStrictEqual(a.urls,
      ["http://db/rest/v1/ai_activity_log?span_id=like.s1/*&select=span_id"],
      "the claim read asks for this session's span_ids, once");
    results.push("A seam: 2 calls, 17/50/100/3000, span s1/agent-a1");

    // --- B  CONTROLS -----------------------------------------------------------------------------
    const reasonOf = async (rows, over = { capability: CAP, env }) => {
      const r = await sessionRunUsage({ ...over, doFetch: stub(rows).doFetch });
      assert.strictEqual(r.measured, false, `expected unmeasured, got ${JSON.stringify(r)}`);
      assert.ok(!("spanId" in r), "an unmeasured answer carries no spanId to mistake for a claim");
      return r.reason;
    };

    assert.strictEqual(await reasonOf([{ span_id: "s1/agent-a1" }]),
      "every run of this capability is already logged", "the row that already names it blocks a re-read");
    assert.strictEqual(await reasonOf([], { capability: CAP, env: { ...env, CLAUDE_CODE_SESSION_ID: "  " } }),
      "no session id", "no session id -> no reading");
    assert.strictEqual(await reasonOf([], { capability: "cap-z", env }),
      "no sub-agent transcript ran this capability", "another capability's run is not this row's");

    fs.writeFileSync(path.join(subs, "agent-b2.jsonl"), TRANSCRIPT_B);
    assert.strictEqual(await reasonOf([]), "2 unlogged runs of this capability",
      "two unclaimed runs are ambiguous -> NULL, never a guess");

    const second = await sessionRunUsage({ capability: CAP, env, doFetch: stub([{ span_id: "s1/agent-a1" }]).doFetch });
    assert.strictEqual(second.measured, true, "with a1 claimed, b2 is the one open run");
    assert.strictEqual(second.spanId, "s1/agent-b2", "...and the span names b2, not a1");
    assert.strictEqual(second.outputTokens, 2, "...with b2's own counts, not a1's");
    results.push("B controls: 4 reasons, then b2 measured once a1 is claimed");

    // --- C  STATIC -------------------------------------------------------------------------------
    const script = read("scripts/agent-log.js");
    assert.ok(script.includes("inputTokens: usage.inputTokens,"),
      "the logActivity() call must write the READING's input_tokens");
    assert.ok(!script.includes("inputTokens: args.inputTokens,"),
      "the pre-AGT-329 form must be gone, not shadowed");
    assert.ok(script.includes("spanId: ran?.measured ? ran.spanId : null,"),
      "the row names the transcript it was measured from, or nothing");

    const arch = read("docs/ARCHITECTURE.md");
    for (const needle of ["writes no `deliverables` row", "unmeasured, never 0"]) {
      assert.ok(arch.includes(needle), `docs/ARCHITECTURE.md §19b must carry: ${needle}`);
    }
    results.push("C static: usage.* in the write, §19b carries both sentences");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  console.log(`[AGT-329] ${results.join("; ")}`);
  return results;
}

selfRun(import.meta.url, run);
export default run;
