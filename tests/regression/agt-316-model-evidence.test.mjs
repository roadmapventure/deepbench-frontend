// DeepBench v7.0.1196 | tests/regression/agt-316-model-evidence.test.mjs | AGT-316 -- each model
// assignment says whether it is EVIDENCED, and if not, WHY NOT in one of seven words; and each
// NULL-model row says whether that NULL means no model was called or nobody can tell which one was.
//
// Red on the unchanged tree: every arm fails at import -- scripts/model-evidence.js is absent.
//
// ARMS (kickoff v7.0.1196 §5 T2).
//   A  PURE. `causeFor` over the seven cases that are its whole vocabulary, each asserting WHICH
//      gate fired rather than that something was returned (STANDARDS.md Section 4, the LOO-013
//      lesson) -- plus the gate ORDER, which is the claim the reading rests on: a job with 3 picks
//      is trialable even when every later gate would also have fired, and `not-replayable`
//      outranks every count below it. Then `nullCensus`, whose verdict is not a count of the
//      window but a lookup in the ALL-TIME `withModel` map: the same two rows read `unexplained`
//      or `no-model-called` depending only on that map.
//   B  SOURCE. The script imports `pickJobs` / `REPLAYABLE` from their one home instead of
//      carrying a copy, counts with `count=exact`, prints the UNASSIGNED IDS section, and -- the
//      §19k / .claude/rules/ai-pattern-signature.md half -- writes no `call_facts` key, adds no
//      `SIGNATURE_FIELDS` entry and sends no POST, so a reading can never become a write.
//   C  LIVE, READ-ONLY, declared not-run without credentials. `node scripts/model-evidence.js
//      --json` must exit 0 and read the live platform: one entry per `model_assignments` row, the
//      orchestrator lane trialable, both capabilities refused for a named reason, each NULL-model
//      pair verdicted, and `text-embedding-3-small` named as carried-but-unassigned. Every count
//      is PRINTED; only the facts that do not move are asserted (pattern:76 -- nothing is written).

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import { causeFor, nullCensus } from "../../scripts/model-evidence.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPT = path.join("scripts", "model-evidence.js");

// §4's argument order, so a case reads as the kickoff writes it: jobKind, picked, reason, turns,
// onModel, cycleLinked. `-` in the kickoff's table means the key is omitted, not nulled.
const cause = (jobKind, picked, reason, turns, onModel, cycleLinked) => causeFor({
  jobKind, picked,
  ...(reason === undefined ? {} : { reason }),
  ...(turns === undefined ? {} : { turns }),
  ...(onModel === undefined ? {} : { onModel }),
  ...(cycleLinked === undefined ? {} : { cycleLinked }),
});

const L = { agent_id: "eleanor", ai_type: "librarian", model: null };
const M = { agent_id: "michelle", ai_type: "agent-directory", model: null };

async function run() {
  const results = [];

  // ---- A  PURE ---------------------------------------------------------------------------------
  // The seven words, each off the gate that owns it.
  assert.equal(cause("lane", 3), "trialable",
    "3 picks is trialable -- the only answer that says a trial can actually run");
  assert.equal(cause("capability", 0, "not-replayable", 155, 155, 0), "no-assembly-declared",
    "a capability key naming no replayable feature cannot be trialled however many turns it has");
  assert.equal(cause("lane", 0, undefined, 0), "lane-leaves-no-turn",
    "a lane with no turns leaves none -- it is not dormant, it records nothing replayable");
  assert.equal(cause("capability", 0, undefined, 0), "dormant",
    "a capability with no turns is dormant -- same count as the lane above, different claim");
  assert.equal(cause("lane", 0, undefined, 9, 0), "no-turn-on-current-model",
    "turns exist but none on the assigned model");
  assert.equal(cause("capability", 0, undefined, 3, 3, 0), "attribution-not-a-cycle",
    "turns on the model, but no visitor_id is a runner_cycles row, so no replay can be based");
  assert.equal(cause("lane", 1, undefined, 9, 1, 1), "fresh-switch",
    "linked turns on the model, just not 3 of them yet");

  const vocabulary = new Set([
    cause("lane", 3), cause("capability", 0, "not-replayable", 155, 155, 0),
    cause("lane", 0, undefined, 0), cause("capability", 0, undefined, 0),
    cause("lane", 0, undefined, 9, 0), cause("capability", 0, undefined, 3, 3, 0),
    cause("lane", 1, undefined, 9, 1, 1),
  ]);
  assert.equal(vocabulary.size, 7, "the seven cases are seven distinct words, never two spellings of one");

  // THE GATE ORDER, not just the gates. Each of these would answer differently if the gate that
  // owns it were moved below the next one.
  assert.equal(cause("lane", 3, "not-replayable", 0, 0, 0), "trialable",
    "picked >= 3 is read FIRST: a job a trial can run is trialable whatever else is true");
  assert.equal(cause("capability", 0, "not-replayable", 0, 0, 0), "no-assembly-declared",
    "not-replayable outranks the turns gate: 0 turns there is not `dormant`");
  assert.equal(cause("lane", 2, undefined, 9, 1, 1), "fresh-switch",
    "2 picks is not trialable -- the gate is 3, not `some`");

  // nullCensus: the verdict is the ALL-TIME map, never the window's own count.
  const census = nullCensus([L, L, M], new Map([["eleanor|librarian", 2470]]));
  assert.deepEqual(census, [
    { key: "eleanor|librarian", count: 2, verdict: "unexplained" },
    { key: "michelle|agent-directory", count: 1, verdict: "no-model-called" },
  ], "two pairs, biggest first: librarian carries both so its NULLs are unexplained; agent-directory never calls one");
  assert.equal(nullCensus([L, L, M], new Map()).every(e => e.verdict === "no-model-called"), true,
    "with nothing on model all time, every NULL is explained as no-model-called -- the map decides, not the count");
  assert.equal(nullCensus([{ agent_id: null, ai_type: "deterministic" }], new Map())[0].key, "|deterministic",
    "a blank agent keys as `|<ai_type>`, never dropped");
  results.push("A pure: 7 words + 3 order cases, census verdicts off the all-time map");

  // ---- B  SOURCE -------------------------------------------------------------------------------
  const src = fs.readFileSync(path.join(ROOT, SCRIPT), "utf8").replace(/\r\n/g, "\n");
  assert.match(src, /from\s+["']\.\/model-trial\.js["']/,
    "pickJobs / REPLAYABLE come from scripts/model-trial.js -- their one home, never a copy");
  for (const name of ["pickJobs", "REPLAYABLE"]) {
    assert.match(src, new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*["']\\./model-trial\\.js["']`),
      `${name} is imported, not re-derived`);
    assert.doesNotMatch(src, new RegExp(`export\\s+(const|function)\\s+${name}\\b`),
      `${name} must not be redeclared here -- a second home is how the trial answer drifts from the reading`);
  }
  assert.ok(src.includes("count=exact"), "the per-pair and per-model counts are exact counts, not page lengths");
  assert.ok(src.includes("UNASSIGNED IDS"), "the unassigned-ids section is printed");
  for (const forbidden of ["call_facts", "SIGNATURE_FIELDS"]) {
    assert.ok(!src.includes(forbidden),
      `${forbidden} must not appear -- a reading moves no §19k signature (.claude/rules/ai-pattern-signature.md)`);
  }
  assert.doesNotMatch(src, /method:\s*["']POST["']/,
    "GET only: no POST, so the reading cannot write a row, call a model or run a migration");
  results.push("B source: imports the one home, count=exact, no call_facts / SIGNATURE_FIELDS / POST");

  // ---- C  LIVE ---------------------------------------------------------------------------------
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    notRun("AGT-316 arm C (the live reading)",
      "SUPABASE_URL / SUPABASE_SERVICE_KEY are not set; run with --env-file-if-exists=.env.local");
    console.log(`[AGT-316] ${results.join("; ")}`);
    return results;
  }

  const run1 = spawnSync(process.execPath, [SCRIPT, "--json"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(run1.status, 0,
    `node ${SCRIPT} --json must exit 0 -- a reading is never a gate (stderr: ${(run1.stderr ?? "").slice(0, 300)})`);
  const out = JSON.parse(run1.stdout);

  const key = process.env.SUPABASE_SERVICE_KEY;
  const res = await fetch(`${process.env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/model_assignments?select=job_kind,job_key,model_id`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  assert.equal(res.ok, true, "model_assignments must be readable for arm C to grade the reading");
  const assignments = await res.json();

  console.log("  JOBS");
  for (const j of out.jobs) {
    console.log(`    ${j.job} | model_id=${j.model_id} | turns=${j.turns} | on_model=${j.on_model}`
      + ` | tokens=${j.tokens} | cycle_linked=${j.cycle_linked} | picked=${j.picked} | cause=${j.cause}`);
  }
  assert.equal(out.jobs.length, assignments.length,
    "one entry per model_assignments row -- a job the reading skips is a job nobody grades");

  const byJob = new Map(out.jobs.map(j => [j.job, j]));
  const orchestrator = byJob.get("lane/orchestrator");
  assert.ok(orchestrator, "lane/orchestrator must be read");
  assert.equal(orchestrator.cause, "trialable",
    `lane/orchestrator picks ${orchestrator.picked} replayable turns, so it is trialable`);

  const capabilities = out.jobs.filter(j => j.job.startsWith("capability/"));
  assert.ok(capabilities.length >= 2, "both capability assignments must be read");
  for (const c of capabilities) {
    assert.equal(c.cause, "no-assembly-declared",
      `${c.job}: no REPLAYABLE entry names it, so no trial can be assembled for it`);
    assert.equal(c.cycle_linked, 0,
      `${c.job}: not one of its turns is attributed to a runner_cycles row, so no replay can be based`);
    assert.ok(c.tokens >= 1,
      `${c.job}: the assignment is MEASURED -- at least one recorded turn carries both token counts (got ${c.tokens})`);
  }

  console.log(`  NULL MODEL (48h) -- ${out.null_model.length} pair(s)`);
  for (const n of out.null_model) console.log(`    ${n.key} | count=${n.count} | verdict=${n.verdict}`);
  const census48 = new Map(out.null_model.map(n => [n.key, n]));
  const directory = census48.get("michelle|agent-directory");
  assert.ok(directory, "michelle|agent-directory writes NULL-model rows in the window and must be censused");
  assert.equal(directory.verdict, "no-model-called",
    "agent-directory has never carried a model on any row, so its NULLs are explained");
  const librarian = census48.get("eleanor|librarian");
  assert.ok(librarian, "eleanor|librarian writes NULL-model rows in the window and must be censused");
  assert.equal(librarian.verdict, "unexplained",
    "the librarian carries both a model and NULL on one ai_type, so no row says which -- that is the gap");

  console.log(`  UNASSIGNED IDS -- ${out.unassigned.length} id(s)`);
  for (const u of out.unassigned) console.log(`    ${u.model_id} | count=${u.count}`);
  const embedding = out.unassigned.find(u => u.model_id === "text-embedding-3-small");
  assert.ok(embedding, "text-embedding-3-small is carried by the log and covered by no assignment -- it must be named");
  assert.ok(embedding.count >= 1, `text-embedding-3-small must carry its row count (got ${embedding.count})`);
  const covered = new Set(assignments.map(a => a.model_id));
  assert.ok(!out.unassigned.some(u => covered.has(u.model_id)),
    `an id an assignment already covers is never listed as unassigned (covered: ${[...covered].join(", ")})`);
  results.push(`C live: ${out.jobs.length} jobs, ${out.null_model.length} null pairs, ${out.unassigned.length} unassigned ids`);

  console.log(`[AGT-316] ${results.join("; ")}`);
  return results;
}

selfRun(import.meta.url, run);
export default run;
