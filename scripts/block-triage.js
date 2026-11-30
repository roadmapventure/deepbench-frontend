#!/usr/bin/env node
// DeepBench v7.0.1136 | scripts/block-triage.js | AGT-497 -- a blocked delivery's red is re-run.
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
// lived in the suite run, not in the test, and the next thing to look at is the harness. A sha this
// shallow clone cannot reach is `ship-not-run` and is reported as such, never as a pass: 52 of the
// 71 graded shas are not in this clone (pattern:77 -- name the gap, never silently pass it).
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
// it ships are all left out -- each widens what an agent decides alone. Tickets whose block names
// no test stay unexplained and are counted (`unnamed`) every run; `AGT-755` owns that half.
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
  const at = text.indexOf(MUST);
  if (at >= 0) {
    const from = at + MUST.length;
    const end = text.indexOf(ABSENT, from);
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
  let unnamed = 0;
  for (const v of blocks) {
    const names = redNames(v.reasoning);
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
  return { blocked: blocks.length, unnamed, causes: list };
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
export function reproduce({ repo, test, sha, scratch, runs = 3 }) {
  const matrix = { head: runLeg(repo, test, runs) };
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

export function triageFinding({ test, tickets, matrix: m }) {
  const fix = tickets.length >= 2 && ["red", "varies"].includes(m.head);
  return { check_slug: "block-triage", kind: "other", confidence: "medium", governing_fact: FACT,
    locations: [{ location: `tests/regression/${test}`, text: `${causeFor(m)}; alone x3: head ${m.head}, ship ${m.ship}, base ${m.base}; blocks ${tickets.join(", ")}` }],
    proposed_resolution: fix ? "fix now: one child ticket" : "finding only" };
}

// --- one cause per invocation -------------------------------------------------------------------
//
// ONE, not all 54, and that is a spend control rather than a simplification: each cause costs six
// test runs and two worktrees, and the ledger's fingerprint is what makes the next cycle pick up the
// next one instead of re-measuring this one. `todo` says how many are left, every run.
export async function triageNext({ get, post, cycleId, repro }) {
  const verdicts = await readAll(get, "runner_verdicts?select=backlog_id,created_at,verdict,graded_sha,reasoning");
  const items = await readAll(get, "backlog_items?select=backlog_id&status=eq.delivered");
  const ledger = await readAll(get, "audit_findings?select=fingerprint&check_slug=eq.block-triage");

  const found = causes(verdicts, items.map(r => r?.backlog_id));
  const held = new Set(ledger.map(r => String(r?.fingerprint ?? "")));
  // The fingerprint is computed over an EMPTY matrix on purpose: it depends on the kind, the
  // location and FACT alone, so "has this test been triaged" is answerable without re-running it.
  const todo = found.causes.filter(c => !held.has(fingerprint(triageFinding({ ...c, matrix: {} }))));
  const summary = { blocked: found.blocked, named: found.causes.length, unnamed: found.unnamed, todo: todo.length };
  if (!todo.length) return { code: 3, summary, finding: null };

  const finding = triageFinding({ ...todo[0], matrix: await repro(todo[0]) });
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
      repro: cause => reproduce({ repo: ROOT, test: cause.test, sha: cause.sha, scratch }),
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
