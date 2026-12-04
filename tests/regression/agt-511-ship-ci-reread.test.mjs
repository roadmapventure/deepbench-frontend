// DeepBench v7.0.1155 | tests/regression/agt-511-ship-ci-reread.test.mjs | AGT-511
import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { gradeConclusion, shipCiLine, shipCiReread } from "../../scripts/ship-ci-reread.js";
import { BYTES_AT_SHIP } from "./ses-413d-questions-scoreboard.test.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CYC = "a733e240-8ef8-441c-a816-8dd34cadc250";
const SHA = "50c8ae7c6e97f4d7cdbb1683083d9a07419d163e";
const RED = { commit_sha: SHA, run_id: 39078651908, concluded_at: "2026-10-17T23:24:14.557072+00:00",
  jobs: [{ name: "Build (blocking)", conclusion: "success" }, { name: "Tripwire + regression (blocking)", conclusion: "failure" }] };
const GREEN = { ...RED, jobs: RED.jobs.map(j => ({ ...j, conclusion: "success" })) };
const ENV = { SUPABASE_URL: "https://x.test", SUPABASE_SERVICE_KEY: "k" };

function world({ push = SHA, ci = [], ciStatus = 200 } = {}) {
  const calls = []; let notes = "prior";
  const doFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method ?? "GET" });
    const ok = body => ({ ok: true, status: 200, statusText: "OK", text: async () => JSON.stringify(body) });
    if (init.method === "PATCH") { notes = JSON.parse(init.body).notes; return ok([{ id: CYC, notes }]); }
    if (url.includes("ci_run_conclusions")) return ciStatus === 200 ? ok(ci) : { ok: false, status: ciStatus, statusText: "x", text: async () => "" };
    if (url.includes("select=id,push_sha")) return ok([{ id: CYC, push_sha: push }]);
    return ok([{ id: CYC, notes }]);
  };
  const engineCalls = [];
  const engine = (row, id) => { engineCalls.push({ row, id }); return { action: "card-only", reason: "r" }; };
  return { calls, doFetch, engine, engineCalls, notes: () => notes };
}

async function run() {
  // G1
  let w = world({ ci: [GREEN] });
  let r = await shipCiReread([`--cycle-id=${CYC}`], ENV, w.doFetch, w.engine);
  assert.strictEqual(r.code, 0); assert.strictEqual(w.engineCalls.length, 0);
  assert.strictEqual(w.notes(), "prior | CI ON THIS SHIP (re-read): 50c8ae7c run 39078651908 concluded 2026-10-17T23:24:14.557072+00:00 -- GREEN: every job success; nothing invoked");
  // R1
  w = world({ ci: [RED] });
  r = await shipCiReread([`--cycle-id=${CYC}`], ENV, w.doFetch, w.engine);
  assert.strictEqual(r.code, 1); assert.strictEqual(w.engineCalls.length, 1);
  assert.strictEqual(w.notes(), "prior | CI ON THIS SHIP (re-read): 50c8ae7c run 39078651908 concluded 2026-10-17T23:24:14.557072+00:00 -- RED: Tripwire + regression (blocking)=failure; actuator read-only verdict: card-only");
  // N1
  w = world({ ci: [] });
  r = await shipCiReread([`--cycle-id=${CYC}`], ENV, w.doFetch, w.engine);
  assert.strictEqual(r.code, 3); assert.strictEqual(w.engineCalls.length, 0);
  assert.strictEqual(w.notes(), "prior | CI ON THIS SHIP (re-read): 50c8ae7c -- COULD NOT TELL: no ci_run_conclusions row; nothing invoked");
  // N2
  assert.deepStrictEqual(gradeConclusion({ jobs: [{ name: "Build (blocking)", conclusion: "cancelled" }] }), { verdict: "could-not-tell", detail: "Build (blocking)=cancelled" });
  assert.strictEqual(gradeConclusion({ jobs: [] }).detail, "an empty jobs array");
  // P1
  w = world({ push: null });
  r = await shipCiReread([`--cycle-id=${CYC}`], ENV, w.doFetch, w.engine);
  assert.strictEqual(r.code, 0); assert.strictEqual(w.calls.length, 1); assert.strictEqual(w.notes(), "prior");
  // E1
  w = world({ ciStatus: 500 });
  r = await shipCiReread([`--cycle-id=${CYC}`], ENV, w.doFetch, w.engine);
  assert.strictEqual(r.code, 2); assert.strictEqual(w.notes(), "prior");
  assert.strictEqual((await shipCiReread([`--cycle-id=${CYC}`], {}, w.doFetch)).code, 2);
  assert.strictEqual((await shipCiReread([], ENV, w.doFetch)).code, 2);
  // W1
  w = world({ ci: [RED] });
  r = await shipCiReread([`--cycle-id=${CYC}`, "--check"], ENV, w.doFetch, w.engine);
  assert.strictEqual(r.code, 1); assert.strictEqual(w.calls.filter(c => c.method === "PATCH").length, 0);
  // A1 abbreviated push_sha
  w = world({ push: "50c8ae7", ci: [RED] });
  await shipCiReread([`--cycle-id=${CYC}`, "--check"], ENV, w.doFetch, w.engine);
  assert.ok(w.calls.some(c => c.url.includes("commit_sha=like.50c8ae7*")));
  // X1 engine could not run
  assert.ok(shipCiLine(SHA, RED, gradeConclusion(RED), { error: "exit 2" }).endsWith("actuator read-only verdict: could not run (exit 2)"));
  // D1
  const md = fs.readFileSync(path.join(ROOT, "docs/runbooks/runner-cycle.md"), "utf8");
  assert.strictEqual(md.split("node scripts/ship-ci-reread.js --cycle-id=<your cycle id>").length - 1, 1);
  assert.strictEqual(Buffer.byteLength(md, "utf8"), BYTES_AT_SHIP);
  const card = fs.readFileSync(path.join(ROOT, "docs/runbooks/cycle-card.md"), "utf8");
  assert.ok(card.includes("(7h) ship-ci-reread.js"));
  console.log("[AGT-511] ship CI re-read: green / red / could-not-tell, both directions");
}
export default run;
selfRun(import.meta.url, run);
