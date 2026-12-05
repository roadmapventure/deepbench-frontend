// DeepBench v7.0.1174 | tests/regression/agt-380-writer-registered.test.mjs | AGT-380 -- A WRITER OF
// audit_findings IS REGISTERED IN BOTH MAPS, AND NOTHING ON THE BOARD IS UNROUTABLE.
//
// THE DEFECT, measured live 2026-12-05 before the change. apply_requirement_verdict() became a writer
// of audit_findings without being added to either map AGT-239 built: public.finding_family('victoria')
// answered `other`, so every not-needed verdict row landed family `other` / check_slug NULL, and
// public.finding_routes held TWELVE rows with none for `victoria` (232 findings), `orchestrator` (4) or
// `runner-cycle` (7) -- those findings reach a review with no route at all, and routeGroup() RAISEs
// `unmapped source` the moment a group tries to file one.
//
// THE CHANGE. Migration `agt380_writer_registered` (down captured FIRST over
// public.apply_requirement_verdict(uuid, text, jsonb), classification `auto-downable`) names
// family `paperwork` and check_slug `requirement-citation-refused` in the writer's own INSERT, and
// appends the three missing finding_routes rows -- precedence 30, finding_type `*`, project_slug
// `dev-mgr-findings`, the shape every source with no standing home already takes. Routing is data
// (ARCHITECTURE.md §19b, pattern:2), and a value the writer already knows is the writer's to state
// rather than a pattern map's to guess (pattern:10). The writer's own family/check_slug pair is
// asserted by tests/regression/agt-280-requirement-check.test.mjs, on the run that writes the row.
//
// ARMS, both LIVE and READ-ONLY (declared not-run without credentials). NOTHING HERE WRITES A ROW
// (pattern:76) -- both arms are GETs over the live tables, and arm B reads the board as it stands.
//   A  THE THREE ROWS. Each of `victoria`, `orchestrator` and `runner-cycle` matches exactly ONE live
//      finding_routes row, and that row routes to `dev-mgr-findings`. Pre-change each matched ZERO,
//      which is the whole ticket. The match is routesFor()/sourceOf() -- scripts/audit-review.js's own
//      functions, the mirror of public.finding_group_epic()'s join -- so this arm asks the question
//      the REVIEW asks, not a looser one of its own (pattern:14).
//   B  THE BOARD IS WHOLE. No audit_findings row that is still standing (status open or carried) has a
//      source that LIVE_ROUTES does not map. 0 today. This is the arm that keeps the fix honest for a
//      writer nobody has registered YET: a new source appearing on the board with no route row fails
//      here by name, instead of surfacing as a review that stopped (AGT-424's wall).
//
// B grades the live board rather than this change alone, which is the deliberate exception to
// pattern:162 the ticket's own words ask for -- "a writer with no family pattern and no route row
// fails its own migration's check, rather than filing into the 'other' pile and stopping a review."
// It is the standing check that sentence names, so a failure here is a REAL unregistered writer, and
// its message says which source and which findings.

import assert from "node:assert/strict";
import { selfRun, notRun } from "./_lib/self-run.js";
import { LIVE_ROUTES, MANAGER_PROJECT } from "./_lib/finding-routes.js";
import { routesFor, sourceOf } from "../../scripts/audit-review.js";

// The three sources the migration registered, in LIVE_ROUTES's order.
const REGISTERED = ["orchestrator", "runner-cycle", "victoria"];

async function req(url, key, q) {
  const res = await fetch(`${url}/rest/v1/${q}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  });
  const text = await res.text().catch(() => "");
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* not json */ }
  return { ok: res.ok, status: res.status, text, json };
}
const describe = r => `HTTP ${r.status} ${r.text.slice(0, 260)}`;

async function run() {
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY ?? "";

  const failures = [];
  const arm = async (name, fn) => {
    try { await fn(); console.log(`    [arm ${name}] ok`); }
    catch (e) { failures.push(`[arm ${name}] FAIL -- ${e.message}`); console.log(`    [arm ${name}] FAIL -- ${e.message}`); }
  };

  if (!url || !key) {
    notRun("AGT-380 arms A and B",
      "SUPABASE_URL / SUPABASE_SERVICE_KEY absent -- the three registered route rows and the " +
      "standing board's routability are both unverified here. Run with node " +
      "--env-file-if-exists=.env.local tests/regression/agt-380-writer-registered.test.mjs");
    return;
  }

  // ---- A. THE THREE ROWS, LIVE AND READ-ONLY ------------------------------------------------------
  await arm("A the three registered routes", async () => {
    const r = await req(url, key, "finding_routes?select=precedence,source,finding_type,project_slug&order=precedence,source");
    assert.ok(r.ok, describe(r));
    const rows = r.json ?? [];

    for (const src of REGISTERED) {
      // The question the review asks: routesFor() on a finding from this source, through the live rows.
      const matched = routesFor({ source: src, finding_type: "defect" }, rows);
      const own = matched.filter(x => x.source === src);
      assert.equal(own.length, 1,
        `source \`${src}\` must match exactly ONE live finding_routes row of its own -- zero is the ` +
        `pre-AGT-380 state that stopped the review, two is a duplicate registration; got ${JSON.stringify(own)}`);
      assert.equal(own[0].project_slug, MANAGER_PROJECT,
        `\`${src}\` files under the manager's capture list (${MANAGER_PROJECT}); NULL would hand the ` +
        `project pick back to the review, which is what AGT-484 closed`);
      assert.equal(own[0].precedence, 30, `\`${src}\` takes the no-standing-home precedence, not a rank of its own`);
      assert.equal(own[0].finding_type, "*", `\`${src}\` routes every finding_type, as every source row does`);
      // And sourceOf() -- the same first-segment read public.finding_group_epic() makes -- reaches it
      // from a real found_by, not just from a bare source string.
      assert.equal(sourceOf(`${src}:some-id`), src,
        `sourceOf() must read \`${src}\` out of a found_by, or the live row can never be matched`);
      assert.equal(routesFor({ found_by: `${src}:some-id`, finding_type: "defect" }, rows).filter(x => x.source === src).length, 1,
        `a found_by of \`${src}:<id>\` must reach \`${src}\`'s own row too`);
    }

    // The pinned home and the live table agree, field for field -- the file and the database cannot
    // drift apart silently (the same control agt-134 and agt-484 keep).
    assert.deepEqual(rows, LIVE_ROUTES,
      "the live finding_routes rows must equal _lib/finding-routes.js's pinned home, in --prepare's order");
    assert.equal(rows.length, 15, `fifteen routing rows after AGT-380 (twelve before); got ${rows.length}`);
  });

  // ---- B. NOTHING STANDING IS UNROUTABLE ----------------------------------------------------------
  await arm("B the standing board is routable", async () => {
    const f = await req(url, key, "audit_findings?select=id,found_by,finding_type,status&status=in.(open,carried)");
    assert.ok(f.ok, describe(f));
    const standing = f.json ?? [];

    const unroutable = standing.filter(w => routesFor(w, LIVE_ROUTES).length === 0);
    const bySource = {};
    for (const w of unroutable) {
      const src = w.source ?? sourceOf(w.found_by) ?? "(none)";
      (bySource[src] ??= []).push(w.id);
    }
    assert.deepEqual(unroutable, [],
      `every standing finding must have a route row, or its group cannot file and the review stops ` +
      `(AGT-424). Unroutable sources on the board: ${JSON.stringify(bySource)}. Register the writer ` +
      `in public.finding_routes and in _lib/finding-routes.js -- that is AGT-380's whole rule`);
    console.log(`    [arm B] ${standing.length} standing finding(s), 0 unroutable`);
  });

  if (failures.length) throw new Error(`${failures.length} arm(s) failed:\n    ${failures.join("\n    ")}`);
}

selfRun(import.meta.url, run);
export default run;
