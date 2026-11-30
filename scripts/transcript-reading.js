#!/usr/bin/env node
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

function main() {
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
  const print = r => process.stdout.write(closeLines(r).join("\n") + "\n");
  const sessionId = String(process.env.CLAUDE_CODE_SESSION_ID ?? "").trim();
  if (!sessionId) return print(empty(NO_SESSION_ID));
  const files = findTranscripts(sessionId, process.env);
  if (!files.length) return print(empty(NO_TRANSCRIPT));
  const texts = files.map(f => { try { return fs.readFileSync(f.file, "utf8"); } catch { return ""; } });
  return print(windowSpend(texts, { fromMs, midMs, toMs }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main();
}
