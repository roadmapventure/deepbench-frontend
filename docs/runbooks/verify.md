<!-- DeepBench v7.0.1134 | docs/runbooks/verify.md | AGT-382 -- the pre-commit gate, as a procedure any clone can run -->
# Verify — the pre-commit gate

Run this immediately before every commit, except a docs-only or tests-only commit. The commit hooks exist on one machine only (CLAUDE.md, "Hooks are a local backstop"); this is the same check for a cloud session, a runner lane and a fresh clone. It is advisory: nothing denies the commit, so it narrows that gap and does not close it. `SES-349` (the hooks tracked in the repo, CI a required check) is the full fix.

Run from the worktree root. `$S` is your scratch directory.

1. `git fetch origin dev`, then `node scripts/related-tests.js --diff=origin/dev > $S/related.csv`. Exit 2: stop and report its message.
2. `$S/related.csv` names a test: `node scripts/verifier.js --dry-run --related=$S/related.csv`. It runs the build, those tests and the hygiene tripwire, needs no credentials and records nothing. Green is exit 0 with `verifier verdict: APPROVE`.
3. `$S/related.csv` is empty (the verifier would exit 2, `RELATED SET UNREADABLE`): run `npm run build`, then `node scripts/check-session-docs.js --gate`. Green is both exiting 0.
4. Not green: do not commit. Fix the cause and start again at step 1. A red is never committed past, routed around or reworded (CLAUDE.md, `SES-019`).

## The loader — for a session John attends

An unattended cycle writes nothing under `.claude/` (register B39). Until an attended session saves the block below, byte for byte, as `.claude/skills/verify/SKILL.md`, the harness does not know this Skill and a session reaches this page through CLAUDE.md's pointer table alone.

```loader
---
name: verify
description: DeepBench's pre-commit gate. Run it immediately before every commit that is not docs-only or tests-only, in every session (cloud, runner, fresh clone), because the commit hooks exist only on John's machine. It runs the build, the regression tests related to the change and the hygiene tripwire, and a red means do not commit.
---

# Verify — loader

**The procedure lives in `docs/runbooks/verify.md` — read that file and follow it; it is the canonical copy.** (`AGT-382`: the body lives outside `.claude/`, which unattended cycles cannot edit — register B39, the `SES-121` loader split. This loader exists only so the harness can discover the Skill by the name `verify`.)
```
