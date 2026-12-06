#!/usr/bin/env node
// DeepBench v7.0.1191 | scripts/morning-report.js | AGT-498 -- the morning report, one fixed layout:
// eight reads collected once and rendered into six numbered sections, so every session reads the
// same page instead of re-deriving it.
//
// WHY THIS EXISTS. Nothing rendered the morning report. Each session re-derived it from whichever
// subset of the eight sources it happened to remember, so the same morning produced a different
// page depending on who assembled it -- and a section nobody thought to look at simply did not
// appear. The layout below is the page itself: the six headings ALWAYS print, in order, whatever
// the reads answered. A section whose read failed says `- not read: <reason>` under its own
// heading rather than vanishing, because a missing section and an empty section are opposite facts
// and only one of them is a measurement.
//
// IT IS A SCRIPT AND A `CLAUDE.md` POINTERS ROW, NOT A SKILL, and that is a recorded call rather
// than an oversight (kickoff v7.0.1191 section 7 (a), following the AGT-382 precedent): a harness
// Skill's home is `.claude/`, which an unattended cycle writes nothing under, and an agent Skill
// row is gated. The row in `CLAUDE.md` is what routes a session here. John still types the ask --
// the typing is shortened, not removed; no delivery channel is invented here.
//
// `collect` AND `render` ARE SEPARATE, AND THE SPLIT IS THE TESTABLE SURFACE. `collect` is the only
// half that touches the network; `render` is pure, takes exactly what `collect` returned, and is
// compared byte for byte against a fixed fixture by
// tests/regression/agt-498-morning-report.test.mjs. A renderer that read its own clock or its own
// rows could not be graded that way (pattern:3 -- stable, reproducible output over convenient
// implementation), so `now` arrives as data: `d.now`, never `new Date()` down here.
//
// EVERY TIME JOHN READS IS CHICAGO AND IS LABELLED (register B35). One formatter, `STAMP`, built
// once at module scope, is the only place a displayed time is formatted -- a second format string
// is a second answer waiting to drift.
//
// Invocation: node scripts/morning-report.js   (credentialed; exit 1 if any of the eight reads failed)

import path from "path";
import { fileURLToPath } from "url";

// --- the eight reads ---------------------------------------------------------------------------
//
// ONE HOME FOR THE ORDER AND THE ROLL-CALL. `collect` fills these keys in this order and the direct
// run's exit code asks this same list whether anything failed, so a ninth read cannot be added to
// one half and forgotten by the other.
export const READ_KEYS = [
  "countable", "daily", "victoria", "flow", "scheduled", "drains", "finaliser", "load",
];

// PostgREST's page ceiling for the one read that can outgrow a single response. A page that comes
// back SHORT is the last page; a page that comes back full means ask again at the next offset.
export const LOAD_PAGE = 1000;

export function anyError(d) {
  return READ_KEYS.some(k => d && d[k] && d[k].error !== undefined);
}

const hoursBefore = (now, h) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

// One read, answering `{ rows }` or `{ error }` and NEVER throwing. A section that could not be read
// is a line in the report, not a crash that takes the other seven sections with it.
async function read(env, doFetch, p) {
  const rpc = p.startsWith("rpc/");
  try {
    const res = await doFetch(`${env.SUPABASE_URL}/rest/v1/${p}`, {
      method: rpc ? "POST" : "GET",
      headers: {
        apikey: env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
        "Content-Type": "application/json",
      },
      ...(rpc ? { body: JSON.stringify({}) } : {}),
    });
    if (!res.ok) return { error: `HTTP ${res.status}` };
    return { rows: await res.json() };
  } catch (e) {
    return { error: e && e.message ? e.message : String(e) };
  }
}

export async function collect({ env = process.env, doFetch = fetch, now = new Date() } = {}) {
  const h24 = hoursBefore(now, 24);
  const h168 = hoursBefore(now, 168);
  const d = { now: now.toISOString() };

  d.countable = await read(env, doFetch, "rpc/countable_tickets_per_project");
  d.daily = await read(env, doFetch, "rpc/victoria_daily_check");
  d.victoria = await read(env, doFetch,
    "runner_cycles?notes=like.SCHEDULED-AGENT:%20victoria-reorg*&select=started_at,notes" +
    "&order=started_at.desc&limit=20");
  d.flow = await read(env, doFetch, "rpc/audit_flow_checks");
  d.scheduled = await read(env, doFetch,
    `runner_cycles?started_at=gte.${h24}&notes=like.SCHEDULED-AGENT:*&select=id`);
  d.drains = await read(env, doFetch,
    "runner_directives?type=eq.drain-epic&status=eq.queued&select=id,created_at,epics(name)" +
    "&order=created_at.asc");
  d.finaliser = await read(env, doFetch,
    `runner_finaliser_runs?ran_at=gte.${h24}&select=ran_at,error,refused&order=ran_at.desc`);

  // THE ONE PAGED READ. The first error wins and stops the walk: half a week of calls rendered as
  // if it were the whole week would be a wrong number presented as a right one, which is worse than
  // a section that says it was not read.
  let loaded = [];
  for (let n = 0; ; n += LOAD_PAGE) {
    const page = await read(env, doFetch,
      `ai_activity_log?created_at=gte.${h168}&select=agent_id,input_tokens,output_tokens` +
      `&order=created_at.asc&limit=${LOAD_PAGE}&offset=${n}`);
    if (page.error !== undefined) { d.load = page; break; }
    const got = Array.isArray(page.rows) ? page.rows : [];
    loaded = loaded.concat(got);
    // A short page ends the walk. A non-array answer counts as short, which is also what keeps a
    // surprise response shape from spinning this loop forever.
    if (got.length < LOAD_PAGE) { d.load = { rows: loaded }; break; }
  }

  return d;
}

// --- the layout --------------------------------------------------------------------------------

const STAMP = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", month: "short", day: "numeric",
  hour: "numeric", minute: "2-digit", timeZoneName: "short",
});

export function stamp(iso) {
  return STAMP.format(new Date(iso));
}

// The Chicago CALENDAR DAY an instant fell on, which is not the UTC day for five hours out of every
// twenty-four: a 6:00Z run happened the previous evening in Chicago, and a "newest run day" that
// used UTC would split one morning's runs across two days.
export function chicagoDay(iso) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
}

const rowsOf = r => (r && Array.isArray(r.rows) ? r.rows : []);
const notRead = e => [`  - not read: ${e}`];
// Byte order, not locale order: `localeCompare` without an explicit locale can rank the same two
// slugs differently on a different machine, and this page must render the same everywhere.
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// 1 -- PROJECTS. `LOW` is the daily check's verdict, carried in as a separate read, so a project
// line can be right while the verdict is missing: that case prints the projects AND says the
// verdict was not read, rather than quietly rendering every project as not-low.
function sectionProjects(d) {
  if (d.countable && d.countable.error !== undefined) return notRead(d.countable.error);
  const rows = rowsOf(d.countable);
  const below = new Set(
    (d.daily && d.daily.rows && d.daily.rows[0] && d.daily.rows[0].detail &&
      d.daily.rows[0].detail.below) || [],
  );
  const out = rows.length
    ? [...rows]
        .sort((a, b) => byText(String(a.project_slug), String(b.project_slug)))
        .map(r =>
          `  ${r.project_slug} - ${r.countable} countable` +
          `${below.has(r.project_slug) ? " - LOW" : ""}: ${(r.backlog_ids || []).join(", ")}`)
    : ["  no executing project"];
  if (d.daily && d.daily.error !== undefined) out.push(`  LOW not read: ${d.daily.error}`);
  return out;
}

// What Victoria's run line actually SAID: her `notes` after the scheduled-agent prefix.
export const SAID_SEP = " — ";

export function said(notes) {
  const s = String(notes == null ? "" : notes);
  const i = s.indexOf(SAID_SEP);
  return i === -1 ? s : s.slice(i + SAID_SEP.length);
}

// 2 -- VICTORIA, the newest run day only. `named dry` is a WORD MATCH on her own run line and is
// labelled as one (kickoff section 7 (c)): no row stores "dry", so there is nothing else to read,
// and `\bdry\b` is deliberately a word boundary -- a slug like `dryer` is not a dry run.
function sectionVictoria(d) {
  if (d.victoria && d.victoria.error !== undefined) return notRead(d.victoria.error);
  const rows = rowsOf(d.victoria);
  if (!rows.length) return ["  no run on record"];
  const day = chicagoDay(rows[0].started_at);
  const today = rows.filter(r => chicagoDay(r.started_at) === day);
  const dry = today
    .map(r => said(r.notes))
    .filter(s => /\bdry\b/i.test(s))
    .map(s => s.split(":")[0]);
  return [
    `  named dry: ${dry.length ? dry.join(", ") : "none"}`,
    ...today.map(r => `  ${stamp(r.started_at)} | ${said(r.notes)}`),
  ];
}

// The outcome checks this section always asks after, whether or not they fired. A check that is
// SILENT is a fact about the night and gets its own word -- a line that only appeared when the
// check fired would make a quiet night indistinguishable from a check that stopped running.
export const OUTCOME_SLUGS = ["flow-nothing-produced", "flow-wasted-cycles"];

// 3 -- CYCLES. The check's own sentence is printed WHOLE: a truncated outcome sentence is the half
// of the finding that does not say what to do about it. Builder cycles are this sentence and never
// a second count of our own (kickoff section 7 (b)).
function sectionCycles(d) {
  if (d.flow && d.flow.error !== undefined) return notRead(d.flow.error);
  const rows = rowsOf(d.flow);
  const out = OUTCOME_SLUGS.map(slug => {
    const texts = rows
      .filter(r => r.check_slug === slug)
      .flatMap(r => (Array.isArray(r.locations) ? r.locations : []).map(l => l && l.text));
    return `  ${slug}: ${texts.length ? texts.join(" | ") : "silent"}`;
  });
  const sched = d.scheduled && d.scheduled.error !== undefined
    ? `not read: ${d.scheduled.error}`
    : rowsOf(d.scheduled).length;
  out.push(`  scheduled-agent rows: ${sched}`);
  return out;
}

const epicName = row => {
  const e = row.epics;
  const name = Array.isArray(e) ? e[0] && e[0].name : e && e.name;
  return name || "unnamed epic";
};

// 4 -- DRAIN. Oldest first, so `first:` is the one that has been queued longest.
function sectionDrain(d) {
  if (d.drains && d.drains.error !== undefined) return notRead(d.drains.error);
  const rows = rowsOf(d.drains);
  if (!rows.length) return ["  no drain standing"];
  const f = rows[0];
  return [
    `  first: ${epicName(f)} (${f.id}, queued ${stamp(f.created_at)})`,
    `  standing: ${rows.length}`,
  ];
}

export const FINALISER_ERROR_LINES = 5;
export const FINALISER_ERROR_CHARS = 160;

// 5 -- FINALISER. `refused` SUMS the column -- it is a count the row carries, not a count of rows,
// and reading it as "how many rows had a refusal" would under-report every busy night.
function sectionFinaliser(d) {
  if (d.finaliser && d.finaliser.error !== undefined) return notRead(d.finaliser.error);
  const rows = rowsOf(d.finaliser);
  const errs = rows.filter(r => r.error);
  const refused = rows.reduce((n, r) => n + (r.refused == null ? 0 : r.refused), 0);
  return [
    `  runs ${rows.length}, errors ${errs.length}, refused ${refused}`,
    ...errs.slice(0, FINALISER_ERROR_LINES).map(r =>
      `  ${stamp(r.ran_at)} | ${String(r.error).slice(0, FINALISER_ERROR_CHARS)}`),
  ];
}

export const LOAD_AGENT_LINES = 10;

// 6 -- AGENT LOAD. `unmeasured` IS ITS OWN COLUMN rather than being folded into a zero: a call
// logged with no token counts is a gap in the log, and adding it to `tokens` as 0 would publish a
// smaller number than the week actually cost and call it measured.
function sectionLoad(d) {
  if (d.load && d.load.error !== undefined) return notRead(d.load.error);
  const rows = rowsOf(d.load);
  const by = new Map();
  for (const r of rows) {
    const name = r.agent_id == null ? "none" : r.agent_id;
    let a = by.get(name);
    if (!a) by.set(name, (a = { name, calls: 0, tokens: 0, unmeasured: 0 }));
    a.calls++;
    if (r.input_tokens == null && r.output_tokens == null) a.unmeasured++;
    else a.tokens += (r.input_tokens == null ? 0 : r.input_tokens) +
      (r.output_tokens == null ? 0 : r.output_tokens);
  }
  const agents = [...by.values()].sort((a, b) => b.calls - a.calls || byText(a.name, b.name));
  const out = agents.slice(0, LOAD_AGENT_LINES).map(a =>
    `  ${a.name} - ${a.calls} calls, ${a.tokens} tokens, ${a.unmeasured} unmeasured`);
  const rest = agents.slice(LOAD_AGENT_LINES);
  // The tail is COUNTED, never dropped: `total:` below would otherwise disagree with the lines
  // above it and the reader would have no way to tell which number was wrong.
  if (rest.length) {
    out.push(`  ${rest.length} more agents - ${rest.reduce((n, a) => n + a.calls, 0)} calls`);
  }
  out.push(`  total: ${rows.length} calls`);
  return out;
}

// ALL SIX HEADINGS, ALWAYS, IN THIS ORDER. The headings name their own sources in brackets so the
// page says where each number came from without a session having to remember.
export const SECTIONS = [
  ["1. PROJECTS [countable_tickets_per_project(); LOW from victoria_daily_check()]", sectionProjects],
  ["2. VICTORIA [runner_cycles.notes, victoria-reorg, newest run day]", sectionVictoria],
  ["3. CYCLES [audit_flow_checks(); runner_cycles.notes SCHEDULED-AGENT:, 24 h]", sectionCycles],
  ["4. DRAIN [runner_directives, drain-epic, queued, oldest first]", sectionDrain],
  ["5. FINALISER [runner_finaliser_runs, 24 h]", sectionFinaliser],
  ["6. AGENT LOAD [ai_activity_log, 7 days]", sectionLoad],
];

// Pure. Takes exactly what `collect` returned and reaches for nothing else -- no clock, no network,
// no environment. One final newline, so the page ends where it ends.
export function render(d) {
  const lines = [`MORNING REPORT - ${stamp(d.now)}`];
  for (const [heading, body] of SECTIONS) lines.push("", heading, ...body(d));
  return `${lines.join("\n")}\n`;
}

// --- the direct run ----------------------------------------------------------------------------
//
// NEVER ON IMPORT (SES-176): the test below imports `render` for its fixture comparison, and a
// module that ran its CLI on import would make eight live reads every time the suite loaded it.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    // Exit 2, and stdout stays EMPTY: a caller that pastes this page whole must never paste an
    // apology where the report should be.
    process.stderr.write("morning-report: SUPABASE_URL and SUPABASE_SERVICE_KEY are required\n");
    process.exit(2);
  }
  const d = await collect();
  process.stdout.write(render(d));
  // Exit 1 when ANY read failed, even though the page rendered: the page says which section is
  // missing, and the exit code is what a caller that is not reading the page can still see.
  process.exit(anyError(d) ? 1 : 0);
}
