#!/usr/bin/env node
// DeepBench v7.0.1155 | scripts/ship-ci-reread.js | AGT-511
// Exit 0 green or no ship; 1 red; 3 could not tell; 2 could not run.
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import { isRunGreen } from "./rollback-on-red.js";
import { cycleNote } from "./cycle-note.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHA = /^[0-9a-f]{7,40}$/;
const HERE = path.dirname(fileURLToPath(import.meta.url));

export function gradeConclusion(row) {
  if (!row) return { verdict: "could-not-tell", detail: "no ci_run_conclusions row" };
  const jobs = Array.isArray(row.jobs) ? row.jobs : [];
  const red = jobs.filter(j => j?.conclusion === "failure").map(j => `${j.name}=failure`);
  if (red.length) return { verdict: "red", detail: red.join(", ") };
  if (isRunGreen(jobs)) return { verdict: "green", detail: "every job success" };
  return { verdict: "could-not-tell",
    detail: jobs.length ? jobs.map(j => `${j?.name}=${j?.conclusion}`).join(", ") : "an empty jobs array" };
}

export function shipCiLine(sha, row, grade, engine) {
  const head = `CI ON THIS SHIP (re-read): ${sha.slice(0, 8)}`;
  if (grade.verdict === "could-not-tell") {
    return `${head} -- COULD NOT TELL: ${grade.detail}; nothing invoked`;
  }
  const run = `run ${row.run_id} concluded ${row.concluded_at}`;
  if (grade.verdict === "green") return `${head} ${run} -- GREEN: ${grade.detail}; nothing invoked`;
  const verdict = engine?.action ? engine.action : `could not run (${engine?.error ?? "no answer"})`;
  return `${head} ${run} -- RED: ${grade.detail}; actuator read-only verdict: ${verdict}`;
}

export function runEngineReadOnly(row, cycleId, env = process.env) {
  const args = [path.join(HERE, "rollback-on-red.js"), "--json", `--sha=${row.commit_sha}`,
    `--run-id=${row.run_id}`, `--cycle-id=${cycleId}`, `--jobs=${JSON.stringify(row.jobs)}`];
  try {
    const out = execFileSync(process.execPath, args, { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    const j = JSON.parse(out);
    return j.decision ?? { error: "the engine's JSON carried no decision" };
  } catch (e) {
    return { error: `exit ${e.status ?? "?"}` };
  }
}

export async function shipCiReread(argv, env = process.env, doFetch = fetch, engine = runEngineReadOnly) {
  const hit = argv.find(a => a.startsWith("--cycle-id="));
  const cycleId = hit ? hit.slice(11) : "";
  const check = argv.includes("--check");
  if (!UUID.test(cycleId)) return { code: 2, message: "ship-ci-reread: --cycle-id=<uuid> is required" };
  const base = (env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_KEY ?? "";
  if (!base || !key) return { code: 2, message: "ship-ci-reread: SUPABASE_URL / SUPABASE_SERVICE_KEY unset -- could not run" };
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const get = async q => {
    try {
      const res = await doFetch(`${base}/rest/v1/${q}`, { headers });
      const text = await res.text();
      if (!res.ok) return { error: `HTTP ${res.status}` };
      return { rows: JSON.parse(text) };
    } catch (e) { return { error: e.message }; }
  };
  const cyc = await get(`runner_cycles?select=id,push_sha&id=eq.${cycleId}`);
  if (cyc.error || !Array.isArray(cyc.rows) || cyc.rows.length !== 1) {
    return { code: 2, message: `ship-ci-reread: could not read cycle ${cycleId} (${cyc.error ?? "no such row"})` };
  }
  const sha = String(cyc.rows[0].push_sha ?? "").trim().toLowerCase();
  if (!sha) return { code: 0, message: "ship-ci-reread: no push_sha -- nothing re-read" };
  if (!SHA.test(sha)) return { code: 2, message: `ship-ci-reread: push_sha "${sha}" is not a commit sha` };
  const ci = await get(`ci_run_conclusions?select=commit_sha,run_id,jobs,concluded_at&commit_sha=like.${sha}*&order=concluded_at.desc&limit=1`);
  if (ci.error || !Array.isArray(ci.rows)) {
    return { code: 2, message: `ship-ci-reread: could not read ci_run_conclusions (${ci.error ?? "not an array"})` };
  }
  const row = ci.rows[0] ?? null;
  const grade = gradeConclusion(row);
  const verdictOf = grade.verdict === "red" ? engine(row, cycleId, env) : null;
  const line = shipCiLine(sha, row, grade, verdictOf);
  const code = grade.verdict === "green" ? 0 : grade.verdict === "red" ? 1 : 3;
  if (check) return { code, message: line };
  const wrote = await cycleNote([`--cycle=${cycleId}`, `--note=${line}`], env, doFetch);
  if (wrote.code !== 0) return { code: 2, message: `${line}\nship-ci-reread: the line did NOT land -- ${wrote.message}` };
  return { code, message: line };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { code, message } = await shipCiReread(process.argv.slice(2));
  (code === 2 ? process.stderr : process.stdout).write(`${message}\n`);
  process.exit(code);
}
