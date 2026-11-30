#!/usr/bin/env node
// DeepBench v7.0.1132 | scripts/token-reading.js | AGT-554 -- reading 0 fallback
//
// WHY (measured live 2026-11-30, the AGT-554 kickoff's own census). Of 145 cycles that ran in the
// 14 days to 2026-11-30, exactly ONE closed a measured dev/QA split (`8e27046f`). 74 wrote
// `tokens_at_open: unmeasured`: `get_session` carried no `usage` object at step 1, and the runbook
// had NO RULE for that case -- so 67 of them closed both token columns NULL and 7 improvised a
// number. Seen on this very cycle: at 90 s there was no `usage` and `context_usage.used_tokens`
// read 0; at 12 min the four `usage` fields summed 16,903,235.
//
// THE READING THE RUNBOOK USED TO LOSE. A session whose harness has not yet published a `usage`
// object, whose `context_usage.used_tokens` is 0, and which is not a chain continuation, HAS SPENT
// NOTHING BEFORE THIS CYCLE. Its reading 0 is 0 -- a measured fact, not a guess. A chain
// continuation is the other knowable case: it opens on its predecessor's reading 2. Everything
// else is `unmeasured`, and now it is `unmeasured (<reason>)` -- the reason is the whole point,
// because `unmeasured` with no cause is indistinguishable from nobody having looked
// (ARCHITECTURE.md 19v: absence fails closed, but a NAMED absence can be fixed).
//
// WHY A SCRIPT AND NOT MORE PROSE (pattern:9, pattern:10). The arithmetic was prose every cycle
// re-derived by hand, and 144 of 145 got it wrong in one direction or another. A deterministic
// mechanism serves, so no model is put in charge of it. The runbook now prints what this script
// says (steps 1 and 9).
//
// NO COLUMN, NO MIGRATION (kickoff D3). The reason lives in the cycle row's `notes` beside the
// line it explains; `est_tokens_dev` / `est_tokens_qa` stay numbers-or-NULL as they are.
//
// PURE, NO NETWORK, NO CREDENTIALS. It is handed a saved `get_session` JSON; it never calls the
// tool itself. The orchestrator owns the three readings (runbook steps 1, 7a and 9).
//
// CLI
//   node scripts/token-reading.js --open  --session=<file|none> --trigger=<t> [--predecessor-close=<n>]
//   node scripts/token-reading.js --close --r0=<n|unmeasured> --r1=<file|missed|none> --r2=<file|none>
// A <file> is a saved `get_session` JSON; `none` is a tool that did not answer; `missed` is a
// reading nobody took. Exit 0 with the answer on stdout. Exit 2, stdout EMPTY, on a missing flag,
// an unreadable/unparseable file, or an `--r0` / `--predecessor-close` that is neither a count nor
// the literal `unmeasured` -- a malformed flag is the same class of fault as an absent one, and
// answering from garbage is how the 7 improvised numbers happened.

import fs from "fs";
import { pathToFileURL } from "url";

export const USAGE_FIELDS = ["input_tokens", "output_tokens", "cache_read_tokens", "cache_write_tokens"];

// A count is a non-negative safe integer. `null`, `undefined`, NaN, a float, a negative and a
// numeric STRING are all not counts -- a token figure that arrived as text was never measured here.
export const isCount = v => Number.isSafeInteger(v) && v >= 0;

const isObject = v => v !== null && typeof v === "object";

// The nesting the runbook does not mention: a `get_session` answer may arrive wrapped, with the
// session under `ccr`. Found live on this cycle's own reading.
export function metadataOf(session) {
  if (!isObject(session)) return undefined;
  const inner = isObject(session.ccr) ? session.ccr : session;
  return inner.external_metadata;
}

// ONE READING -> {tokens, reason}. tokens is a count, or null with a named reason.
// The field spelling is the runbook's own (step 9, guarded byte-for-byte by
// ses-423b-stall-signal.test.mjs): cache_read_tokens / cache_write_tokens, NOT the
// cache_read_input_tokens / cache_creation_input_tokens spelling the API docs use.
export function readingOf(session) {
  if (!isObject(session)) return { tokens: null, reason: "tool-unavailable" };
  const m = metadataOf(session);
  const usage = isObject(m) ? m.usage : undefined;
  if (!isObject(usage)) return { tokens: null, reason: "no-usage-object" };
  if (!USAGE_FIELDS.every(f => isCount(usage[f]))) return { tokens: null, reason: "usage-field-missing" };
  return { tokens: USAGE_FIELDS.reduce((sum, f) => sum + usage[f], 0), reason: null };
}

// READING 0 -> {tokens, basis, reason}, first match wins. The ORDER is the rule: a chain's
// predecessor reading beats the fresh-session 0, because a continuation has already spent its
// predecessor's tokens in the same session counter (kickoff D2).
export function openReading({ session, trigger, predecessorClose } = {}) {
  const direct = readingOf(session);
  if (isCount(direct.tokens)) return { tokens: direct.tokens, basis: "get_session", reason: null };

  if (String(trigger ?? "").startsWith("chained")) {
    return isCount(predecessorClose)
      ? { tokens: predecessorClose, basis: "predecessor-close", reason: null }
      : { tokens: null, basis: null, reason: "no-predecessor-reading" };
  }

  // A fresh session: the harness has published no `usage` yet AND its own context counter says
  // nothing has been spent. All this cycle can spend is its own, so it opens at 0 (kickoff D1).
  if (direct.reason === "no-usage-object") {
    const ctx = metadataOf(session)?.context_usage;
    if (isObject(ctx) && ctx.used_tokens === 0) return { tokens: 0, basis: "fresh-session", reason: null };
  }

  return { tokens: null, basis: null, reason: direct.reason };
}

// The `notes` line step 1 writes.
export function openLine(o) {
  return isCount(o?.tokens)
    ? `tokens_at_open: ${o.tokens} (basis ${o.basis})`
    : `tokens_at_open: unmeasured (${o?.reason ?? "unmeasured"})`;
}

const READING_NAMES = ["reading 0", "reading 1", "reading 2"];

// THE SPLIT. dev = reading 1 - reading 0, qa = reading 2 - reading 1 -- DELTAS, never a session
// total, because the counter is SESSION-cumulative and a chain runs many cycles in one
// (`v7.0.532`). A missed reading 1 charges the whole growth to dev and 0 to qa rather than NULLing
// both columns (`AGT-321`): the day wall can then read `spent`, which is the stronger fact.
export function split({ r0, r1, r2 } = {}) {
  const readings = [r0, r1, r2];
  const tokens = readings.map(r => (isCount(r?.tokens) ? r.tokens : null));
  const [t0, t1, t2] = tokens;
  const known = tokens.map(t => t !== null);

  if (known[0] && known[1] && known[2] && t0 <= t1 && t1 <= t2) {
    return { dev: t1 - t0, qa: t2 - t1, split: "measured" };
  }

  if (known[0] && !known[1] && known[2] && t0 <= t2) {
    return { dev: t2 - t0, qa: 0, split: "unmeasured (reading 1 missed)" };
  }

  const dev = known[0] && known[1] && t0 <= t1 ? t1 - t0 : null;
  const qa = known[1] && known[2] && t1 <= t2 ? t2 - t1 : null;
  const missing = readings
    .map((r, i) => (known[i] ? null : `${READING_NAMES[i]} ${r?.reason ?? "unmeasured"}`))
    .filter(Boolean);
  const why = missing.length ? missing.join("; ") : "counter-went-backwards";
  return { dev, qa, split: `unavailable (${why})` };
}

// The three lines step 9 writes: two column values and the `notes` basis line.
export function closeLines(s) {
  return [
    `est_tokens_dev: ${isCount(s?.dev) ? s.dev : "NULL"}`,
    `est_tokens_qa: ${isCount(s?.qa) ? s.qa : "NULL"}`,
    `tokens_basis: get_session; tokens_split: ${s?.split}`,
  ];
}

// --- CLI ----------------------------------------------------------------------------------------

export function arg(argv, name) {
  const prefix = `--${name}=`;
  const hit = argv.find(a => a.startsWith(prefix));
  return hit === undefined ? undefined : hit.slice(prefix.length);
}

class BadFlag extends Error {}

function sessionFrom(value, flag) {
  if (value === undefined) throw new BadFlag(`--${flag}=<file|none> is required`);
  if (value === "none") return null;                      // the tool did not answer
  let raw;
  try {
    raw = fs.readFileSync(value, "utf8");
  } catch (e) {
    throw new BadFlag(`--${flag}: cannot read ${value} (${e.code ?? e.message})`);
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new BadFlag(`--${flag}: ${value} is not JSON (${e.message})`);
  }
}

function readingFrom(value, flag) {
  if (value === undefined) throw new BadFlag(`--${flag}=<file|missed|none> is required`);
  if (value === "missed") return { tokens: null, reason: "missed" };
  return readingOf(sessionFrom(value, flag));
}

function countFrom(value, flag) {
  if (value === undefined) throw new BadFlag(`--${flag}=<n|unmeasured> is required`);
  if (value === "unmeasured") return { tokens: null, reason: null };
  const n = Number(value);
  if (!isCount(n)) throw new BadFlag(`--${flag}: "${value}" is not a count (non-negative integer) or "unmeasured"`);
  return { tokens: n, reason: null };
}

export function main(argv) {
  const open = argv.includes("--open");
  const close = argv.includes("--close");
  try {
    if (open === close) throw new BadFlag("exactly one of --open / --close is required");
    if (open) {
      const trigger = arg(argv, "trigger");
      if (trigger === undefined) throw new BadFlag("--trigger=<t> is required");
      const session = sessionFrom(arg(argv, "session"), "session");
      const pc = arg(argv, "predecessor-close");
      const predecessorClose = pc === undefined ? undefined : countFrom(pc, "predecessor-close").tokens;
      return { code: 0, out: openLine(openReading({ session, trigger, predecessorClose })) };
    }
    const r0 = countFrom(arg(argv, "r0"), "r0");
    const r1 = readingFrom(arg(argv, "r1"), "r1");
    const r2 = readingFrom(arg(argv, "r2"), "r2");
    return { code: 0, out: closeLines(split({ r0, r1, r2 })).join("\n") };
  } catch (e) {
    if (e instanceof BadFlag) return { code: 2, out: "", err: `token-reading: ${e.message}` };
    throw e;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { code, out, err } = main(process.argv.slice(2));
  if (out) console.log(out);
  if (err) console.error(err);
  process.exit(code);
}
