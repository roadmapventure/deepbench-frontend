#!/usr/bin/env node
// DeepBench v7.0.1196 | scripts/model-evidence.js | AGT-316 -- each model assignment says, from the
// rows themselves, whether it is EVIDENCED or only asserted; and every NULL-model row says whether
// that NULL means "no model was called" or "nobody can tell which one was".
//
// WHY. Live 2026-12-06: `model_assignments` holds 5 rows and 4 carry `trial_evidence: []`, so the
// board cannot tell an assignment nothing has ever tested from one a trial would refuse to run. The
// three untrialed jobs are NOT trialable and saying so is the point: `pickJobs()` over the 1,000
// newest `agent-turn` rows picks 3 / 1 / 0 for lanes orchestrator / judgment / mechanical and
// `not-replayable` for both capabilities, and the cause differs every time -- no assembly declared,
// no turn on the current model, an attribution that is not a cycle, a switch too fresh to have run.
// `causeFor` is that vocabulary, gate-ordered, seven words wide and no wider.
//
// A READING, NEVER A GATE (§19v). GET only: no row written, no migration, no model call, and
// neither of the two signature keys `.claude/rules/ai-pattern-signature.md` governs is written or
// added here -- the rule's own names are deliberately absent from this file, which is what
// tests/regression/agt-316-model-evidence.test.mjs arm B asserts -- so nothing here moves a §19k
// signature. Exit is 0 whatever it finds; exit 2 only when it could not
// read -- a missing credential or a response that would not parse. Assignment versus measurement is
// derived at read time from the token columns, so every historical row gets the answer with no
// column added and no backfill.
//
// `pickJobs` and `REPLAYABLE` are IMPORTED from their one home, never copied (pattern:14): the
// answer must be the trial runner's own answer, not a second derivation of it that can drift.
//
// THE READS (service key read by name, never printed):
//   A model_assignments                -> the jobs under reading
//   B ai_activity_log, agent-turn, the 1,000 newest -> picked (the trialability window)
//   B2 ai_activity_log, agent-turn, each job's own rows -> turns / on_model / tokens / cycle_linked
//   C runner_cycles, the distinct visitor_ids of both   -> cycle_linked
//   D ai_activity_log, model IS NULL, last 48h      -> the NULL-model window
//   E ai_activity_log counts, per agent_id|ai_type of D, model NOT NULL, ALL TIME -> `withModel`
//   F ai_activity_log, the distinct model ids in the whole log, keyset-scanned, each counted
//
// B2 AND F ARE DEPARTURES FROM THE KICKOFF'S §5 WORDING, AND BOTH ARE MEASURED, NOT PREFERRED.
// B2's reason is at jobsReading() below. F's:
//
// F. §5 derives
// UNASSIGNED IDS from "each distinct non-null B.model"; B is `ai_type=eq.agent-turn`, and
// `text-embedding-3-small` -- the kickoff's own §2 headline, "the largest id no assignment covers",
// 7,767 rows -- has 0 agent-turn rows of those 7,767 (measured this build, `count=exact`). Read off
// B the section would have silently dropped the one finding it exists to show. So the distinct ids
// come from the whole log by keyset scan (`model=gt.<last>&order=model.asc&limit=1`, 15 ids in 16
// tiny GETs) and each is counted with the same `count=exact` + `Range: 0-0` technique E uses.
//
// Usage: node scripts/model-evidence.js [--json]
// Env:   SUPABASE_URL, SUPABASE_SERVICE_KEY (read by name, never printed).
// Exit:  0 always (a reading) | 2 missing credential or unreadable response.

import path from "path";
import { fileURLToPath } from "url";
import { pickJobs, REPLAYABLE } from "./model-trial.js";

const WINDOW_HOURS = 48;
const TURN_LIMIT = 1000;
const NULL_LIMIT = 5000;
const PAGE = 1000;                 // PostgREST's own max-rows here, measured: a bigger `limit` is
                                   // silently truncated to it, which is how a count read off one
                                   // page lands on exactly 1000 and looks like data
const PAGE_CAP = 40;               // a job's history is paged, but never unboundedly
const SCAN_CAP = 200;              // the keyset scan is bounded by construction, never open-ended
const ID_BATCH = 100;              // visitor_ids per runner_cycles read, so the URL stays a URL
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// --- PURE: the vocabulary ----------------------------------------------------------------------
//
// Gate-ordered, and the order is the claim: `picked >= 3` is trialable whatever else is true, and
// `not-replayable` (the KEY names no replayable feature at all) outranks every count below it.
export function causeFor({ jobKind, picked, reason, turns, onModel, cycleLinked }) {
  if (picked >= 3) return 'trialable';
  if (reason === 'not-replayable') return 'no-assembly-declared';
  if (turns === 0) return jobKind === 'lane' ? 'lane-leaves-no-turn' : 'dormant';
  if (onModel === 0) return 'no-turn-on-current-model';
  if (cycleLinked === 0) return 'attribution-not-a-cycle';
  return 'fresh-switch';
}

// A NULL `model` is two different facts wearing one shape. `withModel` is the ALL-TIME count of
// rows on the same `agent_id|ai_type` pair that DO carry a model: 0 means that pair never calls one
// (`agent-directory`: 0 of 7,533 rows ever), and anything above 0 means the pair carries both and
// the row itself cannot say which (`librarian`: 2,470 on `text-embedding-3-small` to 23,488 NULL).
export function nullCensus(rows, withModel) {
  const n = new Map();
  for (const r of rows ?? []) { const k = `${r.agent_id ?? ''}|${r.ai_type ?? ''}`; n.set(k, (n.get(k) ?? 0) + 1); }
  return [...n].map(([key, count]) => ({ key, count, verdict: (withModel?.get(key) ?? 0) ? 'unexplained' : 'no-model-called' }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

// --- PURE: the derivations over the rows --------------------------------------------------------

// A capability's turns are the rows whose `feature` it prefixes; a lane's are the features RECORDED
// on that lane, which only REPLAYABLE declares (scripts/model-trial.js, AGT-151).
export function isJobTurn(row, { jobKind, jobKey }) {
  if (jobKind === "capability") return String(row?.feature ?? "").startsWith(`${jobKey}:`);
  return REPLAYABLE[row?.feature]?.lane === jobKey;
}

// TWO SCOPES, EACH THE ONE ITS QUESTION NEEDS, and the split is measured rather than preferred:
//   `turns` / `on_model` / `tokens` / `cycle_linked` come from the job's OWN rows, all of them --
//      "is this assignment evidenced" is a question about every turn the job has ever recorded, and
//      the mixed 1,000-row window cannot answer it: bench-report-card's whole history is 3 turns,
//      every one of them older than that window, so the window reads turns=0 for a job that has
//      three (measured this build: 3 all-time, 0 in the window; kickoff §2 says 3, and §5's own
//      arm C requires `tokens >= 1`). An all-time count also never moves backwards, so an
//      assertion over it is stable by construction.
//   `picked` comes from the WINDOW, exactly as §5 writes it -- pickJobs(B, ...) -- because that is
//      the trialability answer §2 measured (3 / 1 / 0), and picking is a question about the newest
//      turns, not about all of them.
export function jobsReading(assignments, { rowsFor, windowRows, cycleIds }) {
  const linked = new Set((cycleIds ?? []).map(String));
  return (assignments ?? []).map(a => {
    const jobKind = a.job_kind, jobKey = a.job_key, model = a.model_id;
    const own = (rowsFor?.get?.(`${jobKind}/${jobKey}`) ?? []);
    const turns = own.filter(r => isJobTurn(r, { jobKind, jobKey }));
    const onModel = turns.filter(r => r.model === model);
    // Measured, not typed: a turn is evidence of a MEASURED call only when both token columns
    // carry a number. The rest were typed into the row by whoever wrote it.
    const tokens = onModel.filter(r => r.input_tokens != null && r.output_tokens != null).length;
    const cycleLinked = turns.filter(r => r.visitor_id && linked.has(String(r.visitor_id))).length;
    const picked = pickJobs(windowRows, { jobKind, jobKey, model });
    return {
      job: `${jobKind}/${jobKey}`,
      model_id: model,
      turns: turns.length,
      on_model: onModel.length,
      tokens,
      cycle_linked: cycleLinked,
      picked: picked.jobs.length,
      cause: causeFor({
        jobKind, picked: picked.jobs.length, reason: picked.reason,
        turns: turns.length, onModel: onModel.length, cycleLinked,
      }),
    };
  });
}

// The PostgREST filter that selects a job's own turns: a capability by the `feature` prefix it
// owns, a lane by the features REPLAYABLE records on it. A lane that declares none returns null --
// there is nothing to ask for, and `lane-leaves-no-turn` is the honest answer (lane/mechanical).
export function jobFilter({ jobKind, jobKey }) {
  if (jobKind === "capability") return `feature=like.${encodeURIComponent(`${jobKey}:*`)}`;
  const features = Object.keys(REPLAYABLE).filter(f => REPLAYABLE[f].lane === jobKey);
  return features.length ? `feature=in.(${features.map(f => `"${f}"`).join(",")})` : null;
}

// The model ids the log carries that no assignment covers, biggest first. Deterministic order so two
// readings of the same tree are comparable (pattern:3).
export function unassignedIds(counts, assignments) {
  const covered = new Set((assignments ?? []).map(a => String(a.model_id)));
  return [...(counts ?? [])]
    .filter(c => c.model_id && !covered.has(String(c.model_id)) && c.count > 0)
    .map(c => ({ model_id: String(c.model_id), count: Number(c.count) }))
    .sort((a, b) => b.count - a.count || a.model_id.localeCompare(b.model_id));
}

// --- THE READS ---------------------------------------------------------------------------------

function fail2(msg) {
  console.error(`model-evidence: ${msg}`);
  process.exit(2);
}

async function pgGet(query, extraHeaders) {
  const base = String(process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY;
  let res;
  try {
    res = await fetch(`${base}/rest/v1/${query}`, {
      method: "GET",
      headers: { apikey: key, Authorization: `Bearer ${key}`, ...(extraHeaders ?? {}) },
    });
  } catch (e) {
    throw new Error(`${query.split("?")[0]} could not be reached: ${e.message}`);
  }
  if (!res.ok) throw new Error(`${query.split("?")[0]} returned HTTP ${res.status}`);
  const text = await res.text();
  let rows = [];
  if (text.trim()) {
    try { rows = JSON.parse(text); } catch { throw new Error(`${query.split("?")[0]} returned a body that is not JSON`); }
  }
  return { rows, contentRange: res.headers.get("content-range") };
}

// `0-0/7767` -> 7767; `*/0` -> 0. The count is the segment after the slash.
export function countOf(contentRange) {
  const n = Number(String(contentRange ?? "").split("/").pop());
  return Number.isFinite(n) ? n : 0;
}

const COUNT_HEAD = { Prefer: "count=exact", Range: "0-0" };

const eqOrNull = (col, value) => (value === null || value === undefined || value === ""
  ? `${col}=is.null`
  : `${col}=eq.${encodeURIComponent(value)}`);

// Every row the query matches, one page at a time. The order must be total (created_at can tie),
// or two pages can hand back the same row twice and drop another.
async function pagedRows(query) {
  const out = [];
  for (let page = 0; page < PAGE_CAP; page += 1) {
    const { rows } = await pgGet(`${query}&limit=${PAGE}&offset=${page * PAGE}`);
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
  return out;
}

async function countRows(query) {
  const { contentRange } = await pgGet(query, COUNT_HEAD);
  return countOf(contentRange);
}

// E: per distinct `agent_id|ai_type` pair of the window, the ALL-TIME count of that pair's rows
// that DO carry a model. A blank agent is `is.null`, never `eq.` of an empty string.
async function withModelCounts(nullRows) {
  const pairs = new Map();
  for (const r of nullRows ?? []) pairs.set(`${r.agent_id ?? ''}|${r.ai_type ?? ''}`, r);
  const out = new Map();
  for (const [key, r] of pairs) {
    out.set(key, await countRows(
      `ai_activity_log?select=id&model=not.is.null&${eqOrNull("agent_id", r.agent_id)}&${eqOrNull("ai_type", r.ai_type)}`,
    ));
  }
  return out;
}

// F: the distinct model ids in the whole log, keyset-scanned one id per GET, each then counted.
async function modelCounts() {
  const ids = [];
  let last = null;
  for (let i = 0; i < SCAN_CAP; i += 1) {
    const after = last === null ? "" : `&model=gt.${encodeURIComponent(last)}`;
    const { rows } = await pgGet(`ai_activity_log?select=model&model=not.is.null${after}&order=model.asc&limit=1`);
    if (!rows.length) break;
    last = rows[0].model;
    ids.push(last);
  }
  const out = [];
  for (const model_id of ids) {
    out.push({ model_id, count: await countRows(`ai_activity_log?select=id&model=eq.${encodeURIComponent(model_id)}`) });
  }
  return out;
}

const line = entry => Object.entries(entry).map(([k, v]) => `${k}=${v}`).join(" | ");

async function main() {
  const json = process.argv.slice(2).includes("--json");
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    fail2("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set (exit 2 = could not read, never a reading).");
  }

  const { rows: assignments } = await pgGet("model_assignments?select=job_kind,job_key,model_id");
  const { rows: turnRows } = await pgGet(
    `ai_activity_log?ai_type=eq.agent-turn&limit=${TURN_LIMIT}&order=created_at.desc`
    + "&select=id,feature,model,input_tokens,output_tokens,visitor_id,created_at",
  );

  // `runner_cycles.id` is a uuid, so a visitor_id that is not uuid-shaped (live: `MCP_API_KEY`,
  // `MCP_KEY_maricopa_dashboard`) is not a cycle by construction -- and sending it reads as a 400,
  // which would lose the whole section. Asked in bounded batches so the URL stays a URL.
  // Each job's own history (B2): PAGED, never one `limit`. The server caps a page at 1000, so a
  // single read of a 1,088-row job returns exactly 1000 rows and the count reads as a round number
  // rather than as the cap it is (measured live before this was paged).
  const rowsFor = new Map();
  for (const a of assignments) {
    const filter = jobFilter({ jobKind: a.job_kind, jobKey: a.job_key });
    rowsFor.set(`${a.job_kind}/${a.job_key}`, filter === null ? [] : await pagedRows(
      `ai_activity_log?ai_type=eq.agent-turn&${filter}&order=created_at.desc,id.desc`
      + "&select=id,feature,model,input_tokens,output_tokens,visitor_id,created_at",
    ));
  }

  const visitorIds = [...new Set([...turnRows, ...[...rowsFor.values()].flat()]
    .map(r => r.visitor_id).filter(Boolean))].map(String).filter(v => UUID.test(v));
  const cycles = [];
  for (let i = 0; i < visitorIds.length; i += ID_BATCH) {
    const batch = visitorIds.slice(i, i + ID_BATCH);
    cycles.push(...(await pgGet(`runner_cycles?select=id&id=in.(${batch.join(",")})`)).rows);
  }

  const since = new Date(Date.now() - WINDOW_HOURS * 3600 * 1000).toISOString();
  const { rows: nullRows } = await pgGet(
    `ai_activity_log?model=is.null&created_at=gte.${since}&limit=${NULL_LIMIT}&select=agent_id,ai_type,model`,
  );

  const jobs = jobsReading(assignments, {
    rowsFor, windowRows: turnRows, cycleIds: cycles.map(c => c.id),
  });
  const null_model = nullCensus(nullRows, await withModelCounts(nullRows));
  const unassigned = unassignedIds(await modelCounts(), assignments);

  if (json) {
    console.log(JSON.stringify({ jobs, null_model, unassigned }, null, 2));
  } else {
    console.log("JOBS");
    for (const j of jobs) console.log(line(j));
    console.log(`NULL MODEL (${WINDOW_HOURS}h)`);
    for (const n of null_model) console.log(line(n));
    console.log("UNASSIGNED IDS");
    for (const u of unassigned) console.log(line(u));
  }
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch(e => fail2(e.message));
}
