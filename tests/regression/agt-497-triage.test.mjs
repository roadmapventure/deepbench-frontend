// DeepBench v7.0.1147 | tests/regression/agt-497-triage.test.mjs | AGT-497
// FEATURE: AGT-497 -- A BLOCKED DELIVERY'S RED IS RE-RUN. Kickoff:
// docs/kickoffs/v7.0.1136-AGT-497-block-triage-reproduce.md §5 tasks 1-3 and §6.
//
// SEVEN ARMS, ALL OFFLINE -- no credentials, no network, no write to working data (pattern:76):
//   C1 PURE -- redNames() reads both of the suite's own red-naming shapes and NOTHING else; causes()
//      takes ONE verdict per ticket (its latest), so a ticket blocked and later approved is not a
//      live block. CONTROL: counting every `block` row instead of the latest answers 4, not 3.
//   C2 THREE TREES, FOR REAL -- a throwaway `git init` fixture with three commits and three
//      one-line tests. THIS IS THE DISCRIMINATOR (§6.1): `own` is green at HEAD, red at the ship
//      and green at its parent, and `new` is absent at the parent -- so a reproduce() that read the
//      verdict's text, or ran ONE tree, gets `own` and `new` wrong. Both scratch worktrees are
//      gone afterwards (`git worktree list` is one line).
//   C3 THE ONE CAUSE PER RUN -- triageNext() against stubs: the summary counts, the before-image
//      BEFORE the append (§19v), the found_by, the matrix text, and the ledger's fingerprint moving
//      the pick to the next cause. No delivered rows is exit 3 and zero posts.
//   C4 WIRED -- scripts/audit-run-review.js hands the next command on BOTH of its prepare exits.
//   C5 A BLOCK THAT NAMES NO TEST (v7.0.1137) -- redNames() reads the third shape the record uses
//      (`a file THIS DELIVERY CHANGED (a, b)`), gateNames() reads the gate a verdict states, and
//      causes() files the residue as `unexplained` instead of only counting it. DISCRIMINATOR
//      (§6.1): a build that gated only blocks naming no test loses hygiene-red [T-5]; one that
//      still re-ran a test for a gate makes repro() calls, and a gate is read off the verdict.
//   C6 A SHA THE CLONE LACKS IS FETCHED (v7.0.1142) -- a depth-1 clone of a three-commit fixture
//      does not hold the ship, so reproduce() asks its remote for that one sha at depth 2 -- the
//      ship and its parent -- before the scratch worktrees. DISCRIMINATOR (§6.1): pre-build the arm
//      fails on import (`holds`); a build that does not fetch, or fetches at depth 1, leaves the
//      ship and base `unreachable` instead of red and green.
//   C7 A FINDING NAMES ITS RUN AND CAUSE (v7.0.1147, AGT-845) -- a gate finding states whether its
//      tripwire still stands at HEAD, a `green-alone` finding is attributed to the live database by
//      counting the test's credential-stripped `[NOT RUN]` parts, and BOTH quote the verdict row
//      they were read from. DISCRIMINATOR (§6.1): pre-build the arm fails on import (`liveParts`),
//      and a build that keeps `read off the verdict`, omits the run, or counts every `[NOT RUN]` as
//      a live read fails it. CONTROL: `s.mjs` says `[NOT RUN]` with or without credentials and
//      scores 0, so the count measures the live read and not the test's own skipping.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { selfRun } from "./_lib/self-run.js";
import { fingerprint } from "../../scripts/audit-ledger.js";
import { causeFor, causes, gateFinding, gateNames, holds, liveParts, redNames, reproduce, triageFinding, triageNext } from "../../scripts/block-triage.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RUNREVIEW = path.join(ROOT, "scripts", "audit-run-review.js");
const CID = "57189af7-ccd0-472e-a22d-7e51b482f09c";
const NEXT_CMD = "--next --cycle-id=${cycleId}";

const A = "[FAIL] a.mjs -- x | [FAIL] lines of | [FAIL] b.js -- y";
const B = "must answer for: c.mjs, d.js (absent). [FAIL] a.mjs -- z";
const V = [
  { backlog_id: "T-1", verdict: "block", created_at: "1", graded_sha: "s1", reasoning: A },
  { backlog_id: "T-2", verdict: "block", created_at: "2", graded_sha: "s2", reasoning: B },
  { backlog_id: "T-3", verdict: "block", created_at: "3", graded_sha: "s3", reasoning: "pin left" },
  { backlog_id: "T-4", verdict: "block", created_at: "1", graded_sha: "s4", reasoning: A },
  { backlog_id: "T-4", verdict: "approve", created_at: "5", graded_sha: "s4", reasoning: A },
];
const DELIVERED = ["T-1", "T-2", "T-3", "T-4"];

// v7.0.1137. C is the third red-naming shape -- the one 10 of the 15 `unnamed` blocks used. G is the
// `unexplained` gate's fingerprint: C3 holds it so that arm still reads the TEST half of the queue,
// which gates now precede. V5/D5 add the two gate-stating blocks the record actually holds.
const C = "2 red tests are a file THIS DELIVERY CHANGED (e.mjs, f.js), so they are charged";
const G = fingerprint(gateFinding({ gate: "unexplained", tickets: ["T-3"] }));
const V5 = [...V,
  { backlog_id: "T-5", verdict: "block", created_at: "4", graded_sha: "s5", reasoning: "hygiene tripwire=red [exit 1] | [FAIL] a.mjs -- q" },
  { backlog_id: "T-6", verdict: "block", created_at: "6", graded_sha: "s6", reasoning: "regression exited non-zero and named NO failing test" },
];
const D5 = [...DELIVERED, "T-5", "T-6"];

function git(cwd, args) {
  const r = spawnSync("git", ["-C", cwd, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} exited ${r.status}: ${(r.stderr || "").trim()}`);
  return r.stdout;
}

// A test is one line, so the fixture measures the harness and never the test's own content.
function writeTest(repo, name, code) {
  const dir = path.join(repo, "tests", "regression");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), `process.exit(${code});\n`, "utf8");
}

function commit(repo, message) {
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.email=agt497@deepbench.test", "-c", "user.name=AGT-497", "commit", "-m", message]);
  return git(repo, ["rev-parse", "HEAD"]).trim();
}

// `get` answers by table and ignores the paging suffix; `post` collects. Nothing here reaches a
// network, so the arm runs in every environment, credentials or not.
function stubs({ verdicts = V, delivered = DELIVERED, ledger = [] } = {}) {
  const posts = [];
  const get = async q => {
    if (q.startsWith("runner_verdicts?")) return verdicts;
    if (q.startsWith("backlog_items?")) return delivered.map(backlog_id => ({ backlog_id }));
    if (q.startsWith("audit_findings?")) return ledger;
    throw new Error(`stub get has no answer for ${q}`);
  };
  const post = async (table, body) => { posts.push({ table, body }); };
  return { get, post, posts };
}

async function run() {
  const failures = [];
  const arm = async (name, fn) => {
    try { await fn(); console.log(`    [arm ${name}] ok`); }
    catch (e) { failures.push(`${name}: ${e.message}`); console.log(`    [arm ${name}] FAIL -- ${e.message}`); }
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agt497-"));

  // --- C1: the names, and one verdict per ticket ----------------------------------------------
  await arm("C1 redNames and causes", async () => {
    assert.deepStrictEqual(redNames(A), ["a.mjs", "b.js"],
      "both [FAIL] names, and `[FAIL] lines of` names no file -- the token must be a whole .js/.mjs");
    assert.deepStrictEqual(redNames(B), ["a.mjs", "c.mjs", "d.js"],
      "the must-answer-for comma list ends at ` (absent`, and the [FAIL] name joins it");
    assert.deepStrictEqual(redNames("nothing red here"), [], "no shape, no names");

    const got = causes(V, DELIVERED);
    assert.strictEqual(got.blocked, 3, "T-4's latest verdict is approve, so three tickets are blocked");
    assert.strictEqual(got.unnamed, 1, "T-3's reasoning names no test");
    assert.deepStrictEqual(got.causes.map(c => c.test), ["a.mjs", "b.js", "c.mjs", "d.js"],
      "most tickets first, then localeCompare");
    assert.deepStrictEqual(got.causes[0], { test: "a.mjs", tickets: ["T-1", "T-2"], sha: "s2" },
      "a.mjs blocks two tickets and carries its NEWEST verdict's sha");

    // CONTROL: the latest-per-ticket rule is what this arm reads. Counting every `block` row
    // answers 4 and credits a.mjs with T-4, a ticket that was approved.
    const everyBlock = V.filter(v => v.verdict === "block");
    assert.strictEqual(everyBlock.length, 4, "control: four block rows exist, three are live blocks");
    assert.ok(!got.causes[0].tickets.includes("T-4"), "control: T-4 must not be credited to a.mjs");
  });

  // --- C2: three trees, a real git fixture -----------------------------------------------------
  await arm("C2 reproduce over three trees", async () => {
    const repo = path.join(tmp, "repo");
    fs.mkdirSync(repo, { recursive: true });
    git(repo, ["init", "-q"]);
    writeTest(repo, "own.mjs", 0);
    writeTest(repo, "old.mjs", 1);
    commit(repo, "c1");
    writeTest(repo, "own.mjs", 1);
    writeTest(repo, "new.mjs", 1);
    const ship = commit(repo, "c2 the ship");
    writeTest(repo, "own.mjs", 0);
    commit(repo, "c3");

    const legs = (test, sha, slot) => reproduce({
      repo, test, sha, scratch: fs.mkdtempSync(path.join(tmp, `s-${slot}-`)), runs: 2,
    });

    const own = legs("own.mjs", ship, "own");
    assert.deepStrictEqual(own, { head: "green", ship: "red", base: "green" },
      "own.mjs: fixed at HEAD, red at the ship, green at its parent");
    assert.strictEqual(causeFor(own), "own-diff", "red at the sha and green at its parent is the build's own diff");

    const old = legs("old.mjs", ship, "old");
    assert.deepStrictEqual(old, { head: "red", ship: "red", base: "red" }, "old.mjs was already red");
    assert.strictEqual(causeFor(old), "standing", "red in all three trees is somebody else's breakage");

    const neu = legs("new.mjs", ship, "new");
    assert.deepStrictEqual(neu, { head: "red", ship: "red", base: "absent" },
      "new.mjs did not exist at the parent commit");
    assert.strictEqual(causeFor(neu), "own-diff", "absent at the parent counts as the build's own diff");

    const gone = legs("own.mjs", "0".repeat(40), "gone");
    assert.deepStrictEqual(gone, { head: "green", ship: "unreachable", base: "unreachable" },
      "a sha this clone cannot reach is `unreachable`, never a pass");
    assert.strictEqual(causeFor(gone), "ship-not-run", "and the cause says the ship was not run");

    assert.strictEqual(causeFor({ head: "red", ship: "green", base: "red" }), "green-alone",
      "green at the ship when run alone: the red lived in the suite run");
    assert.strictEqual(causeFor({ head: "varies", ship: "red", base: "red" }), "varies",
      "a leg that disagreed with itself cannot evidence any other cause");

    const list = git(repo, ["worktree", "list"]).trim().split("\n").filter(Boolean);
    assert.strictEqual(list.length, 1, `every scratch worktree is removed; got ${list.length} lines`);
  });

  // --- C3: one cause per invocation -------------------------------------------------------------
  await arm("C3 triageNext files one cause", async () => {
    const repro = () => ({ head: "red", ship: "red", base: "green" });
    const s = stubs({ ledger: [{ fingerprint: G }] });
    const first = await triageNext({ ...s, cycleId: CID, repro });
    assert.strictEqual(first.code, 0, "a cause nobody has triaged is exit 0");
    assert.deepStrictEqual(first.summary, { blocked: 3, named: 4, unnamed: 1, todo: 4 },
      "three blocked deliveries name four tests between them; one names none; four are untriaged");
    assert.deepStrictEqual(s.posts.map(p => p.table), ["runner_before_images", "audit_findings"],
      "the before-image is written BEFORE the append (§19v)");
    const row = s.posts[1].body;
    assert.strictEqual(row.found_by, `auditor:block-triage:${CID}`, "attributed to this capability and this cycle");
    assert.strictEqual(row.cycle_id, CID, "and to the cycle, never a session");
    assert.strictEqual(row.check_slug, "block-triage");
    assert.strictEqual(row.locations[0].location, "tests/regression/a.mjs", "the most-blocking test goes first");
    assert.strictEqual(row.locations[0].text,
      "own-diff; alone x3: head red, ship red, base green; cause: own-diff; read from runner_verdicts:unknown (2); it said: \"z\"; blocks T-1, T-2",
      "the finding carries the cause AND the matrix it was read from");
    assert.strictEqual(row.proposed_resolution, "fix now: one child ticket",
      "two deliveries blocked and still red at HEAD earns a child ticket");

    // The ledger is what moves the pick to the next cause -- not a counter, not a re-run.
    const held = fingerprint(triageFinding({ test: "a.mjs", tickets: ["T-1", "T-2"], matrix: {} }));
    const s2 = stubs({ ledger: [{ fingerprint: held }, { fingerprint: G }] });
    const second = await triageNext({ ...s2, cycleId: CID, repro });
    assert.strictEqual(second.code, 0);
    assert.strictEqual(second.summary.todo, 3, "a.mjs is held, three are left");
    assert.strictEqual(second.finding.locations[0].location, "tests/regression/b.js", "the next cause is b.js");
    assert.strictEqual(second.finding.proposed_resolution, "finding only",
      "one blocked delivery is a finding, not a child ticket");

    const s3 = stubs({ delivered: [] });
    const none = await triageNext({ ...s3, cycleId: CID, repro });
    assert.strictEqual(none.code, 3, "no delivered ticket, nothing to triage");
    assert.strictEqual(none.finding, null);
    assert.deepStrictEqual(none.summary, { blocked: 0, named: 0, unnamed: 0, todo: 0 });
    assert.strictEqual(s3.posts.length, 0, "exit 3 writes nothing and runs nothing");
  });

  // --- C4: wired into both prepare exits --------------------------------------------------------
  await arm("C4 audit-run-review hands the next command twice", async () => {
    const src = fs.readFileSync(RUNREVIEW, "utf8");
    const hits = src.split(NEXT_CMD).length - 1;
    assert.strictEqual(hits, 2,
      `both prepare exits (0 and 3) must print the next command; found ${hits} in scripts/audit-run-review.js`);
  });

  // --- C5: a block that names no test gets its cause --------------------------------------------
  await arm("C5 gates and the unexplained residue", async () => {
    assert.deepStrictEqual(redNames(C), ["e.mjs", "f.js"],
      "the own-diff sentence's comma list is the third shape redNames reads");
    assert.deepStrictEqual(gateNames("kickoff has no lane declaration | hygiene tripwire=red"),
      ["kickoff-no-lanes", "hygiene-red"], "a verdict may state more than one gate");
    assert.deepStrictEqual(gateNames("pin left"), [], "no gate wording, no gate");

    assert.deepStrictEqual(causes(V, DELIVERED).gates, [{ gate: "unexplained", tickets: ["T-3"] }],
      "T-3 states no gate and names no test, so it is filed as `unexplained`, not just counted");

    const five = causes(V5, D5);
    assert.strictEqual(five.unnamed, 2, "T-3 and T-6 name no test");
    assert.deepStrictEqual(five.gates, [
      { gate: "hygiene-red", tickets: ["T-5"] },
      { gate: "suite-named-none", tickets: ["T-6"] },
      { gate: "unexplained", tickets: ["T-3"] },
    ], "most tickets first, then localeCompare -- and T-5 states a gate though it NAMES a test (D3)");

    let calls = 0;
    const repro = () => { calls++; return { head: "red", ship: "red", base: "green" }; };
    const s = stubs({ verdicts: V5, delivered: D5 });
    const first = await triageNext({ ...s, cycleId: CID, repro });
    assert.strictEqual(first.code, 0);
    assert.deepStrictEqual(first.summary, { blocked: 5, named: 4, unnamed: 2, todo: 7 },
      "five live blocks name four tests; two name none; three gates and four tests are untriaged");
    assert.strictEqual(calls, 0, "a gate is READ OFF the verdict (D2) -- it re-runs nothing");
    assert.deepStrictEqual(s.posts.map(p => p.table), ["runner_before_images", "audit_findings"],
      "the before-image is written BEFORE the append (§19v)");
    const row = s.posts[1].body;
    assert.strictEqual(row.locations[0].location, "runner_verdicts:hygiene-red",
      "gates go first in the one queue (D1), most tickets first");
    assert.strictEqual(row.locations[0].text,
      "hygiene-red; cause: unexplained: the tripwire was not re-run; read from runner_verdicts:unknown (4); it said: \"[exit 1]\"; blocks T-5");
    assert.strictEqual(row.proposed_resolution, "finding only",
      "nothing was re-run, so a gate never recommends a child ticket");

    const gateHeld = five.gates.map(g => ({ fingerprint: fingerprint(gateFinding(g)) }));
    const s2 = stubs({ verdicts: V5, delivered: D5, ledger: gateHeld });
    const next = await triageNext({ ...s2, cycleId: CID, repro });
    assert.strictEqual(next.summary.todo, 4, "the three gates are held, the four tests are left");
    assert.strictEqual(calls, 1, "and the test half of the queue does re-run, once");
    assert.strictEqual(next.finding.locations[0].text,
      "own-diff; alone x3: head red, ship red, base green; cause: own-diff; read from runner_verdicts:unknown (4); it said: \"q\"; blocks T-1, T-2, T-5",
      "a.mjs now blocks three deliveries -- T-5 named it beside its gate");
  });

  // --- C6: a sha this clone lacks ---------------------------------------------------------------
  await arm("C6 a sha the clone lacks is fetched", async () => {
    const origin = path.join(tmp, "origin");
    fs.mkdirSync(origin);
    git(origin, ["init", "-q"]);
    git(origin, ["config", "uploadpack.allowAnySHA1InWant", "true"]);
    writeTest(origin, "own.mjs", 0); commit(origin, "c1");
    writeTest(origin, "own.mjs", 1); const ship = commit(origin, "c2");
    writeTest(origin, "own.mjs", 0); commit(origin, "c3");
    const far = path.join(tmp, "far");
    git(tmp, ["clone", "-q", "--depth", "1", pathToFileURL(origin).href, far]);
    assert.strictEqual(holds(far, ship), false, "depth 1 lacks the ship");
    const m = reproduce({ repo: far, test: "own.mjs", sha: ship, scratch: fs.mkdtempSync(path.join(tmp, "f-")), runs: 2 });
    assert.deepStrictEqual(m, { head: "green", ship: "red", base: "green" }, "ship and parent fetched, then run");
    assert.strictEqual(git(far, ["worktree", "list"]).trim().split("\n").length, 1, "no worktree left");
  });

  // --- C7: a finding names its run and its cause ------------------------------------------------
  await arm("C7 run and cause named", async () => {
    const W = "x\n[FAIL] live.js -- no green | hygiene tripwire=red [2 FLAG]";
    const v8 = { delivered: ["T-8"], verdicts: [{ id: "v8", backlog_id: "T-8", verdict: "block", created_at: "8", reasoning: W }] };
    const legs = { cycleId: CID, repro: () => ({ head: "green", ship: "green", base: "green", live: 1 }), regate: () => "green" };
    const g = await triageNext({ ...stubs(v8), ...legs });
    assert.strictEqual(g.finding.locations[0].text,
      'hygiene-red; cause: cleared: green at HEAD; read from runner_verdicts:v8 (8); it said: "[2 FLAG]"; blocks T-8');
    const ledger = [{ fingerprint: fingerprint(gateFinding({ gate: "hygiene-red", tickets: ["T-8"] })) }];
    const t = await triageNext({ ...stubs({ ...v8, ledger }), ...legs });
    assert.strictEqual(t.finding.locations[0].text,
      'green-alone; alone x3: head green, ship green, base green; cause: the live database at grading time: 1 part(s) read it; read from runner_verdicts:v8 (8); it said: "no green"; blocks T-8');
    const live = path.join(tmp, "live"), dir = path.join(live, "tests", "regression");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "r.mjs"), 'process.env.SUPABASE_URL || console.log("[NOT RUN]");');
    fs.writeFileSync(path.join(dir, "s.mjs"), 'console.log("[NOT RUN]");');
    const env = { ...process.env, SUPABASE_URL: "u" };
    assert.deepStrictEqual(["r.mjs", "s.mjs"].map(f => liveParts(live, f, env)), [1, 0], "CONTROL: s.mjs");
  });

  fs.rmSync(tmp, { recursive: true, force: true });
  if (failures.length) throw new Error(`${failures.length} arm(s) failed:\n  - ${failures.join("\n  - ")}`);
  console.log("[AGT-497] block triage: 3 red-naming shapes, latest verdict per ticket, 3 trees x 3 runs, "
    + "one cause filed per run with its before-image, next command on both prepare exits, "
    + "a block naming no test filed under its gate or as unexplained");
  return ["names", "reproduce", "triage", "wired", "gates", "fetch", "cause"];
}

selfRun(import.meta.url, run);
export default run;
