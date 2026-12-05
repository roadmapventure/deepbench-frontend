// DeepBench v7.0.1171 | tests/regression/agt-365-grade-in-a-minute.test.mjs | AGT-365 -- a health
// reading is graded a minute after it fires, not five: public.db_health_complete() holds the
// completing loop public.db_health_tick() carried, the tick calls it, pg_cron job db-health-grade
// runs it at minutes 1-56/5, and public.test_slot_acquire() issues no NEW grant while the newest
// reading is fired but not yet graded (90 s at most).
//
// Red on the unchanged tree: the mirror docs/design/agt-365-grade-in-a-minute.sql is absent (arm A
// cannot read it), and docs/ARCHITECTURE.md carries no `# Amended v7.0.1171 |` line.
//
// ARMS.
//   A  PURE + STATIC. `mayGrant()` below is the acquire grant line as changed, written once in JS
//      and asserted over each case the kickoff names -- every case asserts WHICH condition
//      refused, not only that a refusal happened (STANDARDS.md Section 4, the LOO-013 lesson).
//      The mirror SQL is then read as text: it must carry the new function, the 90 s window, the
//      cron schedule, the named-role REVOKE (.claude/rules/supabase-column-grants.md's 2026-09-02
//      addendum -- functions default OPEN) and its own AGT365_UNDO discriminator, and
//      askedStatements() must name nothing (no statement leads with DROP, DELETE or TRUNCATE, so
//      the connector applies it unattended). ARCHITECTURE.md must carry both sentences.
//   B  LIVE, READ-ONLY (else declared not-run). Over the graded readings taken since the apply,
//      the MEDIAN taken_at - fired_at must be at most 120 s. That is the ticket's whole business
//      outcome: before this ship all 4,032 graded readings kept were graded 299-301 s after
//      firing. Read-only by construction -- no rpc, no write (pattern:76).
//   C  DECLARED NOT-RUN: QA 1, the fixture walk, needs one rolled-back transaction.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import { askedStatements } from "../../scripts/migration-statements.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const MIRROR = path.join(ROOT, "docs", "design", "agt-365-grade-in-a-minute.sql");
const ARCH = path.join(ROOT, "docs", "ARCHITECTURE.md");
const UP_NAME = "agt365_grade_in_a_minute";
const HOLD_MS = 90_000;

// public.test_slot_acquire(text, uuid)'s grant line, as this ship leaves it. `newest` is the
// newest db_health_readings row by id, or null/undefined when there is none.
//   { held, cap, pos, newest: { level, error, fired_at } | null, now }  -- fired_at/now in ms
export function mayGrant({ held, cap, pos, newest, now }) {
  return held < (cap ?? 0) && pos === 1
    && !(newest && newest.level == null && newest.error == null && now - newest.fired_at < HOLD_MS);
}

const NOW = Date.UTC(2026, 11, 5, 10, 45, 0);
const reading = (ageSeconds, over = {}) =>
  ({ level: null, error: null, fired_at: NOW - ageSeconds * 1000, ...over });
const slot = (over = {}) => ({ held: 0, cap: 1, pos: 1, newest: null, now: NOW, ...over });

async function run() {
  // ---- A. the grant line, case by case -----------------------------------------------------
  // The line is free and ours in every case below, so the ONLY thing that can refuse is the
  // ungraded-reading clause this ship added -- which is what makes each case discriminating.
  assert.equal(mayGrant(slot()), true, "free line, first in line, no reading at all: granted");
  assert.equal(mayGrant(slot({ newest: reading(40) })), false,
    "an UNGRADED reading 40 s old refuses the grant -- the line has not read it yet");
  assert.equal(mayGrant(slot({ newest: reading(100) })), true,
    "the same ungraded reading at 100 s is past the 90 s hold: granted, so a dead grading job cannot wedge the line");
  assert.equal(mayGrant(slot({ newest: reading(90) })), true, "the hold is strict: exactly 90 s is no longer held");
  assert.equal(mayGrant(slot({ newest: reading(89.9) })), false, "just inside 90 s still refuses");
  assert.equal(mayGrant(slot({ newest: reading(40, { error: "pg_net: no response" }) })), true,
    "an ungraded reading 40 s old that ERRORED is granted -- it will never be graded, so waiting on it is a wedge");
  assert.equal(mayGrant(slot({ newest: reading(40, { level: "green" }) })), true,
    "a GRADED reading 40 s old is granted -- the line has read it");
  assert.equal(mayGrant(slot({ newest: reading(40, { level: "red" }) })), true,
    "a graded red reading passes THIS clause; the capacity it forces is what refuses (QA 1 A4)");
  // The two conditions that predate this ship still refuse, each on its own.
  assert.equal(mayGrant(slot({ cap: null })), false, "a null capacity grants nothing (coalesce(v_cap, 0))");
  assert.equal(mayGrant(slot({ cap: 0 })), false, "capacity 0 grants nothing");
  assert.equal(mayGrant(slot({ held: 1, cap: 1 })), false, "a full line grants nothing");
  assert.equal(mayGrant(slot({ pos: 2 })), false, "second in line grants nothing");
  assert.equal(mayGrant(slot({ pos: 2, newest: reading(40) })), false, "both refusals together still refuse");
  assert.equal(mayGrant(slot({ held: 0, cap: 2, newest: reading(40, { level: "green" }) })), true,
    "a graded reading with headroom grants");

  // ---- A. the mirror, as text --------------------------------------------------------------
  assert.ok(fs.existsSync(MIRROR), "the migration mirror docs/design/agt-365-grade-in-a-minute.sql must exist");
  const sql = fs.readFileSync(MIRROR, "utf8");
  const must = [
    "CREATE OR REPLACE FUNCTION public.db_health_complete()",
    "interval '90 seconds'",
    "'1-56/5 * * * *'",
    "FROM PUBLIC, anon, authenticated, service_role",
    "AGT365_UNDO",
  ];
  const missing = must.filter(m => !sql.includes(m));
  assert.deepEqual(missing, [], `the mirror must carry every piece of the ship; missing ${JSON.stringify(missing)}`);
  const overloads = sql.match(/CREATE OR REPLACE FUNCTION public\.db_health_complete\(/g) ?? [];
  assert.equal(overloads.length, 1, "one db_health_complete, never a second signature (.claude/rules/supabase-function-signature.md)");
  const asked = askedStatements(sql);
  assert.equal(asked.length, 0,
    `no statement may lead with DROP, DELETE or TRUNCATE, or the connector asks a human and the ` +
    `cycle stalls; named ${JSON.stringify(asked)}`);

  // ---- A. the architecture, as text --------------------------------------------------------
  assert.ok(fs.existsSync(ARCH), "docs/ARCHITECTURE.md must exist");
  const arch = fs.readFileSync(ARCH, "utf8");
  const archMissing = ["public.test_slot_tune()", "public.db_health_complete()", "db-health-grade"]
    .filter(m => !arch.includes(m));
  assert.deepEqual(archMissing, [],
    `ARCHITECTURE.md must carry AGT-349's sentence and this ship's; missing ${JSON.stringify(archMissing)}`);
  const amended = arch.split(/\r?\n/).filter(l => l.startsWith("# Amended v7.0.1171 |"));
  assert.equal(amended.length, 1,
    `exactly one \`# Amended v7.0.1171 |\` line, never a second copy; got ${amended.length}`);

  // ---- B. live, read-only ------------------------------------------------------------------
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY ?? "";
  const skip = reason => notRun("AGT-365 arm B (the median grade lag over the readings since the apply)", reason);
  if (!url || !key) {
    skip("no SUPABASE_URL / SUPABASE_SERVICE_KEY in env -- the grade lag is a database measurement. Arm A ran. " +
      "Credentialed: node --env-file-if-exists=.env.local tests/regression/run-all.js");
  } else {
    const get = async q => {
      const res = await fetch(`${url}/rest/v1/${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      assert.equal(res.status, 200, `GET ${q} -> HTTP ${res.status} (400/404 = the migration is not live)`);
      return res.json();
    };
    const downs = await get(
      `runner_migration_downs?up_name=eq.${UP_NAME}&select=captured_at&order=captured_at.asc&limit=1`);
    const capturedAt = downs?.[0]?.captured_at;
    if (!capturedAt) {
      skip(`no runner_migration_downs row for up_name ${UP_NAME} -- the migration has not been applied yet, ` +
        "so there is no post-ship reading to measure. Arm A ran.");
    } else {
      const rows = await get(
        "db_health_readings?select=id,fired_at,taken_at&level=not.is.null" +
        `&fired_at=gte.${encodeURIComponent(capturedAt)}&order=id.desc&limit=12`);
      if (!Array.isArray(rows) || rows.length < 6) {
        skip(`only ${Array.isArray(rows) ? rows.length : 0} graded reading(s) since the apply at ${capturedAt}; ` +
          "the median needs 6. Readings fire every 5 minutes, so this measures from ~30 minutes after the ship. Arm A ran.");
      } else {
        const lags = rows
          .map(r => (new Date(r.taken_at).getTime() - new Date(r.fired_at).getTime()) / 1000)
          .filter(Number.isFinite)
          .sort((x, y) => x - y);
        assert.equal(lags.length, rows.length, "every graded reading must carry a readable fired_at and taken_at");
        const mid = Math.floor(lags.length / 2);
        const median = lags.length % 2 ? lags[mid] : (lags[mid - 1] + lags[mid]) / 2;
        assert.ok(median <= 120,
          `the median grade lag over the ${lags.length} graded readings since the apply must be at most 120 s ` +
          `(it was 299-301 s before this ship); got ${median} s, lags ${JSON.stringify(lags)}`);
        console.log(`    [AGT-365 live] median grade lag ${median} s over ${lags.length} graded readings since ${capturedAt}`);
      }
    }
  }

  // ---- C. declared, never skipped ----------------------------------------------------------
  notRun("AGT-365 arm C (QA 1, the fixture walk)",
    "QA 1 -- the window forced green, two net._http_response rows (-365001, -365002), one UNGRADED " +
    "reading 40 s old naming them, holder agt365-a first in line with a free slot; A1 acquire NOT " +
    "granted at green, A2 the same reading aged to 100 s granted, A3 db_health_complete() grading it " +
    "red on `swap used 1000 MB >= red 850 MB`, A4 holder agt365-b NOT granted at red with capacity 0 " +
    "-- writes net._http_response, db_health_readings, test_slots and runner_settings, so it needs ONE " +
    "transaction rolled back. It is not possible over PostgREST and a test never leaves that fixture " +
    "behind (pattern:76). It lives inside the migration's own DO block, undone by " +
    "`RAISE EXCEPTION 'AGT365_UNDO'`, and arm A asserts that discriminator is present in the mirror.");
}

selfRun(import.meta.url, run);
export default run;
