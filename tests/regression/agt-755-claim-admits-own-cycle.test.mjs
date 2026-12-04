// DeepBench v7.0.1160 | tests/regression/agt-755-claim-admits-own-cycle.test.mjs | AGT-755 -- the
// driver's pass-two claim admits the row the CALLING CYCLE already holds, and still refuses a peer's.
//
// WHAT THIS PINS, and why it is the claim itself and not stateDrift. Rule B40 makes a session claim
// its ticket AT PICK TIME, and docs/runbooks/runner-cycle.md:1986 (AGT-183) rules that an assignment
// whose pick THIS `--cycle-id` already holds is acted on as the stored pick -- the driver says so
// itself, `pick_source=own-claim`. `claimQueryFor()` honoured neither: its `or=(...)` group admitted
// an UNHELD row or an EXPIRED one and nothing else, so the own-claim case matched 0 rows, and
// `claimOutcome()` read 0 rows as "a live peer holds this ticket" -- the peer being the asking cycle.
// Pass two exited 2 and the manager's whole paid turn was discarded. Three live cycles lost theirs in
// one window (88eeb7c0 on AGT-672, 5584159a on AGT-571, b619954b); five `runner_cycles` rows carry the
// refusal phrase. The mandated claim was what made pass two unpassable.
//
// BOTH DIRECTIONS IN ONE RUN, which is the ticket's own requirement. Admitting the caller's row is
// trivially satisfiable by deleting the fence, so every arm below is paired with the thing that must
// STILL refuse: a peer's 30-second-old claim, and John's `STOPPED-BY-JOHN` sentinel at any age
// (AGT-482's fence, which this limb must not reopen). Arm C drives the SHIPPED query as a real PATCH
// -- the claim, not a description of it -- so reverting T1 turns it red rather than leaving it green
// on a string comparison.
//
// NO REAL TICKET IS EVER TOUCHED (pattern:76, and the one rule the live arms of this suite must never
// break): arm C stands up two fixture rows under a timestamped tag, asserts the board holds no row by
// those ids BEFORE inserting -- so the cleanup cannot delete somebody's ticket -- and deletes them in
// a `finally`, asserting they are gone. `epic_id` and `queue` stay unset, which keeps the fixtures out
// of project_progress, project_blockers and the standings entirely; `tier: "later"` is what lets
// `type` stay NULL under ck_backlog_type_when_promoted.

import assert from "assert";
import { selfRun, notRun } from "./_lib/self-run.js";
import { CLAIM_TTL_HOURS, STOP_CLAIM_PREFIX, claimQueryFor, claimOutcome } from "../../scripts/run-project.js";

const SELF = "tests/regression/agt-755-claim-admits-own-cycle.test.mjs";
// The cycle whose own claim AGT-755 was measured on. A fixed uuid, not a live read: the arms below
// are about the SHAPE of the admission, and a cycle id read from the board would make them depend on
// which cycle happens to be running (pattern:162 -- a check grades the change, never the live world).
const U = "4d260cc0-42ea-472e-99d9-24e8d48382e8";

async function run() {
  const results = [];
  const iso = new Date(Date.now() - CLAIM_TTL_HOURS * 3600e3).toISOString();

  // --- A (pure): no owner, a blank owner and a STOPPED owner all build TODAY'S STRING ----------
  // The third parameter is last and defaulted, so every two-argument caller in the suite -- agt-68
  // at :652, agt-482 at :217 -- must get the pre-AGT-755 string byte for byte. And the sentinel must
  // contribute NO limb: an own-row exemption that accepted `STOPPED-BY-JOHN-<date>` as an "owner"
  // would hand back the 18-day-old stops AGT-482 shipped to fence off.
  const two = claimQueryFor("T-1", iso);
  assert.strictEqual(claimQueryFor("T-1", iso, ""), two,
    "a blank owner must build the two-argument string byte-identically -- any difference re-pins "
    + `every existing caller of the two-argument form. got: ${claimQueryFor("T-1", iso, "")}`);
  assert.strictEqual(claimQueryFor("T-1", iso, STOP_CLAIM_PREFIX + "-2026-09-29"), two,
    `a ${STOP_CLAIM_PREFIX}-prefixed owner must contribute NO limb: an own-row exemption that took `
    + "the sentinel as an owner would free John's stop, which is exactly the hole AGT-482 closed. "
    + `got: ${claimQueryFor("T-1", iso, STOP_CLAIM_PREFIX + "-2026-09-29")}`);
  for (const [label, q] of [["no third argument", two], ["a blank owner", claimQueryFor("T-1", iso, "")],
    ["a STOPPED owner", claimQueryFor("T-1", iso, STOP_CLAIM_PREFIX + "-2026-09-29")]]) {
    assert.ok(!q.includes("claimed_by.eq."),
      `with ${label} the claim must carry no own-row limb at all -- a limb built from an empty or `
      + `stopped owner is a filter nobody can read. got: ${q}`);
  }
  results.push("no-owner-blank-owner-and-a-stopped-owner-all-build-the-pre-agt-755-string");

  // --- B (pure): a real owner adds ONE limb, INSIDE the or-group, after the stop ---------------
  // Position is the whole fix, not decoration. Outside the `or=(...)` group the limb would be AND-ed
  // with it and admit nothing; before the `and(...)` group it would still be correct but the pin
  // below is what stops a later edit from quietly moving it out of the group.
  const q = claimQueryFor("T-1", iso, U);
  const limb = ",claimed_by.eq." + U + ")";
  assert.strictEqual(q.split(limb).length - 1, 1,
    `the owner limb must appear exactly once and close the or-group: expected ${limb} in ${q}`);
  assert.ok(q.startsWith("backlog_items?backlog_id=eq.T-1"),
    `the claim's identity filter must be untouched -- claimOutcome() refuses a multi-row claim for `
    + `exactly this reason. got: ${q}`);
  assert.ok(q.includes("status=neq.done"), `a done ticket is still not claimable: ${q}`);
  assert.ok(q.includes("or=(claimed_by.is.null"),
    `rule B40's unheld-row limb must still open the group: ${q}`);
  assert.ok(q.includes("and(claimed_at.lt." + encodeURIComponent(iso) + ",claimed_by.not.like." + STOP_CLAIM_PREFIX + "*)"),
    "AGT-482's whole AND-ed group -- the 6h age test AND the stop -- must survive the new limb "
    + `intact; OR-ing the stop apart from the age frees every stop. got: ${q}`);
  assert.ok(q.indexOf("claimed_by.eq.") > q.indexOf("claimed_by.not.like."),
    `the owner limb must sit AFTER the and(...) group's closing paren, inside the or-group: ${q}`);
  results.push("a-real-owner-adds-one-own-row-limb-inside-the-or-group-after-the-stop");

  // --- C (live): the SHIPPED claim, as a PATCH, on fixture rows --------------------------------
  const base = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY ?? "";
  if (!base || !key) {
    notRun("arm C -- the shipped claim PATCHing a row the calling cycle holds, and refusing a peer's",
      "SUPABASE_URL / SUPABASE_SERVICE_KEY absent -- the admission is the DATABASE applying the "
      + "filter, and asserting the query string alone cannot prove PostgREST reads it that way. "
      + `Run: node --env-file-if-exists=.env.local ${SELF}`);
    return results;
  }

  const hdr = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const rest = async (qs, init = {}) => {
    const r = await fetch(`${base}/rest/v1/${qs}`, { ...init, headers: { ...hdr, ...(init.headers || {}) } });
    if (!r.ok) assert.fail(`${init.method ?? "GET"} ${qs} -> HTTP ${r.status}: ${await r.text().catch(() => "")}`);
    const body = await r.text();
    return body ? JSON.parse(body) : [];
  };

  const tag = `AGT755FIX-${Date.now().toString(36).toUpperCase()}`;
  const mineId = `${tag}-MINE`;
  const peerId = `${tag}-PEER`;
  const both = `backlog_items?backlog_id=in.(${mineId},${peerId})`;
  // BEFORE-IMAGE, first and unconditionally: the `finally` below DELETEs these two ids, so if the
  // board already held a row by either name this arm would destroy a real ticket.
  const before = await rest(`${both}&select=backlog_id`);
  assert.deepStrictEqual(before, [],
    `fixture ids ${mineId} / ${peerId} must not already exist on the board -- the cleanup deletes `
    + `them by id. got: ${JSON.stringify(before)}`);

  let inserted = false;
  try {
    const heldAt = new Date(Date.now() - 30_000).toISOString();
    // ONE POST of both rows. The key sets are IDENTICAL on purpose: PostgREST refuses a bulk insert
    // whose objects differ ("All object keys must match"). Both claims are 30 seconds old, so both
    // are well INSIDE the 6h window -- age frees neither, and only the owner limb can admit either.
    await rest("backlog_items", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify([
        { backlog_id: mineId, tier: "later", title: "AGT-755 regression fixture", status: "open",
          source_file: SELF, row_ordinal: 0, claimed_by: U, claimed_at: heldAt },
        { backlog_id: peerId, tier: "later", title: "AGT-755 regression fixture", status: "open",
          source_file: SELF, row_ordinal: 1, claimed_by: "a-live-peer", claimed_at: heldAt },
      ]),
    });
    inserted = true;

    const patch = id => rest(claimQueryFor(id, iso, U), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ claimed_by: U, claimed_at: new Date().toISOString() }),
    });

    // (1) MY OWN ROW IS ADMITTED. This is the arm that goes red the moment T1 is reverted: without
    // the owner limb the PATCH matches 0 rows and claimOutcome() calls this cycle its own live peer.
    const mineOutcome = claimOutcome(await patch(mineId));
    assert.strictEqual(mineOutcome.ok, true,
      `the SHIPPED claim must admit a row THIS cycle already holds inside the 6h window -- that is `
      + `runner-cycle.md:1986's own ruling (pick_source=own-claim), and refusing it is what discarded `
      + `three managers' turns. got: ${mineOutcome.reason}`);
    assert.strictEqual(mineOutcome.holder, U,
      `the re-asserted claim must still name this cycle (got ${JSON.stringify(mineOutcome.holder)}) -- `
      + "register B42 re-asserts claimed_by = '<your cycle id>' before every irreversible act.");

    // (2) A PEER'S IS STILL REFUSED, with the same sentence, for the same reason. Deleting the fence
    // rather than exempting the caller passes (1) and fails here.
    const peerOutcome = claimOutcome(await patch(peerId));
    assert.strictEqual(peerOutcome.ok, false,
      "the SHIPPED claim must still return 0 rows for a ticket a live peer claimed 30 seconds ago -- "
      + "rule B40's whole point, and the race that had cycles e36d4379 and 4da5a7bd both build ADM-1");
    assert.match(String(peerOutcome.reason), /live peer holds this ticket/,
      `the refusal must still be rule B40's own sentence (got ${JSON.stringify(peerOutcome.reason)}) -- `
      + "the ticket requires the SAME reason, so a reader cannot tell a widened filter from a fixed one.");
    // The refusal must be because the PEER STILL HOLDS IT, not because the row vanished or was
    // overwritten: a PATCH that matched nothing and a PATCH that stole the row both return no error.
    const peerRow = (await rest(`backlog_items?backlog_id=eq.${peerId}&select=claimed_by`))[0];
    assert.strictEqual(peerRow.claimed_by, "a-live-peer",
      `the refused claim must have left the peer's claim untouched, got ${JSON.stringify(peerRow.claimed_by)} `
      + "-- an owner limb that matched on the ASKER's id while PATCHing the peer's row would read as a "
      + "clean refusal here and have already overwritten it.");

    console.log(`         AGT-755 arm C, live: the shipped claim admitted ${mineId} (held by this `
      + `cycle, 30s old) and refused ${peerId} (held by a-live-peer, 30s old), whose claim is intact.`);
    results.push("the-shipped-claim-admits-the-callers-own-row-and-still-refuses-a-live-peers");
  } finally {
    if (inserted) {
      await rest(both, { method: "DELETE", headers: { Prefer: "return=minimal" } })
        .catch(e => console.log(`  [AGT-755] WARNING: fixture cleanup failed (${e.message}); delete ${mineId} and ${peerId} by hand`));
      const after = await rest(`${both}&select=backlog_id`).catch(() => []);
      assert.deepStrictEqual(after, [],
        `the fixture rows must be gone -- a regression run leaves the board as it found it. got: ${JSON.stringify(after)}`);
    }
  }

  return results;
}

selfRun(import.meta.url, run);
export default run;
