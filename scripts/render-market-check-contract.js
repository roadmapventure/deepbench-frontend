#!/usr/bin/env node
// DeepBench v7.0.1166 | scripts/render-market-check-contract.js | AGT-786 -- renders the ONE market_check contract line from scripts/personal-agent.js into the two strategy Intent rows' `method` (sc-advise-intent, sc-weekly-review-intent), checks them against it, and -- only behind scripts/agent-row-gate.js and a before-image -- writes them.
//
// WHAT THIS IS FOR. `marketCheckErrors()` refuses a whole strategy answer when an offer or roadmap
// record's `data.market_check` is the wrong shape, and that shape was in NO prompt source: of the
// 243 `skill_profiles` rows 0 named `market_check`, the 14 `sc-*` rows included, so an unattended
// weekly review could satisfy the guard only by guessing. The fix is one home and two readers, not
// two copies: `MARKET_CHECK` + `marketCheckContract()` in scripts/personal-agent.js own the five
// fields, the three `ships` values and the three verdicts; the guard reads them, and this file
// RENDERS them into the rows the strategy capabilities assemble from (pattern:93, pattern:2).
//
// NOTHING IS RESTATED HERE (SES-45). Every field name, verdict and ships value in the rendered line
// comes through the import -- a second spelling of the contract in this file would be a second
// implementation agreeing with itself, which is the drift the ticket exists to end. The ONLY
// strings this file owns are the row slugs, the column and its own prose.
//
// THE HOME INSIDE THE ROW IS `method`, ONE LINE, and that is measured rather than assumed:
// api/prompt/db-assembly.js renders an `intent` row as `objective` + `method` +
// `traits.analysis_instructions` and never `output_desc`, so a contract parked anywhere else is
// invisible to the model. The line is identified by `CONTRACT_PREFIX`, so a re-render replaces the
// contract and leaves every other line of the row's own method untouched.
//
// THE WRITE IS GATED, AND AT THIS SHIP IT REFUSES. `--write-rows` asks
// scripts/agent-row-gate.js --ticket=AGT-786 --action=edit-active and proceeds ONLY on exit 0.
// Today it answers `undecided` / `change-unread` (exit 3): AGT-786 is `scope_origin =
// 'victoria-placed'` and the one decision naming it is John hiring Harry, which does not name this
// change. So this ship lands the renderer and its refusal path, the rows stay unwritten, and the
// `gated_before_build` card carries the question. The refusal is NOT routed around (SES-019).
//
// EVERY ROW WRITE OWES ITS OWN BEFORE-IMAGE, WRITTEN FIRST (ARCHITECTURE.md §19v,
// AGENT-ROW-AGREED-TICKET): one `runner_before_images` row per `skill_profiles` row, carrying the
// FULL live row as read, under one decision handle. No image, no write -- and the image is POSTed
// before the PATCH, never after, because an image written afterwards images the change, not the
// row it replaced.
//
// Usage:
//   node scripts/render-market-check-contract.js --render
//   node scripts/render-market-check-contract.js --check-rows
//   node scripts/render-market-check-contract.js --write-rows --cycle=<uuid> --decision=<uuid>
//
// Exit codes:
//   --render      0 the one contract line on stdout (diagnostics on stderr only).
//   --check-rows  0 both rows carry exactly that line (also 0, with a note, when there are no
//                 credentials -- it read nothing, and says so); 1 a row DRIFTED, naming the slug
//                 and both lines; 3 a row is ABSENT (no contract line, or no such row).
//   --write-rows  0 both rows imaged, written and read back; 2 it could not complete -- a missing
//                 flag, missing credentials, a gate that did not answer `build`, or a failed write.
//
// Env (process.env only -- never hardcoded, never printed): SUPABASE_URL, SUPABASE_SERVICE_KEY.

import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { marketCheckContract, CONTRACT_PREFIX, MARKET_CHECK } from "./personal-agent.js";

export const SCRIPT_REL = "scripts/render-market-check-contract.js";
export const TICKET = "AGT-786";
export const GATE_REL = "scripts/agent-row-gate.js";
export const GATE_ACTION = "edit-active";
export const RULE_ID = "AGENT-ROW-AGREED-TICKET";
export const COLUMN = "method";

// The two Intent rows whose capabilities write `offer` and `roadmap` records, each with the
// capability whose assembled prompt must carry the contract. Data, not a branch.
export const ROWS = Object.freeze({
  "sc-advise-intent": { capability: "strategy-advise" },
  "sc-weekly-review-intent": { capability: "strategy-weekly-review" },
});
export const ROW_SLUGS = Object.freeze(Object.keys(ROWS));

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lf = s => String(s ?? "").replace(/\r\n?/g, "\n");

/** PURE. The one line this file renders -- the guard's own contract, never a restatement of it. */
export function render() {
  return marketCheckContract();
}

/** PURE. Every line of a stored `method` that claims to be the contract. */
export function contractLines(method) {
  return lf(method).split("\n").filter(l => l.startsWith(CONTRACT_PREFIX));
}

/**
 * PURE classifier, four states and no fifth: `missing` (no such row), `absent` (a row with no
 * contract line at all -- the pre-AGT-786 state), `current` (exactly one line, byte-equal), and
 * `drifted` (a line that is something else, or more than one of them). Both halves of `drifted`
 * matter: two contract lines in one row is a row the model reads twice and a renderer cannot
 * claim is current.
 */
export function rowState(live, line) {
  if (!live) return { state: "missing", live: null };
  const found = contractLines(live[COLUMN]);
  if (!found.length) return { state: "absent", live: null };
  if (found.length === 1 && found[0] === line) return { state: "current", live: found[0] };
  return { state: "drifted", live: found[0], count: found.length };
}

/**
 * PURE. The row's `method` with the contract line as its ONE contract line, at the position the
 * first one already held, appended as the last line where there was none. Stable by construction
 * (pattern:3): re-rendering an already-current row returns it byte-identical, so a second apply
 * writes the same bytes rather than drifting the position.
 */
export function methodWith(method, line) {
  const lines = lf(method).split("\n");
  const at = lines.findIndex(l => l.startsWith(CONTRACT_PREFIX));
  const kept = lines.filter(l => !l.startsWith(CONTRACT_PREFIX));
  if (at < 0) return [...kept, line].join("\n");
  kept.splice(at, 0, line);
  return kept.join("\n");
}

/** The highest exit code of a set of states -- data, not a chain of ternaries. */
export const EXIT_FOR_STATE = Object.freeze({ current: 0, drifted: 1, absent: 3, missing: 3 });

// ---------------------------------------------------------------------------
// Network + CLI
// ---------------------------------------------------------------------------

function flag(name, fallback = null) {
  const hit = process.argv.find(a => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

function creds() {
  return { base: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_KEY };
}

async function rest(base, key, pathAndQuery, init = {}) {
  const res = await fetch(`${String(base).replace(/\/+$/, "")}/rest/v1/${pathAndQuery}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method || "GET"} ${pathAndQuery} -> ${res.status} ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}

/**
 * The gate is ASKED, never re-implemented: its classifier is the callable form of rule
 * AGENT-ROW-AGREED-TICKET and a copy of its precedence here would be a second rule. Exit 0 is the
 * only answer that proceeds; anything else refuses this whole mode and its own printed line is
 * handed on verbatim.
 */
export function askGate() {
  const r = spawnSync(process.execPath, [path.join(REPO, GATE_REL), `--ticket=${TICKET}`, `--action=${GATE_ACTION}`],
    { encoding: "utf8", timeout: 120000 });
  const said = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  return { ok: r.status === 0, status: r.status, said };
}

function cmdRender() {
  process.stdout.write(`${render()}\n`);
  console.error(`${SCRIPT_REL} --render: ${Buffer.byteLength(render(), "utf8")} bytes, one line, ${MARKET_CHECK.fields.length} fields / ${MARKET_CHECK.verdicts.length} verdicts from scripts/personal-agent.js`);
  process.exit(0);
}

async function cmdCheckRows() {
  const line = render();
  const { base, key } = creds();
  if (!base || !key) {
    console.log(`${SCRIPT_REL} --check-rows: no Supabase credentials (SUPABASE_URL / SUPABASE_SERVICE_KEY) -- NOTHING WAS READ, so this is not a pass on the rows. Exiting 0 because an unrunnable check is not a drift report.`);
    process.exit(0);
  }
  let worst = 0;
  for (const slug of ROW_SLUGS) {
    let live;
    try {
      const rows = await rest(base, key, `skill_profiles?select=slug,${COLUMN}&slug=eq.${slug}&limit=1`);
      live = Array.isArray(rows) && rows.length ? rows[0] : null;
    } catch (e) {
      console.error(`${SCRIPT_REL} --check-rows: cannot read ${slug} -- ${e.message}`);
      process.exit(2);
    }
    const st = rowState(live, line);
    worst = Math.max(worst, EXIT_FOR_STATE[st.state]);
    if (st.state === "current") {
      console.log(`${SCRIPT_REL} --check-rows: ${slug} (${ROWS[slug].capability}) current -- ${COLUMN} carries the contract line`);
    } else if (st.state === "missing") {
      console.error(`${SCRIPT_REL} --check-rows: ${slug} is ABSENT -- there is no such skill_profiles row, so ${ROWS[slug].capability} states no market_check contract at all.`);
    } else if (st.state === "absent") {
      console.error(`${SCRIPT_REL} --check-rows: ${slug} (${ROWS[slug].capability}) is ABSENT -- its ${COLUMN} has no line starting with the contract prefix, so the assembled prompt states no market_check shape and the guard's refusal is unanswerable. Write it: node ${SCRIPT_REL} --write-rows --cycle=<uuid> --decision=<uuid>`);
    } else {
      console.error(`${SCRIPT_REL} --check-rows: ${slug} (${ROWS[slug].capability}) DRIFTED -- ${st.count} contract line(s) in ${COLUMN}.\n  live    : ${st.live}\n  rendered: ${line}`);
    }
  }
  process.exit(worst);
}

async function cmdWriteRows() {
  const cycleId = flag("cycle");
  const decision = flag("decision");
  if (!cycleId || !decision) {
    console.error(`${SCRIPT_REL} --write-rows: --cycle=<uuid> and --decision=<uuid> are both required -- every agent-row write owes its own runner_before_images row under one decision handle (ARCHITECTURE.md §19v, rule ${RULE_ID}).`);
    process.exit(2);
  }
  const { base, key } = creds();
  if (!base || !key) {
    console.error(`${SCRIPT_REL} --write-rows: missing SUPABASE_URL / SUPABASE_SERVICE_KEY -- nothing was written, and no gate was asked.`);
    process.exit(2);
  }
  const gate = askGate();
  if (!gate.ok) {
    console.error(`${SCRIPT_REL} --write-rows: REFUSED by rule ${RULE_ID} -- node ${GATE_REL} --ticket=${TICKET} --action=${GATE_ACTION} exited ${gate.status}, and only exit 0 (verdict build) is a licence to edit an active agent's rows. NOTHING was written and no before-image was taken. Never retry this through another path (SES-019): the card the gate files carries the statement that removes it.\n  the gate said: ${gate.said}`);
    process.exit(2);
  }

  const line = render();
  let images = 0;
  try {
    for (const slug of ROW_SLUGS) {
      const existing = await rest(base, key, `skill_profiles?select=*&slug=eq.${slug}&limit=1`);
      const liveRow = Array.isArray(existing) && existing.length ? existing[0] : null;
      if (!liveRow) throw new Error(`${slug} does not exist -- this file RENDERS INTO the two Intent rows the strategy capabilities already assemble from; it never creates one`);

      // The image FIRST, carrying the full row as read: the undo of this PATCH is that row_data.
      await rest(base, key, "runner_before_images", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify([{
          cycle_id: cycleId,
          session_name: null,
          table_name: "skill_profiles",
          pk_value: liveRow.id,
          row_data: liveRow,
          decision_id: decision,
        }]),
      });
      images += 1;

      await rest(base, key, `skill_profiles?id=eq.${liveRow.id}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ [COLUMN]: methodWith(liveRow[COLUMN], line) }),
      });

      // READ BACK and RE-CLASSIFY: a PostgREST write the role could not make answers 2xx and
      // changes nothing on some paths, so the row is re-read rather than assumed.
      const back = await rest(base, key, `skill_profiles?select=slug,${COLUMN}&slug=eq.${slug}&limit=1`);
      const after = rowState(Array.isArray(back) && back.length ? back[0] : null, line);
      if (after.state !== "current") {
        throw new Error(`${slug} read back as "${after.state}" after the write -- decision ${decision} is standing and holds ${images} image(s); reverse it before retrying`);
      }
      console.log(`${SCRIPT_REL} --write-rows: ${slug} (${ROWS[slug].capability}) -- imaged ${liveRow.id}, ${COLUMN} now carries the contract line (${Buffer.byteLength(line, "utf8")} bytes)`);
    }
  } catch (e) {
    console.error(`${SCRIPT_REL} --write-rows: FAILED -- ${e.message}. Decision ${decision} is standing and holds ${images} before-image(s); reverse it (select public.reverse_decision('${decision}','<who>','<why>');) before retrying so the slice keeps one handle.`);
    process.exit(2);
  }
  console.log(`${SCRIPT_REL} --write-rows: done -- ${ROW_SLUGS.length} rows, ${images} before-images under decision ${decision}.`);
  process.exit(0);
}

function main() {
  if (process.argv.includes("--render")) return cmdRender();
  if (process.argv.includes("--check-rows")) return cmdCheckRows();
  if (process.argv.includes("--write-rows")) return cmdWriteRows();
  console.error(`${SCRIPT_REL}: name a mode -- --render | --check-rows | --write-rows --cycle=<uuid> --decision=<uuid>`);
  process.exit(2);
}

// SES-176's contract: importing this module for its exports must never run the CLI.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
