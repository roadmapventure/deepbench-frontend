// DeepBench v7.0.1161 | tests/regression/agt-716-preclaim-one-call.test.mjs | AGT-716 -- the
// pre-claim state in ONE call.
//
// THE DEFECT, measured on cycle 29ddc7d2's own orchestrator transcript (2026-11-17, first record
// 12:40:37.616Z): the boot check at tool call 4 (32 s), the claim UPDATE at call 55 (422 s), and 51
// calls in the 364 s between them at 7.3 s apiece -- most of them rebuilding facts
// `runner_should_boot()` had already handed over in call 4. The runbook's own words at step 0 are
// "do not re-derive any of them by hand"; nothing after step 0 read them from one place.
//
// ARMS
//   A  pure, injected readers -- parseArgs() refuses a missing/non-uuid --cycle-id and a missing
//      --trigger, each reason NAMING its flag; rerank_due and hygiene_due flip on the day key; and
//      the three exits are 0 / 1 / 2 for a clear read, a standing wall and an unreadable
//      instrument. An unread instrument is never 0 -- the whole point of the contract.
//   B  live, READ-ONLY, notRun without the two env vars -- all 15 keys present, and the
//      EQUIVALENCE that makes the one call trustworthy: a separate `runner_should_boot()` read
//      with the same `bootHeaders` names the same pick, and a separate `class_autonomy()` on the
//      pick's class deep-equals `caps`. A null pick is REAL, not a failure: `caps` is null and the
//      arm still runs.
//
// IT WRITES NOTHING. Every request either arm makes is a GET or a read-only RPC
// (`scheduler_gate` and `resolve_day_token_cap` were both read for DML out of `pg_proc` on
// 2026-12-04 and neither mutates), so the suite leaves no row behind (pattern:76).

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import { BLOCK_KEYS, parseArgs, preclaimState } from "../../scripts/preclaim-state.js";
import { bootHeaders } from "../../scripts/run-project.js";
import { NIGHTLY_PREFIX } from "../../scripts/ticket-owner.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RUNBOOK = "docs/runbooks/runner-cycle.md";
const ONE_CALL = "node scripts/preclaim-state.js";

const FAKE_KEY = "sekret-716";
const FAKE_ENV = { SUPABASE_URL: "https://x.test/", SUPABASE_SERVICE_KEY: FAKE_KEY };
const uuid = () => crypto.randomUUID();

// The three instruments `wallReading()` grades, staged so arm A can stand any one of them up or
// knock it down without a network.
const CLEAR_BOOT = { should_boot: true, reason: "pickable", detail: { pick: { backlog_id: "AGT-716" } } };
const CLEAR_CAP = { rest_wall_hit: false, rest_pct: 90, cap_source: "settings" };
const CLEAR_GATE = { verdict: "run", reason: "scheduler on" };
const CAPS_ROW = { work_class: "tooling", rung: 95, extra_files: 82, extra_tasks: 82 };
const PICK_ROW = { backlog_id: "AGT-716", status: "open", priority_class: "P10 - Tooling", claimed_by: null, claimed_at: null };

// A recording fake router: it answers by url fragment and keeps every call for assertion. `routes`
// maps a fragment to {status, body} or to a thrower.
function fakeFetch(routes) {
  const calls = [];
  const doFetch = async (url, init = {}) => {
    calls.push({ url, init });
    const hit = Object.keys(routes).find(frag => String(url).includes(frag));
    if (!hit) throw new Error(`no fake route for ${url}`);
    const r = routes[hit];
    if (r.throws) throw new Error(r.throws);
    return { status: r.status ?? 200, text: async () => JSON.stringify(r.body ?? []) };
  };
  return { doFetch, calls };
}

function routesFor({ boot = CLEAR_BOOT, cap = CLEAR_CAP, gate = CLEAR_GATE, ci = [], nightly = [] } = {}) {
  return {
    "rpc/runner_should_boot": { body: [boot] },
    "rpc/resolve_day_token_cap": { body: [cap] },
    "rpc/scheduler_gate": { body: [gate] },
    "rpc/class_autonomy": { body: [CAPS_ROW] },
    "ci_run_conclusions": { body: ci },
    "runner_cycles?select=id,ended_at,notes": { body: nightly },
    "backlog_items?backlog_id=eq.": { body: [PICK_ROW] },
  };
}

async function armA() {
  // --- A1: the flag refusals, each naming its own flag. -----------------------------------------
  const U = uuid();
  for (const [argv, flag] of [
    [[], "--cycle-id"],
    [[`--trigger=x`], "--cycle-id"],
    [[`--cycle-id=nope`, `--trigger=x`], "--cycle-id"],
    [[`--cycle-id=${U}`], "--trigger"],
    [[`--cycle-id=${U}`, "--trigger="], "--trigger"],
  ]) {
    const got = parseArgs(argv);
    assert.ok(got.error, `parseArgs(${JSON.stringify(argv)}) must be an error, not a silent read`);
    assert.ok(got.error.includes(flag),
      `the refusal for ${JSON.stringify(argv)} must NAME ${flag} -- got ${got.error}`);
    assert.equal(got.cycleId, undefined, "a refused parse hands back no cycle id");
  }
  assert.deepEqual(parseArgs([`--cycle-id=${U}`, "--trigger=KURqMH", "--json"]),
    { cycleId: U, trigger: "KURqMH", json: true }, "a full flag set parses to exactly its three values");
  assert.equal(parseArgs([`--cycle-id=${U}`, "--trigger=KURqMH"]).json, false, "--json is optional and defaults false");

  // --- A2: the two day flags, over the ONE day key. ---------------------------------------------
  // `rerank_due` is `rankedTodayCycle() === null`, injected here; `hygiene_due` runs the same
  // America/Chicago key over the newest nightly row. Both are driven in both directions.
  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 36 * 3600 * 1000).toISOString();

  const empty = fakeFetch(routesFor({ nightly: [] }));
  const a = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
    { doFetch: empty.doFetch, rankedToday: async () => null });
  assert.equal(a.code, 0, `a clear read must exit 0, got ${a.code} -- ${a.lines.join(" | ")}`);
  assert.equal(a.block.rerank_due, true, "no ranked cycle today -> rerank_due true");
  assert.equal(a.block.rerank_last, null, "and rerank_last is null");
  assert.equal(a.block.hygiene_due, true, "no ended nightly row at all -> hygiene_due true");
  assert.equal(a.block.hygiene_last, null, "and hygiene_last is null");

  const today = fakeFetch(routesFor({ nightly: [{ id: U, ended_at: now, notes: `${NIGHTLY_PREFIX} — x` }] }));
  const b = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
    { doFetch: today.doFetch, rankedToday: async () => ({ id: U, ended_at: now }) });
  assert.equal(b.block.rerank_due, false, "a ranked cycle of this America/Chicago day -> rerank_due false");
  assert.deepEqual(b.block.rerank_last, { id: U, ended_at: now }, "and rerank_last is that row verbatim");
  assert.equal(b.block.hygiene_due, false, "a nightly row ended today -> hygiene_due false");

  const stale = fakeFetch(routesFor({ nightly: [{ id: U, ended_at: yesterday, notes: `${NIGHTLY_PREFIX} — x` }] }));
  const c = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
    { doFetch: stale.doFetch, rankedToday: async () => null });
  assert.equal(c.block.hygiene_due, true, "a nightly row from 36 h ago is NOT today -> hygiene_due true");
  assert.equal(typeof c.block.hygiene_due, "boolean", "hygiene_due is a boolean, never a row");
  assert.equal(typeof c.block.rerank_due, "boolean", "rerank_due is a boolean, never a row");

  // The block's shape is the contract: exactly the 15 keys, no more.
  assert.deepEqual(Object.keys(a.block), [...BLOCK_KEYS], "the block carries exactly the 15 declared keys, in order");

  // --- A3: THE EXITS. 0 clear, 1 a standing wall, 2 an unreadable instrument. -------------------
  for (const [name, staged, reason] of [
    ["the gate refuses", { gate: { verdict: "paced", reason: "inside your scheduler interval" } }, "paced"],
    ["the boot gate refuses", { boot: { should_boot: false, reason: "lanes_full", detail: {} } }, "lanes_full"],
    ["the weekly rest wall", { cap: { rest_wall_hit: true, rest_pct: 90 } }, "rest wall"],
  ]) {
    const f = fakeFetch(routesFor(staged));
    const r = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
      { doFetch: f.doFetch, rankedToday: async () => null });
    assert.equal(r.code, 1, `${name} must exit 1, got ${r.code}`);
    assert.equal(r.block.walls.blocked, true, `${name} must read as blocked`);
    assert.ok(r.lines.length >= 1 && r.lines.join(" ").toLowerCase().includes(reason.toLowerCase()),
      `${name} must PRINT the standing wall naming "${reason}" so the reader routes by it; got ${JSON.stringify(r.lines)}`);
  }

  // An instrument that could not be read is 2, NEVER 0 and never 1: "we could not tell" and "we
  // are clear" must not be the same exit, because the next thing after a green is a build.
  const unread = [
    ["a non-200 on an RPC", routesFor(), { "rpc/scheduler_gate": { status: 500, body: { message: "boom" } } }],
    ["a GET that threw", routesFor(), { "ci_run_conclusions": { throws: "socket hang up" } }],
    ["a non-200 on the nightly GET", routesFor(), { "runner_cycles?select=id,ended_at,notes": { status: 503, body: {} } }],
  ];
  for (const [name, base, override] of unread) {
    const f = fakeFetch({ ...base, ...override });
    const r = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
      { doFetch: f.doFetch, rankedToday: async () => null });
    assert.equal(r.code, 2, `${name} must exit 2 (cannot tell), got ${r.code} -- ${r.lines.join(" | ")}`);
    assert.equal(r.block, null, `${name} must hand back NO block -- a partial board is not a board`);
    assert.ok(r.lines.join(" ").includes("cannot tell"), `${name} must say so in as many words; got ${JSON.stringify(r.lines)}`);
  }
  // The re-rank precondition THROWS rather than answering null when it cannot be trusted; that is
  // a cannot-tell here too, not a silent `rerank_due: true` that would re-rank the board twice.
  const thrower = fakeFetch(routesFor());
  const t = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
    { doFetch: thrower.doFetch, rankedToday: async () => { throw new Error("non-array precondition read"); } });
  assert.equal(t.code, 2, `a thrown re-rank precondition must exit 2, got ${t.code}`);

  // The two refusals that must make NO request at all, and the key that must never be printed.
  for (const [argv, env, why] of [
    [[`--trigger=t`], FAKE_ENV, "no --cycle-id"],
    [[`--cycle-id=${U}`, "--trigger=t"], {}, "credentials unset"],
  ]) {
    const f = fakeFetch(routesFor());
    const r = await preclaimState(argv, env, { doFetch: f.doFetch, rankedToday: async () => null });
    assert.equal(r.code, 2, `${why} must exit 2, got ${r.code}`);
    assert.equal(f.calls.length, 0, `${why} must make 0 requests, made ${f.calls.length}`);
  }
  const keyed = fakeFetch({ ...routesFor(), "rpc/scheduler_gate": { status: 401, body: { message: `bad key ${FAKE_KEY}` } } });
  const leak = await preclaimState([`--cycle-id=${U}`, "--trigger=t"], FAKE_ENV,
    { doFetch: keyed.doFetch, rankedToday: async () => null });
  assert.ok(!leak.lines.join(" ").includes(FAKE_KEY),
    `a printed line carried the service key: ${leak.lines.join(" | ")}`);

  // --- A4: the runbook names the one call, exactly once, inside step 1's own span. ---------------
  const md = fs.readFileSync(path.join(ROOT, RUNBOOK), "utf8");
  const hits = md.split(ONE_CALL).length - 1;
  assert.equal(hits, 1, `${RUNBOOK} must name ${ONE_CALL} exactly ONCE; found ${hits}`);
  const at = md.indexOf(ONE_CALL);
  const anchor = md.indexOf("The prose drift note in");
  const next = md.indexOf("**1b. THE SETTINGS GATE");
  assert.ok(anchor > -1 && next > -1, "step 1's closing sentence and step 1b's heading must both still be in the runbook");
  assert.ok(anchor < at && at < next,
    `the one call must sit at the end of step 1 (after ${anchor}, before ${next}); it is at ${at}`);
  // The key-to-step map is the paragraph's load-bearing half: a cycle that cannot see which key
  // answers which step keeps re-deriving them, which is the defect.
  // Whitespace-normalised, so a later re-wrap of the paragraph cannot redden a pair that is still
  // there. The pairs are what is load-bearing, never the column they happen to break at.
  const para = md.slice(anchor, next).replace(/\s+/g, " ");
  for (const [key, step] of [["scheduler_gate", "1b"], ["day_token_cap", "3"], ["ci_conclusions", "4a"],
    ["rerank_due", "4c"], ["hygiene_due", "4e"], ["pick", "5"], ["caps", "5a"]]) {
    assert.ok(para.includes(`\`${key}\` for **${step}**`),
      `the paragraph must map \`${key}\` to step ${step} -- without the map the keys are not reachable by a reader`);
  }
  assert.ok(para.includes("do not re-derive any"), "it must carry the runbook's own prohibition verbatim");
  for (const keeps of ["platform_budget_status()", "day-token-wall.js", "4c / 4e's two passes"]) {
    assert.ok(para.includes(keeps), `it must say it does NOT replace ${keeps}`);
  }
  console.log(`    [AGT-716 arm A] flags refused by name; rerank_due/hygiene_due both directions over the one day key; 0 clear / 1 wall (paced, lanes_full, rest) / 2 unread (500, throw, 503, thrown precondition); 0 requests on a refusal; no line holds the key; the runbook names ${ONE_CALL} once, in step 1, with all 7 key→step pairs`);
}

async function armB() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    notRun("AGT-716 arm B (live one call)",
      "SUPABASE_URL / SUPABASE_SERVICE_KEY absent; export both inline by name from public.runner_secrets");
    return;
  }
  const base = String(url).replace(/\/+$/, "");
  const h = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const get = async q => {
    const r = await fetch(`${base}/rest/v1/${q}`, { headers: h });
    if (!r.ok) return null;
    const rows = await r.json();
    return Array.isArray(rows) ? rows : [rows];
  };

  const newest = await get("runner_cycles?select=id,started_at&order=started_at.desc&limit=1");
  const cycleId = newest && newest[0] && newest[0].id;
  if (!cycleId) {
    notRun("AGT-716 arm B (live one call)", "no runner_cycles row to read the board as");
    return;
  }

  const r = await preclaimState([`--cycle-id=${cycleId}`, "--trigger=agt-716-regression", "--json"]);
  if (r.code === 2) {
    notRun("AGT-716 arm B (live one call)", `the one call could not tell: ${r.lines.join(" | ")}`);
    return;
  }
  assert.ok(r.code === 0 || r.code === 1, `a read board exits 0 or 1, got ${r.code}`);

  // All 15 keys, the first five after `checked_at` non-null, both flags boolean.
  assert.deepEqual(Object.keys(r.block), [...BLOCK_KEYS], "the live block carries exactly the 15 declared keys, in order");
  for (const k of ["walls", "should_boot", "day_token_cap", "scheduler_gate", "ci_conclusions"]) {
    assert.notEqual(r.block[k], null, `${k} must be read, never null -- an unread instrument is not a reading`);
    assert.ok(!(r.block[k] && r.block[k].error), `${k} came back as an error: ${JSON.stringify(r.block[k])}`);
  }
  assert.equal(typeof r.block.rerank_due, "boolean", `rerank_due must be a boolean, got ${typeof r.block.rerank_due}`);
  assert.equal(typeof r.block.hygiene_due, "boolean", `hygiene_due must be a boolean, got ${typeof r.block.hygiene_due}`);
  assert.equal(r.block.cycle_id, cycleId, "the block names the cycle it was asked about");

  // EQUIVALENCE 1 -- THE DISCRIMINATOR. A separate `runner_should_boot()` read, with the SAME
  // own-row header, names the same pick. Without the header the gate counts the asking cycle's own
  // row as a peer lane (AGT-740), so the comparison would be measuring the header, not the pick.
  const sep = await fetch(`${base}/rest/v1/rpc/runner_should_boot`, {
    method: "POST", headers: { ...h, ...bootHeaders(cycleId) }, body: "{}",
  });
  if (!sep.ok) {
    notRun("AGT-716 arm B equivalence", `the separate runner_should_boot() read returned HTTP ${sep.status}`);
    return;
  }
  const sepRows = await sep.json();
  const sepRow = Array.isArray(sepRows) ? sepRows[0] : sepRows;
  const sepPick = (sepRow && sepRow.detail && sepRow.detail.pick) || null;
  const idOf = p => (p && p.backlog_id) || null;
  assert.equal(idOf(r.block.pick), idOf(sepPick),
    `the one call's pick (${idOf(r.block.pick)}) must be the one a separate runner_should_boot() read names `
    + `(${idOf(sepPick)}) -- it is taken from detail.pick VERBATIM, never rebuilt from the queue`);

  // EQUIVALENCE 2 -- `caps` is `class_autonomy()`'s own row for the pick's class. A NULL PICK IS
  // REAL: caps is null and this arm still runs, which is the case a board with nothing pickable has.
  if (!r.block.pick || !idOf(r.block.pick)) {
    assert.equal(r.block.caps, null, "with no pick there is no class, so caps must be null");
    assert.equal(r.block.pick_row, null, "and no board row either");
    console.log(`    [AGT-716 arm B] live on ${cycleId}: exit ${r.code}, 15 keys, pick null -> caps null (the real null-pick arm); rerank_due ${r.block.rerank_due}, hygiene_due ${r.block.hygiene_due}, ${r.block.ci_conclusions.length} ci rows`);
    return;
  }
  assert.ok(r.block.pick_row, `the pick ${idOf(r.block.pick)} must carry its board row`);
  assert.equal(r.block.pick_row.backlog_id, idOf(r.block.pick), "and that row is the pick's own");
  const cls = r.block.pick_row.priority_class;
  const sepCaps = await fetch(`${base}/rest/v1/rpc/class_autonomy`, {
    method: "POST", headers: h, body: JSON.stringify({ p_priority_class: cls }),
  });
  if (!sepCaps.ok) {
    notRun("AGT-716 arm B equivalence (caps)", `the separate class_autonomy() read returned HTTP ${sepCaps.status}`);
    return;
  }
  const capRows = await sepCaps.json();
  assert.deepEqual(r.block.caps, (Array.isArray(capRows) ? capRows[0] : capRows) ?? null,
    `caps must deep-equal a separate class_autonomy('${cls}') read -- the caps are the function's answer, never re-derived here`);
  console.log(`    [AGT-716 arm B] live on ${cycleId}: exit ${r.code}, 15 keys, pick ${idOf(r.block.pick)} = the separate gate read's; caps for "${cls}" deep-equal class_autonomy()'s own row (rung ${r.block.caps && r.block.caps.rung}, +${r.block.caps && r.block.caps.extra_files}/+${r.block.caps && r.block.caps.extra_tasks}); rerank_due ${r.block.rerank_due}, hygiene_due ${r.block.hygiene_due}, ${r.block.ci_conclusions.length} ci rows`);
}

async function run() {
  await armA();
  await armB();
}

export default run;

selfRun(import.meta.url, run);
