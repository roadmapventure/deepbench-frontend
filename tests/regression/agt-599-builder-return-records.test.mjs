// DeepBench v7.0.1156 | tests/regression/agt-599-builder-return-records.test.mjs | AGT-599
//
// THE BUILDER'S RETURN WRITES BOTH RECORDS, AND THE SETTLE REFUSES A CYCLE THAT HOLDS NEITHER.
//
// The defect, measured on the real record (alive 2026-12-04): no script wrote the Builder's
// `ai_activity_log` row or took reading 1, and nothing refused a cycle missing either -- 13 of the
// 61 pushed ships since 2026-11-20 carry no builder row at all. Arm B1 is the writer, both records
// in one run; arm G is the gate's judgment on each half separately, so "refused" can never be a
// blanket answer; arm B3 is the re-run (one builder row a cycle, one note, by construction).
//
// OFFLINE, DISK ONLY. No credentials and no network: `builderReturn()` and `owedFor()` are handed a
// fake `fetch` and a fake `runLog`, and the only files written are two JSON fixtures under
// os.tmpdir(). The fake env carries an `.invalid` host, so a real request could not resolve even if
// one escaped.

import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import {
  builderReturn, logArgs, owedFor, returnRefusals, existingReadingOne, FEATURE,
} from "../../scripts/builder-return.js";
import { USAGE_FIELDS } from "../../scripts/token-reading.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SETTLE_REL = "scripts/settle-ship.js";

const CYCLE = "f38431dd-75f2-4e8f-bda5-381bd6657e10";
const MODEL = "claude-opus-5";
const ENV = { SUPABASE_URL: "https://agt599.invalid", SUPABASE_SERVICE_KEY: "not-a-real-key" };
const STAMP = "2026-12-04T09:00:00.000Z";
const NOW = () => new Date(STAMP);

// The Builder's own answer: `pushed`, citing two patterns. The citations are the half that must
// reach `agent-log.js` as a flag rather than be dropped on the floor (SES-424 slice 6).
const ANSWER = { outcome: "pushed", patterns_applied: [9, 10] };

// `get_session` as it answers when the harness HAS published a usage object: token-reading's four
// fields, 1 + 2 + 3 + 4, so reading 1 is 10 and a wrong field list cannot sum to it by accident.
const SESSION_WITH_USAGE = {
  external_metadata: { usage: Object.fromEntries(USAGE_FIELDS.map((f, i) => [f, i + 1])) },
};
// The common case here: a session whose harness has published nothing. Named absence, not silence.
const SESSION_NO_USAGE = { external_metadata: {} };

const BUILDER_ROW = { id: 90119, agent_id: "builder", feature: FEATURE };
const DESIGNER_ROW = { id: 90118, agent_id: "designer", feature: "design-kickoff:ds-kickoff-intent:depth0" };

function fixture(name, body) {
  const p = path.join(os.tmpdir(), `agt599-${name}-${process.pid}.json`);
  fs.writeFileSync(p, JSON.stringify(body));
  return p;
}

// The fake transport. It answers the two GETs the script makes, stores what a PATCH sends, and
// echoes the row back the way PostgREST does with `Prefer: return=representation` -- which is the
// shape `scripts/cycle-note.js` reads its success out of.
function harness({ notes = "prior", logRows = [] } = {}) {
  const state = { notes, logRows: logRows.map(r => ({ ...r })), patches: 0, logCalls: [], urls: [] };
  const json = body => ({
    ok: true, status: 200, statusText: "OK", text: async () => JSON.stringify(body),
  });
  const doFetch = async (url, opts = {}) => {
    const method = opts.method ?? "GET";
    state.urls.push(`${method} ${url}`);
    if (url.includes("/ai_activity_log")) return json(state.logRows);
    if (url.includes("/runner_cycles")) {
      if (method === "PATCH") {
        state.patches += 1;
        state.notes = JSON.parse(opts.body).notes;
      }
      return json([{ id: CYCLE, notes: state.notes }]);
    }
    throw new Error(`the script asked for a url this test does not serve: ${url}`);
  };
  // The spawn, faked at the seam: it records the argv and does what a real agent-log.js run does to
  // the record -- it puts the Builder's row there. A run that logged nothing is arm B1's red.
  const runLog = args => {
    state.logCalls.push(args);
    state.logRows.push({ ...BUILDER_ROW });
    return 0;
  };
  return { state, doFetch, runLog };
}

async function run() {
  const builderFile = fixture("builder", ANSWER);
  const sessionWith = fixture("session-usage", SESSION_WITH_USAGE);
  const sessionWithout = fixture("session-no-usage", SESSION_NO_USAGE);
  const argv = session => [
    `--cycle-id=${CYCLE}`, `--builder=${builderFile}`, `--model=${MODEL}`, `--session=${session}`,
  ];

  // ---- B1: one run writes BOTH records, and the gate then passes ----------------------------
  const h1 = harness();
  assert.deepStrictEqual(await owedFor(CYCLE, ENV, h1.doFetch),
    [
      "builder-turn-not-logged (no ai_activity_log row for this cycle's Builder turn)",
      "token-reading-one-not-taken (this cycle's notes carry no reading_1 line)",
    ],
    "B1 (before): a cycle with no builder row and no reading_1 note owes BOTH records by name — " +
    "this is the state 13 of 61 pushed ships since 2026-11-20 shipped in");

  const r1 = await builderReturn(argv(sessionWith), ENV, h1.doFetch, h1.runLog, NOW);
  assert.strictEqual(r1.code, 0, `B1: the run must exit 0 — got ${r1.code}: ${r1.message}`);

  assert.strictEqual(h1.state.logCalls.length, 1, "B1: agent-log.js is spawned exactly once");
  const EXPECTED_ARGS = [
    "--agent=builder",
    "--capability=build-ticket",
    `--model=${MODEL}`,
    "--ai-type=agent-turn",
    "--feature=build-ticket:bd-build-intent:depth0",
    `--cycle=${CYCLE}`,
    "--patterns-applied=9,10",
  ];
  assert.deepStrictEqual(h1.state.logCalls[0], EXPECTED_ARGS,
    "B1: the Builder's audit row is written with the six flags the runbook's own block carried, " +
    "plus the model's citations — a dropped --patterns-applied is how decision_pattern_citations " +
    "held 0 rows with the whole mechanism already shipped");
  assert.deepStrictEqual(logArgs(ANSWER, { cycleId: CYCLE, model: MODEL }), EXPECTED_ARGS,
    "B1: and the literal above is what the real logArgs() builds, not a copy of its rules");

  const EXPECTED_NOTE = `prior | reading_1: 10 (basis get_session) at ${STAMP}`;
  assert.strictEqual(h1.state.notes, EXPECTED_NOTE,
    "B1: reading 1 is appended to the cycle's own notes beside what was already there — " +
    "1+2+3+4 over token-reading's four USAGE_FIELDS, with the time it was taken");
  assert.strictEqual(h1.state.patches, 1, "B1: exactly one PATCH wrote that note");
  assert.strictEqual(r1.message, `builder row ai_activity_log id=${BUILDER_ROW.id} logged by scripts/agent-log.js (exit 0)\nreading_1: 10 (basis get_session) at ${STAMP}`,
    "B1: the command prints both records it wrote, naming the row's id — a message that describes " +
    "a write without naming it is the described-green this cycle's own bar refuses");

  assert.deepStrictEqual(await owedFor(CYCLE, ENV, h1.doFetch), [],
    "B1 (after): the gate now owes nothing — the same read that refused the cycle passes it, which " +
    "is the discriminator: a gate that cannot pass is not a gate");

  // ---- B2: no usage object -> a NAMED unmeasured reading, still written ----------------------
  const h2 = harness();
  const r2 = await builderReturn(argv(sessionWithout), ENV, h2.doFetch, h2.runLog, NOW);
  assert.strictEqual(r2.code, 0, `B2: exit 0 — got ${r2.code}: ${r2.message}`);
  assert.strictEqual(h2.state.notes, `prior | reading_1: unmeasured (no-usage-object) at ${STAMP}`,
    "B2: get_session often carries no usage here, and the reading is then a TIME with a named " +
    "reason — `unmeasured` with no cause is indistinguishable from nobody having looked (§19v)");
  assert.deepStrictEqual(await owedFor(CYCLE, ENV, h2.doFetch), [],
    "B2: an honestly-unmeasured reading still satisfies the gate — the gate grades that the " +
    "reading was TAKEN, never that a number came back");

  // ---- B3: re-run on B1's own state is a no-op that still exits 0 -----------------------------
  const r3 = await builderReturn(argv(sessionWith), ENV, h1.doFetch, h1.runLog, () => new Date("2027-01-01T00:00:00.000Z"));
  assert.strictEqual(r3.code, 0, `B3: a second run must exit 0 — got ${r3.code}: ${r3.message}`);
  assert.strictEqual(h1.state.logCalls.length, 1,
    "B3: one builder row a cycle — the row is looked for BEFORE agent-log.js is spawned, so the " +
    "second run spawns nothing");
  assert.strictEqual(h1.state.patches, 1, "B3: and appends no second note");
  assert.strictEqual(h1.state.notes, EXPECTED_NOTE,
    "B3: the notes column is byte-identical after the re-run — the later `now` never reached it");
  assert.strictEqual(existingReadingOne(h1.state.notes), `reading_1: 10 (basis get_session) at ${STAMP}`,
    "B3: and the reading it reports back is the one already on the row, cut at the pipe");

  // ---- G: the gate's judgment on each half, separately ---------------------------------------
  const OWED_ROW = "builder-turn-not-logged (no ai_activity_log row for this cycle's Builder turn)";
  const OWED_READING = "token-reading-one-not-taken (this cycle's notes carry no reading_1 line)";
  assert.deepStrictEqual(
    returnRefusals({ logRows: [DESIGNER_ROW, BUILDER_ROW], notes: `x | reading_1: unmeasured (tool-unavailable) at ${STAMP}` }),
    [], "G: both records present owes nothing");
  assert.deepStrictEqual(
    returnRefusals({ logRows: [DESIGNER_ROW], notes: `reading_1: 7 (basis get_session) at ${STAMP}` }),
    [OWED_ROW],
    "G: a cycle whose only logged turn is the DESIGNER's owes the builder row — agent_id alone " +
    "decides this, and a sibling agent's row must never satisfy it");
  assert.deepStrictEqual(
    returnRefusals({ logRows: [BUILDER_ROW], notes: "x" }), [OWED_READING],
    "G: a logged Builder turn with no reading_1 line owes the reading, and only the reading");
  assert.deepStrictEqual(
    returnRefusals({ logRows: [], notes: "x" }), [OWED_ROW, OWED_READING],
    "G: a cycle holding neither owes both, in the order step 7 takes them");
  assert.deepStrictEqual(
    returnRefusals({ logRows: [{ agent_id: "builder", feature: "run-project:rp-intent:depth0", id: 1 }], notes: "x" }),
    [OWED_ROW, OWED_READING],
    "G: a `builder` row whose feature is NOT a build-ticket turn is not this cycle's Builder " +
    "turn — the capability half of the feature string is part of the test");

  // ---- S: the gate is read on the settle's ordinary door, BEFORE the status write -------------
  const settleSrc = fs.readFileSync(path.join(ROOT, SETTLE_REL), "utf8").replace(/\r\n/g, "\n");
  const gateAt = settleSrc.indexOf("await owedFor(");
  const writeAt = settleSrc.indexOf("\n  await applySettle({");
  assert.ok(gateAt !== -1, `${SETTLE_REL} must read the gate with \`await owedFor(\` — without it nothing refuses a cycle that recorded neither half of its Builder's return`);
  assert.ok(writeAt !== -1, `${SETTLE_REL} must still hold its \`  await applySettle({\` status write`);
  assert.ok(gateAt < writeAt,
    `S: the gate must be read BEFORE the status write (owedFor at ${gateAt}, applySettle at ${writeAt}) — ` +
    "a refusal decided after the write is a report, not a gate (AGT-506's own rule, applied here)");
  assert.ok(/import \{ owedFor \} from "\.\/builder-return\.js";/.test(settleSrc),
    `${SETTLE_REL} must import owedFor from ./builder-return.js — one reader, never a second copy of the two refusals`);

  for (const p of [builderFile, sessionWith, sessionWithout]) fs.rmSync(p, { force: true });
}

export default run;
selfRun(import.meta.url, run);
