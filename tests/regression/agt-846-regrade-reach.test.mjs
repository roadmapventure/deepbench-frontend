// DeepBench v7.0.1148 | tests/regression/agt-846-regrade-reach.test.mjs | AGT-846 -- origin is asked first.
//
// FEATURE: AGT-846 -- A RE-GRADE ASKS ORIGIN FOR ITS COMMITS.
// Measured live 2026-12-01: the runner's clone is shallow (944 commits) and `pickMode` read a
// delivery's own commits out of that clone's `git log` alone. 7 days of `runner_regrades` hold 139
// rows, 131 ungradable, 111 of them `no-own-commit`; of 68 stale tickets 52 read `no-own-commit`
// here while on origin's 4,571 subjects 41 of those PAIR. `scripts/commit-reach.js` is the one
// place that asks origin, and `pickWithReach` is the decision that asks it.
//
// WHY THIS FILE USES REAL GIT AND NOT A STUBBED LOG, which is the whole point of it. The defect is
// not in the picking -- `pickMode` was already correct about the history it was handed. The defect
// is WHICH HISTORY it was handed, and a test that injects a hand-written log array proves nothing
// about a shallow clone: a shallow boundary commit's `%P` is REWRITTEN TO EMPTY by git itself,
// which is the exact mechanism behind `no-base-commit`, and no fixture array reproduces that. So
// the fixture is two real repositories -- a six-commit `origin` and a `--depth 1` clone of it --
// and every input `pickWithReach` takes is real io against them: the near log, `holds`, the diff,
// `farLog`'s scratch clone and `reach`'s fetch.
//
// WHAT EACH ARM WOULD MISS IF IT WERE LAZY.
//
// CONTROL first, because an arm that asserted only the new answer would stay green if the near log
// had silently become the far log: the three rows must read `no-own-commit`, `no-own-commit` and
// `no-base-commit` through plain `pickMode` on the shallow clone, which is the measured defect.
//
// A is the ticket: a pair that EXISTS on origin and cannot be seen here. It asserts the pair, that
// it is labelled `far: true` (the mode reason says "pair fetched from origin" off that flag), that
// the diff was really readable afterwards, and -- the part a passing fetch could fake -- that the
// clone was NOT DEEPENED: `rev-list --count HEAD` is still 1, and a second `reach` for the same two
// shas asks for nothing because both are now held (D2).
//
// B is the negative that keeps the far read honest: a ticket with no own commit ANYWHERE comes back
// refused under its own reason, not promoted because origin was consulted.
//
// C is D3 standing: an interleaved cohort is AGT-245's refusal and asking origin does not fix it --
// it is reported, and the reason still names the intruder.
//
// D is the unread far log. A version that fell through to a bare `no-own-commit` would be
// indistinguishable from "origin genuinely holds no pair", which is the gap AGT-846 must not open
// (pattern:77): the reason carries origin's own error text.
//
// E is the cost control: a refusal of FACT (`no-version`) must never pay for the scratch clone, and
// that is asserted by handing it a `far` that FAILS THE TEST if it is called at all.
//
// F is the seam: both callers reach origin through `commit-reach.js` and neither spells a fetch of
// its own any more (pattern:15).

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { selfRun } from "./_lib/self-run.js";
import { holds, reach, farLog } from "../../scripts/commit-reach.js";
import { pickMode, pickWithReach } from "../../scripts/regrade-current.js";
import { parseLog } from "../../scripts/regrade-cohort.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const git = (...a) => spawnSync("git", a, { encoding: "utf8", timeout: 120000, maxBuffer: 1 << 26 });
function must(...a) {
  const r = git(...a);
  assert.equal(r.status, 0, `git ${a.join(" ")} failed: ${(r.stderr || r.stdout || "").trim()}`);
  return String(r.stdout || "").trim();
}

// Six commits, each rewriting the SAME file, so every pair's diff is `f.txt` and a pair that
// resolved against the wrong shas would still diff cleanly -- the sha assertions are what pin it.
const SUBJECTS = ["v1 T-1 peer", "v2 T-2 kickoff", "v2 T-2 build", "v4 T-4 a", "v5 T-5 peer", "v4 T-4 b"];

function makeOrigin(dir) {
  fs.mkdirSync(dir, { recursive: true });
  must("init", "-q", "-b", "dev", dir);
  // A sha asked for BY NAME is what `reach` fetches, and upload-pack refuses that by default.
  must("-C", dir, "config", "uploadpack.allowAnySHA1InWant", "true");
  must("-C", dir, "config", "user.email", "test@deepbench.local");
  must("-C", dir, "config", "user.name", "DeepBench Test");
  must("-C", dir, "config", "commit.gpgsign", "false");
  const shas = [];
  for (const subject of SUBJECTS) {
    fs.writeFileSync(path.join(dir, "f.txt"), `${subject}\n`, "utf8");
    must("-C", dir, "add", "f.txt");
    must("-C", dir, "commit", "-q", "-m", subject);
    shas.push(must("-C", dir, "rev-parse", "HEAD"));
  }
  return shas;
}

async function run() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agt-846-"));
  try {
    const originDir = path.join(tmp, "origin");
    const farDir = path.join(tmp, "far");
    const [c1, c2, c3, c4, c5, c6] = makeOrigin(originDir);
    // file:// and not a bare path: a local-path clone ignores --depth entirely, so the shallow
    // clone this whole file is about would quietly be a full one.
    must("clone", "-q", "--depth", "1", `file://${originDir.split(path.sep).join("/")}`, farDir);
    assert.equal(must("-C", farDir, "rev-list", "--count", "HEAD"), "1",
      "the fixture's near clone is not shallow -- the defect under test cannot occur in it");
    assert.equal(must("-C", farDir, "log", "--format=%s", "-1"), SUBJECTS[5]);

    // Every input is real io against those two repositories.
    const log = parseLog(must("-C", farDir, "log", "--format=%H %P %s", "HEAD"));
    const haveSha = s => holds(farDir, s);
    const changed = (base, ship) => {
      const d = git("-C", farDir, "diff", "--name-only", base, ship);
      if (d.status !== 0) throw new Error((d.stderr || `exit ${d.status}`).trim());
      return String(d.stdout || "").split("\n").map(s => s.trim()).filter(Boolean);
    };
    let farCalls = 0;
    let fetchCalls = 0;
    const far = () => {
      farCalls++;
      const f = farLog({ repo: farDir, scratch: tmp });
      return f.error ? f : { log: parseLog(f.text) };
    };
    const fetch = need => { fetchCalls++; return reach({ repo: farDir, need }); };

    const rowA = { verdict_id: "vd-a", backlog_id: "T-2", version: "v2", graded_sha: c3 };
    const rowB = { verdict_id: "vd-b", backlog_id: "T-3", version: "v2", graded_sha: null };
    const rowC = { verdict_id: "vd-c", backlog_id: "T-4", version: "v4", graded_sha: c6 };

    // CONTROL: the measured defect, in this clone, before any far read.
    assert.deepEqual(
      [rowA, rowB, rowC].map(row => pickMode({ row, log, haveSha, changed }))
        .map(p => [p.mode, p.reason]),
      [["dev-head", "no-own-commit"], ["dev-head", "no-own-commit"], ["dev-head", "no-base-commit"]],
      "CONTROL: the shallow clone must refuse all three rows -- that is the defect AGT-846 fixes");

    // A -- the pair origin holds and this clone cannot see.
    const a = pickWithReach({ row: rowA, log, haveSha, changed, far, fetch });
    assert.deepEqual([a.mode, a.base, a.ship, a.far, a.changed], ["pair", c1, c3, true, ["f.txt"]],
      `A: expected a far pair ${String(c1).slice(0, 8)} -> ${String(c3).slice(0, 8)}, got ${JSON.stringify(a)}`);
    assert.equal(must("-C", farDir, "rev-list", "--count", "HEAD"), "1",
      "A: the clone was deepened -- only the two missing shas may be fetched (D2)");
    assert.deepEqual(reach({ repo: farDir, need: [c1, c3] }), { asked: [], missing: [] },
      "A: the fetched pair is not actually held, so the next reach would ask again");

    // B -- no own commit anywhere: refused under its own reason, not promoted.
    assert.deepEqual(pickWithReach({ row: rowB, log, haveSha, changed, far, fetch }),
      { mode: "dev-head", reason: "no-own-commit" });

    // C -- D3: interleaved stays AGT-245's refusal, and still names the intruder.
    const c = pickWithReach({ row: rowC, log, haveSha, changed, far, fetch });
    assert.equal(c.mode, "dev-head");
    assert.match(c.reason, /^interleaved: [0-9a-f]{40}$/, `C: ${c.reason}`);
    assert.equal(c.reason, `interleaved: ${c5}`, "C: the intruder named is not the one in the range");

    assert.deepEqual([farCalls, fetchCalls], [3, 1],
      "far is read once per clone-reason row and ONLY a clean far pair is fetched");

    // D -- origin unreadable: the reason says so rather than reading as a genuine refusal.
    assert.deepEqual(
      pickWithReach({ row: rowB, log, haveSha, changed, far: () => ({ error: "x" }), fetch }),
      { mode: "dev-head", reason: "no-own-commit; origin's history unread: x" });

    // E -- a refusal of fact never pays for the scratch clone.
    assert.deepEqual(
      pickWithReach({
        row: { ...rowA, version: null }, log, haveSha, changed, fetch,
        far: () => assert.fail("E: `no-version` is a refusal of fact and must not read origin"),
      }),
      { mode: "dev-head", reason: "no-version" });

    // F -- one seam: both callers reach origin through commit-reach.js and neither spells a fetch.
    for (const rel of ["scripts/block-triage.js", "scripts/regrade-current.js"]) {
      const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
      assert.ok(text.includes('from "./commit-reach.js"'), `F: ${rel} does not import commit-reach.js`);
      assert.ok(!text.includes('"fetch"'), `F: ${rel} still spells a fetch of its own`);
    }

    console.log(`  [AGT-846] on a real --depth 1 clone pickMode refuses T-2 / T-3 / T-4 as ` +
      `no-own-commit, no-own-commit, no-base-commit; pickWithReach reads origin's six subjects and ` +
      `returns the pair ${String(c1).slice(0, 8)} -> ${String(c3).slice(0, 8)} (far: true, f.txt), ` +
      `fetching only those two shas -- HEAD still counts 1 commit and a second reach asks for ` +
      `nothing; T-3 stays no-own-commit, T-4 stays interleaved: ${String(c5).slice(0, 8)} (D3); ` +
      `far read 3 times, fetched once; an unreadable origin carries its error into the reason; ` +
      `no-version never reads origin; block-triage.js and regrade-current.js both import ` +
      `commit-reach.js and neither spells a fetch.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export default run;
selfRun(import.meta.url, run);
