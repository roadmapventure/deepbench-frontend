#!/usr/bin/env node
// DeepBench v7.0.1147 | scripts/block-triage.js | AGT-845 -- a finding names its run and cause.
// DeepBench v7.0.1142 | scripts/block-triage.js | AGT-497 -- a blocked delivery's red is re-run.
//
// FEATURE: AGT-497 -- THE BLOCK LOOP NAMES A TEST AND STOPS THERE, SO NO ROOT CAUSE IS EVER RECORDED.
// Measured live 2026-11-30: 71 `delivered` tickets hold a `block` as their latest `runner_verdicts`
// row, naming 54 distinct tests between them; 15 name no test at all. NOT ONE of the 71 rows states
// a cause. Run alone on this tree the four most-named tests exit 0 -- so "the suite was red" is, for
// those four, a claim nobody has ever checked against a tree. This file checks it, deterministically
// and with no model call (pattern:9): it re-runs the named test three times in three trees and says
// which of four mechanisms the red belongs to.
//
// THE THREE TREES ARE THE WHOLE IDEA, and one tree would not answer the question (pattern:22 --
// root-cause measurement before any fix). A test that is red at HEAD, red at the graded sha and red
// at its parent was ALREADY red before the build it blocked: `standing`, and the build was graded
// for somebody else's breakage. Red at the sha and green (or absent) at its parent is the build's
// own diff: `own-diff`, a real block. Green at the sha when run alone is `green-alone` -- the red
// lived in the suite run, not in the test -- and AGT-845 asks the next question of that answer
// rather than handing the harness back as the whole cause: the same file is re-run with its
// credentials stripped, and when that run adds `[NOT RUN]` parts the live database at grading time
// is named as what made the suite run red. When it adds none, the finding says `unexplained` and
// states that a suite leak is not excluded -- never "the harness", which nothing measured. A sha this
// clone lacks is asked of origin once, with its parent; `ship-not-run` is what is left when origin
// lacks it too, and it is reported as such, never as a pass (pattern:77 -- name the gap, never
// silently pass it).
//
// THREE RUNS PER TREE, NOT ONE, because a test that answers differently run to run is the finding
// (`varies`); a single run would have recorded whichever answer it happened to get and called it the
// cause (pattern:3).
//
// IT FILES A FINDING; IT DOES NOT RULE. One cause per invocation reaches the ledger through
// audit-ledger.js's ONE intake (pattern:15) under `auditor:block-triage:<cycle id>`, with its
// before-image (§19v), and the Governance Architect rules it off `review-audit-worklist` like any
// other. Nothing here closes, files, reorders or re-grades a ticket, and `proposed_resolution` is a
// recommendation ("fix now: one child ticket" when two or more deliveries are blocked and the test
// is still red or varying at HEAD) that a reviewer is free to refuse.
//
// WHAT IT DELIBERATELY DOES NOT DO (AGT-497 §7, and the cap waive is not permission to widen it):
// tying a child ticket to its blocked parents, moving it up the pick, and closing the parents when
// it ships are all left out -- each widens what an agent decides alone. A block that names no test
// is filed under the gate its verdict states, or under `unexplained` when it states none; `AGT-755`
// is the driver's own-claim bug and owns none of this.
//
// Usage:
//   node scripts/block-triage.js --next --cycle-id=<uuid>
//
// Exit codes:
//   0  one cause was triaged and filed (or re-read as `seen`); its matrix is printed.
//   3  nothing to triage: every cause the record holds is already in the ledger. No runs, no cost.
//   2  could not run: a missing or non-uuid --cycle-id, no credentials, or a throw. NEVER a pass.

import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { fingerprint, ingestFindings } from "./audit-ledger.js";
import { arg, creds, restTransports } from "./audit-run-review.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE = 1000;
const TEST_DIR = "tests/regression";
// The two shapes a verdict's reasoning names a red test in. Both are the suite's own wording, not a
// convention invented here: `[FAIL] <file>` is run-all.js's line, and `must answer for: a, b (absent
// pre-build)` is the verifier's absent-test sentence (AGT-474).
const FAIL_NAME = /\[FAIL\] ([\w.-]+\.m?js)(?![\w.-])/g;
const MUST = "must answer for: ";
const ABSENT = " (absent";
const WHOLE_NAME = /^[\w.-]+\.m?js$/;
// The comma lists a verdict names its red tests in: the verifier's absent-test sentence, and the
// own-diff sentence (`... a file THIS DELIVERY CHANGED (a, b), so ...`) that `redNames` used to read
// past -- 10 of the 15 blocks counted `unnamed` on 2026-11-30 named their red only in that shape.
const LISTS = [[MUST, ABSENT], ["THIS DELIVERY CHANGED (", ")"]];
// A block that names no test still usually STATES why it was blocked: these are the three gates the
// record holds, matched on the verdict's own wording. A gate is read off the verdict and its test is
// never re-run (D2), so its finding is always `finding only` -- there is no matrix to read a cause
// from. `hygiene-red` is the one gate whose own tripwire is re-read at HEAD (AGT-845): that costs no
// test run at all, and it is the difference between a red that still stands and one already cleared.
// Every gate finding also names the verdict row it was read from, and quotes what that row said.
export const GATES = [["kickoff-no-lanes", "kickoff has no lane declaration"],
  ["suite-named-none", "named NO failing test"], ["hygiene-red", "hygiene tripwire=red"]];
export const GATE_FACT = "a blocked delivery's verdict states this gate; no root cause is recorded";
export function gateNames(reasoning) {
  const text = String(reasoning ?? "");
  return GATES.filter(([, s]) => text.includes(s)).map(([g]) => g);
}
export function gateFinding({ gate, tickets, head, run }) {
  return { check_slug: "block-triage", kind: "other", confidence: "medium", governing_fact: GATE_FACT,
    locations: [{ location: `runner_verdicts:${gate}`, text: `${gate}; cause: ${gateCause(gate, head)}; ${run}; blocks ${tickets.join(", ")}` }],
    proposed_resolution: "finding only" };
}

// --- naming the run, and the cause behind a cause (AGT-845) --------------------------------------
//
// A finding used to say WHICH test or gate blocked a delivery and stop there: nothing in it named
// the verdict row the claim was read from, and `green-alone` / `hygiene-red` named a mechanism
// without saying what made it fire. These four read that out of what is already measured -- no model
// call (pattern:9), no extra test run beyond the one `liveParts` costs.

// The verdict row a finding's claim was read from, quoted. The LATEST matching block, because that
// is the row `causes()` credited the cause to; `unknown` / `undated` when the row carries neither.
export function runOf(verdicts, tickets, name = "", marker = name) {
  const v = verdicts.filter(r => r.verdict === "block" && tickets.includes(String(r.backlog_id)) && String(r.reasoning).includes(name))
    .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).pop();
  const text = String(v?.reasoning ?? ""), at = text.indexOf(marker);
  const s = at < 0 ? "" : text.slice(at + marker.length).split(/\n| \| |\[FAIL\] /)[0].trim().slice(0, 160);
  return `read from runner_verdicts:${v?.id ?? "unknown"} (${v?.created_at ?? "undated"}); it said: ${s ? `"${s}"` : "nothing more"}`;
}

// How many of a test's `[NOT RUN]` parts are owed to the live database: the same file run with the
// credentials stripped, minus the run with them. A part that says `[NOT RUN]` either way is counted
// by neither -- which is what separates "the grading tree had no credentials" from "this test skips".
export function liveParts(tree, test, env = process.env) {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY, ...bare } = env;
  const count = e => (spawnSync(process.execPath, [path.join(tree, TEST_DIR, test)], { cwd: tree, env: e, encoding: "utf8", timeout: 300000 })
    .stdout?.match(/\[NOT RUN\]/g) ?? []).length;
  return Math.max(0, count(bare) - count(env));
}

// The cause behind `green-alone`: a test green alone but red in the suite either read the live
// database at grading time or it did not, and when it did not, a suite leak is NOT excluded and the
// finding says so rather than implying a harness bug (pattern:77 -- name the gap, never pass it).
export function attribute(m = {}) {
  const c = causeFor(m);
  if (c !== "green-alone") return c === "ship-not-run" ? "unexplained: the graded tree was not run" : c;
  return m.live > 0 ? `the live database at grading time: ${m.live} part(s) read it`
    : "unexplained: green alone, no live read; a suite leak is not excluded";
}

// The cause behind a gate. Only `hygiene-red` has one worth re-reading -- the tripwire is cheap and
// deterministic, so a gate finding states whether its red STILL stands at HEAD or has cleared.
export function gateCause(gate, head) {
  if (gate !== "hygiene-red") return gate === "unexplained" ? "unexplained: no gate stated, no test named" : gate;
  return { green: "cleared: green at HEAD", red: "standing: red at HEAD" }[head] ?? "unexplained: the tripwire was not re-run";
}

// The one sentence every block-triage finding is filed against, so a second run on the same test is
// `seen` rather than a weekly re-filing (audit-ledger.js's fingerprint is kind + locations + this).
export const FACT = "a blocked delivery names this test red; no root cause is recorded";

// --- reading the record -------------------------------------------------------------------------

// Sorted distinct test names a verdict's reasoning names as red. A `[FAIL]` line that names no file
// (`[FAIL] lines of ...`) contributes nothing -- the name must be a WHOLE `.js` / `.mjs` token, which
// is why both forms are matched with a boundary rather than with `includes`.
export function redNames(reasoning) {
  const text = String(reasoning ?? "");
  const out = new Set();
  for (const m of text.matchAll(FAIL_NAME)) out.add(m[1]);
  for (const [open, close] of LISTS) {
    const at = text.indexOf(open);
    if (at < 0) continue;
    const from = at + open.length;
    const end = text.indexOf(close, from);
    for (const part of text.slice(from, end >= 0 ? end : undefined).split(",")) {
      const name = part.trim();
      if (WHOLE_NAME.test(name)) out.add(name);
    }
  }
  return [...out].sort();
}

// ONE verdict per ticket -- its LATEST -- and only then the `block` filter. Taking every `block` row
// instead would count a ticket that was blocked and later approved (AGT-497's T-4 fixture) as a live
// block, and the four most-named tests would be credited with deliveries that did ship.
export function causes(verdicts, delivered) {
  const live = new Set((delivered ?? []).map(String));
  const latest = new Map();
  for (const v of verdicts ?? []) {
    const id = String(v?.backlog_id ?? "");
    if (!id) continue;
    const prev = latest.get(id);
    if (!prev || String(v.created_at ?? "") > String(prev.created_at ?? "")) latest.set(id, v);
  }
  const blocks = [...latest.values()]
    .filter(v => v.verdict === "block" && live.has(String(v.backlog_id)))
    .sort((a, b) => String(a.created_at ?? "").localeCompare(String(b.created_at ?? "")));

  const byTest = new Map();
  const byGate = new Map();
  let unnamed = 0;
  for (const v of blocks) {
    const names = redNames(v.reasoning);
    // EVERY block, test named or not (D3): a verdict that states a gate is credited to it, and a
    // block that states no gate AND names no test is `unexplained` -- filed, never just counted.
    const gates = gateNames(v.reasoning);
    for (const gate of gates.length ? gates : (names.length ? [] : ["unexplained"])) {
      const e = byGate.get(gate) ?? { gate, tickets: [] };
      const id = String(v.backlog_id);
      if (!e.tickets.includes(id)) e.tickets.push(id);
      byGate.set(gate, e);
    }
    if (!names.length) { unnamed++; continue; }
    const at = String(v.created_at ?? "");
    for (const test of names) {
      const e = byTest.get(test) ?? { test, tickets: [], sha: null, at: "" };
      const id = String(v.backlog_id);
      if (!e.tickets.includes(id)) e.tickets.push(id);
      // The NEWEST verdict's sha: that is the tree the test is re-run against, and an older block's
      // sha would reproduce a diff somebody has already shipped past.
      if (!e.sha || at >= e.at) { e.sha = v.graded_sha ?? null; e.at = at; }
      byTest.set(test, e);
    }
  }
  const list = [...byTest.values()]
    .map(({ test, tickets, sha }) => ({ test, tickets, sha }))
    .sort((a, b) => b.tickets.length - a.tickets.length || a.test.localeCompare(b.test));
  const gateList = [...byGate.values()]
    .sort((a, b) => b.tickets.length - a.tickets.length || a.gate.localeCompare(b.gate));
  return { blocked: blocks.length, unnamed, causes: list, gates: gateList };
}

// Every page, until a short one. The three reads are whole-table: a cause is the newest verdict per
// ticket, so a page-1 answer would silently drop the tickets sorted below it.
export async function readAll(get, query) {
  const out = [];
  for (;;) {
    const page = await get(`${query}&limit=${PAGE}&offset=${out.length}`);
    const rows = Array.isArray(page) ? page : [];
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
}

// --- re-running it ------------------------------------------------------------------------------

// `not-run` wins over everything: a leg whose runs could not happen has not measured the test, and
// averaging it into green or red would invent a cause. Disagreement is `varies` -- itself a finding.
export function leg(runs) {
  const list = [...(runs ?? [])];
  if (!list.length || list.includes("not-run")) return "not-run";
  return list.every(r => r === list[0]) ? list[0] : "varies";
}

// One tree, `runs` runs. Exit 2 is the suite's own "not run" code (self-run.js's transport rule), so
// it is never read as a red.
export function runLeg(tree, test, runs) {
  const file = path.join(tree, TEST_DIR, test);
  if (!fs.existsSync(file)) return "absent";
  const out = [];
  for (let i = 0; i < runs; i++) {
    const r = spawnSync(process.execPath, [file], { cwd: tree, timeout: 300000 });
    out.push(r.status === 0 ? "green" : r.status === 2 ? "not-run" : "red");
  }
  return leg(out);
}

// head = this tree; ship = the graded sha; base = its parent. Each scratch worktree is removed in a
// `finally`, so a throw mid-run cannot leave a registered worktree behind for the next cycle.
// Depth 2 is the ship and its parent -- the two trees the matrix reads, and nothing else: the clone
// is never deepened (D1).
export function holds(repo, rev) {
  return spawnSync("git", ["-C", repo, "cat-file", "-e", `${rev}^{commit}`]).status === 0;
}
export function reproduce({ repo, test, sha, scratch, runs = 3, remote = "origin" }) {
  const matrix = { head: runLeg(repo, test, runs) };
  if (!holds(repo, `${sha}^`)) {
    spawnSync("git", ["-C", repo, "fetch", "--quiet", "--depth=2", remote, `${sha}`], { encoding: "utf8", timeout: 120000 });
  }
  for (const [name, rev] of [["ship", `${sha}`], ["base", `${sha}^`]]) {
    const dir = path.join(scratch, name);
    const add = spawnSync("git", ["-C", repo, "worktree", "add", "--detach", dir, rev], { encoding: "utf8" });
    if (add.status !== 0) { matrix[name] = "unreachable"; continue; }
    try {
      // A regression test imports from the tree it runs in; without the install it would be
      // `not-run` everywhere and every cause would read the same. Symlinked, never copied.
      const mods = path.join(repo, "node_modules");
      if (fs.existsSync(mods)) {
        try { fs.symlinkSync(mods, path.join(dir, "node_modules"), "junction"); } catch { /* best effort */ }
      }
      matrix[name] = runLeg(dir, test, runs);
    } finally {
      spawnSync("git", ["-C", repo, "worktree", "remove", "--force", dir], { encoding: "utf8" });
    }
  }
  return matrix;
}

// The four mechanisms, read off the matrix and nothing else. `varies` first: a leg that disagreed
// with itself cannot be the evidence for any of the other three.
export function causeFor({ head, ship, base } = {}) {
  if ([head, ship, base].includes("varies")) return "varies";
  if (ship === "green") return "green-alone";
  if (ship === "red") {
    if (base === "red") return "standing";
    if (base === "green" || base === "absent") return "own-diff";
  }
  return "ship-not-run";
}

export function triageFinding({ test, tickets, matrix: m, run }) {
  const fix = tickets.length >= 2 && ["red", "varies"].includes(m.head);
  return { check_slug: "block-triage", kind: "other", confidence: "medium", governing_fact: FACT,
    locations: [{ location: `tests/regression/${test}`, text: `${causeFor(m)}; alone x3: head ${m.head}, ship ${m.ship}, base ${m.base}; cause: ${attribute(m)}; ${run}; blocks ${tickets.join(", ")}` }],
    proposed_resolution: fix ? "fix now: one child ticket" : "finding only" };
}

// --- one cause per invocation -------------------------------------------------------------------
//
// ONE, not all 54, and that is a spend control rather than a simplification: each cause costs six
// test runs and two worktrees, and the ledger's fingerprint is what makes the next cycle pick up the
// next one instead of re-measuring this one. `todo` says how many are left, every run.
export async function triageNext({ get, post, cycleId, repro, regate = () => "not-run" }) {
  const verdicts = await readAll(get, "runner_verdicts?select=id,backlog_id,created_at,verdict,graded_sha,reasoning");
  const items = await readAll(get, "backlog_items?select=backlog_id&status=eq.delivered");
  const ledger = await readAll(get, "audit_findings?select=fingerprint&check_slug=eq.block-triage");

  const found = causes(verdicts, items.map(r => r?.backlog_id));
  const held = new Set(ledger.map(r => String(r?.fingerprint ?? "")));
  // The fingerprint is computed over an EMPTY matrix on purpose: it depends on the kind, the
  // location and FACT alone, so "has this test been triaged" is answerable without re-running it.
  // Gates go FIRST in the one queue (D1): a gate costs no test run at all, so the cheap half of the
  // record is cleared before an invocation spends six runs on a named test. Still one finding a run.
  const gateTodo = (found.gates ?? []).filter(g => !held.has(fingerprint(gateFinding(g))));
  const todo = [...gateTodo,
    ...found.causes.filter(c => !held.has(fingerprint(triageFinding({ ...c, matrix: {} }))))];
  const summary = { blocked: found.blocked, named: found.causes.length, unnamed: found.unnamed, todo: todo.length };
  if (!todo.length) return { code: 3, summary, finding: null };

  const t = todo[0];
  const finding = t.gate
    ? gateFinding({ ...t, head: t.gate === "hygiene-red" ? await regate() : null, run: runOf(verdicts, t.tickets, Object.fromEntries(GATES)[t.gate]) })
    : triageFinding({ ...t, matrix: await repro(t), run: runOf(verdicts, t.tickets, t.test, `[FAIL] ${t.test} -- `) });
  await ingestFindings({
    findings: [finding], foundBy: `auditor:block-triage:${cycleId}`, findingType: "defect",
    cycleId, apply: true, get, post,
  });
  return { code: 0, summary, finding };
}

// --- CLI ----------------------------------------------------------------------------------------

export async function main(argv, env = process.env) {
  if (arg(argv, "next") !== true) {
    console.error("block-triage: nothing to do: pass --next --cycle-id=<uuid>");
    return 2;
  }
  const cycleId = arg(argv, "cycle-id");
  if (!cycleId || cycleId === true || !UUID.test(String(cycleId))) {
    console.error(`block-triage: --next needs --cycle-id=<uuid> (got ${JSON.stringify(cycleId ?? null)})`);
    return 2;
  }
  const c = creds(env);
  if (c.error) {
    console.error(`block-triage: ${c.error}`);
    return 2;
  }
  const { get, post } = restTransports(c.base, c.key);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "block-triage-"));
  try {
    const r = await triageNext({
      get, post, cycleId: String(cycleId),
      repro: cause => {
        const m = reproduce({ repo: ROOT, test: cause.test, sha: cause.sha, scratch });
        return causeFor(m) === "green-alone" ? { ...m, live: liveParts(ROOT, cause.test) } : m;
      },
      regate: () => ({ 0: "green", 1: "red" })[spawnSync(process.execPath, ["scripts/check-session-docs.js", "--gate"], { cwd: ROOT }).status] ?? "not-run",
    });
    console.log(JSON.stringify({ summary: r.summary, finding: r.finding }, null, 2));
    return r.code;
  } catch (e) {
    console.error(`block-triage: ${e.message}`);
    return 2;
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

// SES-176's contract: importing this module for its exports must never run the CLI.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; });
}
