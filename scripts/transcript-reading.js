#!/usr/bin/env node
// DeepBench v7.0.1157 | scripts/transcript-reading.js | AGT-461 -- `--write=<cycle id>` PATCHes the two token columns of that cycle's own row, so the number the script measured is the number stored instead of one a session re-typed out of this script's print. A measured window overwrites a typed one (kickoff D5); nothing measured writes nothing.
// DeepBench v7.0.1141 | scripts/transcript-reading.js | AGT-828 -- a cycle's token spend read from
// the harness's own transcripts, so `est_tokens_dev` / `est_tokens_qa` carry a number instead of a
// NULL the day token wall has to fail closed on.
//
// WHY (measured live 2026-11-30). 12 of the 12 cycles that ran today closed with both token columns
// NULL, because step 9's only instrument was `get_session`, and this container publishes no `usage`
// object for most sessions (`AGT-554` counted 74 of 145 cycles opening `unmeasured`). The same
// container keeps EVERY model call's own `usage` in the session transcript it is already writing --
// 519 assistant records over 391 message ids in this session alone. That is the reading: it is
// local, it is per-call, and it is timestamped, so a cycle's own window can be cut out of it.
//
// A WINDOW, NOT A SESSION TOTAL. `get_session` could only ever answer "how much has this SESSION
// spent", which is why step 9 subtracts readings. A transcript is per call, so a cycle's row takes
// the calls that fall in ITS window -- `--from` its start (or its chain predecessor's `ended_at`),
// `--to` its `ended_at` -- and a chained continuation never re-charges its predecessor's spend
// (kickoff D1).
//
// EACH MESSAGE ONCE. The harness writes one assistant record per streamed block, so a single model
// call appears on many lines under ONE `message.id`. Merging by id (last wins) is what makes the
// number a spend rather than a multiple of it: on this ticket's own fixture the ids collapse 4
// records to 3 calls, 850 tokens to 480.
//
// MAIN AND SUB-AGENTS TOGETHER. `findTranscripts()` already returns this session's main transcript
// and every sub-agent's, and the Builder's spend is a sub-agent's spend, so all of them are merged
// into one Map before the window is cut.
//
// ABSENCE IS NULL, NEVER 0 (ARCHITECTURE.md 19v, kickoff D2). No calls in the window, no session
// id, no transcript: both columns NULL and the split NAMES what was missing. A 0 here would read as
// "measured, free" and hand the day wall a free day, which is the defect `AGT-321` closed.
//
// NO MODEL CALL, NO NETWORK. It reads files and prints three lines.
// Exit 0 with the three lines; exit 2, stdout empty, on a missing `--from` or a time `Date.parse`
// refuses -- a caller pipes stdout straight into `notes`, so a half-answer must never reach it.

import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { findTranscripts } from "./lib/turn-timings.mjs";

// The Anthropic usage object's own four spellings. ALL FOUR OR THE RECORD IS SKIPPED: a partial sum
// would silently drop the largest term (`AGT-554` measured 16,377,492 of 16,903,235 in the cache
// field alone), so an unknown spelling is not a call we can read.
export const USAGE_FIELDS = ["input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"];

export const NO_CALLS = "unavailable (no-calls-in-window)";
export const NO_SESSION_ID = "unavailable (no-session-id)";
export const NO_TRANSCRIPT = "unavailable (no-transcript)";
export const MEASURED = "measured";
export const UNMEASURED = "unmeasured (reading 1 missed)";

// A count: a non-negative safe integer. `true`, "12", -1 and 1e21 are not counts.
const isCount = v => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

const empty = split => ({ dev: null, qa: null, calls: 0, split });

// Pure. One transcript's text in, one entry per readable model call out: {id, ms, tokens}.
// Any line that is not a complete assistant record with an id, a parseable timestamp and all four
// usage counts is skipped -- the live transcript's last line is routinely half-written.
export function callsOf(text) {
  const out = [];
  for (const line of String(text ?? "").split("\n")) {
    if (!line.trim()) continue;
    let rec = null;
    try { rec = JSON.parse(line); } catch { continue; }
    if (!rec || typeof rec !== "object" || rec.type !== "assistant") continue;
    const message = rec.message;
    if (!message || typeof message !== "object") continue;
    if (typeof message.id !== "string" || message.id === "") continue;
    const ms = Date.parse(rec.timestamp);
    if (!Number.isFinite(ms)) continue;
    const usage = message.usage;
    if (!usage || typeof usage !== "object") continue;
    if (!USAGE_FIELDS.every(f => isCount(usage[f]))) continue;
    out.push({ id: message.id, ms, tokens: USAGE_FIELDS.reduce((sum, f) => sum + usage[f], 0) });
  }
  return out;
}

// Pure. Every text's calls, merged by message id (last wins), cut to [fromMs, toMs), split at midMs.
export function windowSpend(texts, { fromMs = -Infinity, midMs, toMs = Infinity } = {}) {
  const byId = new Map();
  for (const text of Array.isArray(texts) ? texts : [texts]) {
    for (const call of callsOf(text)) byId.set(call.id, call);
  }
  const kept = [...byId.values()].filter(c => fromMs <= c.ms && c.ms < toMs);
  if (!kept.length) return empty(NO_CALLS);
  const total = kept.reduce((sum, c) => sum + c.tokens, 0);
  if (Number.isFinite(midMs) && fromMs <= midMs && midMs < toMs) {
    const dev = kept.filter(c => c.ms < midMs).reduce((sum, c) => sum + c.tokens, 0);
    return { dev, qa: total - dev, calls: kept.length, split: MEASURED };
  }
  // No reading 1: the window's spend IS known even though its split is not, so dev takes it all and
  // qa is a true 0 (`AGT-321`: NULLing a known spend hands the day wall a free day).
  return { dev: total, qa: 0, calls: kept.length, split: UNMEASURED };
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// AGT-461: the reading WRITES ITSELF onto the cycle row. Before this the three lines above were
// printed and a session re-typed them into step 9's close UPDATE by hand -- 8 of 8 building cycles
// since 2026-12-01 carried a pasted number, and a paste is a place a measurement can be mistyped,
// rounded or skipped.
//
// A NULL IS NEVER WRITTEN OVER A NUMBER, AND A 0 IS NEVER INVENTED (AGT-321). `r.dev === null` means
// the window held no readable call, so there is nothing to store and NO request is made: a typed
// `get_session` delta survives exactly where no transcript exists, which is the only case the two
// instruments disagree about. Everywhere else both measure the same spend and this one is a
// script's rather than a paste.
//
// TWO COLUMNS OF ONE ROW THE CALLER ALREADY OWNS, and no trigger fires on either of them
// (`runner_cycles` triggers: INSERT, UPDATE OF last_step/outcome, UPDATE OF notes). The response is
// read back as a one-element array: PostgREST answers 2xx with `[]` for an id that matches nothing,
// so "no such cycle" is a distinct, named outcome and not a silent success.
export async function writeCycle(cycleId, r, env = process.env, doFetch = fetch) {
  const none = why => ({ code: why === null ? 0 : 1, line: `written: none${why === null ? " (not measured)" : ` (${why})`}` });
  try {
    if (r?.dev === null) return none(null);
    const url = String(env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
    const key = String(env.SUPABASE_SERVICE_KEY ?? "").trim();
    if (!url || !key) return none("no credentials");
    const res = await doFetch(`${url}/rest/v1/runner_cycles?id=eq.${cycleId}`, {
      method: "PATCH",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json",
        Prefer: "return=representation" },
      body: JSON.stringify({ est_tokens_dev: r.dev, est_tokens_qa: r.qa }),
    });
    if (!res || !res.ok) return none(`HTTP ${res?.status}`);
    const body = await res.json().catch(() => null);
    if (!Array.isArray(body) || body.length !== 1) return none("no such cycle");
    return { code: 0, line: `written: runner_cycles ${cycleId}` };
  } catch (e) {
    return none(String(e?.message ?? e));
  }
}

// Pure. The three lines step 9 writes.
export function closeLines(r) {
  const n = v => (v === null || v === undefined ? "NULL" : String(v));
  return [
    `est_tokens_dev: ${n(r.dev)}`,
    `est_tokens_qa: ${n(r.qa)}`,
    `tokens_basis: transcript; tokens_split: ${r.split}; calls: ${r.calls}`,
  ];
}

function arg(name, argv = process.argv) {
  const hit = argv.find(a => a.startsWith(`--${name}=`));
  return hit === undefined ? undefined : hit.slice(name.length + 3);
}

async function main() {
  // Nothing has been printed yet when this fires, so stdout stays empty on exit 2.
  const refuse = why => { process.stderr.write(`transcript-reading: ${why}\n`); process.exitCode = 2; };
  const from = arg("from");
  if (from === undefined) {
    return refuse("--from=<start|ISO> is required -- a window with no lower bound must say `start` out loud");
  }
  let fromMs = -Infinity;
  if (from !== "start") {
    fromMs = Date.parse(from);
    if (!Number.isFinite(fromMs)) return refuse(`--from=${from} is not a time Date.parse understands`);
  }
  let midMs;
  const mid = arg("mid");
  if (mid !== undefined) {
    midMs = Date.parse(mid);
    if (!Number.isFinite(midMs)) return refuse(`--mid=${mid} is not a time Date.parse understands`);
  }
  let toMs = Date.now();
  const to = arg("to");
  if (to !== undefined) {
    toMs = Date.parse(to);
    if (!Number.isFinite(toMs)) return refuse(`--to=${to} is not a time Date.parse understands`);
  }
  // AGT-461. Validated BEFORE a single line is printed, same as a bad time: a caller that mistyped
  // the cycle id must not get the three lines and a silent no-write, because the three lines are
  // exactly what it would then paste by hand.
  const write = arg("write");
  if (write !== undefined && !UUID.test(write)) {
    return refuse(`--write=${write} is not a cycle uuid -- the row to charge must be named exactly`);
  }
  const print = async r => {
    process.stdout.write(closeLines(r).join("\n") + "\n");
    if (write === undefined) return;
    const w = await writeCycle(write, r);
    process.stdout.write(w.line + "\n");
    process.exitCode = w.code;
  };
  const sessionId = String(process.env.CLAUDE_CODE_SESSION_ID ?? "").trim();
  if (!sessionId) return await print(empty(NO_SESSION_ID));
  const files = findTranscripts(sessionId, process.env);
  if (!files.length) return await print(empty(NO_TRANSCRIPT));
  const texts = files.map(f => { try { return fs.readFileSync(f.file, "utf8"); } catch { return ""; } });
  return await print(windowSpend(texts, { fromMs, midMs, toMs }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
