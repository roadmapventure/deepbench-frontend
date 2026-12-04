#!/usr/bin/env node
// DeepBench v7.0.1156 | scripts/builder-return.js | AGT-599
//
// THE BUILDER'S RETURN RECORDS ITSELF. One command, run by the orchestrator the moment the Builder
// sub-agent hands its JSON back, that takes the two records step 7 used to leave to prose:
//
//   1. the Builder's `ai_activity_log` row (`scripts/agent-log.js --agent=builder`), and
//   2. reading 1 -- the token reading taken between the build and the QA (`scripts/token-reading.js`).
//
// MEASURED, NOT ARGUED (`AGT-599`, alive 2026-12-04). No script wrote either record and nothing
// refused a cycle that held neither: 13 of the 61 pushed ships since 2026-11-20 carry NO builder
// row at all, and reading 1 was a sentence in the runbook that the cycle re-derived by hand every
// time. pattern:9 -- never spend a model call (or a model's hand-written arithmetic) where a
// deterministic mechanism serves; pattern:10 -- once the correct value exists deterministically, no
// model is left in charge of it.
//
// READING 1 IS A TIME, PLUS A COUNT WHEN THERE IS ONE (kickoff D1). `get_session` here often
// carries no `usage` object, so `readingOf()` answers `{tokens: null, reason}` and the note records
// `reading_1: unmeasured (<reason>) at <iso>` -- a NAMED absence, which §19v can fix, rather than a
// silence indistinguishable from nobody having looked.
//
// ONE BUILDER ROW A CYCLE (kickoff D2), and that is what makes this re-runnable: the row is looked
// for BEFORE `agent-log.js` is spawned and the note is appended through `cycle-note.js`'s
// never-twice shape, so a second run of the same command writes nothing and still exits 0.
//
// THE GATE IS THE SETTLE (kickoff D3). `owedFor()` is the read `scripts/settle-ship.js` makes on
// its ordinary door: a cycle whose Builder return owes either record is refused BY NAME before the
// status write, so the record cannot be skipped quietly. Both directions are asserted in
// tests/regression/agt-599-builder-return-records.test.mjs.
//
// NOT DONE HERE, deliberately: the backfill of the 13 rowless ships (the ticket's own rule), a late
// run's time, step 9's choice of basis, and `docs/runbooks/session-decisions.md`.
//
// CLI
//   node scripts/builder-return.js --cycle-id=<uuid> --builder=<file> --model=<id> \
//     --session=<file|none> [--input-tokens=N --output-tokens=N]
// Exit 0 with both lines on stdout. Exit 2 -- cannot run, or ran and a record did not land -- with
// the reason on stderr. There is no exit 1: a record that did not land is not a softer failure than
// a flag that was never passed, because the settle refuses both the same way.

import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { readingOf } from "./token-reading.js";
import { cycleNote } from "./cycle-note.js";
import { coercePatternNumbers } from "../lib/pattern-citations.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HERE = path.dirname(fileURLToPath(import.meta.url));

// The note's own prefix, in one place: `returnRefusals()` looks for it and step 4 writes it, so the
// gate and the writer cannot drift into disagreeing about what "reading 1 was taken" looks like.
export const READING_ONE = "reading_1: ";

export const AGENT = "builder";
export const CAPABILITY = "build-ticket";
export const FEATURE = "build-ticket:bd-build-intent:depth0";
export const AI_TYPE = "agent-turn";

export function arg(argv, name) {
  const prefix = `--${name}=`;
  const hit = (Array.isArray(argv) ? argv : []).find(a => String(a).startsWith(prefix));
  return hit === undefined ? undefined : String(hit).slice(prefix.length);
}

// THE BUILDER ROW. `agent_id` alone is not enough: the same agent id also carries the rows a
// Builder's own tooling writes, so the capability half of the feature string is part of the test.
export function isBuilderRow(row) {
  return row !== null && typeof row === "object"
    && row.agent_id === AGENT
    && String(row.feature ?? "").startsWith(`${CAPABILITY}:`);
}

export function builderRowOf(logRows) {
  return (Array.isArray(logRows) ? logRows : []).find(isBuilderRow) ?? null;
}

// Pure -- the gate's whole judgment, driven directly by the regression in both directions. The
// ORDER is the message's order: the log row first, the reading second, exactly as step 7 takes them.
export function returnRefusals({ logRows, notes } = {}) {
  const owed = [];
  if (!builderRowOf(logRows)) {
    owed.push("builder-turn-not-logged (no ai_activity_log row for this cycle's Builder turn)");
  }
  if (!String(notes ?? "").includes(READING_ONE)) {
    owed.push("token-reading-one-not-taken (this cycle's notes carry no reading_1 line)");
  }
  return owed;
}

// Pure -- the reading already on the row, cut at the next `|` or newline because `notes` is one
// pipe-joined column (`scripts/cycle-note.js`'s `appendNote()`), not a line per fact.
export function existingReadingOne(notes) {
  const text = String(notes ?? "");
  const at = text.indexOf(READING_ONE);
  if (at === -1) return null;
  const rest = text.slice(at);
  const end = rest.search(/[|\n]/);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
}

export function readingOneLine(session, stamp) {
  const r = readingOf(session);
  return r.tokens === null
    ? `${READING_ONE}unmeasured (${r.reason}) at ${stamp}`
    : `${READING_ONE}${r.tokens} (basis get_session) at ${stamp}`;
}

// Pure -- the exact argv `scripts/agent-log.js` is handed, so the regression grades the command
// rather than a description of it. `--patterns-applied` is appended only when the model's answer
// coerced to something: an empty flag would refuse the row, and attribution is best-effort
// telemetry that must never cost the turn its mandatory audit row (pattern:105).
export function logArgs(answer, { cycleId, model, tokens = [] } = {}) {
  const args = [
    `--agent=${AGENT}`,
    `--capability=${CAPABILITY}`,
    `--model=${model}`,
    `--ai-type=${AI_TYPE}`,
    `--feature=${FEATURE}`,
    `--cycle=${cycleId}`,
    ...tokens,
  ];
  const cited = coercePatternNumbers(answer?.patterns_applied);
  if (cited.length) args.push(`--patterns-applied=${cited.join(",")}`);
  return args;
}

// The one spawn. `stdio: "pipe"` keeps agent-log.js's own output off this command's stdout, which
// is both lines and nothing else; the exit status is the whole answer we need from it.
export function runAgentLog(args, env) {
  try {
    execFileSync(process.execPath, [path.join(HERE, "agent-log.js"), ...args], { env, stdio: "pipe" });
    return 0;
  } catch (e) {
    return e.status ?? 1;
  }
}

class CannotRun extends Error {}

function endpoint(env) {
  const base = env?.SUPABASE_URL;
  const key = env?.SUPABASE_SERVICE_KEY;
  const missing = [!base && "SUPABASE_URL", !key && "SUPABASE_SERVICE_KEY"].filter(Boolean).join(", ");
  if (missing) throw new CannotRun(`${missing} unset -- both records are written over REST`);
  return { root: String(base).replace(/\/+$/, ""), key };
}

async function getJson(url, key, doFetch, what) {
  const res = await doFetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  const text = await (res.text ? res.text().catch(() => "") : Promise.resolve(""));
  if (!res.ok) throw new CannotRun(`${what}: HTTP ${res.status} ${res.statusText ?? ""} -- ${text}`);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new CannotRun(`${what}: the answer was not JSON -- ${e.message}`);
  }
}

const logUrl = (root, cycleId) =>
  `${root}/rest/v1/ai_activity_log?select=id,agent_id,feature&visitor_id=eq.${encodeURIComponent(cycleId)}&order=id.asc`;
const cycleUrl = (root, cycleId) =>
  `${root}/rest/v1/runner_cycles?select=id,notes&id=eq.${encodeURIComponent(cycleId)}`;

// THE GATE'S READ. Imported by scripts/settle-ship.js, which is why it takes its env and its fetch:
// the regression drives the real function offline, never a copy of its rules.
export async function owedFor(cycleId, env = process.env, doFetch = fetch) {
  const { root, key } = endpoint(env);
  const logRows = await getJson(logUrl(root, cycleId), key, doFetch, "read the cycle's log rows");
  const cycleRows = await getJson(cycleUrl(root, cycleId), key, doFetch, "read the cycle row");
  const row = Array.isArray(cycleRows) ? cycleRows[0] : null;
  return returnRefusals({ logRows, notes: row ? row.notes : null });
}

function readJsonFile(value, flag) {
  let raw;
  try {
    raw = fs.readFileSync(value, "utf8");
  } catch (e) {
    throw new CannotRun(`--${flag}: cannot read ${value} (${e.code ?? e.message})`);
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new CannotRun(`--${flag}: ${value} is not JSON (${e.message})`);
  }
}

export async function builderReturn(
  argv,
  env = process.env,
  doFetch = fetch,
  runLog = runAgentLog,
  now = () => new Date(),
) {
  try {
    // ---- 1. cannot run: nothing is attempted, nothing is written -----------------------------
    const cycleId = arg(argv, "cycle-id");
    if (!cycleId || !UUID.test(cycleId)) {
      throw new CannotRun(`--cycle-id=<uuid> is required and must be a uuid -- both records are attributed to the cycle (got ${cycleId === undefined ? "nothing" : `"${cycleId}"`})`);
    }
    const model = arg(argv, "model");
    if (model === undefined || model.trim() === "") {
      throw new CannotRun("--model=<id> is required -- the audit row records THE MODEL THAT SERVED the Builder, and a guess there is worse than no row");
    }
    const builderPath = arg(argv, "builder");
    if (builderPath === undefined || builderPath.trim() === "") {
      throw new CannotRun("--builder=<file> is required -- the Builder's own JSON carries the outcome and the citations this row is made of");
    }
    const sessionArg = arg(argv, "session");
    if (sessionArg === undefined || sessionArg.trim() === "") {
      throw new CannotRun("--session=<file|none> is required -- `none` is a get_session that did not answer, and it is a DECLARED absence, never an omitted flag");
    }
    const { root, key } = endpoint(env);
    const answer = readJsonFile(builderPath, "builder");
    const session = sessionArg === "none" ? null : readJsonFile(sessionArg, "session");
    const outcome = answer === null || typeof answer !== "object" ? undefined : answer.outcome;
    if (outcome !== "pushed" && outcome !== "blocked") {
      throw new CannotRun(`--builder: \`outcome\` must be "pushed" or "blocked" (got ${JSON.stringify(outcome)}) -- a return with neither is not a return`);
    }
    const tokens = ["input-tokens", "output-tokens"]
      .map(name => (Array.isArray(argv) ? argv : []).find(a => String(a).startsWith(`--${name}=`)))
      .filter(a => a !== undefined)
      .map(String);

    // ---- 2. the two reads ---------------------------------------------------------------------
    const cycleRows = await getJson(cycleUrl(root, cycleId), key, doFetch, "read the cycle row");
    const cycleRow = Array.isArray(cycleRows) ? cycleRows[0] : null;
    if (!cycleRow) {
      throw new CannotRun(`${cycleId} matched no runner_cycles row -- nothing was written`);
    }
    let logRows = await getJson(logUrl(root, cycleId), key, doFetch, "read the cycle's log rows");

    // ---- 3. record 1: the Builder's ai_activity_log row --------------------------------------
    let line1;
    let row = builderRowOf(logRows);
    if (row) {
      line1 = `builder row ai_activity_log id=${row.id} was ALREADY logged -- agent-log.js not re-run (one builder row a cycle)`;
    } else {
      const status = runLog(logArgs(answer, { cycleId, model, tokens }), env);
      logRows = await getJson(logUrl(root, cycleId), key, doFetch, "re-read the cycle's log rows");
      row = builderRowOf(logRows);
      if (status !== 0 || !row) {
        return {
          code: 2,
          message: `builder-return: the Builder's log row did NOT land -- agent-log.js exited ${status}` +
            `${row ? "" : " and no ai_activity_log row for this cycle's Builder turn came back on the re-read"}` +
            `. Reading 1 was NOT written either: the settle refuses this cycle by name until both land.`,
        };
      }
      line1 = `builder row ai_activity_log id=${row.id} logged by scripts/agent-log.js (exit 0)`;
    }

    // ---- 4. record 2: reading 1 --------------------------------------------------------------
    const already = existingReadingOne(cycleRow.notes);
    let line2;
    if (already) {
      line2 = already;
    } else {
      line2 = readingOneLine(session, now().toISOString());
      const noted = await cycleNote([`--cycle=${cycleId}`, `--note=${line2}`], env, doFetch);
      if (noted.code !== 0) {
        return {
          code: 2,
          message: `builder-return: ${line1}\nbuilder-return: reading 1 did NOT land -- ${noted.message}`,
        };
      }
    }

    // ---- 5. both lines, and nothing else ------------------------------------------------------
    return { code: 0, message: `${line1}\n${line2}` };
  } catch (e) {
    return { code: 2, message: `builder-return: ${e instanceof CannotRun ? e.message : `${e.message}`}` };
  }
}

// SES-176: importing this module for its exports must never run the CLI.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { code, message } = await builderReturn(process.argv.slice(2));
  (code === 0 ? process.stdout : process.stderr).write(`${message}\n`);
  process.exit(code);
}
