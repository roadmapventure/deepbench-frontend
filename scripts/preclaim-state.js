#!/usr/bin/env node
// DeepBench v7.0.1161 | scripts/preclaim-state.js | AGT-716 -- THE PRE-CLAIM STATE IN ONE CALL, so
// steps 1-5 stop re-deriving by hand what the instruments already return together.
//
// THE DEFECT, measured on cycle 29ddc7d2's own orchestrator transcript (2026-11-17, first record
// 12:40:37.616Z): the boot check lands at tool call 4 (32 s) and the claim UPDATE at tool call 55
// (422 s). The 51 calls between them -- 32 Bash, 14 SQL, 10 of them reading separate ranges of
// docs/runbooks/runner-cycle.md -- are 364 s at 7.3 s apiece, and most of them rebuild facts
// `runner_should_boot()` had already handed over in call 4. 55 of that cycle's 624 orchestrator
// turns and 422 s of its 2,915 s sit before the claim. The runbook's own words at step 0 are "do
// not re-derive any of them by hand"; nothing after step 0 read them from one place.
//
// WHAT THIS IS. One read-only process that takes every pre-claim instrument once and prints ONE
// JSON block of 15 keys. It is the shape `scripts/boot-gate.js` gave the pre-boot gate, widened
// from one RPC to the whole pre-claim board.
//
// WHY A NODE SCRIPT AND NOT A STABLE SQL FUNCTION, which was the first thing considered: two of the
// instruments are `provolatile = 'v'` (`resolve_day_token_cap`, `scheduler_gate`, read live
// 2026-12-04 from `pg_proc`), so a STABLE wrapper over them would be a lie to the planner. Both
// were also read for DML in the same check and neither mutates, which is what makes this read-only
// rather than merely called read-only. `drain_epic_next(uuid)` is `'v'` AND retires a drain, so
// nothing here calls it: a probe that quietly consumed a drain would be a write wearing a read's
// clothes.
//
// IT COMPOSES, IT RESTATES NOTHING (pattern:14, pattern:15). The wall verdict is
// `wallReading()`'s, in `scripts/run-project.js`; the own-row header is `bootHeaders()`'s (AGT-570
// -- without it the gate counts the asking cycle's own row as a peer lane and answers `lanes_full`
// about the cycle that is asking, which is AGT-740's whole finding); the re-rank precondition is
// `rankedTodayCycle()`'s in `scripts/rank-backlog.js`; the night key is `sameChicagoDay()`'s and
// the nightly notes prefix `NIGHTLY_PREFIX`'s, both in `scripts/ticket-owner.js`. Every one of
// those modules fires its CLI only behind a `process.argv[1]` guard, so importing them runs
// nothing. Not one rule is re-derived here -- a second copy of the DST day key or of the wall
// ladder is a second thing to get wrong, and this file exists to remove hand copies, not add one.
//
// IT REPORTS AND IT NEVER CLAIMS. No write, no row, no file, no retry. Step 5's two passes and its
// atomic `UPDATE ... RETURNING` claim are untouched; `pick` here is evidence that the board was
// read, never a reservation of it.
//
// EXIT CODES ARE THE CONTRACT, the same three `boot-gate.js` rests on:
//   0 -- read, and `walls.blocked` is false: carry on into the runbook with the block in hand.
//   1 -- read, and `walls.blocked` is true: a wall stands. Every `walls.standing` line is printed,
//        so the reader routes by the NAMED wall (step 1b's verdict, step 3's rest wall, the gate's
//        own reason) rather than guessing which of them fired.
//   2 -- CANNOT TELL: bad or missing flags, credentials unset, transport, a non-200, a read that
//        threw. An unread instrument is never a green -- the direction `wallReading()` already
//        fails in, because the next thing that happens after a green is a build.
//
// THE KEY NEVER REACHES A PRINTED LINE. The url carries no key and PostgREST does not echo one
// back, but "it does not today" is not a reason to let a secret reach stdout at all.

import path from "path";
import { fileURLToPath } from "url";
import { wallReading, bootHeaders } from "./run-project.js";
import { parseArgs as parseCycleId } from "./boot-gate.js";
import { rankedTodayCycle } from "./rank-backlog.js";
import { NIGHTLY_PREFIX, sameChicagoDay } from "./ticket-owner.js";

// The newest N `ci_run_conclusions` rows step 4a reads. Its own SQL says LIMIT 20 and the reason is
// the head sha is usually not graded yet, so the step walks back for an ancestor.
export const CI_LIMIT = 20;

// The four columns step 4a hands onward (`jobs` VERBATIM to `--jobs`, `run_id` to `--run-id`).
export const CI_COLUMNS = "commit_sha,run_id,jobs,concluded_at";

// Exactly the keys of THE BLOCK, in order. Named so the test asserts the contract rather than
// whatever the object happens to carry.
export const BLOCK_KEYS = Object.freeze([
  "cycle_id", "trigger", "checked_at", "walls", "should_boot", "day_token_cap", "scheduler_gate",
  "ci_conclusions", "rerank_due", "rerank_last", "hygiene_due", "hygiene_last", "pick", "pick_row",
  "caps",
]);

// Pure -- the test drives this directly, both directions.
//
// `--cycle-id` IS DELEGATED, NOT RE-VALIDATED: `boot-gate.js`'s `parseArgs` owns the uuid shape for
// a cycle flag, and its refusal already names the flag. A second regex here is the hand copy this
// file exists to stop.
export function parseArgs(argv) {
  const list = argv || [];
  const cycle = parseCycleId(list);
  if (cycle.error) return { error: cycle.error };

  const hit = list.find(a => String(a).startsWith("--trigger="));
  const trigger = hit === undefined ? undefined : String(hit).slice("--trigger=".length);
  if (!trigger) {
    return {
      error: "--trigger=<text> is required -- scheduler_gate()'s second argument is your prompt's "
        + "`trigger:` line verbatim, and a gate asked about no trigger is not the gate step 1b runs",
    };
  }

  return { cycleId: cycle.cycleId, trigger, json: list.includes("--json") };
}

function scrub(text, key) {
  const s = String(text ?? "");
  return key ? s.split(key).join("<key>") : s;
}

// THE ONE FETCH HELPER PAIR. `rest` is the only place a request is made and `rpc` is `rest` with a
// POST body, exactly as `run-project.js` shapes it: one call shape for every instrument, so a
// function that later turns VOLATILE does not start 404ing on a GET this file forgot to convert.
// Neither ever retries -- a retrying pre-claim probe is itself the traffic this ticket is removing.
function readerFor(base, key, doFetch) {
  const root = String(base).replace(/\/+$/, "");
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  const rest = async (pathAndQuery, init = {}) => {
    let res, text;
    try {
      res = await doFetch(`${root}/rest/v1/${pathAndQuery}`, {
        ...init,
        headers: { ...headers, ...(init.headers || {}) },
      });
      text = await res.text();
    } catch (e) {
      return { error: `${init.method || "GET"} ${pathAndQuery} threw -- ${e.message}` };
    }
    if (res.status !== 200) return { error: `${init.method || "GET"} ${pathAndQuery} -> HTTP ${res.status} ${String(text).slice(0, 300)}` };
    try {
      const parsed = text ? JSON.parse(text) : [];
      return { rows: Array.isArray(parsed) ? parsed : [parsed] };
    } catch (e) {
      return { error: `${init.method || "GET"} ${pathAndQuery} -> HTTP 200 whose body is not json -- ${e.message}` };
    }
  };

  const rpc = async (name, body = {}, extra = {}) => {
    const r = await rest(`rpc/${name}`, { method: "POST", headers: extra, body: JSON.stringify(body) });
    if (r.error) return { error: r.error };
    return { row: r.rows[0] ?? null, rows: r.rows };
  };

  return { rest, rpc };
}

// WHY AN UNREAD WALL INSTRUMENT IS EXIT 2 HERE AND NOT EXIT 1, which is the one place this file and
// `wallReading()` could be read as disagreeing. `wallReading()` treats an unread instrument as a
// wall STANDING, and it is right to: its caller only has to decide whether to proceed, and
// "unknown is not innocent." This script's reader has THREE answers available, and the contract
// gives the non-200 / threw / missing-row case its own one. So an instrument that did not answer is
// routed to 2 -- "cannot tell" -- which is the STRONGER stop of the two (any exit but 0 stops the
// cycle; only 2 also says the board was never seen). Nothing is weakened: `wallReading()` keeps its
// own fail-closed for every other caller, and it only ever grades real readings from here.
const readingErr = (name, r) =>
  (r.error ? `${name} -- ${r.error}` : (r.row ? null : `${name} returned no row`));

/**
 * One process, every pre-claim instrument, one block. `deps.doFetch` and `deps.rankedToday` are
 * injected so the pure arm of tests/regression/agt-716-preclaim-one-call.test.mjs can drive all
 * three exits without a network.
 */
export async function preclaimState(argv, env = process.env, deps = {}) {
  const doFetch = deps.doFetch || fetch;
  const rankedToday = deps.rankedToday || rankedTodayCycle;
  const key = env.SUPABASE_SERVICE_KEY;
  const cannot = why => ({ code: 2, block: null, lines: [scrub(`preclaim-state: cannot tell -- ${why}`, key)] });

  const args = parseArgs(argv);
  if (args.error) return cannot(args.error);

  const base = env.SUPABASE_URL;
  const missing = [!base && "SUPABASE_URL", !key && "SUPABASE_SERVICE_KEY"].filter(Boolean).join(", ");
  if (missing) return cannot(`${missing} unset -- no request was made`);

  const { rest, rpc } = readerFor(base, key, doFetch);
  const checkedAt = new Date().toISOString();

  // WAVE ONE -- the three unconditional RPCs, the two unconditional GETs, and the re-rank
  // precondition, all in flight together. Nothing here depends on anything else here, and the
  // whole point of the ticket is that these cost one turn rather than five.
  let boot, dayCap, sched, ci, hygiene, rerankLast;
  try {
    [boot, dayCap, sched, ci, hygiene, rerankLast] = await Promise.all([
      rpc("runner_should_boot", {}, bootHeaders(args.cycleId)),
      rpc("resolve_day_token_cap", { p_cycle_id: args.cycleId }),
      rpc("scheduler_gate", { p_cycle_id: args.cycleId, p_trigger: args.trigger, p_started: checkedAt }),
      rest(`ci_run_conclusions?select=${CI_COLUMNS}&order=concluded_at.desc&limit=${CI_LIMIT}`),
      rest("runner_cycles?select=id,ended_at,notes&notes=like."
        + encodeURIComponent(NIGHTLY_PREFIX + "%")
        + "&ended_at=not.is.null&order=ended_at.desc&limit=1"),
      // `rankedTodayCycle()` THROWS on a read it cannot trust rather than answering null, which is
      // the behaviour its own header insists on: a precondition that could not be evaluated must
      // never wave a second ordering of the same board through.
      rankedToday(checkedAt),
    ]);
  } catch (e) {
    return cannot(`a wave-one read threw -- ${e.message}`);
  }

  // EVERY WAVE-ONE READ IS FATAL, exactly like every instrument `readInstruments()` reads: a green
  // anchor list that could not be read presents as "nothing graded" and a missing nightly row as
  // "the night has not run", which is the assumption `wallReading()`'s header forbids.
  for (const [name, r] of [["runner_should_boot()", boot], ["resolve_day_token_cap()", dayCap],
    ["scheduler_gate()", sched]]) {
    const why = readingErr(name, r);
    if (why) return cannot(why);
  }
  for (const [name, r] of [["ci_run_conclusions", ci], ["runner_cycles (nightly)", hygiene]]) {
    if (r.error) return cannot(`${name} -- ${r.error}`);
  }

  const walls = wallReading({
    shouldBoot: boot.row,
    dayTokenCap: dayCap.row,
    schedulerGate: sched.row,
  });

  // VERBATIM, never rebuilt from the queue. `runner_should_boot()` decides the pick; re-deriving it
  // from `prime_directive_queue()` here would be a second selection rule to keep in step with the
  // one step 5 actually claims against.
  const pick = (boot.row && boot.row.detail && boot.row.detail.pick) || null;

  // WAVE TWO -- the pick's own board row, and the caps its class earned. Both are null with no
  // pick, and a NULL PICK IS REAL, not an error: a board with nothing pickable still has walls
  // worth reporting.
  let pickRow = null, caps = null;
  if (pick && pick.backlog_id) {
    const row = await rest(`backlog_items?backlog_id=eq.${encodeURIComponent(pick.backlog_id)}`
      + "&select=backlog_id,title,status,type,priority_class,supports_class,queue,design_status,kickoff_link,claimed_by,claimed_at&limit=1");
    if (row.error) return cannot(row.error);
    pickRow = row.rows[0] ?? null;
    if (pickRow && pickRow.priority_class) {
      const ca = await rpc("class_autonomy", { p_priority_class: pickRow.priority_class });
      if (ca.error) return cannot(ca.error);
      caps = ca.row ?? null;
    }
  }

  const hygieneLast = hygiene.rows[0] ?? null;

  const block = {
    cycle_id: args.cycleId,
    trigger: args.trigger,
    checked_at: checkedAt,
    walls,
    should_boot: boot.row,
    day_token_cap: dayCap.row,
    scheduler_gate: sched.row,
    ci_conclusions: ci.rows,
    // `rankedTodayCycle()` answers with the day's ranked cycle row or null, and null is the ONLY
    // answer that permits a re-rank. `rerank_last` is that row -- today's, or null -- and not a
    // second read of the rank notes prefix, which would be a second copy of the precondition.
    rerank_due: rerankLast === null,
    rerank_last: rerankLast ?? null,
    hygiene_due: !(hygieneLast && sameChicagoDay(hygieneLast.ended_at, checkedAt)),
    hygiene_last: hygieneLast,
    pick,
    pick_row: pickRow,
    caps,
  };

  const lines = walls.blocked
    ? walls.standing.map(s => scrub(`preclaim-state: wall standing -- ${s}`, key))
    : [scrub(`preclaim-state: clear -- pick ${pick && pick.backlog_id ? pick.backlog_id : "(none)"}, `
        + `rerank_due ${block.rerank_due}, hygiene_due ${block.hygiene_due}`, key)];

  return { code: walls.blocked ? 1 : 0, block, lines };
}

// The CLI fires ONLY when this file is the process entry point, so the test's imports of the pure
// halves above run nothing. Windows argv[1] and import.meta.url can disagree on drive-letter case,
// hence the lowercased compare (the form run-project.js and boot-gate.js both use).
if (process.argv[1]
    && path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()) {
  const wantsJson = process.argv.slice(2).includes("--json");
  const { code, block, lines } = await preclaimState(process.argv.slice(2));
  if (wantsJson && block) {
    // ONE object on stdout and nothing else, so `| jq` is the reader. The standing lines go to
    // stderr, where they are still printed for the human without breaking that contract.
    process.stdout.write(JSON.stringify(block) + "\n");
    for (const line of lines) console.error(line);
  } else {
    for (const line of lines) (code === 0 ? console.log : console.error)(line);
    if (!wantsJson && block) console.log(JSON.stringify(block, null, 2));
  }
  process.exit(code);
}
