#!/usr/bin/env node
// DeepBench v7.0.1177 | scripts/dev-browser-pass.js | AGT-363 -- the ordered browser route to dev.
//
// THE STEPS LIVE HERE; the runbook (`docs/runbooks/session-setup.md` §1d) carries only the ENTRY.
// One home for the procedure, so a session reading the runbook is never also maintaining it.
//
// WHAT THIS SOLVES. The dev Vercel deployment answers a session's browser with a 302 to
// `vercel.com/sso-api` -- the automation bypass that works as a REQUEST HEADER for an API call does
// nothing for a browser navigation, which carries no headers a script can set. So every visible dev
// path has been proven as an API call plus a local preview and never as one browser flow (`AGT-337`'s
// Creating state and post-save redirect were exactly that hole). The fix is not a header: it is the
// cookie-setting QUERY-PARAMETER form, which Vercel answers by SETTING `_vercel_jwt` on the context.
//
// THE ORDER IS THE WHOLE MECHANISM, and it is two navigations, never one:
//   1. probe the CLEAN path with no bypass at all, redirect unfollowed -- this is the measurement
//      that proves the gate is real (302), and it is taken BEFORE any cookie exists, because once
//      the cookie is set this probe can never fail again in the same context;
//   2. navigate ONCE to the path carrying `?x-vercel-protection-bypass=<secret>` AND
//      `&x-vercel-set-bypass-cookie=true` -- the second parameter is the one that matters; without
//      it the bypass authorises that single request and the next navigation is back to the login;
//   3. re-navigate to the CLEAN path. This is the step a session skips and then misreports: the
//      screen read in step 2 is the screen BEHIND a query string, and asserting on it proves the
//      parameter worked, not that the route serves. Step 3 reads the real route on the cookie alone.
//
// THE SECRET IS READ BY NAME AND NEVER TRAVELS TO DISK OR TO A TERMINAL. It comes from
// `public.runner_secrets` over PostgREST with the service key, is held in one local, and is
// interpolated into exactly one URL string that this file never prints -- every printed line names
// the PATH, never the URL. `--json`'s object carries no URL with a query string for the same reason.
//
// NOT MEASURED IS NOT A PASS (exit 2): a missing `SUPABASE_URL` / `SUPABASE_SERVICE_KEY`, a missing
// secret row, or an unresolvable `playwright` exits 2 and says which, so a cycle can never read an
// absent browser as a green route. Chromium and `playwright` are the CONTAINER's (`/opt/node-tools`)
// and are deliberately NOT in `package.json`; this script never suggests installing them.
//
// `--create-agent` RE-RUNS `AGT-337`'s form-to-deployed-route flow as ONE browser pass and CLEANS UP
// AFTER ITSELF. It fills the one text input, captures the submit button's text IN FLIGHT through an
// in-page observer installed before the click (a poll after the click races the save and loses), waits
// for the SPA to leave `/bench/new`, records the landed pathname, then deletes the five rows it
// created NEWEST-FIRST in `lib/private-agent-create.js`:247-253's own order and RE-READS each target
// to prove 0 rows. A delete that leaves a row exits 1 naming the id -- never a silent residue.
//
// Usage (the secret is read for you; never paste it):
//   SUPABASE_URL=… SUPABASE_SERVICE_KEY=… node scripts/dev-browser-pass.js --path=/bench/new --json
//   … --create-agent        also runs and cleans up the create flow
// Exit 0 pass, 1 a failed assertion, 2 not measured.

import { createRequire } from "module";

const BASE = "https://deepbench-frontend-git-dev-roadmapventures-projects.vercel.app";
const SECRET_NAME = "VERCEL_AUTOMATION_BYPASS_SECRET";
const MIN_ROOT_BYTES = 10000;
const NOT_MEASURED = 2;
const FAILED = 1;

const argv = process.argv.slice(2);
const flag = name => argv.includes(`--${name}`);
const value = (name, dflt) => {
  const hit = argv.find(a => a.startsWith(`--${name}=`));
  return hit === undefined ? dflt : hit.slice(name.length + 3);
};

const asJson = flag("json");
const wantCreate = flag("create-agent");
const routePath = value("path", "/bench/new");

// Progress goes to stderr so that `--json`'s single object owns stdout and stays machine-readable in
// the same run a human is reading. Both halves of QA 2 are therefore visible from one invocation.
const say = line => process.stderr.write(`${line}\n`);
const notMeasured = why => {
  say(`[NOT MEASURED] ${why}`);
  process.exit(NOT_MEASURED);
};
const failed = why => {
  say(`[FAIL] ${why}`);
  process.exit(FAILED);
};

if (!routePath.startsWith("/")) notMeasured(`--path must start with "/" (got a path that does not)`);

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_KEY;
if (!supabaseUrl) notMeasured("SUPABASE_URL is not in the environment");
if (!serviceKey) notMeasured("SUPABASE_SERVICE_KEY is not in the environment -- read it by name from runner_secrets and export it inline");

const rest = (pathAndQuery, init = {}) => fetch(`${supabaseUrl}/rest/v1/${pathAndQuery}`, {
  ...init,
  headers: {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    ...(init.headers || {}),
  },
});

async function readSecret() {
  let res;
  try {
    res = await rest(`runner_secrets?name=eq.${SECRET_NAME}&select=value`);
  } catch (e) {
    notMeasured(`runner_secrets is unreachable from here: ${e.message}`);
  }
  if (!res.ok) notMeasured(`runner_secrets refused the read with HTTP ${res.status}`);
  const rows = await res.json();
  const held = Array.isArray(rows) && rows.length === 1 ? String(rows[0].value || "") : "";
  if (!held) notMeasured(`no usable ${SECRET_NAME} row in public.runner_secrets (rows: ${Array.isArray(rows) ? rows.length : 0})`);
  return held;
}

// TWO RESOLUTION PATHS, AND THE SECOND ONE IS NOT OPTIONAL HERE -- measured, not guessed. The bare
// specifier is tried first because that is what works wherever playwright is a normal dependency.
// In THIS container it is not one: it lives in `/opt/node-tools/node_modules`, reachable only
// through `NODE_PATH`, and ESM bare-specifier resolution DOES NOT READ `NODE_PATH` (CommonJS
// `require` does). So `await import("playwright")` throws `Cannot find package` on the exact
// machine the route was measured on, while `require.resolve("playwright")` returns
// `/opt/node-tools/node_modules/playwright/index.js`. The bridge resolves through CJS and imports
// the resolved FILE url, which ESM does honour; playwright's entry is CJS, so its exports arrive
// under `default` (`mod.chromium` is undefined that way -- also measured). Exit 2 is reached only
// when BOTH paths fail, because a script that reported NOT MEASURED while a working Chromium sat
// one resolution strategy away would retire this ticket's whole premise by accident.
async function loadChromium() {
  let bare;
  try {
    const mod = await import("playwright");
    const chromium = mod.chromium || (mod.default && mod.default.chromium);
    if (chromium) return chromium;
    bare = "resolved but exported no `chromium`";
  } catch (e) {
    bare = e.message.split("\n")[0];
  }
  try {
    const resolved = createRequire(import.meta.url).resolve("playwright");
    const mod = await import(`file://${resolved}`);
    const chromium = (mod.default && mod.default.chromium) || mod.chromium;
    if (chromium) {
      say(`playwright resolved through the CommonJS bridge (${resolved}) -- the bare ESM specifier said: ${bare}`);
      return chromium;
    }
  } catch (e) {
    notMeasured(
      "`playwright` does not resolve here, by bare specifier or through the CommonJS bridge. " +
      "Chromium and playwright are the CONTAINER's (/opt/node-tools/...), deliberately not a repo " +
      "dependency -- run this where the container provides them rather than adding a dependency. " +
      `(bare: ${bare}; bridge: ${e.message.split("\n")[0]})`,
    );
  }
  notMeasured(`\`playwright\` resolved but exposed no chromium launcher (bare: ${bare})`);
}

async function main() {
  const out = {
    ticket: "AGT-363",
    base: BASE,
    path: routePath,
    unbypassed_status: null,
    unbypassed_redirect_host: null,
    bypassed_status: null,
    bypass_cookie: null,
    clean_status: null,
    root_bytes: null,
    create_agent: null,
  };

  const secret = await readSecret();
  const chromium = await loadChromium();

  // 1. The gate, measured before any cookie exists. `redirect: "manual"` is the instrument: a
  //    followed redirect reports 200 from vercel.com and looks like a served route.
  let probe;
  try {
    probe = await fetch(`${BASE}${routePath}`, { redirect: "manual" });
  } catch (e) {
    notMeasured(`the dev deployment is unreachable from here: ${e.message}`);
  }
  out.unbypassed_status = probe.status;
  const location = probe.headers.get("location");
  if (location) {
    try { out.unbypassed_redirect_host = new URL(location, BASE).host; } catch { out.unbypassed_redirect_host = null; }
  }
  say(`unbypassed GET ${routePath} -> ${out.unbypassed_status}${out.unbypassed_redirect_host ? ` (redirect host ${out.unbypassed_redirect_host})` : ""}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  let exitCode = 0;
  const problems = [];

  try {
    // 2. ONE navigation carrying both parameters. Never printed, never stored.
    const bypassUrl = `${BASE}${routePath}?x-vercel-protection-bypass=${secret}&x-vercel-set-bypass-cookie=true`;
    const bypassed = await page.goto(bypassUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    out.bypassed_status = bypassed ? bypassed.status() : null;
    const jwt = (await context.cookies()).find(c => c.name === "_vercel_jwt");
    out.bypass_cookie = jwt ? "_vercel_jwt" : null;
    say(`bypass navigation (query pair, not printed) -> ${out.bypassed_status}; cookie ${out.bypass_cookie || "ABSENT"}`);

    // 3. The real route, on the cookie alone.
    const clean = await page.goto(`${BASE}${routePath}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    out.clean_status = clean ? clean.status() : null;
    out.root_bytes = await page.evaluate(() => {
      const root = document.getElementById("root");
      return root ? root.innerHTML.length : 0;
    });
    say(`clean GET ${routePath} -> ${out.clean_status}; #root ${out.root_bytes} bytes`);

    if (out.unbypassed_status === 200) problems.push("the unbypassed probe returned 200 -- the deployment is not protected, so this script proves nothing about the bypass");
    if (out.bypassed_status !== 200) problems.push(`the bypass navigation returned ${out.bypassed_status}, not 200`);
    if (!out.bypass_cookie) problems.push("the bypass navigation set no `_vercel_jwt` cookie, so step 3 cannot be on the cookie alone");
    if (out.clean_status !== 200) problems.push(`the clean navigation returned ${out.clean_status}, not 200`);
    if (!(out.root_bytes > MIN_ROOT_BYTES)) problems.push(`#root rendered ${out.root_bytes} bytes, under the ${MIN_ROOT_BYTES}-byte bar -- a served shell is not a rendered screen`);

    if (wantCreate && !problems.length) {
      out.create_agent = await createAgentPass(page, routePath, problems);
    }
  } finally {
    await context.close();
    await browser.close();
  }

  if (problems.length) {
    exitCode = FAILED;
    problems.forEach(p => say(`[FAIL] ${p}`));
  }
  out.exit = exitCode;
  process.stdout.write(`${asJson ? JSON.stringify(out, null, 2) : JSON.stringify(out)}\n`);
  if (!asJson) say(exitCode === 0 ? "[PASS] the ordered browser route reached dev" : "[FAIL] see the lines above");
  process.exit(exitCode);
}

// AGT-337's flow, re-run as one browser pass, then undone.
async function createAgentPass(page, routePath, problems) {
  const result = { name: null, interstitial: null, button_in_flight: null, landed_path: null, agent_id: null, cleanup: [] };
  if (routePath !== "/bench/new") {
    problems.push(`--create-agent needs --path=/bench/new (the form's route), not ${routePath}`);
    return result;
  }

  // THE FIRST-VISIT INTERSTITIAL, and finding it is the ticket's own point rather than an obstacle
  // to route around. `src/components/WelcomeSplash.jsx` renders a full-screen panel once per browser
  // session (sessionStorage `db_splash_dismissed`) and it sits OVER this form: the submit button is
  // visible, enabled and stable, and every click bounces off the panel's div. An API call plus a
  // local preview -- how this flow was proven before AGT-363 -- never meets it, because neither
  // opens a fresh browser session against dev. So the pass dismisses it the way a user does, by its
  // own close control, and RECORDS that it was there instead of quietly working around it.
  const closer = page.locator('button[aria-label="Close"]');
  if ((await closer.count()) > 0 && (await closer.first().isVisible())) {
    await closer.first().click();
    await closer.first().waitFor({ state: "hidden", timeout: 15000 }).catch(() => {});
    result.interstitial = "WelcomeSplash dismissed by its close control";
    say(`first-visit interstitial met and dismissed before the form (${result.interstitial})`);
  } else {
    result.interstitial = "none on this load";
  }

  result.name = `AGT-363 browser pass ${new Date().toISOString()}`;
  await page.fill('form input[type="text"]', result.name);

  // Installed BEFORE the click: the in-flight label lives for as long as one save takes, and a poll
  // started after the click races it. The observer records every text the submit button ever shows.
  await page.evaluate(() => {
    window.__agt363Labels = [];
    const read = () => {
      const btn = document.querySelector('form button[type="submit"]');
      if (btn) window.__agt363Labels.push(btn.textContent);
    };
    read();
    new MutationObserver(read).observe(document.body, { subtree: true, childList: true, characterData: true });
  });

  await page.click('form button[type="submit"]');
  try {
    await page.waitForFunction(() => location.pathname !== "/bench/new", null, { timeout: 60000 });
  } catch {
    problems.push("the form never left /bench/new -- the save did not land");
  }

  const labels = await page.evaluate(() => window.__agt363Labels || []);
  result.button_in_flight = labels.includes("Creating…") ? "Creating…" : null;
  result.landed_path = new URL(page.url()).pathname;
  const landed = /^\/bench\/([^/]+)$/.exec(result.landed_path);
  result.agent_id = landed ? landed[1] : null;

  if (!result.button_in_flight) problems.push(`the submit button never read "Creating…" in flight (saw: ${JSON.stringify(labels)}) -- without it the flow was not re-run`);
  if (!result.agent_id || result.agent_id === "new") problems.push(`the landed path ${result.landed_path} does not match ^/bench/<id>$`);
  if (!result.agent_id || result.agent_id === "new") return result;

  const id = encodeURIComponent(result.agent_id);
  // Newest-first, lib/private-agent-create.js:247-253's own order: a child row outlives its parent
  // only if the parent is deleted first, and then nothing names it.
  const targets = [
    { table: "agent_capability_assignments", query: `agent_capability_assignments?agent_id=eq.${id}` },
    { table: "capabilities", query: `capabilities?slug=in.(${encodeURIComponent(`${result.agent_id}-knowledge`)},${encodeURIComponent(`${result.agent_id}-teach`)})` },
    { table: "agent_teams", query: `agent_teams?agent_id=eq.${id}` },
    { table: "agents", query: `agents?id=eq.${id}` },
  ];
  for (const t of targets) {
    const del = await rest(t.query, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    const back = await rest(`${t.query}&select=*`.replace("?&", "?"));
    const rows = back.ok ? (await back.json()).length : null;
    result.cleanup.push({ table: t.table, delete_status: del.status, rows_after: rows });
    if (rows !== 0) problems.push(`cleanup left ${rows === null ? "an unreadable count" : `${rows} row(s)`} in ${t.table} for agent id ${result.agent_id} -- remove it by hand`);
  }
  say(`create pass: in-flight "${result.button_in_flight}", landed ${result.landed_path}, cleanup ${result.cleanup.map(c => `${c.table}=${c.rows_after}`).join(" ")}`);
  return result;
}

main().catch(e => {
  say(`[FAIL] ${e && e.stack ? e.stack : e}`);
  process.exit(FAILED);
});
