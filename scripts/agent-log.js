#!/usr/bin/env node
// DeepBench v7.0.1190 | scripts/agent-log.js | AGT-329 -- when the caller gave no token flags, the
// four counts are READ from this session's own sub-agent transcript instead of stored NULL, and the
// transcript they came from is named in span_id. Exactly one unclaimed run of the capability or
// nothing: the stdout line and every exit code are unchanged, and the new line is stderr only.
// DeepBench v7.0.1157 | scripts/agent-log.js | AGT-461 -- after the turn-timings sweep, records this SESSION's cost into public.session_costs (scripts/session-cost.js). Best-effort and stderr only: the printed line and every exit code are unchanged.
// DeepBench v7.0.1038 | scripts/agent-log.js | AGT-317 -- after its own row and its citations land, sweeps this session's model-turn timings into public.routine_turn_timings (scripts/lib/turn-timings.mjs sweep()). Best-effort and stderr only: the printed line and every exit code are unchanged.
// DeepBench v7.0.881 | scripts/agent-log.js | AGT-502 -- --cache-creation-tokens / --cache-read-tokens: the two flags whose absence from parseArgs() made every caller sum three differently-priced input quantities into --input-tokens. All-or-nothing as a pair with each other, independent of input/output, absent = NULL not 0 (SES-423).
// DeepBench v7.0.538 | scripts/agent-log.js | SES-424 slice 6 -- the parser and the citation writer MOVED
// OUT to lib/pattern-citations.js, unchanged, so the EXECUTOR's writer (lib/activity-log.js) calls the same
// two functions instead of a second copy of them. Nothing this script does changed: same flags, same printed
// lines, same exit codes, same refusal text. parsePatternsApplied is RE-EXPORTED from this path because
// tests/regression/ses-424e-patterns-cited.test.mjs imports it from here and grades the real parser.
// DeepBench v7.0.537 | scripts/agent-log.js | SES-331, SES-424 slice 5 -- the other half of the one path: a session
// that ran a governance agent itself writes the ai_activity_log row the executor would have written.
//
// WHY THIS EXISTS. scripts/agent-prompt.js makes a session's prompt the executor's prompt. This
// makes the session's RUN visible to the platform's own audit. Without it, running the governance
// agents on subscription tokens would silently empty the AI Audit of exactly the calls the Selfbuild
// project makes most -- which is not a saving, it is unmeasured spend. `.claude/rules/
// capability-logging.md` says every Layer-3 execution logs, no exceptions; a session is not an
// exception, it is a different runner.
//
// IT WRITES THROUGH logActivity(), NEVER A HAND-ROLLED POST. That function is the single
// choke point every server-side row goes through (AA-190), and going around it is how the nine
// bespoke payload shapes it replaced came to exist. SES-331's one change to it is that it now
// RETURNS the write promise, so this script can await the write and exit 2 on a real failure --
// see that file's header.
//
// call_source = 'session'. MEASURED, not assumed (2026-09-09, the whole log): null 30,351 / ui 4,110
// / regression 1,055 / script 19 / session-test 6. None of the four means "a session ran the agent":
// `script` is the inferred catch-all for any non-browser caller, `regression` is the suite driver,
// `session-test` is a Category L test. These rows carry real tokens and NO API dollars, and that
// distinction has to survive into the data. Added to lib/request-context.js's allowlist -- the only
// gate the value passes, since ai_activity_log has no CHECK constraint on the column.
//
// cost_usd IS NULL, NOT 0 (SES-383). The two are different assertions and the difference is the
// whole ticket: NULL means "not billable -- do not price this row, and do not count it", while 0
// would mean "billable and it happened to be free". A session turn runs on John's subscription, so
// no API dollar exists to record. NULL is also what makes the §19v dollar wall ONE number: the wall
// sums cost_usd over the whole table with no call_source filter, and NULL adds nothing -- so a
// non-billable row is excluded by its own value rather than by a filter someone has to remember to
// keep in step. Passing `costUsd: null` explicitly is required: lib/activity-log.js defaults it to
// `undefined`, which means "price it from my tokens" and is exactly the behaviour being fixed.
//
// AN OMITTED TOKEN PAIR IS "UNMEASURED", AND IT MUST STILL WRITE (SES-423). Until v7.0.530 this
// script refused an absent --input-tokens/--output-tokens outright -- parseCount() rejected
// `undefined` and parseArgs() called it unconditionally -- so a run nobody could measure exited 2
// and wrote NOTHING. The header below used to justify that refusal as "the DB's own CHECK
// constraint", which was FALSE, and re-read from pg_constraint this session rather than recalled:
//
//   ai_activity_log_tokens_nonneg_chk
//     CHECK ((COALESCE(input_tokens,0) >= 0) AND (COALESCE(output_tokens,0) >= 0)
//            AND (COALESCE(cache_creation_input_tokens,0) >= 0)
//            AND (COALESCE(cache_read_input_tokens,0) >= 0)) NOT VALID
//
// COALESCE means NULL PASSES BY CONSTRUCTION. Both columns are `is_nullable = YES`, 16,502 of
// 44,033 existing rows already hold a NULL input_tokens, and lib/activity-log.js:90-91 defaults
// both to null. The constraint bars a NEGATIVE count; it never required a count to exist. One
// validator, invented here and attributed to the database, was the whole blocker -- measured
// 2026-09-19: 11 runner cycles since 2026-09-18 18:00Z, 0 agent-turn rows for designer/builder/
// devmanager in that window, 33 mandatory rows unwritten.
//
// THE SHAPE IS scripts/rank-backlog.js's usageFromArgs() (SES-386), PORTED, NOT REINVENTED, and
// for that file's stated reason: "an unreported pair still stores NULL, never 0". The three cases
// are distinct on purpose and collapsing any two throws away a fact:
//   both absent            -> both NULL. UNMEASURED. It is not zero -- a stored 0 asserts the run
//                             was free, which is the SES-147 / SES-383 distinction this project
//                             has already paid for twice.
//   either malformed       -> exit 2, unchanged message. A bad number is a driver error, still.
//   exactly one present    -> exit 2 naming the missing half. A half-measured pair is not a
//                             measurement: storing one side and NULLing the other would read back
//                             as a turn that consumed input and produced nothing.
//
// --cycle GOES TO visitor_id, ON PURPOSE, and an editor must not "promote" it into call_facts.
// call_facts is the base of the §19k runtime signature; a per-cycle uuid there would make every row's
// signature distinct -- the measured LOG-91 failure, 720 -> 24,826 distinct signatures. visitor_id is
// LOG-130's slot for exactly this: the self-declared identity a non-browser caller has no other way
// to fill, a plumbing column, never a criteria key.
//
// THE PATTERNS A TURN APPLIED ARE A ROW, NOT A SENTENCE (SES-424 slice 5). The three governance
// agents now answer with `patterns_applied` -- the decision criteria they leaned on this turn, by
// number -- and a number that lives only inside an answer's JSON is unqueryable the moment the
// answer scrolls past. `--patterns-applied=<csv>` writes one `public.decision_pattern_citations`
// row per (this run's ai_activity_log id, pattern_no), so "which criteria does the staff actually
// decide by, and which has nobody cited in a month" is a query over measured rows.
//
// FK, NOT VALIDATION-BY-LIST. `pattern_no` references `public.decision_patterns(pattern_no)`, the
// same table scripts/render-role-patterns.js renders the agents' Knowledge rows from, so an invented
// number is refused by the database rather than by a copy of the library kept here (pattern:2 --
// the hardcoded list is the thing to remove, not to maintain). The refusal exits 2 AND NAMES THE
// STANDING LOG ROW: the audit row is already written and stays written, because a mandatory row
// dropped to punish a bad citation is the SES-423 defect wearing new clothes.
//
// THE CITATIONS ARE CASCADE-DELETED with their log row (`on delete cascade`), so the pair can never
// read as a citation with no turn behind it.
//
// THREE PRICES ARE NOT ONE NUMBER (AGT-502). `usage` on an Anthropic envelope reports FOUR token
// quantities, and three of them are inputs priced differently -- a cache read bills about 0.1x an
// uncached input token, a cache write about 1.25x. Summing them into --input-tokens stores a figure
// that cannot be priced from and reads back as a single enormous call: measured live, ai_activity_log
// row 72661 (2026-10-16, a model-assignment trial) holds input_tokens 6,885,415 with BOTH cache
// columns NULL, and row 64526 repeats it. lib/activity-log.js has accepted and priced all four
// columns since HAR-02a; the only thing missing was a way to say so from a command line, because
// parseArgs() ends in a `default:` that refuses an unrecognized flag. Hence the two flags below.
//
// USAGE
//   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scripts/agent-log.js \
//     --agent=owen --capability=bench-report-card --model=claude-opus-5 \
//     --ai-type=bench-report-card --feature=bench-report-card:report-card-intent:depth0 \
//     --input-tokens=8123 --output-tokens=642 --latency-ms=19400 --cycle=<runner_cycles.id>
//
//   ...and the same command with NO token flags at all, for a turn whose usage the caller could
//   not observe. It writes the row with input_tokens/output_tokens NULL. That is the supported
//   path, not a degraded one: a mandatory row that says "unmeasured" is worth strictly more than
//   no row at all, and an invented 0 would be worth less than either.
//
// FLAGS (all required unless marked optional)
//   --agent=<agents.id>        who ran
//   --capability=<slug>        what was run; also the tenant-visible half of the audit
//   --model=<id>               THE MODEL THAT ACTUALLY SERVED THE SUB-AGENT. For a session run that
//                              is the session's own model, which is deliberately NOT validated
//                              against shared/models.js -- that file is the canonical list for calls
//                              the PLATFORM makes through the Anthropic API, a different question.
//   --ai-type=<slug>           must be a real SERVICE_CATALOG slug (shared/ai-patterns.js). Not
//                              negotiable and not inventable here: the audit's By-Service view reads
//                              this. Most capabilities' ai_type IS their capability_slug.
//   --feature=<text>           the platform's own `capability:intent:depthN` shape for an agent turn
//   --input-tokens / --output-tokens   optional, BUT ALL-OR-NOTHING. Give both as non-negative
//                              integers, or give neither and the row records NULL = "unmeasured".
//                              One without the other is refused. The non-negative bar IS the DB's
//                              CHECK constraint; the requirement that they be PRESENT never was --
//                              see the header's quotation of the live constraint.
//   --cache-creation-tokens / --cache-read-tokens
//                              optional, ALL-OR-NOTHING AS A PAIR WITH EACH OTHER and INDEPENDENT
//                              of --input-tokens/--output-tokens: a caller may know its uncached
//                              input without knowing its cache split, and the reverse never happens.
//                              Absent stores NULL, never 0 -- the same SES-423 rule, for the same
//                              reason: a stored 0 asserts "this call read nothing from cache", which
//                              is a measurement, while NULL says nobody looked.
//   --latency-ms=<int>         optional
//   --trace=<id>               optional; one is minted when absent, and is what the row is read back by
//   --cycle=<uuid>             optional runner_cycles.id -> visitor_id
//   --patterns-applied=<csv>   optional pattern numbers the turn applied ("1,163"). Empty or absent
//                              writes no citation rows; duplicates collapse; 0 or a non-integer is
//                              refused BEFORE the log row is written.
//   --json                     optional machine-readable single-line result
//
// EXIT CODES: 0 the row is in the table and its id is printed; 2 anything else.

import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import { logActivity } from '../lib/activity-log.js';
// FEATURE: SES-424 slice 6 -- the one writer both homes call. coercePatternNumbers is imported and
// re-exported alongside the other two so a reader of this file sees the whole citation surface in one
// place, even though the CLI itself only ever uses the strict parser (a typed flag is refused loudly;
// only a MODEL's answer is coerced -- see that module's header).
import { parsePatternsApplied, writeCitations, coercePatternNumbers } from '../lib/pattern-citations.js';
import { runWithCallSource } from '../lib/request-context.js';
import { sweep } from './lib/turn-timings.mjs';
// FEATURE: AGT-329 -- the same transcript finder the timings sweep already runs on, so the usage
// reading and routine_turn_timings name the one file by the one key (span_id = `<session>/<transcript>`).
import { findTranscripts } from './lib/turn-timings.mjs';
import { recordSessionCost } from './session-cost.js';
import { SERVICE_CATALOG } from '../shared/ai-patterns.js';

export const CALL_SOURCE = 'session';
const DEFAULT_TENANT = 'global';

function fail(message) {
  console.error(`agent-log: ${message}`);
  process.exit(2);
}

function parseCount(value, flag) {
  if (!/^\d+$/.test(String(value ?? ''))) return { error: `--${flag} must be a non-negative integer` };
  return { value: Number(value) };
}

/**
 * FEATURE: SES-423 -- the token pair, with "absent" as a THIRD outcome rather than an error.
 *
 * Ported from scripts/rank-backlog.js's usageFromArgs() (SES-386) so the two entry points into the
 * same table agree on what an unreported pair means. The difference in return shape is deliberate
 * and small: usageFromArgs() omits absent keys because it merges over an answer file that may
 * itself carry the pair, whereas here there is no second source -- absent is final, so it is
 * spelled `null` (the value the column takes) instead of an absent key.
 *
 * Pure and exported so tests/regression/ses-423-self-observation.test.mjs drives the real
 * validator rather than a copy of its rules (docs/STANDARDS.md Section 4).
 *
 * Returns { inputTokens, outputTokens } or { error }.
 */
export function tokenPairFrom(inputRaw, outputRaw) {
  const given = [['input-tokens', inputRaw], ['output-tokens', outputRaw]].filter(([, v]) => v !== undefined);

  // UNMEASURED. Both NULL, and NOT 0 -- see the header. This is the case that used to exit 2.
  if (given.length === 0) return { inputTokens: null, outputTokens: null };

  // A HALF-MEASURED PAIR IS NOT A MEASUREMENT. Refused loudly and by name, because the alternative
  // -- storing the half that arrived and NULLing the other -- reads back as a real asymmetric turn
  // and is indistinguishable afterwards from one that truly was.
  if (given.length === 1) {
    const [presentFlag] = given[0];
    const missing = presentFlag === 'input-tokens' ? 'output-tokens' : 'input-tokens';
    return { error: `--${missing} is required when --${presentFlag} is given: a half-measured pair is not a measurement. Pass both, or omit both to record the run as unmeasured.` };
  }

  // Both present: today's validation, unchanged. A malformed count is still a hard error.
  const inTok = parseCount(inputRaw, 'input-tokens');
  if (inTok.error) return inTok;
  const outTok = parseCount(outputRaw, 'output-tokens');
  if (outTok.error) return outTok;
  return { inputTokens: inTok.value, outputTokens: outTok.value };
}

/**
 * FEATURE: AGT-502 -- the cache pair, on tokenPairFrom()'s rules and deliberately NOT merged into it.
 *
 * The two pairs are independent: a caller that cannot observe its cache split still reports the
 * input/output pair it can, and a half-measured CACHE pair is refused for exactly the reason a half
 * input/output pair is -- storing the half that arrived reads back afterwards as a call that created
 * cache and never read it. Absent is the third outcome, NULL and not 0.
 *
 * Pure and exported so tests/regression/agt-502-trial-token-split.test.mjs drives the real validator
 * rather than a copy of its rules (docs/STANDARDS.md Section 4).
 *
 * Returns { cacheCreationInputTokens, cacheReadInputTokens } or { error }.
 */
export function cachePairFrom(creationRaw, readRaw) {
  const given = [['cache-creation-tokens', creationRaw], ['cache-read-tokens', readRaw]]
    .filter(([, v]) => v !== undefined);

  // UNMEASURED. Both NULL, never 0 -- see the header.
  if (given.length === 0) return { cacheCreationInputTokens: null, cacheReadInputTokens: null };

  if (given.length === 1) {
    const [presentFlag] = given[0];
    const missing = presentFlag === 'cache-creation-tokens' ? 'cache-read-tokens' : 'cache-creation-tokens';
    return { error: `--${missing} is required when --${presentFlag} is given: a half-measured cache pair is not a measurement. Pass both, or omit both to record the cache split as unmeasured.` };
  }

  const create = parseCount(creationRaw, 'cache-creation-tokens');
  if (create.error) return create;
  const read = parseCount(readRaw, 'cache-read-tokens');
  if (read.error) return read;
  return { cacheCreationInputTokens: create.value, cacheReadInputTokens: read.value };
}

// FEATURE: SES-424 slice 6 -- MOVED to lib/pattern-citations.js verbatim (same dedup+sort, same
// {error} shapes). Re-exported from this path, not re-implemented: ses-424e-patterns-cited.test.mjs:50
// imports parsePatternsApplied from here, and a test that drives a copy of the rules grades a copy
// (docs/STANDARDS.md Section 4). coercePatternNumbers is the lenient sibling the EXECUTOR uses.
export { parsePatternsApplied, coercePatternNumbers };

export function parseArgs(argv, catalogSlugs = SERVICE_CATALOG.map(s => s.slug)) {
  const out = { json: false };
  for (const raw of argv) {
    const m = /^--([a-z-]+)(?:=([\s\S]*))?$/.exec(raw);
    if (!m) return { error: `unrecognized argument "${raw}"` };
    const [, key, value] = m;
    switch (key) {
      case 'agent': out.agent = value; break;
      case 'capability': out.capability = value; break;
      case 'model': out.model = value; break;
      case 'ai-type': out.aiType = value; break;
      case 'feature': out.feature = value; break;
      case 'input-tokens': out.inputTokensRaw = value; break;
      case 'output-tokens': out.outputTokensRaw = value; break;
      // FEATURE: AGT-502 -- the two flags whose absence from this switch was the whole gate: the
      // `default:` below refused them, so every caller summed its four quantities into one.
      case 'cache-creation-tokens': out.cacheCreationTokensRaw = value; break;
      case 'cache-read-tokens': out.cacheReadTokensRaw = value; break;
      case 'latency-ms': out.latencyRaw = value; break;
      case 'trace': out.trace = value; break;
      case 'cycle': out.cycle = value; break;
      case 'patterns-applied': out.patternsAppliedRaw = value; break;
      case 'tenant': out.tenant = value; break;
      case 'json': out.json = true; break;
      default: return { error: `unrecognized flag "--${key}"` };
    }
  }
  for (const [field, flag] of [['agent', 'agent'], ['capability', 'capability'], ['model', 'model'],
                               ['aiType', 'ai-type'], ['feature', 'feature']]) {
    if (!out[field]) return { error: `--${flag} is required` };
  }
  // The AI-audit rule, enforced structurally rather than by convention: an ai_type outside the
  // catalog would land in By-Service as an unnamed slug. Say which file to add it to -- never
  // invent one here, and never let the write proceed on a guess.
  if (!catalogSlugs.includes(out.aiType)) {
    return { error: `--ai-type "${out.aiType}" is not a SERVICE_CATALOG slug. Add the entry to shared/ai-patterns.js in the same commit as the capability, or pass an existing slug.` };
  }
  const usage = tokenPairFrom(out.inputTokensRaw, out.outputTokensRaw);
  if (usage.error) return usage;
  out.inputTokens = usage.inputTokens;
  out.outputTokens = usage.outputTokens;
  const cache = cachePairFrom(out.cacheCreationTokensRaw, out.cacheReadTokensRaw);
  if (cache.error) return cache;
  out.cacheCreationInputTokens = cache.cacheCreationInputTokens;
  out.cacheReadInputTokens = cache.cacheReadInputTokens;
  if (out.latencyRaw !== undefined) {
    const r = parseCount(out.latencyRaw, 'latency-ms');
    if (r.error) return r;
    out.latencyMs = r.value;
  }
  const patterns = parsePatternsApplied(out.patternsAppliedRaw);
  if (patterns.error) return patterns;
  out.patternsApplied = patterns;
  return out;
}

/**
 * FEATURE: AGT-329 -- A SESSION RUN'S TOKENS, READ RATHER THAN GUESSED.
 *
 * 368 of 391 session rows in the 7 days to 2026-12-06 carry no token count, because the only
 * caller that could report one -- the session itself -- cannot see its own sub-agent's usage at
 * the moment it shells out. The harness transcript CAN: every assistant record carries the four
 * `usage` quantities AGT-502 added flags for. So when no token flag was passed, the counts come
 * from the transcript of the sub-agent run that this row is about, and NOT from a guess: an
 * unreadable or ambiguous reading still stores NULL, the SES-423 / AGT-502 rule untouched.
 *
 * THE CLAIM IS `span_id`, NOT A NEW COLUMN OR A FLAG. span_id is already indexed, already means
 * "the execution this row credits" (§19p), and no session row uses it -- so the transcript a row
 * was measured from is also the record that the transcript has been consumed. The next run of this
 * script reads back `span_id=like.<session>/*` and measures only a transcript no row names yet.
 * That is what makes EXACTLY ONE unclaimed run the condition: two would have to be told apart by
 * something the transcript does not carry, and attributing the wrong one is worse than NULL
 * (§19p: a wrong-agent span is worse than a missing one).
 *
 * Pure and exported so tests/regression/agt-329-session-run-usage.test.mjs drives the real reader
 * rather than a copy of its rules (docs/STANDARDS.md Section 4).
 */
export const RUN_HEADER = /\u00b7 capability ([a-z0-9-]+) \u00b7 /;

/**
 * One transcript's text in, one reading out. `capability` is whose run it was, from the role
 * prompt's own header line; `calls` is how many model calls it holds. LAST WINS PER id because a
 * streamed assistant record is re-emitted with its final usage, and summing the repeats would
 * double-count the turn (the same rule measureTranscript() applies with its `ids` set).
 */
export function runReading(text) {
  const src = String(text ?? '');
  const header = RUN_HEADER.exec(src);
  const byId = new Map();
  for (const line of src.split('\n')) {
    if (!line) continue;
    let rec = null;
    try { rec = JSON.parse(line); } catch { continue; }
    if (!rec || rec.type !== 'assistant') continue;
    const message = rec.message;
    if (!message || typeof message.id !== 'string' || !message.usage) continue;
    const u = message.usage;
    const counts = [u.input_tokens, u.output_tokens, u.cache_creation_input_tokens, u.cache_read_input_tokens];
    // All four or none. A record missing one quantity, or carrying a negative or non-integer, is
    // not a measurement of that call -- skipping it is the same choice cachePairFrom() makes.
    if (!counts.every(v => Number.isSafeInteger(v) && v >= 0)) continue;
    byId.set(message.id, counts);
  }
  const sum = i => [...byId.values()].reduce((a, c) => a + c[i], 0);
  return {
    capability: header ? header[1] : null,
    calls: byId.size,
    inputTokens: sum(0),
    outputTokens: sum(1),
    cacheCreationInputTokens: sum(2),
    cacheReadInputTokens: sum(3),
  };
}

/**
 * This session's unclaimed run of `capability`, or why there is none. NEVER THROWS and never
 * decides an exit code: a usage reading is telemetry, and telemetry never blocks the mandatory row
 * it decorates (pattern:105). Returns { measured: false, reason } or { measured: true, ...reading,
 * spanId }.
 */
export async function sessionRunUsage({ capability, env = process.env, doFetch = fetch } = {}) {
  try {
    const sid = String(env.CLAUDE_CODE_SESSION_ID ?? '').trim();
    if (!sid) return { measured: false, reason: 'no session id' };

    const runs = [];
    for (const f of findTranscripts(sid, env)) {
      if (f.kind !== 'subagent') continue;
      const reading = runReading(fs.readFileSync(f.file, 'utf8'));
      if (reading.capability === capability && reading.calls > 0) {
        runs.push({ ...reading, spanId: `${sid}/${f.transcript}` });
      }
    }
    if (!runs.length) return { measured: false, reason: 'no sub-agent transcript ran this capability' };

    // The claim read: which of this session's transcripts a row already names.
    const url = `${env.SUPABASE_URL}/rest/v1/ai_activity_log?span_id=like.${sid}/*&select=span_id`;
    const key = env.SUPABASE_SERVICE_KEY;
    const res = await doFetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!res.ok) return { measured: false, reason: `claim read HTTP ${res.status}` };
    const claimed = new Set((await res.json()).map(r => r.span_id));

    const open = runs.filter(r => !claimed.has(r.spanId));
    if (open.length === 1) return { measured: true, ...open[0] };
    if (open.length === 0) return { measured: false, reason: 'every run of this capability is already logged' };
    return { measured: false, reason: `${open.length} unlogged runs of this capability` };
  } catch (e) {
    return { measured: false, reason: e.message };
  }
}

async function readBackRowId(traceId) {
  const url = `${process.env.SUPABASE_URL}/rest/v1/ai_activity_log`
    + `?trace_id=eq.${encodeURIComponent(traceId)}&select=id,call_source,visitor_id&order=id.desc&limit=1`;
  const key = process.env.SUPABASE_SERVICE_KEY;
  const r = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!r.ok) return { error: `read-back failed: HTTP ${r.status} ${await r.text().catch(() => '')}` };
  const rows = await r.json();
  return rows[0] ? { row: rows[0] } : { error: 'read-back found no row for this trace id' };
}


async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) fail(args.error);
  if (!process.env.SUPABASE_URL) fail('SUPABASE_URL not set');
  if (!process.env.SUPABASE_SERVICE_KEY) fail('SUPABASE_SERVICE_KEY not set');

  const traceId = args.trace || randomUUID();

  // FEATURE: AGT-329 -- a caller that reported ANY token quantity is believed and never second-
  // guessed; only a caller that reported none gets its run read from the transcript. stderr only.
  const ran = [args.inputTokensRaw, args.outputTokensRaw, args.cacheCreationTokensRaw, args.cacheReadTokensRaw].some(v => v !== undefined)
    ? null : await sessionRunUsage({ capability: args.capability });
  if (ran) process.stderr.write(`usage: ${ran.measured ? `measured from ${ran.spanId}` : `unmeasured -- ${ran.reason}`}\n`);
  const usage = ran?.measured ? ran : args;

  // The write. runWithCallSource() establishes the same AsyncLocalStorage context a real request
  // would -- this is the in-process seam lib/request-context.js already documents for callers that
  // never make an HTTP request, not a new mechanism invented for scripts.
  const result = await runWithCallSource(CALL_SOURCE, () => logActivity({
    tenantId: args.tenant || DEFAULT_TENANT,
    agentId: args.agent,
    aiType: args.aiType,
    feature: args.feature,
    model: args.model,
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    // FEATURE: AGT-502 -- lib/activity-log.js has taken these two since HAR-02a and prices from all
    // four columns (LOG-149); passing them is what stops input_tokens holding three prices at once.
    cacheCreationInputTokens: usage.cacheCreationInputTokens,
    cacheReadInputTokens: usage.cacheReadInputTokens,
    latencyMs: args.latencyMs ?? null,
    // FEATURE: AGT-329 -- the transcript the four counts came from, and the claim that stops a
    // later run measuring it twice. Null whenever the counts did not come from one.
    spanId: ran?.measured ? ran.spanId : null,
    // FEATURE: SES-383 -- see the header note. NULL = "not billable", and it must be passed
    // explicitly: the default is `undefined`, which prices the row from its tokens.
    costUsd: null,
    traceId,
  }), args.cycle ? { visitorId: args.cycle } : {});

  // NEVER SILENTLY SUCCEEDS. logActivity() is fire-and-forget on the request path by design; here
  // the returned promise is the only thing standing between "wrote a row" and "printed nothing and
  // exited 0", which is what a hand-rolled version of this script would do.
  if (!result || !result.ok) fail(`write failed: ${result?.error || 'unknown error'}`);

  const back = await readBackRowId(traceId);
  if (back.error) fail(back.error);

  // FEATURE: SES-424 slice 5. Order is load-bearing: the log row first (it is the mandatory one and
  // the FK's target), the citations second, and a refusal here exits 2 WITHOUT unwriting the turn.
  const cited = await writeCitations(back.row.id, args.patternsApplied, args.agent, args.capability);
  if (cited.error) fail(cited.error);

  // FEATURE: AGT-317 -- every caller of this script is a session that just ran an agent, so this is
  // where a run's model-turn timings are stored (scripts/lib/turn-timings.mjs). Best-effort, stderr
  // only: the printed line and the exit code above are this script's contract and stay untouched.
  const swept = await sweep({ cycle: args.cycle, sweptBy: `${args.agent}:${args.capability}` });
  process.stderr.write(`turn-timings: ${swept.ok ? `recorded ${swept.recorded}` : 'not recorded'}${swept.reason ? ` -- ${swept.reason}` : ''}\n`);
  const cost = await recordSessionCost({ cycle: args.cycle });
  process.stderr.write(`session-cost: ${cost.ok ? 'recorded' : `not recorded -- ${cost.reason}`}\n`);

  if (args.json) {
    process.stdout.write(JSON.stringify({ id: back.row.id, trace_id: traceId, call_source: back.row.call_source, visitor_id: back.row.visitor_id, citations: cited.citations }) + '\n');
  } else {
    process.stdout.write(`ai_activity_log id=${back.row.id} trace_id=${traceId} call_source=${back.row.call_source} citations=${cited.citations}\n`);
  }
}

// Entry-point guard (see scripts/agent-prompt.js's own note): the regression guard imports
// parseArgs from here and must not run the script.
if (process.argv[1]
    && path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()) {
  main().catch(e => fail(e.message));
}
