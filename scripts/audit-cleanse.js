#!/usr/bin/env node
// DeepBench v7.0.1143 | scripts/audit-cleanse.js | AGT-558 -- the third check: an idle ceiling
// DeepBench v7.0.1138 | scripts/audit-cleanse.js | AGT-558
//
// THE WEEKLY CLEANSING PASS, BESIDE THE HEADROOM SENSOR. `AGT-466` (v7.0.897) shipped
// `scripts/audit-headroom.js`, which measures how much room a governed surface has left, how fast
// it is growing, and whether a rendered pin still matches its source. It is read-only by
// construction and nothing else in `scripts/` retires a superseded statement or prunes a pin that
// guards nothing -- so the only lever on a governed document's size was a ticket colliding with its
// bar. Measured on this tree, `docs/runbooks/runner-cycle.md` is SIX BYTES under `agt-138`'s
// ratchet. A sensor with no cleaner can only report the next collision; this file is the cleaner's
// proposing half.
//
// THREE QUESTIONS, ASKED DETERMINISTICALLY (pattern:9 -- no model call anywhere in this file):
//
//   cleanse-superseded  a BLOCK of a governed document cites one or more rules the registry has
//                       moved off `live` and cites NO live rule. One finding per document, never
//                       one per block, naming how many blocks, how many bytes they hold, the line
//                       each opens on and the dead rules they lean on. A block that cites a dead
//                       rule AND a live one is not named: it is doing live work with a historical
//                       citation in it, and cutting it would take the live statement with it.
//   cleanse-dead-pin    a PIN in `tests/regression` -- an upper-case `const` bound to a number or a
//                       string literal -- that no test reads outside a comment. One finding per
//                       pin, naming the pin, its zero reads and the bytes its declaration holds. A
//                       pin two assertions read is not named, which is the whole discrimination:
//                       the pass must leave a live guard exactly where it is.
//   cleanse-idle-ceiling a BAR the surface it governs has never neared: the PEAK the headroom
//                       sensor ever recorded for a location, over every week it held that same
//                       bar, sits under `WARN_FRACTION` of it. One finding per location, naming
//                       the bar, that peak, the floor it failed to reach and how many weeks the
//                       peak was drawn from. THE PEAK, NEVER THE NEWEST WEEK: a surface that was
//                       once large and is small today is still governed by a bar it has met, and
//                       reading only the latest measurement would name it. The comparison is
//                       strictly `<`, so a location sitting exactly on the floor is not named.
//                       The history is the sensor's own tracked file and the only input -- this
//                       check reads no document and measures nothing from disk itself.
//
// IT PROPOSES; IT NEVER EDITS. Every finding is `finding_type: "proposal"` and carries one
// resolution: a ticket reads it and makes the cut. No path in this file opens a governed document
// for writing, and the single file it ever writes is its own `--out` document. That is the
// ticket's own words -- "It proposes and files; it never edits a governed document unattended"
// (`AGT-558`) -- and arm D of this file's test walks the source to prove it rather than trusting
// this paragraph.
//
// THE SCOPE AND THE DEFINITIONS ARE BORROWED, NEVER RE-DECIDED. The documents graded are exactly
// the sensor's own `SURFACES` entries that carry a `path`, imported from `audit-headroom.js`, so a
// surface added there is cleansed here with no second list to keep. The registry is
// `docs/governance/RULES-SNAPSHOT.md`, read with `check-session-docs.js`'s own `parseRulesSnapshot`
// and its own whole-token `ruleIdOccurrences`, so `B2` cannot match inside `B25`. The iso week is
// `audit-ledger.js`'s, because the ledger's `iso_week` column is.
//
// WHAT IT DELIBERATELY DOES NOT ASK. `cleanse-idle-ceiling` grades ONE BAR A SURFACE -- the bar
// the sensor's own history entry carries -- and compares a location only against measurements that
// were taken against that same bar. It never sets two bars on one surface beside each other, so
// `runner-cycle.md` carrying both `SES-336`'s 381,000 ceiling and `agt-138`'s 380,980 ratchet
// still has no answer here as to WHICH of the two governs: that is `AGT-288`'s open call, and
// deciding it would make this pass a second governor on the same surface. The check also measures
// nothing of its own -- it reads only the growth memory the sensor already writes, so there is no
// second measurement to disagree with `audit-headroom.js`. `AGT-466`'s own criteria are likewise
// never refiled: its three slugs stay its.
//
// IT RUNS IN A FRESH CLONE. Every specifier reached from this file is a Node builtin or a relative
// script that is itself builtin-only, which is what lets the Auditor's `$S` clone -- no
// `node_modules` in it -- run step 1 at all (`SES-429`, `AGT-374`).
//
// Usage:
//   node scripts/audit-cleanse.js --out=$S/cleanse.json   (the document to a file)
//   node scripts/audit-cleanse.js                         (the same document, on stdout)
//
// Exit codes:
//   0  the run completed. FINDINGS ARE THE OUTPUT, NOT AN ERROR -- a non-zero exit here would make
//      the Auditor's step 1 abort on the very thing it is there to collect.
//   2  an unknown argument, or a rules snapshot that is missing, unreadable or carries no rule. A
//      registry that parsed to nothing would make every block look like it cites no dead rule and
//      report a clean tree, which is the one wrong answer this pass must never give quietly.
//
// Env: none. This file reads no credential and makes no REST call on any path; the routine that
// runs it is docs/runbooks/auditor-routine.md step 1, and ingest is scripts/audit-ledger.js, which
// reads the --out file unchanged.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseRulesSnapshot, ruleIdOccurrences } from "./check-session-docs.js";
import { stripCommentLines } from "./related-tests.js";
import { SURFACES, HISTORY_REL, WARN_FRACTION, readHistory } from "./audit-headroom.js";
import { isoWeek } from "./audit-ledger.js";

export const CHECK_SLUGS = Object.freeze(["cleanse-superseded", "cleanse-dead-pin", "cleanse-idle-ceiling"]);
export const FOUND_BY = "auditor:cleanse-checks";

/** The governing fact for each slug, in CHECK_SLUGS order. One sentence; the ledger caps it at 300. */
export const FACTS = Object.freeze([
  "A governed document must not carry a block whose only citations are rules the registry has moved off live: a passage leaning on a superseded statement reads as current governance and spends room the live statements need.",
  "A pin in the regression suite must be read by the suite: an upper-case literal no test reads guards nothing, and a guard nobody consults is bytes claiming to be a bar.",
  "A bar its surface has never neared guards nothing: when the most bytes the sensor ever recorded for a location is under WARN_FRACTION of that location's current bar, the number reads as a live guard while no edit it could ever stop has been attempted.",
]);

/** The one resolution every finding here carries: this pass proposes, a ticket cuts. */
export const FIX = "A ticket reads this proposal and makes the cut, with the before-image a governed edit owes; this pass edits no governed document unattended.";

const BLOCK = /\n[ \t]*\n|\n[ \t]*[-*]\s|\n[ \t]*#{1,6}\s|\n[ \t]*\*\*/g;
const DECL = "^(?:export\\s+)?const\\s+([A-Z][A-Z0-9_]{2,})\\s*=";
const PIN = new RegExp(DECL + `\\s*(?:-?\\d[\\d_]*|"[^"\\n]*"|'[^'\\n]*')\\s*;`, "gm");

const cites = (rules, t) => rules.filter(r => ruleIdOccurrences(t, r.id).length).map(r => r.id);

const finding = (i, location, text) => ({
  check_slug: CHECK_SLUGS[i],
  kind: "stale-or-irrelevant",
  finding_type: "proposal",
  locations: [{ location, text }],
  governing_fact: FACTS[i],
  confidence: "medium",
  proposed_resolution: FIX,
});

// --- the two pure checks -----------------------------------------------------------------------
//
// Both take the text they grade as a parameter and read nothing from disk, so the test grades the
// change over fixtures rather than the live tree (pattern:162).

/**
 * Pure. Blocks of each document that cite ONLY non-live rules.
 *
 * HTML comments are blanked, not removed, so a citation that lives in a comment cannot make a block
 * look stale while the line numbers stay the document's own -- every non-newline character becomes
 * a space, which keeps every later index and every line number exactly where it was.
 */
export function checkSuperseded({ rules, docs }) {
  const dead = rules.filter(r => r.status !== "live"), live = rules.filter(r => r.status === "live");
  return docs.flatMap(d => {
    const text = d.text.replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, " "));
    const cuts = [0, ...[...text.matchAll(BLOCK)].map(m => m.index), text.length];
    const lines = [], ids = new Set();
    let bytes = 0;
    cuts.slice(1).forEach((end, i) => {
      const b = text.slice(cuts[i], end), hit = cites(dead, b);
      if (!hit.length || cites(live, b).length) return;
      lines.push(text.slice(0, end - b.trimStart().length).split("\n").length);
      hit.forEach(id => ids.add(id));
      bytes += Buffer.byteLength(b.trim());
    });
    return lines.length ? [finding(0, d.path, `blocks=${lines.length} reclaim=${bytes} lines=${lines} rules=${[...ids].sort()}`)] : [];
  });
}

/**
 * Pure. Pins in the suite that nothing reads.
 *
 * The reads are counted over the suite with its COMMENT LINES STRIPPED, because a pin named only in
 * a header is a pin nobody consults -- the same rule, and the same function, `related-tests.js`
 * uses to decide a test is not related to a file it merely mentions. The declarations are counted
 * the same way, so a pin is dead exactly when every appearance of its name IS a declaration.
 */
export function checkDeadPins({ tests }) {
  const body = tests.map(t => stripCommentLines(t.text)).join("\n");
  const n = re => [...body.matchAll(re)].reduce((m, h) => m.set(h[1], (m.get(h[1]) ?? 0) + 1), new Map());
  const uses = n(/(?<![\w$])([A-Z][A-Z0-9_]{2,})(?![\w$])/g), decls = n(new RegExp(DECL, "gm"));
  return tests.flatMap(t => [...t.text.matchAll(PIN)].filter(m => uses.get(m[1]) <= decls.get(m[1]))
    .map(m => finding(1, `${t.path}:${m[1]}`, `pin=${m[1]} reads=0 reclaim=${Buffer.byteLength(m[0])}`)));
}

/**
 * Pure. Locations whose bar the sensor's history says they have never come close to.
 *
 * The newest entry a location has decides the bar in force; the peak is taken over every entry
 * that carried THAT bar, so a bar that moved does not drag an old surface's size into the
 * comparison. `<` not `<=`, and `history` absent is an empty history, never an error -- a run
 * before the sensor ever recorded a week has no idle ceiling to report, which is not a finding.
 */
export function checkIdleCeilings({ history = [] }) {
  const last = new Map();
  for (const e of history) if (!last.has(e.location) || e.week >= last.get(e.location).week) last.set(e.location, e);
  return [...last.values()].flatMap(l => {
    const seen = history.filter(e => e.location === l.location && e.bar === l.bar);
    const peak = Math.max(...seen.map(e => e.bytes)), floor = Math.ceil(l.bar * WARN_FRACTION);
    return peak < floor ? [finding(2, l.location, `ceiling=${l.bar} peak=${peak} floor=${floor} weeks=${new Set(seen.map(e => e.week)).size}`)] : [];
  });
}

export const runChecks = s => [...checkSuperseded(s), ...checkDeadPins(s), ...checkIdleCeilings(s)];

/** Pure. The bytes every finding proposes to reclaim, read back out of the evidence it printed. */
export const reclaimed = findings => findings
  .flatMap(f => f.locations ?? [])
  .reduce((sum, l) => sum + Number(/reclaim=(\d+)/.exec(String(l.text))?.[1] ?? 0), 0);

// --- the CLI half (three reads, one file) ------------------------------------------------------

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const RULES_REL = "docs/governance/RULES-SNAPSHOT.md";
export const TESTS_REL = "tests/regression";

function fail(message) {
  process.stderr.write(`audit-cleanse: ${message}\n`);
  process.exit(2);
}

function main() {
  const argv = process.argv.slice(2);
  for (const a of argv) {
    if (!/^--out=.+/.test(a)) fail(`unknown argument ${a} (only --out=<json>)`);
  }
  const outArg = argv.find(a => a.startsWith("--out="))?.slice(6);

  let rules;
  try {
    rules = parseRulesSnapshot(fs.readFileSync(path.join(REPO, RULES_REL), "utf8"));
  } catch (e) {
    fail(`${RULES_REL} could not be read: ${e.message}`);
  }
  if (!rules.length) fail(`${RULES_REL} parsed to zero rules -- a registry that parsed to nothing reports every document clean`);

  let docs, tests;
  try {
    docs = SURFACES.filter(s => s.path).map(s => ({
      path: s.path, text: fs.readFileSync(path.join(REPO, s.path), "utf8"),
    }));
  } catch (e) {
    fail(`a surface could not be read: ${e.message}`);
  }
  try {
    tests = fs.readdirSync(path.join(REPO, TESTS_REL), { withFileTypes: true })
      .filter(e => e.isFile() && (e.name.endsWith(".js") || e.name.endsWith(".mjs")))
      .sort((a, b) => (a.name < b.name ? -1 : 1))
      .map(e => ({
        path: `${TESTS_REL}/${e.name}`,
        text: fs.readFileSync(path.join(REPO, TESTS_REL, e.name), "utf8"),
      }));
  } catch (e) {
    fail(`${TESTS_REL} could not be read: ${e.message}`);
  }

  // The growth memory as the sensor left it. Absent is an empty history, not an error -- a fresh
  // clone that has never run `--record` has no idle ceiling to report; unreadable IS an error,
  // because a history that parsed to nothing would report every bar healthily exercised.
  let history;
  const historyPath = path.join(REPO, HISTORY_REL);
  try {
    history = readHistory(fs.existsSync(historyPath) ? fs.readFileSync(historyPath, "utf8") : null);
  } catch (e) {
    fail(`${HISTORY_REL} is present but could not be read: ${e.message}`);
  }

  const week = isoWeek(new Date().toISOString());
  const findings = runChecks({ rules, docs, tests, history });
  const doc = { week, found_by: FOUND_BY, findings };

  const lines = [`audit-cleanse: ${week} · ${findings.length} findings · reclaim ${reclaimed(findings)} B`];
  lines.push(`  registry ${rules.length} rule(s), ${rules.filter(r => r.status !== "live").length} not live; ` +
    `${docs.length} document(s), ${tests.length} test file(s)`);
  for (const slug of CHECK_SLUGS) {
    const own = findings.filter(f => f.check_slug === slug);
    lines.push(`  ${slug}: ${own.length} finding(s)`);
    for (const f of own) lines.push(`    ${f.locations[0].location}: ${f.locations[0].text}`);
  }
  if (outArg) {
    fs.writeFileSync(path.resolve(outArg), JSON.stringify(doc, null, 2) + "\n", "utf8");
    lines.push(`  wrote ${outArg}`);
  } else {
    lines.push(JSON.stringify(doc));
  }
  process.stdout.write(lines.join("\n") + "\n");
  process.exit(0);
}

// SES-176's contract, the sensor's own guard: importing this module for its exports must never run
// the CLI.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
