// DeepBench v7.0.1174 | tests/regression/_lib/finding-routes.js | AGT-380 -- apply_requirement_verdict() was a writer of
// audit_findings that neither map knew: `victoria` (232 findings), `orchestrator` (4) and `runner-cycle` (7) reached a
// review with no route at all. Migration agt380_writer_registered gives each one a row, so this home reads FIFTEEN.
// DeepBench v7.0.953 | tests/regression/_lib/finding-routes.js | AGT-304 slice 47 -- v7.0.949 (platform-invariants.sql,
// INTAKE-LIFECYCLE-RCA-1103 D6) added the `invariant` row and left this home at eleven; fifteen now, in --prepare's order
// (AGT-380).
// DeepBench v7.0.871 | tests/regression/_lib/finding-routes.js | AGT-494 -- decision ccab94da's note reads in
// past tense and names today's filer; the route rows themselves are unchanged.
// DeepBench v7.0.859 | tests/regression/_lib/finding-routes.js | AGT-484 -- the `agent` row routes to
// the holding list: agent-sourced findings (market-agent.js Jerry, Nathan) land on Dev Mgr Findings
// and only Victoria promotes them (AGT-480). John 2026-10-13, decision ccab94da.
// DeepBench v7.0.819 | tests/regression/_lib/finding-routes.js | AGT-304 slice 11 -- ONE home for the
// rows public.finding_routes holds, in --prepare's order (precedence, source), each by its ticket.
// decision ccab94da-81aa-4b9e-81ba-02cbfb376bb7 (status-0929, John 2026-09-29): every ticket the
// Development Manager filed went to Dev Mgr Findings (capture only); the Governance Architect files now.
export const MANAGER_PROJECT = "dev-mgr-findings";
export const LIVE_ROUTES = [
  { precedence: 10, source: "*", finding_type: "security", project_slug: "security" }, // AGT-132
  { precedence: 20, source: "auditor", finding_type: "*", project_slug: "auditor-findings" }, // 2136ce7c
  { precedence: 30, source: "agent", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-484 (NULL until v7.0.859: AGT-161)
  { precedence: 30, source: "backlog-review", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-159
  { precedence: 30, source: "builder", finding_type: "*", project_slug: MANAGER_PROJECT }, // status-0929
  { precedence: 30, source: "check-routine-prompt", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-134
  { precedence: 30, source: "invariant", finding_type: "*", project_slug: MANAGER_PROJECT }, // v7.0.949 INTAKE-LIFECYCLE-RCA-1103 D6
  { precedence: 30, source: "orchestrator", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-380
  { precedence: 30, source: "researcher", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-138
  { precedence: 30, source: "runner", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-134
  { precedence: 30, source: "runner-cycle", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-380
  { precedence: 30, source: "session", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-264
  { precedence: 30, source: "staff-watch", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-132
  { precedence: 30, source: "ticket-owner", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-132
  { precedence: 30, source: "victoria", finding_type: "*", project_slug: MANAGER_PROJECT }, // AGT-380
];
