// DeepBench v7.0.1173 | tests/regression/agt-380-writer-registered.test.mjs | AGT-380 -- THE FINDINGS
// WRITER IS ON THE MAP, AND THE MAP COVERS EVERY OPEN FINDING.
//
// THE DEFECT, measured live 2026-12-05 on the unchanged tree and database (kickoff v7.0.1173-AGT-380
// section 2). `public.finding_routes` held 12 rows, PK (source, finding_type), and carried NO row for
// `victoria`, `orchestrator` or `runner-cycle` -- three sources that all file findings:
// `found_by='victoria'` alone reads 232 `audit_findings` rows (224 of them family `other`, all 232
// `check_slug` NULL) and `runner-cycle` filed again on the morning of this ship. `finding_group_epic()`
// RAISEs on a group holding a finding whose source has no route row, which stops the whole Development
// Manager review -- so with 0 of those rows currently `open`/`carried` the stop was LATENT, not absent,
// and AGT-424's own refusal text names AGT-380 as the open ticket for it.
//
// ARMS. Both are LIVE and READ-ONLY (nothing here writes a row -- pattern:76), and both sit behind the
// credential guard, which declares them rather than passing vacuously.
//   A  THE THREE ROUTE ROWS. Each of `victoria`, `orchestrator` and `runner-cycle` matches EXACTLY ONE
//      live `finding_routes` row, precedence 30 / finding_type `*` / project_slug `dev-mgr-findings`
//      (the holding list, where only Victoria promotes -- AGT-480), and each live row is deepEqual to
//      the row `_lib/finding-routes.js` pins, field for field, so the file and the table cannot drift
//      apart silently. Pre-change: 0 rows for all three.
//   B  THE COVERAGE RULE, through the SAME filter the reviewer asks -- `routesFor()`/`sourceOf()` from
//      scripts/audit-review.js, never a second copy of a route match (pattern:14). B1 is the
//      DISCRIMINATOR: each of the three sources now resolves to exactly one route, which is what makes
//      an open finding from it ticketable; on the unchanged tree each resolved to zero. B2 is the
//      STANDING SENTINEL: no live `open`/`carried` finding has a source `LIVE_ROUTES` cannot map.
//      B2 PASSES BOTH SIDES OF THIS SHIP and is labelled as such rather than counted as the ticket's
//      proof -- measured at this ship, the board holds 28 open/carried rows and 0 of them is
//      unroutable against the 12 pinned routes OR the 15, which is exactly why the stop AGT-380
//      closes was latent. B2 earns its keep the first day one of the three files an open row.
//
// NOT ASSERTED HERE, and named rather than skipped (pattern:77): 78 `audit_findings` rows over 24
// sources stay unroutable because their `found_by` is free text no row can map -- that gate belongs on
// `audit_findings.found_by` and is its own ticket, not this one's residue.

import assert from "node:assert/strict";
import { selfRun, notRun } from "./_lib/self-run.js";
import { LIVE_ROUTES, MANAGER_PROJECT } from "./_lib/finding-routes.js";
import { routesFor, sourceOf } from "../../scripts/audit-review.js";

// The three sources this ticket registers, in the order _lib/finding-routes.js pins them.
const NEW_SOURCES = ["orchestrator", "runner-cycle", "victoria"];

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
      "SUPABASE_URL / SUPABASE_SERVICE_KEY absent -- the three live finding_routes rows and the " +
      "open/carried coverage sweep are both unverified here. Run with node " +
      "--env-file-if-exists=.env.local tests/regression/agt-380-writer-registered.test.mjs");
    return;
  }

  // ---- A. the three route rows, live and pinned ---------------------------------------------------
  await arm("A live route rows", async () => {
    const r = await req(url, key,
      `finding_routes?source=in.(${NEW_SOURCES.join(",")})&select=precedence,source,finding_type,project_slug&order=precedence,source`);
    assert.ok(r.ok, describe(r));
    assert.equal(r.json.length, 3,
      `exactly three live route rows for ${NEW_SOURCES.join(", ")} -- one each, and AGT-380 is the ` +
      `ticket that filed them; got ${r.text}`);
    for (const src of NEW_SOURCES) {
      const live = (r.json ?? []).filter(x => x.source === src);
      assert.equal(live.length, 1, `exactly one live \`${src}\` route row; got ${live.length}`);
      assert.equal(live[0].finding_type, "*", `the \`${src}\` row routes every finding_type`);
      assert.equal(live[0].precedence, 30, `the \`${src}\` row sits at precedence 30 -- it does not outrank the security route`);
      assert.equal(live[0].project_slug, MANAGER_PROJECT,
        `the \`${src}\` row routes to the holding list (${MANAGER_PROJECT}), where only Victoria promotes (AGT-480)`);
      const pinned = LIVE_ROUTES.find(x => x.source === src);
      assert.ok(pinned, `_lib/finding-routes.js must pin a \`${src}\` row -- the one home for these rows`);
      assert.deepEqual(live[0], pinned,
        `the live \`${src}\` row must equal the pinned row field for field, or the file and the table have drifted`);
    }
  });

  // ---- B. the coverage rule, through the reviewer's own filter ------------------------------------
  await arm("B coverage", async () => {
    // B1, THE DISCRIMINATOR: the three sources are routable now. Each returned zero before this ship,
    // which is precisely what made an open finding from one of them unticketable.
    for (const src of NEW_SOURCES) {
      const hits = routesFor({ source: src, finding_type: "defect" }, LIVE_ROUTES);
      assert.equal(hits.length, 1,
        `routesFor() must resolve source \`${src}\` to exactly one route; got ${JSON.stringify(hits)}`);
      assert.equal(hits[0].project_slug, MANAGER_PROJECT, `and to the holding list`);
      // The same answer through sourceOf(), which is the shape a real row arrives in: found_by is the
      // whole writer id and the SOURCE is its first segment (split_part(found_by, ':', 1)).
      assert.equal(sourceOf(`${src}:agt-380-guard`), src,
        `sourceOf() must read \`${src}\` out of a prefixed found_by -- that is the value the route keys on`);
      assert.equal(routesFor({ found_by: `${src}:agt-380-guard`, finding_type: "proposal" }, LIVE_ROUTES).length, 1,
        `a prefixed \`${src}\` found_by must route too`);
    }

    // B2, THE STANDING SENTINEL (weak today by construction -- see the header). Every open or carried
    // finding on the board must have a source LIVE_ROUTES can map, or the next review stops on it.
    const f = await req(url, key,
      "audit_findings?status=in.(open,carried)&select=id,found_by,finding_type&order=created_at,id&limit=10000");
    assert.ok(f.ok, describe(f));
    const rows = f.json ?? [];
    const unroutable = rows.filter(x => routesFor(x, LIVE_ROUTES).length === 0);
    assert.deepEqual(unroutable.map(x => ({ id: x.id, source: sourceOf(x.found_by), finding_type: x.finding_type })), [],
      "every open/carried finding's source must map to a finding_routes row -- an unmapped one RAISEs " +
      "in finding_group_epic() and stops the whole review");
    console.log(`    [AGT-380 coverage] ${rows.length} open/carried finding(s), ${unroutable.length} unroutable, ` +
      `${LIVE_ROUTES.length} pinned routes` +
      (rows.length === 0 ? " -- B2 asserted over an EMPTY board, so it is a sentinel, not today's proof" : ""));
  });

  if (failures.length) throw new Error(`${failures.length} arm(s) failed:\n    ${failures.join("\n    ")}`);
}

selfRun(import.meta.url, run);
export default run;
