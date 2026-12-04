#!/usr/bin/env node
// DeepBench v7.0.1158 | scripts/boot-gate.js | AGT-740 -- THE CHAINED CONTINUATION NAMES ITSELF TO
// THE PRE-BOOT GATE, so the row it just opened stops being counted as somebody else's lane.
//
// THE DEFECT, measured over PostgREST 2026-12-04 with this cycle's row live and `max_lanes` 1:
// `public.runner_should_boot()` takes no arguments and leaves the asker out of its lane count only
// when the `x-deepbench-cycle` request header names it (migration `agt570_own_row_exemption`). A
// chained continuation re-enters the runbook and asks the gate as BARE SQL, which carries no
// header -- so the gate counts the continuation's own freshly-inserted row as a peer and answers
// `lanes_full` about the cycle that is asking. 8 of the 30 chained continuations since that
// migration were refused that way: 4 with a real peer open, and 4 with nothing open but their own
// row. Same read, header attached: own id -> `pickable`, `live_lanes` 0; a stranger id ->
// `lanes_full`, `live_lanes` 1.
//
// WHY A SCRIPT AND NOT A `run-project.js` FLAG (harvest D2): the chain's pre-boot read happens
// BEFORE the driver is entered -- it is the gate that decides whether to enter at all -- so the
// one call has to be reachable on its own. It borrows `bootHeaders()` from the driver rather than
// restating the header name: one home for the header the migration reads (AGT-570).
//
// EXIT CODES ARE THE CONTRACT, and the runbook's `continue` step 3 rests on all three:
//   0 -- `should_boot` true: open the cycle and run the runbook as a fresh cycle.
//   1 -- `should_boot` false: close the row `did_not_run` with the printed line as the reason.
//   2 -- CANNOT TELL (bad args, credentials unset, transport, non-200, an unreadable row). Also a
//        stop: "any exit but 0 closes it `did_not_run` with that line". A gate that cannot answer
//        must never read as a green, because the next thing that happens is a build.
//
// READ-ONLY AND ONE CALL. It writes nothing -- no row, no file -- and makes exactly ONE request,
// never a retry: a retrying pre-boot gate would itself be the extra lane traffic it is measuring.
// The service key never reaches the printed line.

import path from "path";
import { fileURLToPath } from "url";
import { bootHeaders } from "./run-project.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Pure -- the guard drives this directly, both directions.
export function parseArgs(argv) {
  const hit = (argv || []).find(a => String(a).startsWith("--cycle-id="));
  const cycleId = hit === undefined ? undefined : String(hit).slice("--cycle-id=".length);
  if (!cycleId) return { error: "--cycle-id=<uuid> is required -- a gate read with no cycle is the anonymous SQL read this script replaces" };
  if (!UUID.test(cycleId)) return { error: `--cycle-id=${cycleId} is not a uuid` };
  return { cycleId };
}

// The key is scrubbed from anything printed. The url carries no key, and PostgREST does not echo
// one back, but "it does not today" is not a reason to let a secret reach stdout at all.
function scrub(text, key) {
  const s = String(text ?? "");
  return key ? s.split(key).join("<key>") : s;
}

export async function bootGate(argv, env = process.env, doFetch = fetch) {
  const cannot = why => ({ code: 2, line: `boot-gate: cannot tell -- ${why}` });

  const args = parseArgs(argv);
  if (args.error) return cannot(args.error);

  const base = env.SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_KEY;
  const missing = [!base && "SUPABASE_URL", !key && "SUPABASE_SERVICE_KEY"].filter(Boolean).join(", ");
  if (missing) return cannot(`${missing} unset -- no request was made`);

  let res, text;
  try {
    res = await doFetch(`${String(base).replace(/\/+$/, "")}/rest/v1/rpc/runner_should_boot`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...bootHeaders(args.cycleId),
      },
      body: "{}",
    });
    text = await res.text();
  } catch (e) {
    return cannot(scrub(`the gate read threw -- ${e.message}`, key));
  }

  if (res.status !== 200) return cannot(scrub(`HTTP ${res.status} ${String(text).slice(0, 300)}`, key));

  let parsed;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch (e) {
    return cannot(scrub(`HTTP 200 whose body is not json -- ${e.message}`, key));
  }
  const row = Array.isArray(parsed) ? parsed[0] : parsed;
  if (!row || typeof row.should_boot !== "boolean") {
    return cannot(scrub(`HTTP 200 carrying no should_boot -- ${JSON.stringify(parsed).slice(0, 300)}`, key));
  }

  const line = JSON.stringify({ should_boot: row.should_boot, reason: row.reason, detail: row.detail });
  return { code: row.should_boot ? 0 : 1, line: scrub(line, key) };
}

// The CLI fires ONLY when this file is the process entry point, so the guard's imports of the two
// pure halves above run nothing. Windows argv[1] and import.meta.url can disagree on drive-letter
// case, hence the lowercased compare (the same form scripts/run-project.js uses).
if (process.argv[1]
    && path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()) {
  const { code, line } = await bootGate(process.argv.slice(2));
  console.log(line);
  process.exit(code);
}
