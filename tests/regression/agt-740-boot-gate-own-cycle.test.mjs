// DeepBench v7.0.1158 | tests/regression/agt-740-boot-gate-own-cycle.test.mjs | AGT-740 -- the
// chained continuation names itself to the pre-boot gate.
//
// THE DEFECT, measured over PostgREST 2026-12-04 with this cycle's row live and `max_lanes` 1:
// `public.runner_should_boot()` exempts the asker's own row from its lane count ONLY when the
// `x-deepbench-cycle` request header names it (`agt570_own_row_exemption`). A chained continuation
// re-enters the runbook and asks the gate as bare SQL, which carries no header, so the gate counts
// the row the chain just inserted as a peer lane. 8 of the 30 chained continuations since that
// migration were refused `lanes_full` -- 4 of them with nothing open but their own row.
//
// ARMS
//   A  pure -- parseArgs(): a missing or malformed --cycle-id is an error, never a silent
//      anonymous read (which is the bare-SQL behaviour this ticket removes).
//   B  pure, fake transport -- the DISCRIMINATOR for the request itself: ONE POST, the url, the
//      empty body, and `x-deepbench-cycle` carrying THIS cycle's id. Exit codes 0/1/2 all three
//      directions, and the refusals make NO request at all. Also asserts the service key never
//      reaches a printed line.
//   C  source -- the runbook's `continue` step 3 names the one call, exactly once, between the
//      step's own two anchors, and the edit was byte-neutral (BYTES_AT_SHIP); the generated card
//      carries the gate note.
//   D  live, READ-ONLY -- 2 GETs and 3 gate POSTs; writes nothing. The real discriminator: the
//      asking cycle's own `live_lanes` is the stranger's minus one. Declares itself NOT RUN rather
//      than passing vacuously when no runner cycle is live or a read cannot be trusted.

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import { bootGate, parseArgs } from "../../scripts/boot-gate.js";
import { BYTES_AT_SHIP } from "./ses-413d-questions-scoreboard.test.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RUNBOOK = path.join(ROOT, "docs/runbooks/runner-cycle.md");
const CARD = path.join(ROOT, "docs/runbooks/cycle-card.md");

const ONE_CALL = "node scripts/boot-gate.js --cycle-id=<new id>";
const OPEN_ANCHOR = "**do not end the session.";
const CLOSE_ANCHOR = "4. **The chain ends where";
const LANES_FULL = "lanes_full";
const HEADER = "x-deepbench-cycle";
const FAKE_KEY = "sekret-740";
const FAKE_ENV = { SUPABASE_URL: "https://x.test/", SUPABASE_SERVICE_KEY: FAKE_KEY };
const EXPECT_URL = "https://x.test/rest/v1/rpc/runner_should_boot";
const LIVE_WINDOW_MS = 20 * 60 * 1000;

const uuid = () => crypto.randomUUID();

// A recording fake: it answers whatever this arm stages and keeps every call for assertion.
function fakeFetch(answer) {
  const calls = [];
  const doFetch = async (url, init = {}) => {
    calls.push({ url, init });
    return { status: answer.status, text: async () => JSON.stringify(answer.body ?? "") };
  };
  return { doFetch, calls };
}

function armA() {
  const U = uuid();
  for (const argv of [[], ["--cycle-id="], ["--cycle-id=abc"], ["--cycle-id=69b2df22"]]) {
    const got = parseArgs(argv);
    assert.ok(got.error, `parseArgs(${JSON.stringify(argv)}) must be an error -- an unnamed gate read is the bare SQL this ticket removes`);
    assert.equal(got.cycleId, undefined, `parseArgs(${JSON.stringify(argv)}) must not hand back a cycle id`);
  }
  assert.deepEqual(parseArgs([`--cycle-id=${U}`]), { cycleId: U }, "a uuid --cycle-id parses to exactly that id");
  console.log(`    [AGT-740 arm A] parseArgs: [], blank, "abc", a uuid prefix -> error; --cycle-id=<uuid> -> {cycleId}`);
}

async function armB() {
  const U = uuid();
  const lines = [];

  // B1 -- the request shape. ONE call, the url with the trailing slash cut, POST, an empty body,
  // and the header the migration reads naming THIS cycle.
  const green = fakeFetch({ status: 200, body: [{ should_boot: true, reason: "pickable", detail: {} }] });
  const okRes = await bootGate([`--cycle-id=${U}`], FAKE_ENV, green.doFetch);
  lines.push(okRes.line);
  assert.equal(green.calls.length, 1, `the gate read is exactly ONE request; made ${green.calls.length}`);
  assert.equal(green.calls[0].url, EXPECT_URL, `url must be ${EXPECT_URL}, got ${green.calls[0].url}`);
  assert.equal(green.calls[0].init.method, "POST", "the gate is called as an RPC POST");
  assert.equal(green.calls[0].init.body, "{}", `the body is {}, got ${green.calls[0].init.body}`);
  assert.equal(green.calls[0].init.headers?.[HEADER], U,
    `${HEADER} must carry this cycle's id (${U}), got ${green.calls[0].init.headers?.[HEADER]} -- without it the gate counts our own row as a peer lane`);
  assert.equal(okRes.code, 0, `should_boot true must exit 0, got ${okRes.code}`);

  // B2 -- a refusal is exit 1 and the reason reaches the line the runbook tells the chain to close with.
  const red = fakeFetch({ status: 200, body: [{ should_boot: false, reason: LANES_FULL, detail: { live_lanes: 1 } }] });
  const redRes = await bootGate([`--cycle-id=${U}`], FAKE_ENV, red.doFetch);
  lines.push(redRes.line);
  assert.equal(redRes.code, 1, `should_boot false must exit 1, got ${redRes.code}`);
  assert.ok(redRes.line.includes(LANES_FULL), `the refusal line must carry the reason; got ${redRes.line}`);

  // B3 -- cannot tell is 2, never 0: a gate that did not answer must not read as a green.
  const five = fakeFetch({ status: 500, body: { message: "boom" } });
  const fiveRes = await bootGate([`--cycle-id=${U}`], FAKE_ENV, five.doFetch);
  lines.push(fiveRes.line);
  assert.equal(fiveRes.code, 2, `HTTP 500 must exit 2, got ${fiveRes.code}`);
  assert.equal(five.calls.length, 1, "a non-200 is reported, never retried");

  // B4 -- the two refusals that must make NO request at all.
  for (const [argv, env, why] of [
    [[], FAKE_ENV, "no --cycle-id"],
    [[`--cycle-id=${U}`], {}, "credentials unset"],
  ]) {
    const f = fakeFetch({ status: 200, body: [{ should_boot: true }] });
    const r = await bootGate(argv, env, f.doFetch);
    lines.push(r.line);
    assert.equal(r.code, 2, `${why} must exit 2, got ${r.code}`);
    assert.equal(f.calls.length, 0, `${why} must make 0 requests, made ${f.calls.length}`);
  }

  for (const line of lines) {
    assert.ok(!String(line).includes(FAKE_KEY), `a printed line carried the service key: ${line}`);
  }
  console.log(`    [AGT-740 arm B] 1 POST ${EXPECT_URL}, body {}, ${HEADER}=<this cycle>; true->0, ${LANES_FULL}->1, 500->2, bad args/no creds->2 with 0 requests; no line holds the key`);
}

function armC() {
  const src = fs.readFileSync(RUNBOOK, "utf8");
  const hits = src.split(ONE_CALL).length - 1;
  assert.equal(hits, 1, `${ONE_CALL} must appear exactly ONCE in the runbook; found ${hits}`);
  const at = src.indexOf(ONE_CALL);
  const open = src.indexOf(OPEN_ANCHOR);
  const close = src.indexOf(CLOSE_ANCHOR);
  assert.ok(open > -1 && close > -1, "the `continue` step's two anchors must both still be in the runbook");
  assert.ok(open < at && at < close,
    `the one call must sit inside the \`continue\` tail (after ${open}, before ${close}); it is at ${at}`);
  const bytes = Buffer.byteLength(src, "utf8");
  assert.equal(bytes, BYTES_AT_SHIP,
    `the runbook is ${bytes} B and the pinned ship size is ${BYTES_AT_SHIP} B -- AGT-740's step-3 rewrite is byte-neutral by construction, so a drift here is a second edit, not this one`);
  const card = fs.readFileSync(CARD, "utf8");
  assert.ok(card.includes("chain: boot-gate.js"),
    "docs/runbooks/cycle-card.md must carry `chain: boot-gate.js` -- the generated card is the only door a cycle reads");
  console.log(`    [AGT-740 arm C] the runbook names the one call once, between its anchors, at ${bytes} B (= BYTES_AT_SHIP); the card carries the gate note`);
}

async function armD() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    notRun("AGT-740 arm D (live gate)",
      "SUPABASE_URL / SUPABASE_SERVICE_KEY absent; export both inline by name from public.runner_secrets");
    return;
  }
  const base = String(url).replace(/\/+$/, "");
  const h = { apikey: key, Authorization: `Bearer ${key}` };
  const get = async q => {
    const r = await fetch(`${base}/rest/v1/${q}`, { headers: h });
    const rows = await r.json();
    return Array.isArray(rows) ? rows : [];
  };

  const settings = await get("runner_settings?id=eq.1&select=max_lanes");
  const maxLanes = settings[0]?.max_lanes;
  if (typeof maxLanes !== "number") {
    notRun("AGT-740 arm D (live gate)", `runner_settings.max_lanes did not read as a number (${JSON.stringify(settings[0])})`);
    return;
  }
  const open = await get("runner_cycles?ended_at=is.null&stamp=like.DEEPBENCH-RUNNER-AUTOMATED-*&select=id,heartbeat_at,started_at");
  const cutoff = Date.now() - LIVE_WINDOW_MS;
  const live = open.filter(r => new Date(r.heartbeat_at ?? r.started_at).getTime() > cutoff);
  if (!live.length) {
    notRun("AGT-740 arm D (live gate)",
      `no runner-stamped cycle has a heartbeat inside ${LIVE_WINDOW_MS / 60000} minutes, so there is no own-row lane to exempt`);
    return;
  }

  // Three read-only gate reads: a stranger, the live cycle itself, then the SAME stranger again.
  // The repeat is the control -- if the board moved under us the two stranger reads disagree and
  // the own-vs-stranger comparison below would be measuring the board, not the header.
  const before = await bootGate([`--cycle-id=${uuid()}`], process.env);
  const own = await bootGate([`--cycle-id=${live[0].id}`], process.env);
  const after = await bootGate([`--cycle-id=${uuid()}`], process.env);
  for (const [name, r] of [["stranger (1st)", before], ["own", own], ["stranger (2nd)", after]]) {
    if (r.code === 2) {
      notRun("AGT-740 arm D (live gate)", `the ${name} gate read could not tell: ${r.line}`);
      return;
    }
  }
  const read = r => { try { return JSON.parse(r.line); } catch { return null; } };
  const sBefore = read(before), sAfter = read(after), rOwn = read(own);
  if (!sBefore || !sAfter || !rOwn) {
    notRun("AGT-740 arm D (live gate)", "a gate read did not hand back a json line to compare");
    return;
  }
  const strangerLanes = sBefore.detail?.live_lanes;
  if (typeof strangerLanes !== "number" || strangerLanes !== sAfter.detail?.live_lanes || sBefore.reason !== sAfter.reason) {
    notRun("AGT-740 arm D (live gate)",
      `the two stranger reads differ (${JSON.stringify(sBefore.detail?.live_lanes)}/${sBefore.reason} vs ${JSON.stringify(sAfter.detail?.live_lanes)}/${sAfter.reason}) -- the board moved mid-arm`);
    return;
  }

  // THE DISCRIMINATOR. Naming the asking cycle removes exactly its own row from the lane count --
  // one lane, never zero (which would mean the header did nothing) and never two.
  assert.equal(rOwn.detail?.live_lanes, strangerLanes - 1,
    `the asking cycle must not count itself: own live_lanes ${JSON.stringify(rOwn.detail?.live_lanes)} must be the stranger's ${strangerLanes} minus 1`);
  if (strangerLanes >= maxLanes) {
    assert.equal(before.code, 1,
      `at ${strangerLanes} live lanes and max_lanes ${maxLanes} a stranger must be refused (exit 1), got ${before.code} -- ${before.line}`);
  }
  if (strangerLanes - 1 < maxLanes) {
    assert.notEqual(rOwn.reason, LANES_FULL,
      `with ${strangerLanes - 1} peer lanes under max_lanes ${maxLanes} the asking cycle must get past the lane wall; got ${own.line}`);
  }
  console.log(`    [AGT-740 arm D] live: max_lanes ${maxLanes}; stranger -> ${sBefore.reason}, live_lanes ${strangerLanes} (exit ${before.code}); own ${live[0].id} -> ${rOwn.reason}, live_lanes ${rOwn.detail?.live_lanes} (exit ${own.code})`);
}

async function run() {
  armA();
  await armB();
  armC();
  await armD();
}

export default run;

selfRun(import.meta.url, run);
