// DeepBench v7.0.1181 | tests/regression/agt-622-correct-refusal-not-waste.test.mjs | AGT-622 -- a correct refusal is not waste
//
// FEATURE: AGT-622. Measured live on `runner_waste_by_cause(168)` 2026-12-05, before this ship:
// 300 cycles in the window, 229 counted WASTE, 43 having moved a ticket -- and 136 of the 229 were
// `runner_should_boot()` refusing exactly as designed (`weekly_pace` 66, `lanes_full` 43 at
// `max_lanes` 1, `weekly_wall` 27). A limit working is not a wasted cycle, so the published brief's
// "229 wasted of 296 (77.4%)" was handing John a burn-down list that mostly held his own
// protections. Re-graded, the same window reads 93 of 300 (31%).
//
// WHY THIS FILE HAS TO EXIST AT ALL, and it is the whole reason it is written the way it is: the
// headline figure MOVES ON A DATA CHANGE ALONE. Seven `UPDATE`s on `runner_waste_causes` take the
// percentage from 77.4% to 31% with the renderer untouched, so "the number got better" is worth
// nothing as evidence -- a cycle that quietly fell out of the detail would improve the headline
// exactly the same way. Each arm below is therefore written to be red for a DIFFERENT wrong way of
// arriving at a better number:
//
// (A) THE ACCOUNTING IDENTITY, not the figure. The lead now names FOUR figures, and this arm
//     asserts they close: `total === moved + wasted + neither`, AND the table's own `cycles`
//     column still sums to `total`. That second half is the one that matters -- it is what makes
//     "the headline improved because a cycle left the table" red rather than green. Before this
//     ticket the lead named three figures and left 164 of 300 cycles in an unnamed complement,
//     which is a report no reader can close.
//
// (B) THE MEMBERSHIP, read out of the shipped SQL rather than restated here. The SEVEN re-graded
//     causes and the FIVE kept stalls are parsed from `docs/design/agt-622-waste-regrade.sql` --
//     the byte-identical mirror of the applied migration -- so this arm grades THE CHANGE and not
//     the live world (pattern:162). Flipping a different row is red here: `meter_stale`,
//     `no_budget_row`, `nothing_pickable`, `lanes_full_self` and `unattributed` stay WASTE on
//     purpose, because calling a stall a correct refusal hides real waste just as badly as
//     calling a working limit waste did.
//
// (C) THE CONTROL, in memory and NEVER on disk (pattern:76): forcing `counts_as_waste` back to
//     true on the seven must raise `wasted` by exactly their summed `n` and drop `neither` by the
//     same, with `total` and `moved` unmoved. A renderer deriving waste as `total - moved` would
//     print an unchanged figure through that flip and pass arms A and B by luck; it fails here.
//
// NO SETTING IS GRADED ANYWHERE IN THIS FILE. The pace stop, the weekly wall and `max_lanes` are
// John's alone (pattern:80); AGT-622 is about how a cycle is COUNTED, never about what refuses it.
//
// NO CREDENTIALS, no network, no Supabase, no model call, no writes: every arm is the pure
// renderer driven from a fixture, plus one read-only source parse.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun } from "./_lib/self-run.js";
import { renderWastedCycles, asOf } from "../../scripts/render-standing-brief.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REGRADE_REL = "docs/design/agt-622-waste-regrade.sql";

const STAMP = asOf("2026-12-05T23:00:00.000Z");

// The Designer's ruling, restated here ONLY as the shape arm (B) holds the SQL to. The sets
// themselves are parsed from the migration mirror; these two literals exist so a quietly widened
// or narrowed array is red rather than self-consistent.
const SEVEN = ["scheduler_off", "weekly_wall", "weekly_pace", "hard_stop", "db_pressure",
  "lanes_full", "unaffordable"];
const FIVE = ["meter_stale", "no_budget_row", "nothing_pickable", "lanes_full_self", "unattributed"];

// The live 7-day shape, reduced to the four kinds of row the re-grade has to tell apart: a cycle
// that MOVED a ticket, a scheduled routine, one re-graded refusal (`r`) and one kept stall (`s`).
// 43 + 27 + 66 + 60 = 196; the one waste row is 60, so `neither` is 196 - 43 - 60 = 93.
const WASTE = [
  { cause: "moved",       n: 43, counts_as_waste: false, candidate_tickets: [] },
  { cause: "routine_run", n: 27, counts_as_waste: false, candidate_tickets: [] },
  { cause: "weekly_pace", n: 66, counts_as_waste: false, candidate_tickets: [] },
  { cause: "meter_stale", n: 60, counts_as_waste: true,  candidate_tickets: [] },
];

const failures = [];
const fault = (arm, msg) => failures.push(`${arm}: ${msg}`);
const check = (arm, ok, msg) => { if (!ok) fault(arm, msg); };

// The three figures the lead has carried since AGT-367, parsed on their own. DELIBERATELY SEPARATE
// from the fourth: arm (C) is a statement about how `wasted` is COMPUTED and must be able to fire
// on a tree where the fourth figure is missing, so that reverting T2 alone leaves (C) green and
// only (A) red. A control that goes dark the moment another arm fails is not a control.
function core(out) {
  const m = out.match(
    /\*\*(\d+) cycle\(s\) in the last 7 days, (\d+) moved a ticket, (\d+) wasted \((?:[\d.]+%|—)\)/
  );
  if (!m) return null;
  return { total: Number(m[1]), moved: Number(m[2]), wasted: Number(m[3]) };
}

// The fourth figure, or null when the lead does not name it -- which is itself arm (A)'s finding on
// an unchanged tree, not a crash.
function neitherFigure(out) {
  const m = out.match(/wasted \((?:[\d.]+%|—)\), (\d+) neither moved nor wasted/);
  return m ? Number(m[1]) : null;
}

// All four together, null unless the lead names the fourth.
function headline(out) {
  const c = core(out);
  const n = neitherFigure(out);
  return c && n !== null ? { ...c, neither: n } : null;
}

// The table's own rows: cause, cycles, and the yes/no the `counts as waste` column printed.
function rows(out) {
  return [...out.matchAll(/^\| `([a-z_:0-9]+)` \| (\d+) \| (yes|no) \|/gm)]
    .map(m => ({ cause: m[1], n: Number(m[2]), waste: m[3] === "yes" }));
}

// The SEVEN and the FIVE, parsed out of the shipped migration mirror. Read, never inferred: if the
// file is gone or an array cannot be found, that is a fault and not a silent empty set.
function regradedSets() {
  const src = fs.readFileSync(path.join(ROOT, REGRADE_REL), "utf8");
  const arr = name => {
    const m = src.match(new RegExp(`\\b${name}\\s+text\\[\\]\\s*:=\\s*array\\[([^\\]]*)\\]`, "i"));
    return m ? [...m[1].matchAll(/'([a-z_]+)'/g)].map(x => x[1]) : null;
  };
  return { r: arr("r"), s: arr("s"), src };
}

// == (A) the accounting identity, and the detail still holding every cycle =======================
function theFourFiguresClose() {
  const out = renderWastedCycles(WASTE, STAMP);
  const h = headline(out);

  if (!h) {
    fault("A", "the lead must name FOUR figures -- total, moved, wasted and the ones that are " +
      "neither -- so a reader can close the accounting. Three figures leave the rest of the " +
      `window in an unnamed complement, which is how 136 correct refusals read as waste.\n${out}`);
    return;
  }

  check("A", h.total === h.moved + h.wasted + h.neither,
    `the four figures must CLOSE: total ${h.total} !== moved ${h.moved} + wasted ${h.wasted} + ` +
    `neither ${h.neither}. A headline that does not close is not a measurement.`);

  const table = rows(out);
  const cyclesColumn = table.reduce((a, r) => a + r.n, 0);
  check("A", cyclesColumn === h.total,
    `the \`cycles\` column must still sum to the headline total: table ${cyclesColumn} !== ` +
    `headline ${h.total}. THIS is the arm that makes "the percentage improved because a cycle ` +
    'fell out of the detail" red -- the re-grade moves a boolean, never a row.');
  const wasteRows = table.filter(r => r.waste).reduce((a, r) => a + r.n, 0);
  check("A", wasteRows === h.wasted,
    `and the wasted figure must equal the rows printing \`yes\`: ${wasteRows} !== ${h.wasted}.`);

  check("A", h.total === 196 && h.moved === 43 && h.wasted === 60 && h.neither === 93,
    `over this fixture the four figures are 196/43/60/93, got ` +
    `${h.total}/${h.moved}/${h.wasted}/${h.neither} -- the re-graded \`weekly_pace\` 66 and the ` +
    "`routine_run` 27 are now NAMED as neither, not left to be inferred.");
  check("A", out.includes("every cycle is in the table below"),
    `and the lead must point the reader at the column that carries the rest:\n${out}`);
}

// == (B) the membership, out of the shipped SQL ==================================================
function theSevenAndTheFiveAreTheRowsThatMoved() {
  let sets;
  try {
    sets = regradedSets();
  } catch (e) {
    fault("B", `${REGRADE_REL} must be on the tree and readable -- it is the byte-identical mirror ` +
      `of the applied migration and the only place this arm will take the sets from (${e.code || e.message})`);
    return;
  }
  const { r, s, src } = sets;

  if (!r || !s) {
    fault("B", `${REGRADE_REL} must declare both \`r\` (the re-graded refusals) and \`s\` (the kept ` +
      "stalls) as text[] arrays -- parsed r=" + JSON.stringify(r) + " s=" + JSON.stringify(s));
    return;
  }

  check("B", JSON.stringify([...r].sort()) === JSON.stringify([...SEVEN].sort()),
    `the re-graded set is the SEVEN the Designer ruled, no wider and no narrower: expected ` +
    `${SEVEN.join(", ")}; the migration declares ${r.join(", ")}.`);
  check("B", JSON.stringify([...s].sort()) === JSON.stringify([...FIVE].sort()),
    `and the kept stalls are the FIVE: expected ${FIVE.join(", ")}; the migration declares ` +
    `${s.join(", ")}. A stall re-graded to "a correct refusal" hides real waste just as badly.`);
  check("B", r.every(c => !s.includes(c)),
    `no cause may sit in both arrays -- r and s overlap on ${r.filter(c => s.includes(c)).join(", ")}.`);
  check("B", src.includes("11, 7, 5"),
    "and the migration must assert BOTH directions (11 waste remaining / 7 re-graded / 5 stalls " +
    "kept), never the success flag: 11 alone cannot tell a re-graded refusal from a re-graded stall.");

  // The rendered column follows the row, over a fixture built FROM the parsed sets: every re-graded
  // cause prints `no` at its full count, every kept stall prints `yes` at its full count.
  const fixture = [
    { cause: "moved", n: 43, counts_as_waste: false, candidate_tickets: [] },
    ...r.map((cause, i) => ({ cause, n: 10 + i, counts_as_waste: false, candidate_tickets: [] })),
    ...s.map((cause, i) => ({ cause, n: 20 + i, counts_as_waste: true, candidate_tickets: [] })),
  ];
  const table = rows(renderWastedCycles(fixture, STAMP));
  for (const row of fixture) {
    const got = table.find(t => t.cause === row.cause);
    if (!got) { fault("B", `\`${row.cause}\` must reach the table as its own row`); continue; }
    check("B", got.n === row.n,
      `\`${row.cause}\` must print its full count ${row.n}, got ${got.n} -- the re-grade moves a ` +
      "boolean and never a count");
    check("B", got.waste === row.counts_as_waste,
      `\`${row.cause}\` must print \`${row.counts_as_waste ? "yes" : "no"}\` in the ` +
      `\`counts as waste\` column, got \`${got.waste ? "yes" : "no"}\` -- a DIFFERENT row flipped.`);
  }
}

// == (C) CONTROL: waste is the column, not total-minus-moved =====================================
function forcingTheSevenBackToWasteMovesOnlyWasteAndNeither() {
  const beforeOut = renderWastedCycles(WASTE, STAMP);
  const before = core(beforeOut);
  if (!before) { fault("C", `the lead must state the total, the moved count and the wasted figure:\n${beforeOut}`); return; }

  let r;
  try { r = regradedSets().r || []; } catch { r = []; }
  if (!r.length) { fault("C", "the control needs the re-graded set from the migration mirror"); return; }

  // IN MEMORY ONLY -- the fixture is mapped, never a write and never a file touched (pattern:76).
  const forced = WASTE.map(row => (r.includes(row.cause) ? { ...row, counts_as_waste: true } : row));
  const moved = WASTE.filter(row => r.includes(row.cause)).reduce((a, row) => a + row.n, 0);
  check("C", moved === 66, `this fixture's one re-graded cause is \`weekly_pace\` 66, summed ${moved}`);

  const afterOut = renderWastedCycles(forced, STAMP);
  const after = core(afterOut);
  if (!after) { fault("C", `the forced render must still state its three figures:\n${afterOut}`); return; }

  check("C", after.wasted === before.wasted + moved,
    `forcing counts_as_waste true on the re-graded causes must raise \`wasted\` by exactly their ` +
    `summed ${moved}: ${before.wasted} -> ${after.wasted}. A renderer deriving waste as ` +
    "`total - moved` prints the same figure through this flip -- which is the false green this " +
    "whole file exists to make impossible.");
  check("C", after.total === before.total && after.moved === before.moved,
    `with the total and the moved count UNMOVED: ${before.total}/${before.moved} -> ` +
    `${after.total}/${after.moved}. The judgment is a boolean on the row, not a row leaving the window.`);

  // The fourth figure's half of the control, asserted only where the lead names it: whether it is
  // there at all is arm (A)'s question, and (C) must not report (A)'s finding a second time.
  const beforeNeither = neitherFigure(beforeOut);
  const afterNeither = neitherFigure(afterOut);
  if (beforeNeither !== null && afterNeither !== null) {
    check("C", afterNeither === beforeNeither - moved,
      `and the fourth figure must drop by the same ${moved}: ${beforeNeither} -> ${afterNeither}.`);
    check("C", after.total === after.moved + after.wasted + afterNeither,
      "and the identity still closes after the flip");
  }
}

export default async function run() {
  failures.length = 0;
  theFourFiguresClose();                                  // (A)
  theSevenAndTheFiveAreTheRowsThatMoved();                // (B)
  forcingTheSevenBackToWasteMovesOnlyWasteAndNeither();   // (C)

  assert.deepEqual(failures, [],
    `AGT-622: a correct refusal is not a wasted cycle -- ${failures.length} fault(s):\n` +
    failures.map((f, i) => `  ${i + 1}. ${f}`).join("\n"));

  console.log("  [AGT-622] the lead names FOUR figures over the fixture (196 cycles, 43 moved, 60 " +
    "wasted, 93 neither) and they close, with the `cycles` column still summing to 196 -- so a " +
    "headline that improved because a cycle left the detail is red; the SEVEN re-graded refusals " +
    "and the FIVE kept stalls are parsed out of docs/design/agt-622-waste-regrade.sql and each " +
    "renders its own `no`/`yes` at its full count, so flipping a different row is red; and forcing " +
    "`counts_as_waste` back to true on the seven, in memory only, raises `wasted` by exactly 66 " +
    "and drops `neither` by 66 while the total and the moved count hold -- which a renderer " +
    "deriving waste as total-minus-moved cannot do.");
}

selfRun(import.meta.url, run);
