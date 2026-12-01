#!/usr/bin/env node
// DeepBench v7.0.1148 | scripts/commit-reach.js | AGT-846 -- origin is asked first.
//
// FEATURE: AGT-846 -- A RE-GRADE ASKS ORIGIN FOR ITS COMMITS.
// Measured live 2026-12-01: the runner's clone is shallow (944 commits) and
// `scripts/regrade-current.js` read a delivery's own commits out of that clone's `git log` alone.
// 7 days of `runner_regrades` hold 139 rows, 131 ungradable, 111 of them `no-own-commit`; of 68
// stale tickets 52 read `no-own-commit` here while on origin's 4,571 subjects 41 of them pair.
// The commits were never gone -- they were never asked for. This module is the one place that asks
// (pattern:15: the centralizing module owns the whole seam), and both the re-grade lane and
// block-triage reach origin through it rather than each spelling a fetch of its own (pattern:14).
//
// THREE FUNCTIONS, AND THE SPLIT IS THE POINT.
//
// `holds` answers "is this commit in this clone" and nothing else. It is the predicate both callers
// used to carry a private copy of.
//
// `reach` fetches ONLY what is missing, at depth 1, and never deepens the clone (D2). A caller that
// knows the ref to ask for passes `shas`; a caller that does not gets the missing set asked for
// itself. It returns what it asked and what is STILL missing after asking, because a fetch that
// silently failed and a fetch that worked must not read the same to the caller (pattern:77).
//
// `farLog` reads origin's SUBJECTS without touching the caller's clone at all: a tree-less bare
// clone (`--filter=tree:0 --single-branch`) in a scratch directory, logged, then removed in a
// `finally`. That is why it exists rather than a `--depth=N` deepen of the real clone (D1): no sha
// is knowable until origin's subjects are read, a base can sit several commits back, and deepening
// the working clone changes the tree every other lane is reading. Its failure is RETURNED as
// `{ error }`, never thrown -- a caller that cannot read origin falls back to its own near answer.

import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";

const git = (...a) => spawnSync("git", a, { encoding: "utf8", timeout: 120000, maxBuffer: 1 << 26 });
export const holds = (repo, rev) => git("-C", repo, "cat-file", "-e", `${rev}^{commit}`).status === 0;
export function reach({ repo, need, shas, depth = 1, remote = "origin" }) {
  const missing = () => need.filter(r => !holds(repo, r));
  const ask = shas ?? missing();
  if (!missing().length) return { asked: [], missing: [] };
  git("-C", repo, "fetch", "--quiet", `--depth=${depth}`, remote, ...ask);
  return { asked: ask, missing: missing() };
}
export function farLog({ repo, scratch, remote = "origin", branch = "dev" }) {
  const dir = fs.mkdtempSync(path.join(scratch, "far-"));
  try {
    const url = git("-C", repo, "remote", "get-url", remote).stdout.trim();
    const c = git("clone", "-q", "--bare", "--filter=tree:0", "--single-branch", "-b", branch, url, dir);
    const l = c.status === 0 ? git("-C", dir, "log", "--format=%H %P %s", branch) : c;
    return l.status === 0 ? { text: l.stdout } : { error: String(l.stderr || l.status).trim().slice(0, 200) };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
