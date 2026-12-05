// DeepBench v7.0.1180 | tests/regression/agt-576-stop-hook-closeout.test.mjs | AGT-576 -- the dirty pair is expected
//
// FEATURE: AGT-576 -- the close-out's dirty pair is expected, and the runbook has to say so.
//
// THE INCIDENT. `scripts/tail-push.js` (AGT-525) commits `docs/backlog/BACKLOG-SNAPSHOT.md` and
// `CLAUDE-STATE.md` in a detached worktree off a fresh `origin/dev` and pushes THAT HEAD, never the
// session's. By design that leaves the pair modified in the session root. The session-stop hook,
// `/root/.claude/stop-hook-git-check.sh`, then prints `There are uncommitted changes in the
// repository. Please commit and push these changes to the remote branch.` and exits 2 -- on the
// exact state AGT-525 exists to create. 140 `runner_cycles` rows record a tail push, so 140 cycles
// met that message; a cycle that obeys it commits the session's own HEAD, which is the one act
// AGT-525 was built to prevent.
//
// THE HOOK IS NOT IN THIS REPOSITORY. It is not git-tracked and nothing pushed to `dev` rewords it,
// so the fix cannot be a hook edit: the runbook paragraph IS the fix, and this file is its teeth.
// Rewording the hook is register B39's gate and owed to a session John attends; AGT-576 therefore
// settles partial with that splice as its own remainder.
//
// SOURCE-ONLY. No credentials, no network, no Supabase, no model call, no child process; the one
// file read is `docs/runbooks/runner-cycle.md`, read-only. Nothing is written anywhere.
//
// TEETH, declared rather than implied. On the tree before this ship arm A cannot pass: the tail-4
// slice holds neither `AGT-576` nor the sentence the hook prints, so six of its eight clauses fault
// and the paragraph cannot be cut out of the slice at all. Arm B is the control that makes arm A
// mean something, and it is built ENTIRELY IN MEMORY -- it never reads the runbook, so it keeps
// passing when T1 is reverted and the green can only be the paragraph. Every clause is evaluated by
// one shared function over both arms, and each arm-B control says WHICH branch fired, which is the
// LOO-013 lesson STANDARDS.md section 4 states: an assertion that cannot fail is not evidence.
//
// WHITESPACE, NOT WRAP. The runbook hard-wraps near 100 columns, so the hook's sentence is split as
// `prints \`There` / `are uncommitted` across two lines. Every needle below is matched against
// whitespace-collapsed text; a test that matched the raw bytes would be pinning this ship's wrap
// instead of the wording, and would go red on a re-wrap that changed nothing a cycle reads.

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { selfRun } from "./_lib/self-run.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RUNBOOK = path.join(ROOT, "docs", "runbooks", "runner-cycle.md");

// The tail-4 slice: the same two bounds `agt-525-tail-push.test.mjs` arm E cuts on, so both files
// grade the one region step 9's tail actually runs.
const TAIL4_START = "**(4)** re-export the backlog snapshot";
const TAIL4_END = "**(5)** rebuild cards";

// The paragraph's own bounds inside that slice.
const PARA_START = "**THE STOP HOOK WILL TELL YOU";
const PARA_END = "attends (B39).";

// §4's paragraph, verbatim as T1 shipped it into the runbook. This is the wording pin: the hook
// lives outside the repository, so the runbook paragraph and this constant are the only places the
// sentence it prints is written down where a cycle will read it.
const PARAGRAPH = [
  "**THE STOP HOOK WILL TELL YOU TO COMMIT AND PUSH THIS DIRTY TREE; IGNORE IT (`AGT-576`).**",
  "`tail-push.js` leaves `docs/backlog/BACKLOG-SNAPSHOT.md` and `CLAUDE-STATE.md` modified HERE by",
  "design, having pushed copies from the detached worktree, so the session-stop hook prints `There",
  "are uncommitted changes in the repository. Please commit and push these changes to the remote",
  "branch.` and exits 2 on the exact state `AGT-525` exists to create; committing them here is the",
  "one act that ticket was built to prevent. Discard them instead, each proven already on `dev`",
  "first -- `git -C <root> hash-object <path>` equals `git -C <root> rev-parse origin/dev:<path>` --",
  "with `git -C <root> checkout -- <path>`. The hook, `/root/.claude/stop-hook-git-check.sh`, sits",
  "outside this repository and is not git-tracked, so nothing pushed to `dev` rewords it: THIS line",
  "is the source of truth and the hook only a backstop. Its own exception -- pass when the only",
  "dirty paths are that pair and each matches `origin/dev` -- is owed to a session John attends (B39).",
].join("\n");

const HEAD_PUSH = "git push origin HEAD:dev";
const SCRIPT_REF = "scripts/tail-push.js";

const norm = s => String(s).replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();
const NORM_PARA = norm(PARAGRAPH);

// Derived, never retyped: the hook's sentence is exactly the span §4 quotes, from `There are
// uncommitted` to `remote branch.`, so this clause cannot drift from the paragraph above it.
const HOOK_SENTENCE = (() => {
  const a = NORM_PARA.indexOf("There are uncommitted");
  const b = NORM_PARA.indexOf("remote branch.");
  assert.ok(a >= 0 && b > a,
    "FIXTURE: §4's paragraph must itself carry the hook's sentence -- without it this file pins nothing");
  return NORM_PARA.slice(a, b + "remote branch.".length);
})();

// One list, both arms. `scope` is what the clause reads -- the whole tail-4 slice, or only the
// paragraph the slice must now carry. The last clause is scoped to the paragraph on purpose: the
// slice MUST keep its one `scripts/tail-push.js` invocation (that is agt-525 arm E's clause, and
// the file holds exactly two references), so what T1 promised is that the PARAGRAPH adds neither a
// third reference nor a second `HEAD:dev` push instruction.
const CLAUSES = [
  { id: "ticket", scope: "slice", kind: "holds", needle: "AGT-576",
    why: "a cycle greping the tail for its ticket finds the warning" },
  { id: "hook-sentence", scope: "slice", kind: "holds", needle: HOOK_SENTENCE,
    why: "the sentence the hook prints is quoted here, because the hook itself is not in this repo" },
  { id: "hook-path", scope: "slice", kind: "holds", needle: "stop-hook-git-check.sh",
    why: "the reader can find the hook that printed it" },
  { id: "proof", scope: "slice", kind: "holds", needle: "hash-object",
    why: "the discard is gated on proving each file is already on dev, not taken on trust" },
  { id: "register", scope: "slice", kind: "holds", needle: "(B39)",
    why: "the hook's own exception is owed to a session John attends, and the register says which" },
  { id: "not-tracked", scope: "slice", kind: "holds", needle: "outside this repository",
    why: "nothing pushed to dev rewords the hook, so THIS line is the source of truth" },
  { id: "no-head-push", scope: "slice", kind: "absent", needle: HEAD_PUSH,
    why: "AGT-525 took that instruction out of the tail; the warning must not put it back" },
  { id: "no-script-ref", scope: "para", kind: "absent", needle: SCRIPT_REF,
    why: "the runbook holds exactly two `scripts/tail-push.js` references and the paragraph adds no third" },
];

// end-exclusive, like arm E's: the slice runs from one step marker up to the next.
function cutSlice(body, start, end) {
  const i = body.indexOf(start);
  if (i < 0) return null;
  const j = body.indexOf(end, i + start.length);
  if (j <= i) return null;
  return body.slice(i, j);
}

// end-inclusive: the paragraph's last words are part of it.
function cutPara(body) {
  const i = body.indexOf(PARA_START);
  if (i < 0) return null;
  const j = body.indexOf(PARA_END, i + PARA_START.length);
  if (j < i) return null;
  return body.slice(i, j + PARA_END.length);
}

// THE one evaluator, over whitespace-collapsed text. Both arms call it, so an arm-B control that
// flips is flipping the very predicate arm A grades the runbook with.
function evaluate(sliceNorm, paraNorm) {
  return CLAUSES.map(c => {
    const hay = c.scope === "slice" ? sliceNorm : paraNorm;
    if (hay == null) return { id: c.id, ok: false, detail: `no ${c.scope} to read` };
    const present = hay.includes(norm(c.needle));
    const ok = c.kind === "holds" ? present : !present;
    return { id: c.id, ok, detail: `${c.kind}=${c.kind === "holds" ? present : !present}` };
  });
}

const clause = id => CLAUSES.find(c => c.id === id);
const verdict = (res, id) => res.find(r => r.id === id).ok;

// --- (A) the runbook, on disk -------------------------------------------------------------------
function armA(failures) {
  const text = fs.readFileSync(RUNBOOK, "utf8");
  const tail4 = cutSlice(text, TAIL4_START, TAIL4_END);
  if (tail4 == null) {
    failures.push(`arm A: the tail-4 slice \`${TAIL4_START}\` .. \`${TAIL4_END}\` is not in the runbook at all`);
    return 0;
  }
  const para = cutPara(tail4);
  if (para == null) {
    failures.push(`arm A: the tail-4 slice carries no AGT-576 paragraph -- nothing runs from ` +
      `\`${PARA_START}\` to \`${PARA_END}\` inside it, so a cycle reading step 9's tail is never told ` +
      `the dirty pair is expected (slice length ${tail4.length})`);
  }
  const res = evaluate(norm(tail4), para == null ? null : norm(para));
  for (const r of res) {
    if (r.ok) continue;
    const c = clause(r.id);
    failures.push(`arm A [${r.id}]: the ${c.scope} must ${c.kind === "holds" ? "hold" : "NOT hold"} ` +
      `\`${c.needle}\` so that ${c.why} -- got ${r.detail}`);
  }
  return res.length;
}

// --- (B) CONTROL, in memory, never on disk ------------------------------------------------------
// A synthetic tail-4 slice of the real shape: the two real bounds, a stand-in for the step's own
// sentences INCLUDING the one `scripts/tail-push.js` invocation the real slice keeps, and §4's
// paragraph spliced in where T1 put it. Every clause must pass on it, and each must flip when its
// own string is cut out (or, for the two absences, pasted in).
function armB() {
  const filler = `now that the harvest writes have landed. Then \`node ${SCRIPT_REF} ` +
    `--cycle-id=<your cycle id>\`: it commits whichever of the two changed, so the "one push per ` +
    `ship point" spirit holds.`;
  const synthetic = `${TAIL4_START} ${filler}\n${PARAGRAPH}\nExit 3 is not a wall: note it in the ` +
    `cycle row; ${TAIL4_END} from the DB's undecided set`;

  const slice0 = cutSlice(synthetic, TAIL4_START, TAIL4_END);
  assert.ok(slice0 != null, "CONTROL: the synthetic slice must cut on the real bounds");
  const para0 = cutPara(slice0);
  assert.ok(para0 != null, "CONTROL: §4's paragraph must cut out of the synthetic slice");
  const sliceNorm = norm(slice0);
  const paraNorm = norm(para0);

  const pristine = evaluate(sliceNorm, paraNorm);
  for (const r of pristine) {
    assert.ok(r.ok, `CONTROL(fixture): clause [${r.id}] does not even pass on a slice that carries ` +
      `§4's paragraph by construction -- the fixture branch fired, not the runbook's. got ${r.detail}`);
  }

  for (const c of CLAUSES) {
    let mutS = sliceNorm;
    let mutP = paraNorm;
    const needle = norm(c.needle);
    if (c.kind === "holds") {
      mutS = mutS.split(needle).join("[CUT]");
      mutP = mutP.split(needle).join("[CUT]");
    } else if (c.scope === "slice") {
      mutS = `${mutS} ${needle}`;
    } else {
      mutP = `${mutP} ${needle}`;
    }
    const after = evaluate(mutS, mutP);
    assert.strictEqual(verdict(after, c.id), false,
      `CONTROL(${c.id}): the ${c.kind} branch fired on text where \`${c.needle}\` was ` +
      `${c.kind === "holds" ? "cut out of" : "pasted into"} the ${c.scope} -- a clause that still ` +
      "passes there cannot fail on the runbook either, and would be grading nothing");
    assert.strictEqual(verdict(pristine, c.id), true,
      `CONTROL(${c.id}): and it passed on the pristine fixture, so the flip above is the mutation`);
  }
  return CLAUSES.length;
}

async function run() {
  const failures = [];
  const graded = armA(failures);
  const controls = armB();

  assert.deepEqual(failures, [],
    `AGT-576: step 9's tail-4 paragraph must tell a cycle the dirty pair is expected. ` +
    `${failures.length} fault(s) over ${graded} clauses:\n  - ${failures.join("\n  - ")}`);

  console.log(`[AGT-576] (A) docs/runbooks/runner-cycle.md's tail-4 slice carries the AGT-576 ` +
    `paragraph: it names the ticket, quotes the sentence the stop hook prints verbatim, names ` +
    `/root/.claude/stop-hook-git-check.sh, gates the discard on \`hash-object\` matching ` +
    `origin/dev, records the hook's exception as owed to register B39, and says the hook sits ` +
    `outside this repository -- while adding neither \`${HEAD_PUSH}\` to the slice nor a third ` +
    `\`${SCRIPT_REF}\` reference; (B) CONTROL, ${controls} clauses, built in memory and never read ` +
    `from disk: all ${controls} pass on a synthetic slice carrying §4's paragraph and every one ` +
    `flips when its own string is cut out (or, for the two absence clauses, pasted in), so arm A's ` +
    `green is the paragraph and nothing else.`);
}

selfRun(import.meta.url, run);
export default run;
