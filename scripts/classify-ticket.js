#!/usr/bin/env node
// DeepBench v7.0.1133 | scripts/classify-ticket.js | AGT-508 -- one ticket's served class
//
// STEP 5's FIRST STATEMENT HAD NO COMMAND. `docs/runbooks/runner-cycle.md` step 5 layer (3)
// statement (1) says: class the top of the queue ONLY if it has never been served-classed, through
// the executor, capability `classify-ticket`, agent `prioritizer` -- "never by hand, and never with
// a prompt this file composes". That was the whole instruction, and no script carried it out for ONE
// ticket. `scripts/prioritizer-first-run.mjs` classes the WHOLE open board in slices (SES-332, a
// one-off first run); `scripts/rank-backlog.js` orders the board but rules on no ticket's class.
// So the per-cycle half ran on prose: measured live 2026-11-30, 46 cycles since 2026-11-06 picked 41
// tickets and 40 of them still hold `supports_class` NULL with no Prioritizer ruling of any kind.
// This file is that missing command, and it is the SAME shape as its two siblings -- it composes no
// prompt, re-derives no schema, and writes through no path of its own.
//
// FOUR THINGS IT REFUSES TO DO, each one already paid for by this project:
//
// (1) IT NEVER ASSEMBLES A PROMPT ITSELF (`SES-331`). `assemblePrompt()` -- the function
//     `api/capabilities/execute.js` calls -- and `renderAssembly()` are imported. A hand-built
//     prompt is a second copy of the executor's assembly, and the runbook's own line forbids it.
//
// (2) IT NEVER RE-RULES A RULED TICKET. `alreadyRuled()` is the runbook's precondition as a
//     function: a non-empty `supports_class`, or a standing unreversed Prioritizer classification
//     decision, and the run prints what it found and writes nothing. A standing decision that left
//     the column NULL is a RULING ("serves none") and not an omission -- re-ruling it would
//     overwrite a standing judgment with a cheaper one, which is the exact harm statement (1)
//     names. The precondition is asked TWICE: once in pass one before any prompt is assembled, and
//     again LIVE in pass two before the handler is called, because a ruling landing while the
//     sub-agent was thinking still wins.
//
// (3) IT NEVER WRITES `type`. `contentFor()` emits no `type` key at all, so
//     api/_lib/handlers/prioritizer-write.js leaves the stored value alone (its `patch.type` is
//     conditional on the key being present). The same guard SES-332 put on `priority_class` is kept
//     here by substitution: the STORED class is read back at write time and sent, so a class John
//     set is unreachable by this run by construction and the ruling's own class is used only where
//     the row has none. A disagreement is not applied and not discarded -- it is the decision row's
//     reasoning, written by the handler.
//
// (4) IT NEVER WRITES AN ANSWER ABOUT A DIFFERENT TICKET. `answerErrors()` refuses a `backlog_id`
//     that is not the one this run classed -- rank-backlog.js's item (3) applied to a single row: an
//     answer file left in the scratch directory from an earlier ticket satisfies the schema
//     perfectly and lands a served class on the wrong row.
//
// USAGE
//   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scripts/classify-ticket.js --ticket=<ID> \
//     [--cycle=<uuid>]
//   ... --answer=<path to the Prioritizer's JSON> [--input-tokens=<n>] [--output-tokens=<n>]
//       (pass two. The token pair is the Agent tool's own reported usage for the sub-agent turn,
//       reported by the runner because the sub-agent cannot report it -- SES-386's flags, validated
//       by rank-backlog.js's own `usageFromArgs()` rather than a second copy of the rule.)
//
// EXIT CODES -- the same three states the sibling drivers keep, and collapsing any two throws away
// a distinction:
//   0  the run completed. Either the class was written, or the ticket was ALREADY RULED and the
//      run correctly did nothing.
//   2  the driver could not run (no --ticket, no such row, no schema, a missing credential) or the
//      answer was REFUSED -- schema, a different ticket, or the handler's own refusal. Nothing was
//      written to backlog_items.
//   3  AWAITING THE RULING (pass one). The state was written to disk, the prompt was printed, and
//      no row was touched. It is NOT 2: the driver ran its half correctly.
//
// Env (process.env only -- never hardcoded, never printed):
//   SUPABASE_URL / SUPABASE_SERVICE_KEY   the instruments hold no anon grants.

import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { assemblePrompt } from '../api/prompt/db-assembly.js';
import { renderAssembly } from './agent-prompt.js';
import { handle as prioritizerWrite } from '../api/_lib/handlers/prioritizer-write.js';
// FEATURE: SES-423 -- the in-process seam. See the prioritizerWrite() call below: called bare, the
// handler writes with no AsyncLocalStorage context and the row lands with call_source NULL.
import { runWithCallSource } from '../lib/request-context.js';
// IMPORTED, NOT RESTATED (pattern:14). The generic schema check AGT-67's mutant guard already
// drives, and the Prioritizer's OWN ruling check SES-332 wrote -- both read the Intent's stored
// schema rather than a hand-written copy of it.
import { validateAgentVerdict } from './verifier.js';
import { validate } from './prioritizer-first-run.mjs';
// SES-386's token rule, imported rather than re-derived: an unreported pair is NULL, never 0.
import { usageFromArgs, tokensFrom } from './rank-backlog.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// The capability, agent, tenant and Intent the runbook's own line names. Exported so a reader --
// and the regression suite -- can cite them instead of re-typing four slugs.
export const CAPABILITY = 'classify-ticket';
export const INTENT = 'pz-classify-intent';
export const AGENT = 'prioritizer';
export const TENANT = 'global';

export const EXIT_OK = 0;
export const EXIT_CANNOT_RUN = 2;
export const EXIT_AWAITING_ANSWER = 3;

function fail(message) {
  console.error(`classify-ticket: ${message}`);
  process.exit(EXIT_CANNOT_RUN);
}

// ---------------------------------------------------------------------------------------------
// Pure helpers -- exported so tests/regression/agt-508-classify-ticket-driver.test.mjs drives every
// branch with no network, the seam-proof convention rank-backlog.js and verifier.js keep.
// ---------------------------------------------------------------------------------------------

export function parseArgs(argv) {
  const out = {};
  for (const raw of argv) {
    const m = /^--([a-z-]+)(?:=([\s\S]*))?$/.exec(raw);
    if (!m) return { error: `unrecognized argument "${raw}"` };
    const [, name, value] = m;
    switch (name) {
      case 'ticket': out.ticket = value; break;
      case 'cycle': out.cycle = value; break;
      case 'answer': out.answer = value; break;
      // The TEXT is validated, before any arithmetic can launder it: a non-digit string is passed
      // through unchanged so `usageFromArgs()` -- the one home of SES-386's rule -- refuses it.
      case 'input-tokens':
        out.inputTokens = /^\d+$/.test(value || '') ? Number(value) : value;
        break;
      case 'output-tokens':
        out.outputTokens = /^\d+$/.test(value || '') ? Number(value) : value;
        break;
      default: return { error: `unrecognized argument "--${name}"` };
    }
  }
  return out;
}

/**
 * STATEMENT (1)'s PRECONDITION, AS A FUNCTION. Two ways a ticket is already ruled and there is no
 * third:
 *   - the column itself carries a served class, or
 *   - a standing (unreversed, unrefused) Prioritizer classification decision exists, which means
 *     the Prioritizer HAS ruled and ruled `serves none`. A NULL column after such a decision is a
 *     judgment, not a gap.
 * `why` is the sentence the run prints, so the reader learns WHICH of the two stopped it.
 */
export function alreadyRuled(row, decisions) {
  const stored = row?.supports_class;
  if (typeof stored === 'string' && stored.trim() !== '') {
    return { ruled: true, why: `supports_class "${stored}"` };
  }
  const standing = (decisions || [])[0];
  if (standing && standing.id) {
    return { ruled: true, why: `decision ${String(standing.id).slice(0, 8)}, serves none` };
  }
  return { ruled: false, why: null };
}

/**
 * Exactly the seven facts the Intent Skill says the task_context carries, in its own order -- read
 * off the row, never summarized. A blank is passed as the literal '(blank)' rather than omitted,
 * because an omitted key renders as a missing line and the model cannot tell "no type stored" from
 * "the assembler dropped it". SES-332's shape, kept identical so the two drivers hand the
 * Prioritizer the same ticket.
 */
export function taskContextFor(row, epicName) {
  return {
    backlog_id: row.backlog_id,
    title: row.title || '(blank)',
    description: row.description || '(blank)',
    type: row.type || '(blank)',
    priority_class: row.priority_class || '(blank)',
    scope_origin: row.scope_origin || '(blank)',
    epic: epicName || '(none)',
  };
}

/**
 * THE PAYLOAD, AND WHAT IT DELIBERATELY LEAVES OUT (item (3) in the header).
 *
 * `priority_class` is the STORED one wherever the row has one -- SES-332's guard, mechanical rather
 * than instructional: a model told "don't change it" changes it eventually. There is no `type` key
 * at all, so the handler's conditional `patch.type` never fires and a stored type cannot be blanked
 * by a classification pass. `supports_reason` follows the class: null class, null reason, which is
 * what `ck_backlog_supports_reason_with_class` requires in either direction.
 */
export function contentFor(ruling, stored) {
  const supports = ruling?.supports_class ?? null;
  return {
    backlog_id: stored.backlog_id,
    priority_class: stored.priority_class || ruling.priority_class,
    supports_class: supports,
    supports_reason: supports ? ruling.supports_reason : null,
    claim_refs: ruling.claim_refs || [],
    confidence: ruling.confidence,
  };
}

/**
 * THE ANSWER MUST BE ABOUT THIS TICKET. Shape first, against the Intent's OWN stored schema; then
 * the Prioritizer's own ruling rules (SES-332's `validate`, imported); then identity. Schema
 * validity is necessary and not sufficient -- item (4) in the header.
 */
export function answerErrors(answer, state) {
  const verdict = validateAgentVerdict(state?.schema, answer);
  if (!verdict.ok) return [...verdict.errors];
  const errors = validate(answer, state.schema);
  if (answer.backlog_id !== state?.backlog_id) {
    errors.push(`the answer rules "${answer.backlog_id}", this run classed "${state?.backlog_id}"`);
  }
  return errors;
}

/**
 * The one decision this driver makes, with the transport injected so the suite proves BOTH
 * directions with no network: a ruled ticket never reaches `write`, and an unruled one reaches it
 * exactly once. The returned facts are read off the handler's own `handler_result` -- the driver
 * reports what the handler did, never what it hoped it did.
 */
export async function classify({ row, decisions, answer, write }) {
  const { ruled, why } = alreadyRuled(row, decisions);
  if (ruled) return { written: false, reason: `already ruled (${why})` };

  const result = await write(contentFor(answer, row));
  const hr = (result && result.handler_result) || {};
  return {
    written: hr.written === true,
    decision_id: hr.decision_id ?? null,
    supports_class: hr.applied?.supports_class ?? hr.supports_class ?? null,
    reason: hr.reason ?? null,
  };
}

export function statePathFor(ticket) {
  const key = String(ticket || 'no-ticket').replace(/[^A-Za-z0-9_-]/g, '');
  return path.join(os.tmpdir(), `classify-ticket-${key}.json`);
}

// ---------------------------------------------------------------------------------------------
// Supabase
// ---------------------------------------------------------------------------------------------

function headers() {
  const key = process.env.SUPABASE_SERVICE_KEY;
  return { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` };
}

async function sb(pathAndQuery, init = {}) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    ...init,
    headers: { ...headers(), ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error(`supabase ${init.method || 'GET'} ${pathAndQuery}: ${r.status} ${await r.text()}`);
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}

/** The row and its epic name in one read, so the task_context's seventh fact costs no second call. */
async function readRow(ticket) {
  const rows = await sb(`backlog_items?backlog_id=eq.${encodeURIComponent(ticket)}&select=*,epics(name)`);
  return Array.isArray(rows) ? rows[0] : null;
}

/**
 * A STANDING Prioritizer classification, if there is one: unreversed, unrefused, and written by the
 * Prioritizer's own session. `limit=1` because existence is the whole question -- this read answers
 * "has the Prioritizer ruled", never "how many times".
 */
async function readDecisions(ticket) {
  const rows = await sb('runner_decisions?kind=eq.classification'
    + `&backlog_id=eq.${encodeURIComponent(ticket)}`
    + '&session_name=like.prioritizer:*&reversed_at=is.null&refused_at=is.null&select=id&limit=1');
  return Array.isArray(rows) ? rows : [];
}

// ---------------------------------------------------------------------------------------------
// Pass one
// ---------------------------------------------------------------------------------------------

async function passOne(args) {
  const row = await readRow(args.ticket);
  if (!row) fail(`no backlog_items row with backlog_id ${args.ticket}`);
  const decisions = await readDecisions(args.ticket);

  // FIRST, and before any assembly: a ruled ticket costs two indexed reads instead of a prompt.
  const { ruled, why } = alreadyRuled(row, decisions);
  if (ruled) {
    process.stdout.write(`classify-ticket: ${args.ticket} already ruled (${why}); nothing written\n`);
    return EXIT_OK;
  }

  // THE EXECUTOR'S OWN ASSEMBLY -- item (1) in the header. `intent_slug` is passed explicitly and
  // never omitted: db-assembly.js filters out EVERY Intent-type Skill when it is null (AA-188), so
  // the prompt would assemble, render, and carry no schema, no handler and no output contract.
  const assembly = await assemblePrompt({
    capability_slug: CAPABILITY,
    agent_id: AGENT,
    tenant_id: TENANT,
    task_context: taskContextFor(row, row.epics?.name),
    intent_slug: INTENT,
  });
  const { system_prompt, omitted } = renderAssembly(assembly);
  if (omitted && omitted.length) {
    console.error(`classify-ticket: sections omitted (empty at assembly time): ${omitted.join(', ')}`);
  }

  const state = {
    backlog_id: row.backlog_id,
    cycle_id: args.cycle || null,
    model: assembly.llm?.model || null,
    schema: assembly.format_contract?.schema || null,
  };
  if (!state.schema) {
    fail(`the assembly carried no format contract for ${INTENT} -- refusing to print a prompt whose `
      + 'ruling could not be validated');
  }
  const stateFile = statePathFor(args.ticket);
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');

  process.stdout.write(system_prompt.endsWith('\n') ? system_prompt : `${system_prompt}\n`);
  console.error(`\nclassify-ticket: pass one complete -- ${row.backlog_id}, model ${state.model || 'unknown'}.`);
  console.error(`classify-ticket: state written to ${stateFile}`);
  console.error('classify-ticket: run the prompt above as a `prioritizer` sub-agent on the judgment '
    + 'lane, save its JSON, then re-run with --answer=<that file>.');
  return EXIT_AWAITING_ANSWER;
}

// ---------------------------------------------------------------------------------------------
// Pass two
// ---------------------------------------------------------------------------------------------

async function passTwo(args) {
  // SES-386: BEFORE the state file and before the answer. A malformed pair is a driver error, not a
  // refused ruling, so it exits 2 having touched nothing at all.
  const usage = usageFromArgs(args);
  if (usage.error) fail(usage.error);

  const stateFile = statePathFor(args.ticket);
  if (!fs.existsSync(stateFile)) {
    fail(`no state file at ${stateFile} -- run pass one first (without --answer)`);
  }
  let state;
  try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); }
  catch (e) { fail(`state file ${stateFile} is not readable JSON: ${e.message}`); }
  if (!state?.schema) fail(`the state file at ${stateFile} carries no schema -- re-run pass one`);

  let answer;
  try { answer = JSON.parse(fs.readFileSync(args.answer, 'utf8')); }
  catch (e) { fail(`--answer file ${args.answer} is not readable JSON: ${e.message}`); }

  const problems = answerErrors(answer, state);
  if (problems.length) {
    // REFUSED, not written. A ruling that could not be wholly validated is worse applied than
    // refused: the board would carry a served class nobody ruled.
    console.error(`classify-ticket: the ruling was REFUSED and nothing was written:\n  - ${problems.join('\n  - ')}`);
    return EXIT_CANNOT_RUN;
  }

  // RE-READ LIVE, item (2) in the header: a class or a standing decision that landed while the
  // sub-agent was thinking still wins. The state file is the schema's home, never the row's.
  const row = await readRow(state.backlog_id);
  if (!row) fail(`no backlog_items row with backlog_id ${state.backlog_id}`);
  const decisions = await readDecisions(state.backlog_id);
  const trace = `agt-508-${state.backlog_id}`;

  const result = await classify({
    row,
    decisions,
    answer,
    // FEATURE: SES-423 -- the same in-process seam rank-backlog.js's call uses, and the same
    // reason: the handler is context-neutral by design and its HTTP route already supplies the
    // context, so the hole is at each in-process caller. 'session' is the truthful value here.
    write: content => runWithCallSource('session', () => prioritizerWrite({
      agent_id: AGENT,
      tenant_id: TENANT,
      content,
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseHeaders: headers(),
      handler_context: { cycle_id: state.cycle_id || args.cycle || null, trace_id: trace },
    })),
  });

  if (result.written === false && result.reason?.startsWith('already ruled')) {
    process.stdout.write(`classify-ticket: ${state.backlog_id} ${result.reason}; nothing written\n`);
    return EXIT_OK;
  }
  if (!result.written) {
    console.error(`classify-ticket: the handler REFUSED the ruling and nothing was written: `
      + `${result.reason || 'no reason given'}`);
    return EXIT_CANNOT_RUN;
  }

  const tokens = tokensFrom({ ...answer, ...usage });

  // The audit row, through the real script (§3f: "the log row is mandatory, not a courtesy"). No
  // executor call happens on the session path, so this run is invisible to the AI Audit without it.
  // `ai_type` is the capability slug, which shared/ai-patterns.js's SERVICE_CATALOG already names.
  try {
    execFileSync(process.execPath, [
      path.join(HERE, 'agent-log.js'),
      `--agent=${AGENT}`, `--capability=${CAPABILITY}`, `--model=${state.model}`,
      `--ai-type=${CAPABILITY}`, `--feature=${CAPABILITY}:${INTENT}:depth0`,
      `--input-tokens=${tokens.input ?? 0}`, `--output-tokens=${tokens.output ?? 0}`,
      `--trace=${trace}`,
      ...(state.cycle_id || args.cycle ? [`--cycle=${state.cycle_id || args.cycle}`] : []),
    ], { stdio: 'pipe', env: process.env });
  } catch (e) {
    // A missing audit row is a real finding and is SAID, but it must not un-write a class that is
    // already on the board -- reporting a failure that did not happen is its own defect.
    console.error(`classify-ticket: the class was written but the ai_activity_log row FAILED: ${e.message}`);
  }

  process.stdout.write(JSON.stringify({ ...result, tokens: tokens.total }) + '\n');
  return EXIT_OK;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) fail(args.error);
  if (!args.ticket) fail('--ticket=<ID> is required -- this driver classes ONE ticket');
  if (!process.env.SUPABASE_URL) fail('SUPABASE_URL not set');
  if (!process.env.SUPABASE_SERVICE_KEY) fail('SUPABASE_SERVICE_KEY not set');
  return args.answer ? passTwo(args) : passOne(args);
}

if (process.argv[1]
    && path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()) {
  main().then(code => process.exit(code)).catch(e => fail(e.message));
}
