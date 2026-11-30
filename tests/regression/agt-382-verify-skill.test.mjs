// DeepBench v7.0.1134 | tests/regression/agt-382-verify-skill.test.mjs | AGT-382 -- the pre-commit gate is a runbook any clone can run, and the loader an attended session will save is graded from that runbook.
//
// WHY THIS TEST EXISTS. CLAUDE.md's "Hooks are a local backstop, not the source of truth" paragraph
// says it plainly: the pre-commit hooks live in `C:/Projects/.claude/`, outside this repository,
// on ONE machine. A cloud cycle, a runner lane and a fresh clone commit with no gate at all. The
// `SES-121` loader split puts the gate's PROCEDURE in a tracked runbook that any of them can read
// and run, and leaves only a thin discovery loader for `.claude/`.
//
// WHAT IS NOT CLAIMED. Nothing here is wired. An unattended cycle writes NOTHING under `.claude/`
// (register B39), so `.claude/skills/verify/SKILL.md` does not exist yet and arm 4 READS that path,
// never writes it, printing a loud `NOT WIRED:` line and PASSING while it is absent. A green run of
// this file therefore proves the procedure and the loader text are CORRECT and TRACKED -- never
// that the harness has discovered the Skill. Skill type: a Claude Code harness Skill (a thin
// loader), not an agent Skill row -- its reader is the coding harness at commit time, which is why
// its home is `.claude/skills/` and why this build cannot put it there.
//
// THE LOADER IS EXTRACTED, NEVER RESTATED. Arm 3 reads the loader out of the runbook's own
// ```loader fence and arm 4 compares the eventual SKILL.md against THAT extraction. A second copy
// of the loader text inside this test would be a second home for it: the file would then grade a
// runbook against a transcription nobody updates, and the byte-for-byte instruction the attended
// session follows would have two sources. One home, one comparison.
//
// ARMS (kickoff v7.0.1134 section 5 T1), each graded on its own:
//   1. runbook -- docs/runbooks/verify.md exists and states every command the gate runs.
//   2. targets -- each command the runbook names is real: the build script and three CLI flags.
//   3. loader  -- exactly one ```loader block, shaped as Skill frontmatter, pointing at the runbook.
//   4. wiring  -- the saved SKILL.md equals that block, or says out loud it is not there yet.
//   5. pointer -- CLAUDE.md's Pointers table names the runbook, which is the ONLY way a session
//                 finds the gate until the loader lands.
//
// BASELINE: on the pre-build tree the runbook is absent and CLAUDE.md names it nowhere, so arm 1
// fails `docs/runbooks/verify.md must exist`, arm 3 fails on the block count and arm 5 on the
// pointer, while arms 2 and 4 pass -- `2/5 arms passed`, exit 1. That is the discriminator, and it
// is why `read()` returns null for a missing file rather than throwing: a missing runbook must be a
// verdict, not a crash.
//
// NO NETWORK, NO GIT, NO CREDENTIALS. Every assertion is a file read, so this file runs identically
// in a credentialed cycle and in a bare clone. Line endings are normalised before every match: this
// repo checks out CRLF while git blobs are LF (SES-300's false green).
//
// Invocation: node tests/regression/agt-382-verify-skill.test.mjs

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const RB_REL = "docs/runbooks/verify.md";
const SKILL_REL = ".claude/skills/verify/SKILL.md";
const CLAUDE_REL = "CLAUDE.md";
const PKG_REL = "package.json";

// The file's text with line endings normalised, or null when it is not there.
export function read(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
}

// A fence is three backticks. Built rather than written literally so this file can be read inside a
// fenced block itself without terminating it.
const FENCE = "`".repeat(3);

// Every body in `text` between a fence line tagged `loader` and the next bare fence line, without
// the two newlines that bound it. An unterminated opening fence yields no block -- a half-written
// loader must fail arm 3's count, never be silently completed at the end of the file.
export function loaderBlocks(text) {
  if (typeof text !== "string") return [];
  const lines = text.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== `${FENCE}loader`) continue;
    let j = i + 1;
    while (j < lines.length && lines[j].trim() !== FENCE) j++;
    if (j >= lines.length) continue;
    out.push(lines.slice(i + 1, j).join("\n"));
    i = j;
  }
  return out;
}

// 1 -- the procedure is on disk and states every command the gate runs. The commands are graded by
// name, not by a vague "mentions the build": a runbook that lost step 2's verifier call would be a
// gate with a hole in it, and these six strings are what a reader must find to run it.
export const RUNBOOK_MUST_HOLD = [
  "node scripts/related-tests.js --diff=origin/dev",
  "node scripts/verifier.js --dry-run --related=",
  "npm run build",
  "node scripts/check-session-docs.js --gate",
  "docs-only or tests-only",
  "SES-349",
];

function armRunbook() {
  const rb = read(RB_REL);
  assert.ok(rb !== null, `${RB_REL} must exist`);
  for (const needle of RUNBOOK_MUST_HOLD) {
    assert.ok(rb.includes(needle), `${RB_REL} must state ${JSON.stringify(needle)}`);
  }
}

// 2 -- every command the runbook names resolves to something real. This is the arm that catches a
// procedure that reads correctly and cannot be run: a renamed flag breaks the gate silently,
// because step 2 exiting non-zero for an unknown flag looks exactly like a red test.
function armTargets() {
  const pkgSrc = read(PKG_REL);
  assert.ok(pkgSrc !== null, `${PKG_REL} must exist`);
  const build = JSON.parse(pkgSrc)?.scripts?.build;
  assert.strictEqual(typeof build, "string", `${PKG_REL} scripts.build must be a string, got ${typeof build}`);
  assert.ok(build.length > 0, `${PKG_REL} scripts.build must not be empty -- step 3 runs npm run build`);
  const targets = [
    ["scripts/verifier.js", ['"--dry-run"', "--related="]],
    ["scripts/related-tests.js", ["--diff="]],
    ["scripts/check-session-docs.js", ['"--gate"']],
  ];
  for (const [rel, flags] of targets) {
    const src = read(rel);
    assert.ok(src !== null, `${rel} must exist -- ${RB_REL} tells its reader to run it`);
    for (const flag of flags) {
      assert.ok(src.includes(flag), `${rel} must accept ${JSON.stringify(flag)} -- ${RB_REL} invokes it with that flag`);
    }
  }
}

// 3 -- the loader text, extracted from the runbook. Shape, not prose: the frontmatter a Claude Code
// Skill is discovered by, a pointer back at the canonical procedure, and a size that keeps it thin.
export const LOADER_PREFIX = "---\nname: verify\ndescription: ";
export const LOADER_POINTER = "`docs/runbooks/verify.md`";
export const LOADER_MAX_BYTES = 1200;

export function loaderOf(text) {
  const blocks = loaderBlocks(text);
  assert.strictEqual(
    blocks.length, 1,
    `${RB_REL} must carry exactly one ${FENCE}loader block, found ${blocks.length} -- that block is ` +
      "what an attended session saves byte for byte as the Skill, so two of them is two instructions",
  );
  return blocks[0];
}

function armLoader() {
  const loader = loaderOf(read(RB_REL));
  assert.ok(
    loader.startsWith(LOADER_PREFIX),
    `the loader block must open with ${JSON.stringify(LOADER_PREFIX)} -- the harness discovers the ` +
      `Skill by that name field; got ${JSON.stringify(loader.slice(0, LOADER_PREFIX.length))}`,
  );
  const close = loader.indexOf("\n---\n", 4);
  assert.ok(
    close >= 4,
    "the loader block's frontmatter must be closed by a --- line past the opening one -- unterminated " +
      "frontmatter is read as body and the Skill is never discovered",
  );
  assert.ok(
    loader.includes(LOADER_POINTER),
    `the loader block must point at ${LOADER_POINTER} -- a loader that does not name the canonical ` +
      "procedure is a Skill with no body",
  );
  const bytes = Buffer.byteLength(loader, "utf8");
  assert.ok(
    bytes <= LOADER_MAX_BYTES,
    `the loader block is ${bytes} bytes, over the ${LOADER_MAX_BYTES}-byte ceiling -- it is a thin ` +
      `loader, and procedure text belongs in ${RB_REL} where an unattended cycle can edit it`,
  );
}

// 4 -- the wiring, READ ONLY. This build writes nothing under .claude/ (register B39), so the
// absence of the Skill is the expected state and is announced rather than graded. Once an attended
// session saves it, this arm becomes the byte-for-byte check that it matches the runbook's block.
function armWiring() {
  const skill = read(SKILL_REL);
  if (skill === null) {
    console.log(`  NOT WIRED: ${SKILL_REL} is absent`);
    return;
  }
  const loader = loaderOf(read(RB_REL));
  assert.strictEqual(
    skill.trim(), loader.trim(),
    `${SKILL_REL} differs from the ${FENCE}loader block in ${RB_REL} -- the runbook's block is the ` +
      "source of truth and the saved Skill is its copy",
  );
}

// 5 -- the pointer. Until the loader lands this row is the ONLY route from a session's first read to
// the gate, so CLAUDE.md naming the runbook is load-bearing rather than cosmetic.
export const POINTER_NEEDLE = "`docs/runbooks/verify.md` |";

function armPointer() {
  const claude = read(CLAUDE_REL);
  assert.ok(claude !== null, `${CLAUDE_REL} must exist`);
  assert.ok(
    claude.includes(POINTER_NEEDLE),
    `${CLAUDE_REL}'s Pointers table must name ${LOADER_POINTER} -- with no Skill wired, that row is ` +
      "the only way a session finds the pre-commit gate",
  );
}

const ARMS = {
  runbook: armRunbook,
  targets: armTargets,
  loader: armLoader,
  wiring: armWiring,
  pointer: armPointer,
};

async function run() {
  const failed = [];
  let passed = 0;
  for (const [name, fn] of Object.entries(ARMS)) {
    try {
      await fn();
      passed++;
      console.log(`  [PASS] ${name}`);
    } catch (e) {
      const message = String(e && e.message ? e.message : e).split("\n")[0];
      failed.push(`${name}: ${message}`);
      console.log(`  [FAIL] ${name}: ${message}`);
    }
  }
  console.log(`  ${passed}/${Object.keys(ARMS).length} arms passed`);
  if (failed.length) assert.fail(`${failed.length} arm(s) failed -- ${failed.join(" | ")}`);
  return Object.keys(ARMS);
}

selfRun(import.meta.url, run);
export default run;
