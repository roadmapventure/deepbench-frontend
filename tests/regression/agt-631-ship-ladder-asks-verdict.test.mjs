// DeepBench v7.0.1163 | tests/regression/agt-631-ship-ladder-asks-verdict.test.mjs | AGT-631 --
// THE SHIP DECISION ASKS THE VERDICT WHETHER THIS JUDGMENT WAS ALREADY PAID, AND THE CLASS STAYS.
//
// THE DEFECT THIS GUARDS, measured live on the unchanged tree rather than recalled:
// `record_ship_decision()` sets `v_wc := public.ladder_work_class(v_class)` off the TICKET's
// priority_class and never reads the verdict's own `ladder_applied_at`, though `v_verdict` holds
// the whole row. `sweep_decision_windows()` then promotes any open decision still carrying
// `ladder_applied_at is null` when its window closes -- so a ship whose verdict was ALREADY paid,
// or which is a re-grade of an earlier verdict (AGT-609 under current rules, AGT-245 on the
// delivered delta), pays the rung a SECOND time off one piece of judgment. 6 open ship rows stood
// classed and unstamped on a stamped verdict at the baseline, one already past its window.
//
// WHY THE FIX IS A STAMP AND NOT A NULL CLASS, which is the one thing a later editor will be
// tempted to "simplify": `reverse_decision()` demotes off `ladder_work_class` ALONE, so passing
// NULL as record_decision()'s 7th argument would silence the demote M6-07 promises on a reversal.
// The stamp suppresses instead -- the sweep guards its promote with `ladder_applied_at is null`
// and its `if r.kind = 'ship'` close sits OUTSIDE that guard, so SES-320's auto-done exit still
// fires. THAT IS WHY ARM A ASSERTS THE 7th ARGUMENT IS STILL `v_wc` as hard as it asserts the
// stamp: the two halves are one decision, and keeping only one of them is a regression.
//
// TWO ARMS, each naming what it proves.
//
//   A, PURE, over the migration's own text ABOVE its `-- down` marker (the exact text the
//     connector is sent, cut by scripts/migration-statements.js upText() rather than by a second
//     copy of that rule here): the stamp is written with `coalesce(v_verdict.ladder_applied_at,
//     now())`, the class still travels as record_decision()'s 7th argument, and the two `like`
//     patterns ARE the exported REGRADE_PREFIX literals of scripts/regrade-current.js and
//     scripts/regrade-delivered.js plus `%` -- imported, never retyped, so a producer renaming its
//     prefix turns this red instead of silently un-stamping every re-grade. Each check that could
//     pass vacuously is run again over a mutated body and must THROW (the LOO-013 lesson: assert
//     WHICH branch fired).
//   B, LIVE, read-only, credential-gated, and gated AGAIN on the migration's captured down: with
//     no row for this up_name the migration has not been applied, so arm B is `notRun` rather
//     than red. From the capture forward, NO ship decision on a stamped or re-graded verdict may
//     carry a null `ladder_applied_at`.
//
// WHAT THIS DOES NOT ASSERT, AND MUST NOT. The ledger is not clean and this ship did not clean it:
// AGT-631 is forward-only, so the 82 promotes already counted and the 25 re-grade promotes stay
// (AGT-793 holds the third double-count). An assertion over the whole history would therefore
// stand red on rows this change deliberately left alone. Arm B grades the CHANGE (pattern:162),
// bounded to decisions recorded AFTER the down was captured, and REPORTS the historical counts
// instead of asserting them.
//
// NOT RUN, and these are structural rather than unfinished: `pg_proc`, `pg_get_functiondef()` and
// a rolled-back fixture are all unreachable over PostgREST (SES-310), so "exactly one overload",
// "provolatile = v", the EXECUTE grants and the three-arm discriminator live in the migration's
// own trailing `do $$` gate, which raises and rolls the whole apply back. A permanent test never
// writes the board (SES-196 / SES-218 / SES-275), so nothing here inserts a fixture.
//
// Invocation: node tests/regression/agt-631-ship-ladder-asks-verdict.test.mjs
// (STANDARDS.md Section 2 rule 5 for the credentialed form.)

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import { upText } from "../../scripts/migration-statements.js";
import { REGRADE_PREFIX as CURRENT_PREFIX } from "../../scripts/regrade-current.js";
import { REGRADE_PREFIX as DELIVERED_PREFIX } from "../../scripts/regrade-delivered.js";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const UP_SQL_REL = "docs/design/agt-631-ship-ladder-asks-verdict.sql";
const UP_NAME = "agt631_ship_ladder_asks_verdict";

const STAMP_WRITE = "set ladder_applied_at = coalesce(v_verdict.ladder_applied_at, now())";
const FUNCTION_TAG = "$function$";
const RECORD_DECISION = "public.record_decision";

// The baseline's own numbers, REPORTED by arm B and asserted by nothing: 131 promotes stood paid
// at the measurement -- 82 already counted, 25 off a re-grade, 24 unattributable -- and 6 open
// ship rows were classed and unstamped on a paid verdict.
const REPORTED = Object.freeze({ promotes: 131, counted: 82, regrades: 25, unattributable: 24, thenOpen: 6 });

function read(rel) {
  return fs.readFileSync(path.join(REPO, rel), "utf8");
}

// The text the connector is actually sent. upText() is imported rather than re-implemented: a
// second copy of the `-- down` rule is how the two drift apart, and grading the whole file would
// grade the hand-kept undo below the marker as if it were going to run.
function up() {
  return upText(read(UP_SQL_REL));
}

// The function body as the database will hold it: everything between the first and last
// dollar-quote tag of the `$function$` pair. Read this way on purpose -- the migration also
// carries a `do $$` QA gate that DOES raise, and grading the whole up for a `raise` would
// conflate the gate (which must fail loudly) with the function (which must not).
function functionText(upSql) {
  const open = upSql.indexOf(FUNCTION_TAG);
  const close = upSql.lastIndexOf(FUNCTION_TAG);
  assert.ok(open !== -1 && close > open,
    `${UP_SQL_REL} must carry the function between two ${FUNCTION_TAG} tags`);
  return upSql.slice(open + FUNCTION_TAG.length, close);
}

// Top-level arguments of a call, quote- and depth-aware. Needed rather than a substring match
// because argument 5 is itself a `format(...)` call carrying four commas of its own -- a naive
// split on "," reports eleven arguments and could never see that the 7th is the work class.
function callArgs(sql, callee) {
  const at = sql.indexOf(`${callee}(`);
  assert.ok(at !== -1, `the up must call ${callee}(`);
  let i = at + callee.length + 1;
  let depth = 1;
  let inStr = false;
  let cur = "";
  const args = [];
  for (; i < sql.length; i++) {
    const ch = sql[i];
    if (inStr) {
      if (ch === "'") {
        if (sql[i + 1] === "'") { cur += "''"; i++; continue; }   // an escaped quote, not the end
        inStr = false;
      }
      cur += ch;
      continue;
    }
    if (ch === "'") { inStr = true; cur += ch; continue; }
    if (ch === "(") { depth++; cur += ch; continue; }
    if (ch === ")") {
      depth--;
      if (depth === 0) { args.push(cur); break; }
      cur += ch;
      continue;
    }
    if (ch === "," && depth === 1) { args.push(cur); cur = ""; continue; }
    cur += ch;
  }
  assert.equal(depth, 0, `${callee}( is never closed in the up -- the call cannot be graded`);
  return args.map(a => a.replace(/--[^\n]*/g, " ").replace(/\s+/g, " ").trim());
}

// Every index at which `needle` occurs in `sql`. Used instead of a quoted-literal parser on
// purpose: this file is dense with prose comments carrying apostrophes ("a cycle's delivery") and
// with string literals carrying ` -- `, so neither quote-pairing nor comment-stripping alone can
// walk it correctly, and a parser that gets it wrong fails on the prose rather than on the SQL.
function occurrences(sql, needle) {
  const out = [];
  for (let i = sql.indexOf(needle); i !== -1; i = sql.indexOf(needle, i + 1)) out.push(i);
  return out;
}

// Factored out so the control below can run the SAME check over a mutated body and require it to
// throw. A control that re-implements the check it controls proves nothing about the check.
function theStampIsWrittenFromTheVerdict(fn) {
  const hits = fn.split(STAMP_WRITE).length - 1;
  assert.equal(hits, 1,
    `the function body must write the stamp EXACTLY once as \`${STAMP_WRITE}\`, got ${hits} -- ` +
    "coalesce is what carries a PAID verdict's own stamp over verbatim instead of re-dating it to " +
    "now(), and a re-dated stamp makes a second payment look like a first");
}

function theClassStillTravels(fn) {
  const args = callArgs(fn, RECORD_DECISION);
  assert.equal(args.length, 7,
    `${RECORD_DECISION}( must still be called with 7 arguments, got ${args.length}: ${args.join(" | ")}`);
  assert.equal(args[6], "v_wc",
    `${RECORD_DECISION}('s 7th argument must still be \`v_wc\`, got \`${args[6]}\` -- NULLing the ` +
    "class is the tempting shortcut and it silences reverse_decision()'s demote, which reads " +
    "ladder_work_class ALONE (M6-07). The stamp suppresses the double promote; the class stays.");
}

// --- arm A: the migration's own text ----------------------------------------------------------

function theUpStampsFromTheVerdictAndKeepsTheClass() {
  const upSql = up();
  const fn = functionText(upSql);

  theStampIsWrittenFromTheVerdict(fn);
  // Scoped to the function BODY, never the whole up: the file's own header prose quotes
  // `v_dec := public.record_decision(` while explaining where the block went, and a parser handed
  // the whole text would grade that sentence instead of the call.
  theClassStillTravels(fn);

  // The stamp is written only under the ask, never unconditionally: the guard names the verdict's
  // own column, so a first, unstamped, un-re-graded judgment still reaches the sweep unstamped --
  // M6-07's input, and the control arm of the migration's own gate.
  assert.ok(fn.includes("if v_wc is not null and (v_verdict.ladder_applied_at is not null"),
    "the stamp must be guarded by `if v_wc is not null and (v_verdict.ladder_applied_at is not " +
    "null ...` -- an unguarded stamp silences every FIRST promote, not just the duplicates");

  // THE ANCHORS, and this is the half that makes the two `like` patterns mean something: they are
  // the literals the producing scripts actually write, imported from them rather than retyped.
  const expected = [`${CURRENT_PREFIX}%`, `${DELIVERED_PREFIX}%`];
  const fnLikes = [...fn.matchAll(/like\s+'((?:[^']|'')*)'/gi)].map(m => m[1]);
  for (const want of expected) {
    assert.ok(fnLikes.includes(want),
      `the function body must test \`like '${want}'\` -- that string is REGRADE_PREFIX as its own ` +
      "producer exports it, and a hand-typed near-miss un-stamps every re-grade in silence");
  }
  assert.equal(fnLikes.length, 2,
    `the function body must carry EXACTLY the two re-grade \`like\` patterns, got ${fnLikes.length}: ` +
    `${fnLikes.join(" | ")}`);

  // NO SECOND SPELLING ANYWHERE IN THE APPLIED TEXT. The migration also re-stamps the 6 standing
  // rows and gates itself with a fixture verdict, so each prefix appears in several statements;
  // EVERY occurrence of a prefix's distinctive head must begin an exact copy of the exported
  // value. A truncated or mistyped variant matches nothing at runtime and un-stamps silently,
  // which is the one failure mode a `like` pattern has.
  for (const [head, prefix] of [["AGT-609 re-grade", CURRENT_PREFIX],
                                ["AGT-245 delta re-grade", DELIVERED_PREFIX]]) {
    const at = occurrences(upSql, head);
    assert.ok(at.length > 0,
      `the applied text must carry '${head}' -- without it nothing tests for a re-grade at all`);
    for (const i of at) {
      assert.ok(upSql.startsWith(prefix, i),
        `'${head}' at offset ${i} does not begin the exported REGRADE_PREFIX ` +
        `${JSON.stringify(prefix)}; it reads ${JSON.stringify(upSql.slice(i, i + prefix.length))}`);
    }
  }

  // The class the ladder reads still comes off the board through ladder_work_class(), not from a
  // CASE the AGT-631 block could have introduced (SES-122a removed exactly that duplicate once).
  assert.ok(fn.includes("v_wc := public.ladder_work_class(v_class);"),
    "the work class must still be derived by public.ladder_work_class(v_class)");
}

// --- arm A's controls: each check above must FAIL on a body that lost the change ---------------

function theChecksHaveTeeth() {
  const upSql = up();
  const fn = functionText(upSql);

  // (1) The stamp write removed -- which is origin/dev's function exactly.
  const withoutStamp = fn.split("\n").filter(l => !l.includes(STAMP_WRITE)).join("\n");
  assert.ok(withoutStamp.length < fn.length, "the control must actually remove the stamp line");
  assert.throws(
    () => theStampIsWrittenFromTheVerdict(withoutStamp),
    /EXACTLY once/,
    "with the stamp write removed, arm A's own check must FAIL -- otherwise it would have passed " +
    "on the pre-change body too and grades nothing"
  );

  // (2) The class NULLed -- the shortcut this ticket refused. The mutation is asserted to have
  // landed before the check is run over it, so a no-op replace cannot fake the control.
  const nulled = fn.replace("    v_wc\n  );", "    NULL\n  );");
  assert.notEqual(nulled, fn,
    "the control must actually NULL record_decision()'s 7th argument; the call's shape changed");
  assert.equal(callArgs(nulled, RECORD_DECISION)[6], "NULL", "the mutation must reach argument 7");
  assert.throws(
    () => theClassStillTravels(nulled),
    /7th argument must still be `v_wc`/,
    "with the class NULLed, arm A's own check must FAIL -- that is the regression it exists to catch"
  );
}

// --- arm B: live, read-only -------------------------------------------------------------------

async function restRows(base, key, pathAndQuery) {
  const res = await fetch(`${base.replace(/\/+$/, "")}/rest/v1/${pathAndQuery}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`${pathAndQuery} returned HTTP ${res.status} ${res.statusText}`);
  const body = await res.json();
  if (!Array.isArray(body)) throw new Error(`${pathAndQuery} returned a non-array payload`);
  return body;
}

// The verdict a ship decision's summary names, in the shape record_ship_decision()'s own format()
// writes it. A summary naming none yields null and is skipped -- the same skip the migration takes.
function verdictIdOf(summary) {
  const m = String(summary ?? "").match(/on verdict ([0-9a-f-]{36})/);
  return m ? m[1] : null;
}

async function noShipSinceTheCaptureIsUnstampedOnAPaidVerdict() {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!base || !key) {
    notRun(
      "arm B, the live read: that no ship decision recorded since the migration's down was " +
        `captured carries a null ladder_applied_at on a verdict that is itself stamped or opens ` +
        "with either re-grade prefix",
      "SUPABASE_URL and/or SUPABASE_SERVICE_KEY are absent. runner_decisions, runner_verdicts and " +
        "runner_migration_downs are service_role-only (anon and authenticated hold zero privileges, " +
        "DAT-18), so the anon key cannot substitute. Arm A above still ran, and its controls ARE " +
        "the discriminator on the shipped text. Canonical invocation: STANDARDS.md Section 2 rule 5.",
    );
    return;
  }

  // THE APPLY GATE. No captured down for this up_name means the migration has not been applied on
  // this project, so there is no change to grade here and arm B declares itself rather than
  // reddening a suite over work the orchestrator has not sent yet.
  const downs = await restRows(base, key,
    `runner_migration_downs?up_name=eq.${encodeURIComponent(UP_NAME)}` +
    "&select=captured_at,classification&order=captured_at.asc");
  if (downs.length === 0) {
    notRun(
      `arm B, the live read for '${UP_NAME}'`,
      `runner_migration_downs holds no row for up_name '${UP_NAME}', so the migration is not ` +
        "applied here and there is nothing after the capture to read. Arm A graded the shipped " +
        "text. This becomes a real assertion the moment the orchestrator applies the migration.",
    );
    return;
  }
  const capturedAt = String(downs[0].captured_at);

  const ships = await restRows(base, key,
    "runner_decisions?kind=eq.ship&select=id,backlog_id,summary,ladder_work_class," +
    `ladder_applied_at,decided_at&decided_at=gte.${encodeURIComponent(capturedAt)}&order=decided_at.asc`);

  // Only a CLASSED row has a rung to pay, and the sweep's promote is guarded by
  // `ladder_work_class is not null` -- an untracked class is unstamped by design and promotes
  // nothing, so it is not an offender. Same predicate the migration's (b) pass uses.
  const classed = ships.filter(s => s.ladder_work_class !== null && s.ladder_applied_at === null);
  const wanted = [...new Set(classed.map(s => verdictIdOf(s.summary)).filter(Boolean))];

  const verdicts = new Map();
  for (let i = 0; i < wanted.length; i += 40) {
    const chunk = wanted.slice(i, i + 40);
    const rows = await restRows(base, key,
      `runner_verdicts?select=id,ladder_applied_at,reasoning&id=in.(${chunk.join(",")})`);
    for (const v of rows) verdicts.set(String(v.id), v);
  }

  const paid = v => v.ladder_applied_at !== null ||
    String(v.reasoning ?? "").startsWith(CURRENT_PREFIX) ||
    String(v.reasoning ?? "").startsWith(DELIVERED_PREFIX);

  const offenders = classed.filter(s => {
    const v = verdicts.get(String(verdictIdOf(s.summary)));
    return v ? paid(v) : false;      // a verdict nobody can read is not evidence either way
  });

  assert.deepEqual(
    offenders.map(o => `${o.backlog_id} (${o.id})`),
    [],
    `every classed ship decision recorded since ${capturedAt} on a stamped or re-graded verdict ` +
    `must carry a stamp; ${offenders.length} of ${ships.length} do not, so the sweep will pay ` +
    "those rungs a second time off judgment that was already paid"
  );

  // REPORTED, NEVER ASSERTED -- the forward-only boundary this ship drew. Nothing already counted
  // is rewound: the 82 promotes already paid and the 25 off a re-grade stay as they are, and
  // AGT-793 holds the third double-count.
  console.log(
    `         [REPORT] AGT-631 is forward-only. At the baseline: ${REPORTED.promotes} promotes paid ` +
    `(${REPORTED.counted} counted, ${REPORTED.regrades} re-grades, ${REPORTED.unattributable} ` +
    `unattributable) and ${REPORTED.thenOpen} then-open ship rows classed and unstamped on a paid ` +
    `verdict -- none rewound (AGT-793 holds the third double-count). Read live since ${capturedAt}: ` +
    `${ships.length} ship decision(s), ${classed.length} classed and unstamped, ` +
    `${verdicts.size} verdict(s) resolved, ${offenders.length} offender(s).`
  );
}

export default async function run() {
  theUpStampsFromTheVerdictAndKeepsTheClass();
  theChecksHaveTeeth();
  await noShipSinceTheCaptureIsUnstampedOnAPaidVerdict();
}

selfRun(import.meta.url, run);
