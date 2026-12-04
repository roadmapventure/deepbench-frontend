#!/usr/bin/env node
// DeepBench v7.0.1157 | scripts/audit-efficiency.js | AGT-461 -- the Auditor's FOURTH weekly job:
// what a shipped ticket costs, and whether that cost got worse without anybody seeing it.
//
// WHY (measured live 2026-12-04). `docs/runbooks/auditor-routine.md` step 2 named exactly three job
// sub-agents (board-health, work-quality, advisor) and `grep -c efficien` over the whole runbook was
// 0. Step 1's six code sources measure corpus, clusters, the board, headroom, cleanse and the suite
// -- not one minute and not one token. So the platform could watch its own quality weekly and its
// own cost never.
//
// CODE, NOT A SUB-AGENT (kickoff D1, pattern:9). Every measure here is arithmetic over rows and
// "worse than the prior weeks" is a comparison; a model call to divide two numbers is a model call
// where a deterministic mechanism serves. It joins step 1's code block instead of step 2's judgment
// lane, and `found_by = auditor:efficiency` routes through the `finding_routes` row that source
// `auditor` already has. No agent row, no capability row, no autonomy change.
//
// WORSE IS DECLARED, NOT FITTED (kickoff D4). A measure is worse when it is over WORSE x the mean of
// at least MIN_PRIOR of the four prior weeks. The 2026-10-08/09 review this ticket came from found
// 2.1-2.8x and 8x, so 1.25x is well inside what it would have caught; and two prior weeks is the
// least that makes a mean. Fewer than that is NO JUDGMENT and never a finding -- the same rule
// `audit-headroom.js` applies when it has no earlier week to compare and reads `none`.
//
// THE SAME SENTENCE EVERY WEEK, ON PURPOSE. `fingerprint()` (audit-ledger.js) is kind + location +
// governing fact, so a measure that STAYS worse fingerprints identically week after week and the
// ledger counts it as the SAME finding recurring. A governing fact that named this week's number
// would file a brand-new finding every Monday for one unchanged problem.
//
// IT RUNS IN A FRESH CLONE. Every specifier here is a Node builtin or a relative script that is
// itself builtin-only -- the Auditor's `$S` clone carries no `node_modules`, and 2026-W46's run died
// importing one transitive package (`SES-429`, `AGT-374`). `agt-466` arm E is the precedent.
//
// EXIT 0 WITH FINDINGS. Findings are this job's OUTPUT, never its error (as `audit-headroom.js`).
// Exit 2 is "this source could not run", which step 1 already tolerates by name.
//
// NO MODEL CALL. Three read-only PostgREST reads and arithmetic.
//
// Usage:
//   node scripts/audit-efficiency.js --week=<YYYY-Www> --out=$S/efficiency.json
//   node scripts/audit-efficiency.js --out=$S/efficiency.json   (--week defaults to this ISO week)
//
// Exit codes: 0 the document was written (findings or none); 2 this source could not run -- an
// unknown flag, a missing --out, no SUPABASE_URL / SUPABASE_SERVICE_KEY, or any non-2xx read.
// Nothing is written on exit 2: a half-read table makes a measure that is wrong rather than absent.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isoWeek, isoWeekStart } from "./audit-ledger.js";

export const FOUND_BY = "auditor:efficiency";
export const WORSE = 1.25;
export const MIN_PRIOR = 2;
export const RULE = "A measure of what a shipped ticket costs must not worsen unseen.";
export const RESOLUTION = "Read what changed in that lane that week before any process change.";

export const mean = list => (Array.isArray(list) && list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
export const ratio = (n, d) => (d > 0 ? n / d : null);
const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const sum = (rows, f) => rows.reduce((a, r) => a + num(f(r)), 0);
const week = (v, w) => { try { return isoWeek(v) === w; } catch { return false; } };

// Pure. The fourteen cost measures of one ISO week, in a fixed order so two weeks' objects can be
// walked key for key. A measure with nothing to measure is null -- NEVER 0, which would read as
// "measured, free" and is the AGT-321 defect in a new place.
export function measures({ cycles = [], steps = [], sessions = [] } = {}, w) {
  // A cycle's minutes: the LARGEST step offset it reached, which is its elapsed length. A cycle with
  // no step row has no M at all and is left out of the mean rather than counted as 0 minutes.
  const M = c => {
    let best = null;
    for (const s of steps) {
      if (s.cycle_id !== c.id) continue;
      const v = Number(s.minutes_since_cycle_start);
      if (Number.isFinite(v) && (best === null || v > best)) best = v;
    }
    return best;
  };
  // A scheduled-agent sub-row's spend lies INSIDE its parent cycle's window (its stamp names the
  // parent), so summing it beside the parent counts the same minutes twice.
  const R = cycles.filter(c => week(c.started_at, w) && c.trigger !== "supervised"
    && !String(c.stamp ?? "").startsWith("session "));
  const S = R.filter(c => c.outcome === "shipped");
  const T = S.filter(c => c.est_tokens_dev != null);

  const mins = S.map(M).filter(v => v !== null);
  const gated = R.filter(c => c.outcome === "gated_before_build");
  const out = {
    "routine/minutes-per-ship": mean(mins),
    "routine/tokens-per-ship": mean(T.map(c => num(c.est_tokens_dev) + num(c.est_tokens_qa))),
    "routine/gated-minutes": gated.length ? gated.reduce((a, c) => a + num(M(c)), 0) : null,
    "routine/unmeasured-ship-share": ratio(S.length - T.length, S.length),
  };
  for (const lane of ["attended", "routine"]) {
    const A = sessions.filter(s => s.lane === lane && week(s.first_at, w));
    const B = A.filter(s => Array.isArray(s.tickets) && s.tickets.length);
    const n = sum(B, s => s.tickets.length);
    const growth = A.filter(s => num(s.context_first) > 0).map(s => num(s.context_peak) / num(s.context_first));
    out[`${lane}/session-minutes-per-ticket`] = ratio(sum(B, s => s.active_minutes), n);
    out[`${lane}/session-tokens-per-ticket`] = ratio(sum(B, s => s.tokens_total), n);
    out[`${lane}/turns-per-session`] = mean(A.map(s => num(s.turns)));
    out[`${lane}/context-growth`] = mean(growth);
    out[`${lane}/bookkeeping-sql-share`] = ratio(sum(A, s => s.bookkeeping_sql_calls), sum(A, s => s.sql_calls));
  }
  return out;
}

// Pure. Null is NO JUDGMENT, and that is the whole point of returning it rather than false: a week
// with too little history to compare has not been found innocent, it has not been tried.
export function worsened(now, prior) {
  const p = (Array.isArray(prior) ? prior : []).filter(v => v !== null && v !== undefined);
  if (now == null || p.length < MIN_PRIOR) return null;
  const base = mean(p);
  return { base, worse: now > WORSE * base };
}

// The five week names this job compares, newest first. `from` walks back rather than forward so a
// run of a week that has not begun still names real weeks.
export function weeksBack(w, n, from = new Date()) {
  let d = new Date(from);
  while (isoWeek(d) > w) d = new Date(d.getTime() - 7 * 86400000);
  const out = [];
  for (let i = 0; i <= n; i += 1) out.push(isoWeek(new Date(d.getTime() - i * 7 * 86400000)));
  return out;
}

export function findingsFor(data, w, from = new Date()) {
  const [thisWeek, ...earlier] = weeksBack(w, 4, from);
  const now = measures(data, thisWeek);
  const prior = earlier.map(x => measures(data, x));
  const findings = [];
  for (const key of Object.keys(now)) {
    const j = worsened(now[key], prior.map(x => x[key]));
    if (!j?.worse) continue;
    findings.push({
      check_slug: "efficiency-worsened",
      kind: "other",
      finding_type: "gap",
      confidence: "high",
      locations: [{
        location: `efficiency/${key}`,
        text: `${thisWeek}: ${+now[key].toFixed(2)} against a prior-week mean of ${+j.base.toFixed(2)}`,
      }],
      governing_fact: RULE,
      proposed_resolution: RESOLUTION,
    });
  }
  return { week: thisWeek, found_by: FOUND_BY, measures: now, findings };
}

function arg(name, argv = process.argv) {
  const hit = argv.find(a => a.startsWith(`--${name}=`));
  return hit === undefined ? undefined : hit.slice(name.length + 3);
}

// Every page or nothing: a short page ends the walk, and a non-2xx anywhere is exit 2 rather than a
// measure computed over half a table.
async function readAll(base, key, query) {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await fetch(`${base}/rest/v1/${query}&limit=1000&offset=${offset}`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${query.split("?")[0]}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

async function main() {
  const refuse = why => { process.stderr.write(`audit-efficiency: ${why}\n`); process.exitCode = 2; };
  for (const a of process.argv.slice(2)) {
    if (!/^--(week|out)=/.test(a)) return refuse(`unknown flag ${a} -- only --week=<YYYY-Www> and --out=<json>`);
  }
  const outArg = arg("out");
  if (!outArg) return refuse("--out=<json> is required -- the merge in step 3 reads a file, never stdout");
  const w = arg("week") ?? isoWeek(new Date());
  const base = String(process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_KEY ?? "").trim();
  if (!base || !key) return refuse("SUPABASE_URL or SUPABASE_SERVICE_KEY is not set -- nothing was read");

  const names = weeksBack(w, 4);
  const oldest = names[names.length - 1];
  let floor;
  try {
    let d = new Date();
    while (isoWeek(d) > oldest) d = new Date(d.getTime() - 7 * 86400000);
    floor = isoWeekStart(d);
  } catch (e) { return refuse(`the week floor could not be computed: ${e.message}`); }

  let cycles, steps, sessions;
  try {
    cycles = await readAll(base, key, `runner_cycles?select=id,started_at,trigger,stamp,outcome,est_tokens_dev,est_tokens_qa&started_at=gte.${floor}&order=started_at.asc`);
    steps = await readAll(base, key, `runner_cycle_step_durations?select=cycle_id,minutes_since_cycle_start&cycle_started_at=gte.${floor}&order=at.asc`);
    sessions = await readAll(base, key, `session_costs?select=*&first_at=gte.${floor}&order=first_at.asc`);
  } catch (e) { return refuse(String(e?.message ?? e)); }

  const doc = findingsFor({ cycles, steps, sessions }, w);
  fs.writeFileSync(path.resolve(outArg), JSON.stringify(doc, null, 2) + "\n", "utf8");
  const lines = Object.entries(doc.measures).map(([k, v]) => `${k}: ${v === null ? "none" : v}`);
  lines.push(`efficiency ${doc.week}: ${doc.findings.length} finding(s)`);
  process.stdout.write(lines.join("\n") + "\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
