// DeepBench v7.0.1165 | tests/regression/agt-718-handed-findings-gate.test.mjs | AGT-718
//
// A FINDING HANDED THROUGH A HARVEST HAS TO REACH `public.audit_findings`, AND THE CLOSE-OUT IS
// WHERE THAT GETS GRADED. `scripts/check-findings-intake.js` holds clause C -- the rule -- and
// `scripts/settle-ship.js` holds the exit code. This file grades both.
//
// On the tree this was written against (968cf81) `grep -c audit_findings scripts/settle-ship.js`
// was 0 and `handedFindings` / `handedVerdict` / `gradeHanded` did not exist, so every arm below is
// red there: QA1 and QA3 read `undefined` off the module and throw on the first call, and QA2's
// refusal never fires. No arm here can pass by accident on an unchanged tree.
//
//   QA1  PURE, BY VALUE -- the discriminator. A `handed` block of three lines parses to three
//        entries (two with slugs, one unparsed); the verdict over rows for only the first refuses
//        and NAMES the other two; `gradeHanded()` refuses with the missing slug in its sentence,
//        and over the two parseable lines with rows for both it passes with `refusal` null.
//   QA2  LIVE, READ-ONLY -- the CLI, both arms. A fixture kickoff handing one slug no row of this
//        cycle carries makes `scripts/settle-ship.js` exit 2 naming that slug AND its ref, with
//        nothing written; the same fixture with the block removed exits 0. Credential-gated.
//   QA3  PURE -- NO BLOCK, NO CHANGE. A kickoff that declares nothing never queries at all (the
//        `get` here THROWS if called, so a stray query is a red rather than a slow pass), and a
//        block with no cycle id grades `null` -- neither a pass nor a fail, and `ok === false` is
//        false, so the gate's own condition leaves the exit code alone. This is the arm that keeps
//        a fail-closed settle from becoming a new way for every legacy cycle to die at close-out.
//
// NOTHING HERE WRITES. QA2 runs the close-out WITHOUT `--apply`, and its refusal is decided above
// the ticket read, which the arm asserts by value rather than by trust: the plan header
// `settle-ship: AGT-718` is printed only after that read, so its ABSENCE is the proof that no row
// was touched. The fixture kickoffs live under `os.tmpdir()` and are removed in `finally`.
//
// THE FENCE IS BUILT, NEVER TYPED. No line in this file is a bare fence plus the word `handed`:
// the fixture composes one from `HANDED_FENCE` at run time, so this source cannot itself be read as
// a declaration the day anything passes a test file through as kickoff text.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CHECK = path.join(ROOT, "scripts", "check-findings-intake.js");
const SETTLE = path.join(ROOT, "scripts", "settle-ship.js");

const TICKET = "AGT-718";
// The cycle QA2's dry run is attributed to -- this clause's own ship. Any cycle id serves: the
// refusing arm's slug is minted fresh per run, so no cycle can already carry a row for it, and the
// exit-0 arm declares no slug at all. It is NOT a live-world dependency (pattern:162).
const CYCLE = "706e3b84-4600-4e3b-9ffd-73b2e6c5e7f5";

function runSettle(args) {
  return spawnSync(process.execPath, [SETTLE, ...args], { encoding: "utf8", cwd: ROOT, env: process.env });
}

async function run() {
  const failures = [];
  const arm = async (name, fn) => {
    try { await fn(); console.log(`    ok  ${name}`); }
    catch (e) { failures.push(`${name}: ${e.message.split("\n")[0]}`); console.log(`    FAIL ${name}: ${e.message.split("\n")[0]}`); }
  };

  const mod = await import(pathToFileURL(CHECK).href);
  const { HANDED_FENCE, HANDED_NOT_GRADED_PREFIX, handedFindings, handedVerdict, gradeHanded } = mod;
  const settle = await import(pathToFileURL(SETTLE).href);

  // The fence, composed rather than written (see the header).
  const FENCE = "`".repeat(3);
  const handedBlock = (...lines) => [`${FENCE}${HANDED_FENCE ?? "handed"}`, ...lines, FENCE].join("\n");

  // --- QA1: the discriminator, pure and by value ------------------------------------------------
  await arm("QA1 a handed block parses, and a row for one of three refuses and names the other two", () => {
    assert.equal(HANDED_FENCE, "handed", "the block's info string is the one constant every side quotes");
    assert.equal(typeof handedFindings, "function", "clause C exports its parser");
    assert.equal(typeof handedVerdict, "function", "clause C exports its comparison");
    assert.equal(typeof gradeHanded, "function", "clause C exports the graded clause");

    const K = [
      "<!-- DeepBench v7.0.1165 | kickoff | AGT-718 -->",
      "",
      "## 1. SESSION",
      "",
      handedBlock("h#A | fx-a", "h#B | fx-b", "only-one-field"),
      "",
      "## 7. STOP LINE",
    ].join("\n");

    const declared = handedFindings(K);
    assert.deepEqual(declared, [
      { ref: "h#A", slug: "fx-a" },
      { ref: "h#B", slug: "fx-b" },
      { ref: "only-one-field", slug: null },
    ], "two fields give a ref and a slug; any other shape still yields an entry, with slug null -- an unparsed line is an unmet declaration, never a line that disappears");

    // ONE SLUG NAMED TWICE IS ONE OBLIGATION, and a non-handed fence is not this clause's block.
    assert.equal(handedFindings([handedBlock("h#A | fx-a", "h#A again | fx-a")].join("\n")).length, 1,
      "deduped on a non-null slug, first ref kept");
    assert.equal(handedFindings(`${FENCE}anchors\nscripts/x.js | 1 | export function y(\n${FENCE}`), null,
      "another clause's fenced block is not this one's -- the info string must be exactly `handed`");

    const v = handedVerdict(declared, [{ check_slug: "fx-a" }]);
    assert.equal(v.ok, false, "one of three filed is a refusal -- this is the arm that must be reachable");
    assert.deepEqual(v.filed, [{ ref: "h#A", slug: "fx-a" }]);
    assert.deepEqual(v.missing, [{ ref: "h#B", slug: "fx-b" }, { ref: "only-one-field", slug: null }],
      "the slug no row carries AND the line nobody could parse are both missing");

    // THE ROWS ARE THIS CYCLE'S, AND ONLY THE SLUGS THIS KICKOFF NAMED ARE ASKED FOR (pattern:162):
    // a row carrying some OTHER cycle's finding satisfies nothing here.
    assert.equal(handedVerdict(declared, [{ check_slug: "someone-elses-finding" }]).filed.length, 0,
      "a row that is not one of the declared slugs files none of them");
    assert.equal(handedVerdict(declared, []).missing.length, 3, "no rows at all means every declaration is unmet");
  });

  await arm("QA1 gradeHanded refuses naming the missing slug, and passes once every row exists", async () => {
    const K = handedBlock("h#A | fx-a", "h#B | fx-b", "only-one-field");
    let queries = [];
    const bad = await gradeHanded({ kickoffText: K, cycleId: "c", get: async q => { queries.push(q); return [{ check_slug: "fx-a" }]; } });
    assert.equal(bad.ok, false, "a declared finding with no row refuses");
    assert.equal(queries.length, 1, "ONE query at close-out, never one per declaration");
    assert.equal(queries[0], "audit_findings?select=id,check_slug&cycle_id=eq.c",
      "this cycle's rows and the two columns the comparison needs -- never the table at large");
    assert.ok(bad.refusal.includes("fx-b"), `the refusal names the missing slug; got: ${bad.refusal}`);
    assert.ok(bad.refusal.includes("h#B"), "and its harvest ref, so the reader knows which line to fix");
    assert.ok(bad.refusal.includes("(unparsed)"), "and says so where a line carried no slug at all");

    // THE OTHER DIRECTION, on the same fixture: every declared slug filed -> green, refusal null.
    const good = await gradeHanded({
      kickoffText: handedBlock("h#A | fx-a", "h#B | fx-b"),
      cycleId: "c",
      get: async () => [{ check_slug: "fx-a" }, { check_slug: "fx-b" }],
    });
    assert.equal(good.ok, true, "a cycle with every handed id filed settles -- the gate is not a one-way street");
    assert.equal(good.refusal, null, "and carries no refusal to print");
    assert.equal(good.verdict.filed.length, 2);
    assert.deepEqual(good.verdict.missing, []);
  });

  // --- QA3: no block, no change -----------------------------------------------------------------
  await arm("QA3 a kickoff declaring nothing never queries, and an ungraded block is not a refusal", async () => {
    const inert = await gradeHanded({
      kickoffText: "## 1. SESSION\n",
      cycleId: "x",
      get: () => { throw new Error("gradeHanded queried audit_findings for a kickoff that declared nothing"); },
    });
    assert.equal(inert.declared, null, "no block is `null`, which is the inert path every legacy kickoff takes");
    assert.equal(inert.ok, true, "and it settles exactly as it does today");

    const ungraded = await gradeHanded({
      kickoffText: handedBlock("h#A | fx-a"),
      cycleId: null,
      get: () => { throw new Error("gradeHanded queried audit_findings with no cycle id") },
    });
    assert.equal(ungraded.ok, null, "null is neither a pass nor a fail (§19v)");
    assert.equal(ungraded.ok === false, false,
      "and the gate's own condition is `=== false`, so an ungraded clause leaves the exit code alone");
    assert.ok(String(ungraded.note).startsWith(HANDED_NOT_GRADED_PREFIX),
      `the declaration says which clause went ungraded; got: ${ungraded.note}`);
    assert.ok(String(ungraded.note).includes("Exit code unchanged"), "and that the exit code did not move");

    // The close-out imports the grader rather than restating the rule (pattern:14), and still holds
    // its own UNSETTLEABLE set -- read here so QA2 can use it instead of restating it.
    assert.ok(settle.UNSETTLEABLE instanceof Set, "settle-ship exports the statuses it refuses to settle");
  });

  // --- QA2: LIVE, read-only -- the CLI, both arms ------------------------------------------------
  const haveCreds = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);
  if (!haveCreds) {
    notRun("AGT-718 QA2 -- the close-out's own exit code, both arms",
      `SUPABASE_URL + SUPABASE_SERVICE_KEY absent, so scripts/settle-ship.js could not read ${TICKET} or this cycle's audit_findings rows and neither arm's exit code could be taken. Credentialed run: STANDARDS.md Section 2 rule 5`);
  } else {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agt718-"));
    try {
      // A slug nothing can already carry, so the refusing arm cannot go green on a real row.
      const slug = `agt718-fixture-never-filed-${Math.random().toString(36).slice(2, 10)}`;
      const ref = "docs/harvests/AGT-317.md R1";
      const head = `<!-- DeepBench v7.0.1165 | kickoff | ${TICKET} -->\n\n## 1. SESSION\n\n${TICKET} fixture.\n\n`;
      const tail = "\n\n## 7. STOP LINE\n\nSTOP.\n";
      const withBlock = path.join(dir, "with-block.md");
      const noBlock = path.join(dir, "no-block.md");
      fs.writeFileSync(withBlock, `${head}${handedBlock(`${ref} | ${slug}`)}${tail}`, "utf8");
      fs.writeFileSync(noBlock, `${head}nothing handed over.${tail}`, "utf8");

      await arm("QA2 a handed slug with no row refuses the settle at exit 2, before any write", () => {
        const r = runSettle([`--ticket=${TICKET}`, `--kickoff=${withBlock}`, `--cycle-id=${CYCLE}`, "--builder=none"]);
        assert.equal(r.status, 2,
          `the close-out must refuse; got ${r.status}: ${(r.stdout || "").trim()} ${(r.stderr || "").trim()}`);
        assert.ok(r.stderr.includes(slug), `the refusal names the slug; got: ${(r.stderr || "").trim()}`);
        assert.ok(r.stderr.includes(ref), "and the harvest line it was handed through");
        assert.ok(r.stderr.includes("(AGT-718)"), "and the ticket whose rule refused");
        assert.ok(r.stdout.includes("handed findings: 0 of 1 filed"),
          `the one stdout line reports the count either way; got: ${(r.stdout || "").trim()}`);
        // NOTHING WAS WRITTEN, asserted rather than assumed: the plan header is printed only after
        // the ticket read, which is below this refusal.
        assert.ok(!r.stdout.includes(`settle-ship: ${TICKET} —`),
          "the refusal is decided ABOVE the ticket read, so no plan was rendered and no row was touched");
        console.log(`    [AGT-718] refusal: ${r.stderr.trim().split("\n")[0]}`);
      });

      // The exit-0 arm reads a live board row, so it declares itself rather than going red on a
      // board move this clause does not own (pattern:77).
      const rowRes = await fetch(
        `${String(process.env.SUPABASE_URL).replace(/\/+$/, "")}/rest/v1/backlog_items?select=status&backlog_id=eq.${TICKET}`,
        { headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}` } });
      const rows = rowRes.ok ? await rowRes.json().catch(() => null) : null;
      const status = Array.isArray(rows) && rows.length === 1 ? rows[0].status : null;
      if (status === null || settle.UNSETTLEABLE.has(status)) {
        notRun("AGT-718 QA2 second arm -- no block, exit 0",
          `${TICKET} reads \`${status ?? "(unreadable)"}\`, which scripts/settle-ship.js refuses to settle for its own reasons, so a dry run over it could not isolate this clause's exit code. The refusing arm above is unaffected.`);
      } else {
        await arm("QA2 the same fixture with no handed block settles exactly as it does today (exit 0)", () => {
          const r = runSettle([`--ticket=${TICKET}`, `--kickoff=${noBlock}`, `--cycle-id=${CYCLE}`, "--builder=none"]);
          assert.equal(r.status, 0,
            `a kickoff that hands nothing over is untouched by this clause; got ${r.status}: ${(r.stderr || "").trim()}`);
          assert.ok(r.stdout.includes("handed findings: none declared"),
            `and says so on its one line; got: ${(r.stdout || "").trim()}`);
          assert.ok(r.stdout.includes("(no --apply; nothing was written)"), "the dry run wrote nothing");
        });
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  if (failures.length) throw new Error(`${failures.length} arm(s) failed:\n      ${failures.join("\n      ")}`);
}

selfRun(import.meta.url, run);
export default run;
