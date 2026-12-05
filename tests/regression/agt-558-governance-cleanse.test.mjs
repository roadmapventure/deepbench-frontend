// DeepBench v7.0.1179 | tests/regression/agt-558-governance-cleanse.test.mjs | AGT-558 -- 18 passages archived
// DeepBench v7.0.1143 | tests/regression/agt-558-governance-cleanse.test.mjs | AGT-558 -- arm F: the idle ceiling
// DeepBench v7.0.1138 | tests/regression/agt-558-governance-cleanse.test.mjs | AGT-558
//
// FEATURE: AGT-558 -- the cleansing pass that sits beside AGT-466's headroom sensor.
// scripts/audit-cleanse.js asks three deterministic questions of the text it is handed: which blocks
// of a governed document cite ONLY rules the registry has moved off `live`, which upper-case
// pins in `tests/regression` no test reads, and which bar the sensor's history says its own surface
// has never come near. Kickoff: docs/kickoffs/v7.0.1138-AGT-558-governance-cleanse.md, and
// docs/kickoffs/v7.0.1143-AGT-558-first-cut-idle-ceiling.md for the third.
//
// FIXTURES, NEVER THE LIVE TREE (pattern:162, and the ticket's own words: "grading the text handed
// to the pass, never the live tree"). A test that asserted today's eleven blocks and today's one
// orphan pin would go red the next time somebody edits a runbook, and would say nothing about
// whether the pass can tell a dead citation from a live one. Each fixture is therefore a ONE-LINE
// string with `\n` escapes, which also keeps this file out of its own subject's way: the live pass
// reads a line-start `const` bound to a literal as a pin, so a fixture written as a multi-line
// template would plant three fake pins in the suite it measures.
//
// SIX ARMS, each discriminating (kickoff §6), no credentials anywhere:
//   A  SUPERSEDED -- the dead-only block is named with its line and its reclaimable bytes; the
//      block that cites the dead rule AND a live one is NOT, and the citation inside an HTML
//      comment does not make a block stale. Teeth: naming every block that cites a dead rule
//      reports `blocks=2`; reading comments reports a third; flipping the rule to `live` must
//      report nothing at all.
//   B  DEAD PIN -- the pin nothing reads is named with `reads=0` and its declaration's bytes; the
//      two ceilings two assertions read are not named. Teeth: counting a read pin as dead names
//      three; counting comment lines as reads makes the dead pin look read and names none.
//   C  LEDGER -- both checks run in slug order, every finding survives `toRow` and fingerprints
//      apart, and neither slug collides with the sensor's three.
//   D  PROPOSES, NEVER EDITS -- the script's own source writes exactly once and never reaches the
//      network, which is the ticket's "it never edits a governed document unattended" asserted
//      rather than described.
//   E  ROUTINE -- step 1 runs the pass directly under the sensor, exactly once, and step 3's merge
//      reads its file. A collected file nobody merges is a file nobody reads.
//   F  IDLE CEILING -- the one location whose PEAK never reached WARN_FRACTION of its bar is named;
//      the location sitting exactly ON the floor is not (the comparison is `<`), and the location
//      that is small TODAY but was five times the floor in an earlier week is not either. Teeth:
//      reading only the newest week would name `g/was`, and `<=` would name `g/edge`. An absent
//      history is an empty history, so `runChecks` with no `history` key still reports two.
//
// Pre-build this file fails at import: scripts/audit-cleanse.js exports no `checkIdleCeilings`.

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { selfRun } from "./_lib/self-run.js";
import {
  CHECK_SLUGS, FOUND_BY, FACTS, FIX, checkSuperseded, checkDeadPins, checkIdleCeilings, runChecks,
  reclaimed,
} from "../../scripts/audit-cleanse.js";
import { CHECK_SLUGS as SENSOR_SLUGS } from "../../scripts/audit-headroom.js";
import { fingerprint, toRow, FINDING_TYPES } from "../../scripts/audit-ledger.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SCRIPT_REL = "scripts/audit-cleanse.js";
const ROUTINE_REL = "docs/runbooks/auditor-routine.md";
const SENSOR_LINE = "node scripts/audit-headroom.js --out=$S/headroom.json --record";
const CLEANSE_LINE = "node scripts/audit-cleanse.js --out=$S/cleanse.json";
const INS_LITERAL = "$S/headroom.json $S/cleanse.json $S/private.json";
const DB_KINDS = ["duplicate", "contradiction", "redundant", "stale-or-irrelevant", "competing-purpose", "other"];

// One superseded rule and one live one. B31 is cited three times in the document below: inside an
// HTML comment, alone in its own block, and alongside B42 -- which is exactly the three cases.
const RULES = [{ id: "B31", status: "superseded" }, { id: "B42", status: "live" }];
const DOCS = [{ path: "docs/x.md", text: "# Run\n\n<!-- B31 -->\nLease: B31.\n\nClaim: B42.\n\nB31 gave way to B42.\n" }];
const TESTS = [{ path: "a.test.mjs", text: "export const DEAD_PIN = 380920;\nconst CEILING = 381000;\nconst RATCHET = 380980;\n// DEAD_PIN\nok(n <= CEILING && n < RATCHET);\n" }];
// One bar, 24576, and three locations under it: g/idle never reached the 1229-byte floor in either
// week; g/edge sits exactly on it; g/was is tiny today but was 5000 B in W47. One line, because the
// live pass reads a line-start upper-case `const` as a pin.
const HISTORY = [{ week: "2026-W47", location: "g/idle", bytes: 900, bar: 24576 }, { week: "2026-W48", location: "g/idle", bytes: 1000, bar: 24576 }, { week: "2026-W48", location: "g/edge", bytes: 1229, bar: 24576 }, { week: "2026-W47", location: "g/was", bytes: 5000, bar: 24576 }, { week: "2026-W48", location: "g/was", bytes: 100, bar: 24576 }];

const texts = found => found.map(f => f.locations[0].text);
const where = found => found.map(f => f.locations[0].location);

// The ledger is every finding's destination, so each one is graded against its columns.
const roundTrip = f => {
  assert.ok(DB_KINDS.includes(f.kind), `kind ${f.kind} must be in the audit_findings CHECK enum`);
  assert.ok(FINDING_TYPES.includes(f.finding_type), `finding_type ${f.finding_type} must be in the enum`);
  assert.equal(f.finding_type, "proposal", "this pass proposes; it does not rule");
  assert.equal(f.confidence, "medium");
  assert.ok(f.governing_fact && f.governing_fact.length <= 300, "governing_fact is NOT NULL and <= 300");
  assert.ok(f.proposed_resolution && f.proposed_resolution.length <= 400, "proposed_resolution is NOT NULL and <= 400");
  assert.ok(Array.isArray(f.locations) && f.locations.length === 1 && f.locations[0].location && f.locations[0].text);
  const r = toRow(f, { week: "2026-W48", foundBy: FOUND_BY });
  assert.equal(r.fingerprint, fingerprint(f));
  assert.match(r.fingerprint, /^[0-9a-f]{16}$/);
  assert.equal(r.check_slug, f.check_slug);
  assert.equal(r.found_by, FOUND_BY);
  return r;
};

export default async function run() {
  const failures = [];
  const arm = async (name, fn) => {
    try { await fn(); } catch (e) { failures.push(`${name}: ${e.message}`); }
  };

  // --- A. only the block that leans on nothing live ---------------------------------------------
  await arm("A superseded", async () => {
    const found = checkSuperseded({ rules: RULES, docs: DOCS });
    assert.equal(found.length, 1, `one finding per document, not per block (got ${found.length})`);
    assert.deepEqual(where(found), ["docs/x.md"]);
    assert.deepEqual(texts(found), ["blocks=1 reclaim=11 lines=4 rules=B31"],
      "ONE block: the comment is blanked (not read) and the B31+B42 block is live work with a historical citation");
    assert.equal(found[0].check_slug, CHECK_SLUGS[0]);
    assert.equal(found[0].governing_fact, FACTS[0]);
    assert.equal(found[0].proposed_resolution, FIX);
    // The other direction: the registry is the only thing that makes a block stale.
    const live = RULES.map(r => ({ ...r, status: "live" }));
    assert.deepEqual(checkSuperseded({ rules: live, docs: DOCS }), [],
      "with B31 live there is nothing superseded to name");
  });

  // --- B. only the pin nothing reads -------------------------------------------------------------
  await arm("B dead pin", async () => {
    const found = checkDeadPins({ tests: TESTS });
    assert.equal(found.length, 1, `one finding per dead pin (got ${found.length}: ${where(found).join(", ")})`);
    assert.deepEqual(where(found), ["a.test.mjs:DEAD_PIN"]);
    assert.deepEqual(texts(found), ["pin=DEAD_PIN reads=0 reclaim=31"]);
    // The two ceilings each have a real reader, so the pass must leave them exactly where they are.
    const named = where(found).join(" ");
    assert.ok(!named.includes("CEILING"), `CEILING is read by an assertion and must not be named: ${named}`);
    assert.ok(!named.includes("RATCHET"), `RATCHET is read by an assertion and must not be named: ${named}`);
    assert.equal(found[0].check_slug, CHECK_SLUGS[1]);
    assert.equal(found[0].governing_fact, FACTS[1]);
  });

  // --- C. both checks, one document, the ledger's shape -----------------------------------------
  await arm("C ledger", async () => {
    const found = runChecks({ rules: RULES, docs: DOCS, tests: TESTS, history: HISTORY });
    assert.equal(found.length, 3, `all three checks report (got ${found.length})`);
    assert.deepEqual(found.map(f => f.check_slug), CHECK_SLUGS,
      "findings come back in CHECK_SLUGS order, so the --out document reads the same way every week");
    const rows = found.map(roundTrip);
    assert.equal(new Set(rows.map(r => r.fingerprint)).size, 3,
      "three findings about three different things must not collapse into one ledger row");
    assert.equal(reclaimed(found), 11 + 31,
      "the headline sums every reclaim= the findings printed -- an idle ceiling proposes no bytes back, so it adds nothing");
    assert.equal(FOUND_BY, "auditor:cleanse-checks");
    assert.deepEqual(CHECK_SLUGS, ["cleanse-superseded", "cleanse-dead-pin", "cleanse-idle-ceiling"]);
    // AGT-466's criteria stay AGT-466's: the ticket forbids refiling them under a new slug.
    const collide = CHECK_SLUGS.filter(s => SENSOR_SLUGS.includes(s));
    assert.deepEqual(collide, [], `no slug here may be one of the sensor's: ${collide.join(", ")}`);
  });

  // --- D. it proposes; it never edits ------------------------------------------------------------
  await arm("D proposes only", async () => {
    const src = fs.readFileSync(path.join(ROOT, SCRIPT_REL), "utf8");
    assert.equal((src.match(/writeFileSync/g) ?? []).length, 1,
      `${SCRIPT_REL} writes in exactly one place -- its own --out document`);
    assert.equal((src.match(/fetch\(/g) ?? []).length, 0,
      `${SCRIPT_REL} reaches no network: a proposing pass files through audit-ledger.js, never itself`);
  });

  // --- E. the routine runs it beside the sensor and merges its file ------------------------------
  await arm("E routine", async () => {
    const md = fs.readFileSync(path.join(ROOT, ROUTINE_REL), "utf8").replace(/\r\n/g, "\n");
    const lines = md.split("\n");
    const at = lines.flatMap((l, i) => (l === CLEANSE_LINE ? [i] : []));
    assert.equal(at.length, 1, `${ROUTINE_REL} runs the pass exactly once as a whole line (got ${at.length})`);
    assert.equal(lines[at[0] - 1], SENSOR_LINE,
      `the pass runs directly under the sensor it companions, not in a step of its own: got ${JSON.stringify(lines[at[0] - 1])}`);
    // A collected file nobody merges is a file nobody reads -- the two edits are one change.
    const ins = lines.find(l => l.includes('INS="$S/cluster.json'));
    assert.ok(ins, "the step 3 merge line is still found by its INS= list");
    assert.ok(ins.includes(INS_LITERAL),
      `the merge reads the pass's file between the sensor's and the private scan's: ${INS_LITERAL}`);
    assert.equal((md.match(/\$S\/cleanse\.json/g) ?? []).length, 2,
      "written in step 1 and merged in step 3 -- exactly those two homes");
  });

  // --- F. only the bar its own surface has never neared -----------------------------------------
  await arm("F idle ceiling", async () => {
    const found = checkIdleCeilings({ history: HISTORY });
    assert.deepEqual(where(found), ["g/idle"],
      `only the location whose PEAK never reached the floor: g/was is small today but was 5000 B in W47, and g/edge sits exactly on 1229 (got ${where(found).join(", ")})`);
    assert.deepEqual(texts(found), ["ceiling=24576 peak=1000 floor=1229 weeks=2"],
      "the peak over both weeks that carried this bar, not the newest week's 900");
    assert.equal(found[0].check_slug, CHECK_SLUGS[2]);
    assert.equal(found[0].governing_fact, FACTS[2]);
    assert.equal(found[0].proposed_resolution, FIX);
    // An absent history is an empty history, never an error -- a clone before the sensor's first
    // --record has no idle ceiling to report, and runChecks must still answer for the other two.
    assert.deepEqual(checkIdleCeilings({}), [], "no history is no finding, not a throw");
    assert.equal(runChecks({ rules: RULES, docs: DOCS, tests: TESTS }).length, 2,
      "runChecks with no history key reports the superseded block and the dead pin and nothing else");
  });

  // --- G. the eighteen archived passages are verbatim, pointed at, and gone from the runbook -----
  // AGT-558 moved 18 rationale passages out of runner-cycle.md (380915 -> 361798 B) into the
  // docs/SESSIONS.md appendix. An archive is only an archive if all three directions hold at once:
  // the body still hashes to the sha256 it was stamped with, the step it left still names its
  // entry, and the runbook no longer carries the body. Each direction gets its own in-memory
  // mutant, because a checker that cannot fail is the vacuous guard LOO-013 is written from.
  await arm("G archive", async () => {
    const AP = "## Appendix — `runner-cycle.md` rationale retired by `AGT-558`";
    const sessions = fs.readFileSync(path.join(ROOT, "docs/SESSIONS.md"), "utf8").replace(/\r\n/g, "\n");
    const runbook = fs.readFileSync(path.join(ROOT, "docs/runbooks/runner-cycle.md"), "utf8").replace(/\r\n/g, "\n");

    // The appendix block: from its heading to the next top-level section, or to EOF when it is last.
    const slice = text => {
      const at = text.indexOf(AP);
      if (at < 0) return "";
      const rest = text.slice(at);
      const end = rest.indexOf("\n## ", 1);
      return end < 0 ? rest : rest.slice(0, end);
    };
    const idsOf = block => [...block.matchAll(/^### ([A-Z]) — /gm)].map(m => m[1]).join("");

    // The grader, run over text in memory so the controls below can mutate a copy, never the tree.
    const graded = (sessionsText, runbookText) => {
      const faults = [];
      const block = slice(sessionsText);
      for (const seg of block.split(/(?=^### [A-Z] — )/m).slice(1)) {
        const id = seg.match(/^### ([A-Z]) — /)[1];
        const stamp = seg.match(/^\*Moved from .*sha256 `([0-9a-f]{64})`\.\*$/m);
        if (!stamp) { faults.push(`${id}: no sha256 stamp line`); continue; }
        const body = seg.slice(stamp.index + stamp[0].length).replace(/^\n+/, "").replace(/\n+$/, "");
        // (i) verbatim: the archived body still hashes to the digest it was stamped with.
        const got = crypto.createHash("sha256").update(body).digest("hex");
        if (got !== stamp[1]) faults.push(`${id}: body sha256 ${got.slice(0, 16)} != stamped ${stamp[1].slice(0, 16)}`);
        // (ii) findable: the step it left still names this entry.
        if (!runbookText.includes(`appendix \`AGT-558\`, entry ${id}.`)) faults.push(`${id}: no pointer in the runbook`);
        // (iii) moved, not copied: the runbook does not still carry the body.
        if (runbookText.includes(body)) faults.push(`${id}: body still in the runbook`);
      }
      return faults;
    };

    assert.equal(idsOf(slice(sessions)), "ABCDEFGHIJKLMNOPQR",
      `the appendix holds exactly entries A-R, in order (got "${idsOf(slice(sessions))}")`);
    assert.deepEqual(graded(sessions, runbook), [],
      "all 18 passages: body hashes to its stamp, pointer present, body gone from the runbook");

    // CONTROLS, in memory -- each mutates one direction for ONE id and must fail only that one.
    const segs = new Map(slice(sessions).split(/(?=^### [A-Z] — )/m).slice(1)
      .map(s => [s.match(/^### ([A-Z]) — /)[1], s]));
    const seg = id => segs.get(id);
    const bodyOf = id => {
      const s = seg(id), st = s.match(/^\*Moved from .*sha256 `([0-9a-f]{64})`\.\*$/m);
      return s.slice(st.index + st[0].length).replace(/^\n+/, "").replace(/\n+$/, "");
    };

    const tampered = sessions.replace(seg("C"), seg("C").replace(/\n+$/, "") + ".\n\n");
    assert.deepEqual(graded(tampered, runbook).filter(f => f.startsWith("C:")).length, 1,
      "(i) control: one byte appended to entry C's archived body is caught by its own sha256");

    const unpointed = runbook.replace("appendix `AGT-558`, entry K.", "appendix `AGT-558`, entry K,");
    assert.deepEqual(graded(sessions, unpointed), ["K: no pointer in the runbook"],
      "(ii) control: entry K's pointer broken in the runbook is caught, and only for K");

    const pastedBack = runbook.replace(
      "*(Archived verbatim: `docs/SESSIONS.md`, appendix `AGT-558`, entry P.)*",
      `*(Archived verbatim: \`docs/SESSIONS.md\`, appendix \`AGT-558\`, entry P.)*\n\n${bodyOf("P")}`);
    assert.deepEqual(graded(sessions, pastedBack), ["P: body still in the runbook"],
      "(iii) control: entry P's body pasted back into the runbook is caught, and only for P");

    // And the archive is not an empty set wearing the right shape: a tree with no appendix grades
    // zero entries, which is why the id-list assertion above carries the weight it does.
    assert.deepEqual(graded("# nothing\n", runbook), [], "no appendix is zero entries, not a throw");
    assert.equal(idsOf(slice("# nothing\n")), "", "and its id list is empty -- the before-T1 state");
  });

  assert.deepEqual(failures, [], `${failures.length} arm(s) failed:\n  ${failures.join("\n  ")}`);
}

selfRun(import.meta.url, run);
