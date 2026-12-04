#!/usr/bin/env node
// DeepBench v7.0.1157 | scripts/session-cost.js | AGT-461 -- one row per SESSION: what it cost.
//
// WHY (measured live 2026-12-04). `to_regclass('public.session_costs')` was NULL and no table in
// `public` held one row per session with its tickets, its turns, its active minutes and its token
// total. `public.routine_turn_timings` (AGT-317) is keyed (session_id, transcript) and carries
// `output_tokens` only -- no input and no cache tokens, which ARE the spend (this session measured
// 147,266,689 cache-read of 149,995,626 total). So an attended session's cost was invisible, and
// the lean-lane comparison the 2026-10-08/09 review asked for could not be read at all.
//
// ONE ROW PER SESSION, NOT PER TRANSCRIPT (kickoff D2). A session is many transcripts (its main one
// and every sub-agent's) and may carry several tickets across several cycles; `routine_turn_timings`
// REPLACES its `cycle_id` on each sweep, so it cannot hold that. The upsert here is keyed on
// `session_id` alone and MERGES: `mergeRow()` unions the tickets it is given with the tickets the
// row already holds, and a `routine` lane never falls back to `attended`.
//
// EVERYTHING IS REUSED, NOTHING IS RE-DERIVED. `windowSpend()` (AGT-828) counts each model call once
// by merging streamed blocks under one `message.id`; `measureTranscript()` (AGT-317) counts the
// turns and names the model; `findTranscripts()` finds this session's files. This file adds only
// what no existing reader measures: active minutes, the context window's first and peak size, and
// how many of the SQL tool calls were bookkeeping.
//
// TELEMETRY NEVER BLOCKS THE PATH IT MEASURES (ARCHITECTURE.md §19k, pattern:105). Every body is
// inside one try/catch, `recordSessionCost()` never throws, and the CLI ALWAYS exits 0 -- a session
// whose cost could not be recorded still closed, and an exit code here would turn a measurement
// into an outage. The two callers (`scripts/agent-log.js`, `scripts/close-session.js`) write one
// stderr line and carry on.
//
// ABSENCE IS NOT ZERO. No transcript, no session id, no credentials: no request is made at all and
// the reason says which it was. A row of zeroes would read as "measured, free", the defect AGT-321
// closed on the token columns.
//
// NO MODEL CALL. It reads files and makes at most three PostgREST requests with the service key.

import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { windowSpend } from "./transcript-reading.js";
import { findTranscripts, measureTranscript } from "./lib/turn-timings.mjs";

// A gap longer than this between two records is the session sitting idle, not a model at work: the
// window a human walked away from must not be billed as active time. Declared, not fitted
// (pattern:18) -- five minutes is longer than any single model turn this platform has measured
// (`turn-timings.mjs` IDLE_TURN_MS notes the longest generating turn at 427 s).
export const ACTIVE_GAP_MS = 300000;
// The two Supabase tool names whose calls are database work, matched at the END of the name so the
// `mcp__Supabase__` prefix this harness adds is not restated here.
export const SQL_TOOL = /(execute_sql|apply_migration)$/;
// A SQL call that is the runner's own bookkeeping rather than product work: the cycle row, the usage
// readings, a claim, a counter. The share of SQL that is bookkeeping is a cost measure, which is why
// it is counted rather than just the total.
export const BOOKKEEPING = /runner_cycles|runner_usage_readings|claimed_by|_counter/;
// A backlog id. Anything a caller passes that is not one is dropped rather than stored: `tickets` is
// read by the efficiency job as a denominator, and a free-text string there is a silent miscount.
export const TICKET = /^[A-Z]+(-[A-Z]+)?-\d+[a-z]?$/;

// A RECORD is a line that parses as JSON, is an assistant or user record, and carries a timestamp
// `Date.parse` reads. Any other line is skipped -- a LIVE transcript's last line is routinely
// half-written, and this script runs while the session it measures is still open.
function records(text) {
  const out = [];
  for (const line of String(text ?? "").split("\n")) {
    if (!line.trim()) continue;
    let rec = null;
    try { rec = JSON.parse(line); } catch { continue; }
    if (!rec || typeof rec !== "object") continue;
    if (rec.type !== "assistant" && rec.type !== "user") continue;
    const ms = Date.parse(rec.timestamp);
    if (!Number.isFinite(ms)) continue;
    out.push({ rec, ms });
  }
  return out;
}

const num = v => (typeof v === "number" && Number.isFinite(v) ? v : 0);

// Pure. One session's transcripts in, one row's numbers out. Null when the spend or the turns could
// not be read at all -- never a half-row, because a half-row is indistinguishable from a cheap one.
export function measureSession(main, subs = []) {
  const texts = [main, ...(Array.isArray(subs) ? subs : [subs])];
  const s = windowSpend(texts, {});
  const t = measureTranscript(main);
  if (s.dev === null || !t) return null;

  const times = [];
  for (const text of texts) for (const { ms } of records(text)) times.push(ms);
  times.sort((a, b) => a - b);
  let activeMs = 0;
  for (let i = 1; i < times.length; i += 1) {
    const gap = times[i] - times[i - 1];
    if (gap <= ACTIVE_GAP_MS) activeMs += gap;
  }

  let contextFirst = null, contextPeak = null;
  const seen = new Set();
  let sqlCalls = 0, bookkeeping = 0;
  for (const { rec } of records(main)) {
    if (rec.type !== "assistant") continue;
    const message = rec.message ?? {};
    const usage = message.usage;
    if (usage && typeof usage === "object") {
      const context = num(usage.input_tokens) + num(usage.cache_read_input_tokens) + num(usage.cache_creation_input_tokens);
      if (contextFirst === null) contextFirst = context;
      if (contextPeak === null || context > contextPeak) contextPeak = context;
    }
    for (const block of Array.isArray(message.content) ? message.content : []) {
      if (!block || block.type !== "tool_use") continue;
      if (typeof block.name !== "string" || !SQL_TOOL.test(block.name)) continue;
      // The harness writes one record per streamed block, so the SAME tool_use id appears twice.
      // Counting records rather than ids is how a measure of database work doubles itself.
      const id = String(block.id ?? "");
      if (seen.has(id)) continue;
      seen.add(id);
      sqlCalls += 1;
      if (BOOKKEEPING.test(JSON.stringify(block.input ?? ""))) bookkeeping += 1;
    }
  }

  return {
    model: t.model,
    first_at: new Date(times[0]).toISOString(),
    last_at: new Date(times[times.length - 1]).toISOString(),
    turns: t.turns,
    active_minutes: Math.round(activeMs / 600) / 100,
    calls: s.calls,
    tokens_total: s.dev + s.qa,
    context_first: contextFirst,
    context_peak: contextPeak,
    sql_calls: sqlCalls,
    bookkeeping_sql_calls: bookkeeping,
  };
}

// Pure. The row to upsert, merged with the row already stored. TWO MERGES, both load-bearing: the
// tickets UNION (a session that built AGT-1 and then AGT-2 owes both, and the second call must not
// erase the first), and the lane RATCHET (`routine` never falls back to `attended`, because a
// routine session that later runs a nameless hook would otherwise re-label its own lane).
export function mergeRow(existing, measured, { sessionId, name, tickets = [], trigger } = {}) {
  const keep = v => typeof v === "string" && TICKET.test(v);
  const merged = [...new Set([...(existing?.tickets ?? []), ...tickets].filter(keep))].sort();
  const lane = existing?.lane === "routine" || (trigger && trigger !== "supervised") ? "routine" : "attended";
  const row = { session_id: sessionId, ...measured, tickets: merged, lane };
  // Only when it is truthy: a later nameless call (agent-log.js passes no name) must never blank a
  // name an earlier close-session.js call already stored.
  if (name) row.session_name = name;
  return row;
}

// This session's transcripts, read from disk. Null when there is no session id or no main file.
export function readSession(env = process.env, fsImpl = fs) {
  const sessionId = String(env.CLAUDE_CODE_SESSION_ID ?? "").trim();
  if (!sessionId) return null;
  const files = findTranscripts(sessionId, env, fsImpl);
  const mainFile = files.find(f => f.kind === "main");
  if (!mainFile) return null;
  const text = f => { try { return fsImpl.readFileSync(f.file, "utf8"); } catch { return ""; } };
  return { sessionId, main: text(mainFile), subs: files.filter(f => f !== mainFile).map(text) };
}

// Measure this session and upsert its one row. Never throws; returns {ok, reason}.
export async function recordSessionCost({
  cycle, name, tickets = [], env = process.env, doFetch = fetch, read = readSession, now = () => new Date(),
} = {}) {
  try {
    const s = read(env);
    const m = s ? measureSession(s.main, s.subs) : null;
    if (!m) return { ok: false, reason: "no transcript" };
    const url = String(env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
    const key = String(env.SUPABASE_SERVICE_KEY ?? "").trim();
    if (!url || !key) return { ok: false, reason: "no credentials" };
    const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
    const first = async (res) => {
      if (!res || !res.ok) return null;
      const body = await res.json().catch(() => null);
      return Array.isArray(body) && body.length ? body[0] : null;
    };
    const existing = await first(await doFetch(
      `${url}/rest/v1/session_costs?session_id=eq.${s.sessionId}&select=lane,tickets`, { headers }));
    // The cycle row is what names the lane and the ticket for a routine session: the caller passes
    // the cycle id it already owns rather than this script guessing from a time overlap (four lanes
    // run at once, so a window names several cycles -- the harvest measured 41 of 176).
    const C = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(cycle ?? ""))
      ? await first(await doFetch(`${url}/rest/v1/runner_cycles?id=eq.${cycle}&select=trigger,item_id`, { headers }))
      : null;
    const row = {
      ...mergeRow(existing, m, { sessionId: s.sessionId, name, tickets: [...tickets, C?.item_id], trigger: C?.trigger }),
      recorded_at: now().toISOString(),
    };
    const res = await doFetch(`${url}/rest/v1/session_costs?on_conflict=session_id`, {
      method: "POST",
      headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify([row]),
    });
    if (!res || !res.ok) return { ok: false, reason: `HTTP ${res?.status}` };
    return { ok: true, reason: null };
  } catch (e) {
    return { ok: false, reason: String(e?.message ?? e) };
  }
}

function arg(name, argv = process.argv) {
  const hit = argv.find(a => a.startsWith(`--${name}=`));
  return hit === undefined ? undefined : hit.slice(name.length + 3);
}

async function main() {
  const tickets = String(arg("ticket") ?? "").split(",").map(t => t.trim()).filter(Boolean);
  const r = await recordSessionCost({ cycle: arg("cycle"), name: arg("name"), tickets });
  process.stdout.write(`session-cost: ${r.ok ? "recorded" : `not recorded -- ${r.reason}`}\n`);
  // ALWAYS 0. See the header: this is telemetry, and a non-zero exit here would make a measurement
  // able to fail the close it is measuring.
  process.exitCode = 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
