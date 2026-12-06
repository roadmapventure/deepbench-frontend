// DeepBench v7.0.1189 | tests/regression/agr-01-knowledge-training.test.mjs | AGR-01 -- a taught item's embedding is logged against the live holder of capability knowledge-training, and the item itself still belongs to the agent it was taught to.
//
// FEATURE: AGR-01 -- ARCHITECTURE.md §19e makes writes to an agent's own personnel file The
// Trainer's alone and recorded that broker as "Not built". It was not: all 276 knowledge-write log
// rows named the agent being TAUGHT (68 of them written over the MCP Teach tool), so the platform
// could not say who did the teaching. The two facts this file pins apart are the whole ticket:
// the STORED ROW still belongs to the trainee, and the LOG ROW names the trainer.
//
// OFFLINE BY CONSTRUCTION (pattern:76). Arms A and B replace globalThis.fetch and the three env
// keys with stubs and restore both in `finally`; arm C is pure text over three repo files. There is
// no live arm, no credential and no model call anywhere in this file.
//
// ARMS (kickoff §5 T4):
//   (A) SEAM PROOF -- one assignment row naming holder-fixture, that agent reading is_active true:
//       the stored knowledge_entries body names trainee-fixture, and the one ai_activity_log body
//       names holder-fixture. Both directions, because either alone passes for the wrong reason:
//       asserting only the log would pass a build that re-credited the stored row as well.
//   (B) CONTROLS -- no assignment row / the lookup throws / the holder reads is_active false. Each
//       stores exactly the same row and logs exactly once, with agent_id null. BEST-EFFORT IS THE
//       RULED BEHAVIOUR (kickoff §7 (a)): the write proceeds with no agent on its log row. A
//       fail-closed lookup was measured this cycle at 11 red arms across agt-343, agt-345, agt-354
//       and agt-390 -- a taught item is the user's own work and attribution never blocks it.
//   (C) STATIC -- the seam is actually in the shipped files: the lib no longer credits the trainee,
//       the screen's label suggestion runs through the generic executor rather than /api/brief,
//       neither file names the holder in code, and §19e/§19c say so.
//
// DISCRIMINATOR, measured rather than claimed (kickoff §6.1): on the unchanged tree this file exits
// 1 with A, B and C all red -- A and B because the log rows name trainee-fixture, C because the lib
// still holds `agentId: agent_id` and the screen still holds "/api/brief". With T2 reverted alone,
// A, B and C are red; with T3 reverted alone, C alone is red. Every arm is graded on its own.

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";

import { embedAndUpsertEntry } from "../../lib/knowledge-write.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIB_REL = "lib/knowledge-write.js";
const SCREEN_REL = "src/screens/PersonnelScreen.jsx";
const ARCH_REL = "docs/ARCHITECTURE.md";
const readRepo = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

const STUB_ENV = {
  SUPABASE_URL: "http://stub.invalid",
  SUPABASE_SERVICE_KEY: "stub",
  OPENAI_API_KEY: "stub",
};
const TAUGHT = { title: "t", content: "c", agent_id: "trainee-fixture" };
const HOLDER = "holder-fixture";
const EMBEDDING = [0.1, 0.2, 0.3];

const answer = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  text: async () => JSON.stringify(body),
});

// One recorder per arm, the shape agt-345-taught-embeddings.test.mjs uses: every call is kept, and
// the two holder reads are answered from `assignments` / `agents`. `throwOn` makes one of them
// reject, which is one of the three controls.
function makeFetch({ assignments = [], agents = [], throwOn = null } = {}) {
  const calls = [];
  const stub = async (url, init = {}) => {
    const u = String(url);
    const method = init.method ? String(init.method).toUpperCase() : null;
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url: u, method, body });
    if (u.includes("api.openai.com")) {
      return answer(200, { data: [{ embedding: EMBEDDING }], usage: { total_tokens: 7 } });
    }
    if (u.includes("/ai_activity_log")) return answer(201, []);
    if (u.includes("/agent_capability_assignments")) {
      if (throwOn === "assignments") throw new Error("socket closed");
      return answer(200, assignments);
    }
    if (u.includes("/agents?")) {
      if (throwOn === "agents") throw new Error("socket closed");
      return answer(200, agents);
    }
    if (u.includes("/knowledge_entries")) {
      if (method === "POST") return answer(200, [body]);
      return answer(200, []);
    }
    return answer(200, []);
  };
  const of = pred => calls.filter(pred);
  return {
    stub,
    calls,
    embeds: () => of(c => c.url.includes("api.openai.com")),
    logs: () => of(c => c.url.includes("/ai_activity_log")),
    holderReads: () => of(c => c.url.includes("/agent_capability_assignments")),
    agentReads: () => of(c => c.url.includes("/agents?")),
    stores: () => of(c => c.url.includes("/knowledge_entries") && c.method === "POST"),
  };
}

// logActivity() is fire-and-forget by design (the write is never awaited), so one macrotask turn is
// given back before the log calls are read. Without it this file could grade a real log row as absent.
const settle = () => new Promise(r => setTimeout(r, 0));

async function save(fetchOpts) {
  const rec = makeFetch(fetchOpts);
  globalThis.fetch = rec.stub;
  const row = await embedAndUpsertEntry({ ...TAUGHT });
  await settle();
  return { row, rec };
}

// Every control asserts the SAME stored row and the SAME single uncredited log row, so a control
// cannot pass by failing the write.
async function assertUncredited(what, fetchOpts) {
  const { rec } = await save(fetchOpts);
  const stores = rec.stores();
  assert.strictEqual(stores.length, 1, `${what}: the item must still be stored exactly once, got ${stores.length}`);
  assert.strictEqual(stores[0].body.agent_id, TAUGHT.agent_id,
    `${what}: the stored item must still belong to ${TAUGHT.agent_id}, got ${stores[0].body.agent_id}`);
  assert.strictEqual(stores[0].body.title, TAUGHT.title, `${what}: the stored title must be unchanged`);
  const logs = rec.logs();
  assert.strictEqual(logs.length, 1, `${what}: the write must still log exactly once, got ${logs.length}`);
  assert.strictEqual(logs[0].body.agent_id, null,
    `${what}: with no active holder the log row must name no agent (best-effort attribution, kickoff §7 (a)), got ${JSON.stringify(logs[0].body.agent_id)}`);
  assert.strictEqual(logs[0].body.feature, "knowledge-write", `${what}: the log row must still be the knowledge-write row`);
}

// ---------------------------------------------------------------------------------------------
const ARMS = {
  async "A-SEAM-PROOF-the-log-row-names-the-holder-and-the-stored-item-names-the-trainee"() {
    const { rec } = await save({ assignments: [{ agent_id: HOLDER }], agents: [{ is_active: true }] });

    const holderReads = rec.holderReads();
    assert.strictEqual(holderReads.length, 1, `exactly one assignment read, got ${holderReads.length}`);
    assert.ok(holderReads[0].url.includes("capability_slug=eq.knowledge-training"),
      `the assignment read must ask for the knowledge-training holder, got ${holderReads[0].url}`);
    const agentReads = rec.agentReads();
    assert.strictEqual(agentReads.length, 1, `exactly one agents read, got ${agentReads.length}`);
    assert.ok(agentReads[0].url.includes(`id=eq.${HOLDER}`) && agentReads[0].url.includes("select=is_active"),
      `the agents read must ask whether ${HOLDER} is active, got ${agentReads[0].url}`);

    assert.strictEqual(rec.embeds().length, 1, `exactly one embedding request, got ${rec.embeds().length}`);

    const stores = rec.stores();
    assert.strictEqual(stores.length, 1, `exactly one knowledge_entries write, got ${stores.length}`);
    assert.strictEqual(stores[0].body.agent_id, TAUGHT.agent_id,
      `THE ITEM STILL BELONGS TO THE TRAINEE: the stored body must name ${TAUGHT.agent_id}, got ${stores[0].body.agent_id}`);

    const logs = rec.logs();
    assert.strictEqual(logs.length, 1, `exactly one ai_activity_log write, got ${logs.length}`);
    assert.strictEqual(logs[0].body.agent_id, HOLDER,
      `THE WRITE IS CREDITED TO THE TRAINER: the log body must name ${HOLDER}, got ${JSON.stringify(logs[0].body.agent_id)}`);
    assert.strictEqual(logs[0].body.feature, "knowledge-write", "the credited row is the knowledge-write row");
  },

  async "B1-CONTROL-no-assignment-row-logs-once-with-no-agent"() {
    await assertUncredited("no holder is assigned", { assignments: [], agents: [{ is_active: true }] });
  },

  async "B2-CONTROL-a-throwing-holder-lookup-logs-once-with-no-agent"() {
    await assertUncredited("the holder lookup throws", { throwOn: "assignments" });
  },

  async "B3-CONTROL-an-inactive-holder-logs-once-with-no-agent"() {
    await assertUncredited("the holder reads is_active false", { assignments: [{ agent_id: HOLDER }], agents: [{ is_active: false }] });
  },

  async "C-STATIC-the-seam-is-in-the-shipped-files"() {
    const lib = readRepo(LIB_REL);
    const screen = readRepo(SCREEN_REL);
    const arch = readRepo(ARCH_REL);

    assert.ok(!lib.includes("agentId: agent_id"),
      `${LIB_REL} must no longer credit the taught agent -- it still holds "agentId: agent_id"`);
    assert.ok(lib.includes("resolveTrainingHolder"),
      `${LIB_REL} must export the holder lookup resolveTrainingHolder()`);

    assert.ok(screen.includes('"/api/capabilities/execute"'),
      `${SCREEN_REL} must post the label suggestion to "/api/capabilities/execute"`);
    assert.ok(!screen.includes('"/api/brief"'),
      `${SCREEN_REL} must no longer post the label suggestion to "/api/brief"`);

    // Rule #1 / pattern:11 -- the holder is roster data, so neither file may name it.
    for (const [rel, src] of [[LIB_REL, lib], [SCREEN_REL, screen]]) {
      for (const quoted of ['"susan"', "'susan'", "`susan`"]) {
        assert.ok(!src.includes(quoted),
          `${rel} must not name the holder in code -- it holds the literal ${quoted}; the holder is a roster row`);
      }
    }

    assert.ok(arch.includes("✅ Built for taught items only (`AGR-01`): best-effort attribution, no access gate"),
      `${ARCH_REL} §19e's Trainer-write row must record the broker as built for taught items`);
    assert.ok(arch.includes("**Reconciled with the MCP Teach tool (`AGR-01`):** its writes reach `lib/knowledge-write.js` too; the embedding row is credited to whoever holds capability `knowledge-training`."),
      `${ARCH_REL} §19c must reconcile the MCP Teach tool's writes with the same attribution`);
  },
};

async function run() {
  const realFetch = globalThis.fetch;
  const realEnv = Object.fromEntries(Object.keys(STUB_ENV).map(k => [k, process.env[k]]));
  const passed = [];
  const failed = [];
  try {
    Object.assign(process.env, STUB_ENV);
    for (const [name, arm] of Object.entries(ARMS)) {
      try {
        await arm();
        passed.push(name);
      } catch (e) {
        failed.push(`${name}: ${e.message}`);
      }
    }
  } finally {
    globalThis.fetch = realFetch;
    for (const [k, v] of Object.entries(realEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
  console.log(`  [AGR-01] ${passed.length} of ${Object.keys(ARMS).length} arms passed: ${passed.map(n => n.split("-")[0]).join(",") || "none"}`);
  if (failed.length) assert.fail(`${failed.length} arm(s) failed -- ` + failed.join(" | "));
  return passed;
}

selfRun(import.meta.url, run);
export default run;
