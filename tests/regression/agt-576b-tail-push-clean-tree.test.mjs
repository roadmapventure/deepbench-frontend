// DeepBench v7.0.1183 | tests/regression/agt-576b-tail-push-clean-tree.test.mjs | AGT-576 -- the close-out leaves no dirty tree
//
// FEATURE: AGT-576 -- the close-out tail must leave NO dirty tree for the session-stop hook to fire
// on. `/root/.claude/stop-hook-git-check.sh` exits 2 on any of three arms -- an unstaged diff, a
// staged diff, or `ls-files --others --exclude-standard` -- and `scripts/tail-push.js` (AGT-525) by
// design pushes a detached worktree off a fresh `origin/dev`, leaving `CLAUDE-STATE.md` and
// `docs/backlog/BACKLOG-SNAPSHOT.md` modified in the session root. 140 `runner_cycles` rows record
// a tail push, so 140 cycles met that message; a cycle that obeys it commits the session's own HEAD,
// which is the one act AGT-525 exists to prevent.
//
// THE HOOK IS NOT FIXABLE FROM HERE. It is not git-tracked, `/root/.claude/launcher-settings.json`
// denies `Edit` on it, and the file is reprovisioned per container -- so no session durably rewords
// it. v7.0.1180 wrote the message down as expected; THIS build removes the condition it reports:
// after the push, the tail discards the copies it just proved onto `dev`, so the three arms read 0.
//
// THE DISCARD ALONE IS UNSAFE, which is why arm B is a graded arm and not a nicety. A second
// tail-push with the pair discarded pushes the BRANCH'S STALE copies back onto `dev` -- measured:
// dev 2 -> 3 commits with `CLAUDE-STATE.md` reverted. The discard is therefore paired with the
// "push only what this cycle regenerated" filter; with it, a second run prints `unchanged` and dev
// does not move.
//
// SOURCE-ONLY: no credentials, no network, no Supabase, no model call. Real git over real
// repositories inside one `mkdtemp` per arm, each removed in a `finally`; identity is passed
// per-invocation with `-c user.name` / `-c user.email`, so the run never reads the machine's git
// config. Nothing outside those temp directories is written.
//
// TEETH, declared rather than implied. On the tree before this ship arm A cannot pass: the tail
// leaves the pair modified, so `status --porcelain` holds its two ` M ` lines where arm A requires
// EMPTY, and the arm names which of the hook's three arms fired. Arm B cannot pass with 4(b)
// reverted: its second run prints `pushed ...` and advances `origin/dev` by one commit of the
// branch's old copies. Arm A's pre-run reading is the CONTROL that makes the post-run reading mean
// something -- without a dirty pair going in, an empty tree coming out measures nothing. That is
// the LOO-013 lesson STANDARDS.md section 4 states: an assertion that cannot fail is not evidence,
// and each clause below says WHICH branch fired.

import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";
import { EXIT_OK, EXIT_STALE } from "../../scripts/tail-push.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TAIL_PUSH = path.join(ROOT, "scripts", "tail-push.js");

// The two close-out artifacts, and the commit the tail must never carry.
const SNAPSHOT = "docs/backlog/BACKLOG-SNAPSHOT.md";
const STATE = "CLAUDE-STATE.md";
const EXTRA = "src/blocked.js";
const KICKOFF = "docs/kickoffs/k.md";

// The bytes the fixture's "regeneration step" leaves in the session root's working tree, and the
// committed bytes on the session branch that a bare discard would push back onto dev.
const SEED_SNAPSHOT = "| id | title |\n| AGT-1 | seed |\n";
const SEED_STATE = "# CLAUDE-STATE\n\nseed\n";
const NEW_SNAPSHOT = "| id | title |\n| AGT-1 | seed |\n| AGT-576 | close-out leaves no dirty tree |\n";
const NEW_STATE = "# CLAUDE-STATE\n\nv7.0.1183 shipped\n";

// The session-stop hook's three arms, by the command each one runs. Named in the failure text so a
// red says which arm of the real hook would have fired, not merely that a tree was dirty.
const HOOK_ARMS = [
  ["unstaged diff", ["diff", "--no-ext-diff", "--quiet"]],
  ["staged diff", ["diff", "--no-ext-diff", "--cached", "--quiet"]],
];
const HOOK_UNTRACKED = ["ls-files", "--others", "--exclude-standard"];

const IDENT = ["-c", "user.name=DeepBench Test", "-c", "user.email=test@deepbench.local"];

function git(cwd, args) {
  return spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function gitOk(cwd, args, why) {
  const r = git(cwd, args);
  assert.strictEqual(r.status, 0, `fixture: git ${args.join(" ")} failed (${why}): ${r.stderr || r.stdout}`);
  return r.stdout;
}

function write(repo, rel, body) {
  const p = path.join(repo, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, body, "utf8");
}

// `agt-525-tail-push.test.mjs`'s buildFixture() shape: one mkdtemp holding an `origin` with a `dev`
// branch and a session clone that is the incident's shape -- two commits on `session/x`, the second
// of them the one that must never reach dev, and both close-out files rewritten in the working tree
// without being committed. `bare: false` gives arm C an origin whose `dev` is checked out, which is
// how a real git refuses the push.
function buildFixture({ bare = true } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agt576b-"));
  const origin = path.join(tmp, bare ? "origin.git" : "originwork");

  if (bare) {
    gitOk(tmp, ["init", "-q", "--bare", origin], "bare origin");
    const seed = path.join(tmp, "seed");
    gitOk(tmp, ["clone", "-q", origin, seed], "seed clone");
    write(seed, "README.md", "fixture\n");
    write(seed, SNAPSHOT, SEED_SNAPSHOT);
    write(seed, STATE, SEED_STATE);
    gitOk(seed, ["add", "-A"], "seed add");
    gitOk(seed, [...IDENT, "commit", "-q", "-m", "seed"], "seed commit");
    gitOk(seed, ["push", "-q", "origin", "HEAD:dev"], "seed push");
  } else {
    gitOk(tmp, ["init", "-q", "-b", "dev", origin], "non-bare origin on dev");
    write(origin, "README.md", "fixture\n");
    write(origin, SNAPSHOT, SEED_SNAPSHOT);
    write(origin, STATE, SEED_STATE);
    gitOk(origin, ["add", "-A"], "origin add");
    gitOk(origin, [...IDENT, "commit", "-q", "-m", "seed"], "origin commit");
    assert.strictEqual(gitOk(origin, ["rev-parse", "--abbrev-ref", "HEAD"], "origin ref").trim(), "dev",
      "arm C's origin must have `dev` CHECKED OUT -- that is what makes real git refuse the push");
  }

  const session = path.join(tmp, "session");
  gitOk(tmp, ["clone", "-q", "--branch", "dev", origin, session], "session clone");
  gitOk(session, ["checkout", "-q", "-b", "session/x"], "session branch");

  write(session, KICKOFF, "# kickoff\n");
  gitOk(session, ["add", "-A"], "kickoff add");
  gitOk(session, [...IDENT, "commit", "-q", "-m", "v0.0.1 TMP-1 kickoff"], "kickoff commit");

  write(session, EXTRA, "export const blocked = true;\n");
  gitOk(session, ["add", "-A"], "extra add");
  gitOk(session, [...IDENT, "commit", "-q", "-m", "v0.0.2 TMP-1 the blocked build"], "extra commit");

  // The tail's own writes: regenerated, uncommitted, exactly as step 9 leaves them.
  write(session, SNAPSHOT, NEW_SNAPSHOT);
  write(session, STATE, NEW_STATE);

  return {
    tmp,
    session,
    oldDev: gitOk(session, ["rev-parse", "origin/dev"], "oldDev").trim(),
    blocked: gitOk(session, ["rev-parse", "HEAD"], "blocked").trim(),
  };
}

function runTailPush(session, extra = []) {
  return spawnSync("node", [TAIL_PUSH, `--root=${session}`, "--cycle-id=t", ...extra],
    { cwd: ROOT, encoding: "utf8" });
}

function porcelain(session) {
  return git(session, ["status", "--porcelain"]).stdout.split("\n").map(s => s.trimEnd()).filter(Boolean).sort();
}

// --- (A) THE DISCRIMINATOR: the tree the hook grades is empty after the push -------------------
function theCloseOutLeavesNoDirtyTree() {
  const fx = buildFixture();
  try {
    // CONTROL: the pair IS dirty going in. Without this reading, an empty tree coming out measures
    // nothing -- it would pass on a fixture that was never modified at all.
    assert.deepStrictEqual(porcelain(fx.session), [` M ${STATE}`, ` M ${SNAPSHOT}`].sort(),
      "CONTROL: before the run the session root must read exactly the close-out pair as modified -- " +
      "that is the state the stop hook fires on and the state this build removes");

    const a = runTailPush(fx.session);
    assert.strictEqual(a.status, EXIT_OK, `tail-push must exit 0 on a real push. got ${a.status}: ${a.stderr}`);
    assert.ok(a.stdout.startsWith("pushed"),
      `the one stdout line must still start \`pushed\` so the tail can quote it. got ${JSON.stringify(a.stdout)}`);
    assert.strictEqual(a.stdout.trim().split("\n").length, 1,
      `exactly one stdout line -- the discard's diagnostics go to stderr. got ${JSON.stringify(a.stdout)}`);

    // THE GATE: `git status --porcelain` EMPTY, and each of the hook's three arms at 0 by name.
    assert.deepStrictEqual(porcelain(fx.session), [],
      `DISCRIMINATOR: after the push the session root must be CLEAN -- \`git status --porcelain\` empty. ` +
      `got ${JSON.stringify(porcelain(fx.session))}; the stop hook exits 2 on exactly this reading`);
    for (const [name, args] of HOOK_ARMS) {
      const r = git(fx.session, args);
      assert.strictEqual(r.status, 0,
        `stop-hook arm "${name}" (git ${args.join(" ")}) must exit 0 -- it exited ${r.status}, which is ` +
        "the arm that makes the hook print `There are uncommitted changes in the repository.`");
    }
    const untracked = git(fx.session, HOOK_UNTRACKED).stdout.trim();
    assert.strictEqual(untracked, "",
      `stop-hook arm "untracked" (git ${HOOK_UNTRACKED.join(" ")}) must print nothing -- got ${JSON.stringify(untracked)}`);

    // And the bytes are alive on dev: the discard threw away a copy that was PROVEN pushed, not work.
    gitOk(fx.session, ["fetch", "-q", "origin", "dev"], "post-push fetch");
    assert.strictEqual(gitOk(fx.session, ["show", `origin/dev:${STATE}`], "dev STATE"), NEW_STATE,
      `origin/dev must carry THIS cycle's regenerated ${STATE} -- the discard is only safe because the ` +
      "bytes it removed are on dev");
    assert.strictEqual(gitOk(fx.session, ["show", `origin/dev:${SNAPSHOT}`], "dev SNAPSHOT"), NEW_SNAPSHOT,
      `origin/dev must carry THIS cycle's regenerated ${SNAPSHOT} for the same reason`);
    const ancestor = git(fx.session, ["merge-base", "--is-ancestor", fx.blocked, "origin/dev"]);
    assert.strictEqual(ancestor.status, 1,
      `and AGT-525's guarantee still holds: the blocked build ${fx.blocked.slice(0, 7)} must NOT be an ` +
      `ancestor of origin/dev. exit ${ancestor.status} means it is`);
  } finally {
    fs.rmSync(fx.tmp, { recursive: true, force: true });
  }
}

// --- (B) the filter earns its place: a second run says `unchanged` and dev does not move -------
function aSecondRunPushesNothingBack() {
  const fx = buildFixture();
  try {
    const first = runTailPush(fx.session);
    assert.strictEqual(first.status, EXIT_OK, `the first run must push. got ${first.status}: ${first.stderr}`);
    assert.ok(first.stdout.startsWith("pushed"), `the first run prints \`pushed\`. got ${JSON.stringify(first.stdout)}`);
    gitOk(fx.session, ["fetch", "-q", "origin", "dev"], "fetch after first");
    const devAfterFirst = gitOk(fx.session, ["rev-parse", "origin/dev"], "dev after first").trim();
    assert.strictEqual(gitOk(fx.session, ["rev-list", "--count", `${fx.oldDev}..origin/dev`], "count").trim(), "1",
      "CONTROL: the first run advanced origin/dev by exactly one commit, so there IS a dev state for the " +
      "second run to revert");

    // The measured failure this arm exists for: with the discard but WITHOUT 4(b)'s filter, this run
    // pushes the branch's stale committed copies back onto dev (2 -> 3 commits, CLAUDE-STATE reverted).
    const second = runTailPush(fx.session);
    assert.strictEqual(second.status, EXIT_OK, `a second run exits 0. got ${second.status}: ${second.stderr}`);
    assert.strictEqual(second.stdout.trim(), "unchanged",
      "a second run must print exactly `unchanged` -- a `pushed ...` line here is the branch's STALE copies " +
      `going onto dev, which is what 4(b)'s filter prevents. got ${JSON.stringify(second.stdout)}`);

    gitOk(fx.session, ["fetch", "-q", "origin", "dev"], "fetch after second");
    assert.strictEqual(gitOk(fx.session, ["rev-parse", "origin/dev"], "dev after second").trim(), devAfterFirst,
      "origin/dev must be on the VERY SAME commit after the second run -- no empty commit, no revert push");
    assert.strictEqual(gitOk(fx.session, ["show", `origin/dev:${STATE}`], "dev STATE after second"), NEW_STATE,
      `and ${STATE} on dev must still be this cycle's regenerated bytes, not the branch's older copy ` +
      `(${JSON.stringify(SEED_STATE)} is what a revert push would restore)`);
  } finally {
    fs.rmSync(fx.tmp, { recursive: true, force: true });
  }
}

// --- (C) exit 3 is a report, and it does NOT discard ------------------------------------------
function aRefusedPushStillReportsStale() {
  const fx = buildFixture({ bare: false });
  try {
    const c = runTailPush(fx.session, ["--retries=1"]);
    assert.strictEqual(c.status, EXIT_STALE,
      `a refused push must still exit ${EXIT_STALE}, not 0 and not 2. got ${c.status}: ${c.stderr}`);
    assert.strictEqual(c.stdout.trim(), "stale: push rejected after 1 tries",
      `the stale stdout line stays byte-identical -- the tail quotes it into the cycle row. got ${JSON.stringify(c.stdout)}`);
    assert.deepStrictEqual(porcelain(fx.session), [` M ${STATE}`, ` M ${SNAPSHOT}`].sort(),
      "NOTHING IS DISCARDED on exit 3: the pair is still modified, because these bytes were never proven " +
      `onto dev. got ${JSON.stringify(porcelain(fx.session))}`);
    assert.strictEqual(fs.readFileSync(path.join(fx.session, STATE), "utf8"), NEW_STATE,
      `and the regenerated ${STATE} is still on disk for the next cycle's export to carry -- a discard here ` +
      "would destroy unpushed work");
  } finally {
    fs.rmSync(fx.tmp, { recursive: true, force: true });
  }
}

async function run() {
  theCloseOutLeavesNoDirtyTree();
  aSecondRunPushesNothingBack();
  aRefusedPushStillReportsStale();

  console.log("[AGT-576b] (A) DISCRIMINATOR: the session root read exactly ` M CLAUDE-STATE.md` + " +
    "` M docs/backlog/BACKLOG-SNAPSHOT.md` before the run (CONTROL) and `git status --porcelain` EMPTY " +
    "after it, with all three stop-hook arms at 0 by name (unstaged diff, staged diff, untracked), while " +
    "origin/dev carries this cycle's regenerated bytes for both files and the blocked build is still not " +
    "an ancestor of dev; (B) a second run prints exactly `unchanged`, origin/dev stays on the same commit " +
    "with the regenerated CLAUDE-STATE.md intact -- without 4(b)'s filter this " +
    "run pushes the branch's stale copies back onto dev; (C) with origin's `dev` checked out the push is " +
    "refused, --retries=1 exits 3 with `stale: push rejected after 1 tries`, and NOTHING is discarded -- " +
    "both files are still modified and the regenerated bytes are still on disk.");
}

selfRun(import.meta.url, run);
export default run;
