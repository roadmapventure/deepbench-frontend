// DeepBench v7.0.1151 | tests/regression/_lib/grant-probe.js | AGT-612 -- a browser-key denial read from the grant itself, with the service key.
//
// public.function_role_grants(p_name) (migration agt612_function_role_grants, mirror
// docs/design/agt-612-function-role-grants.sql) answers one row per overload of public.<p_name>:
// { signature, anon, authenticated, service_role } -- has_function_privilege(), the privilege
// Postgres enforces on every call. A runner container holds the service key and never the public
// key, so an arm that could only probe the denial over HTTP declared itself not-run on every
// unattended cycle; this reads the same fact with the key that is there.
//
// A LIVE READ OF THE REAL GRANT, never a recreation (docs/STANDARDS.md, "A NOT RUN declaration beats
// a recreation"): grant anon EXECUTE tomorrow and the row reads true. It does NOT exercise the
// gateway's mapping of the public key to role anon -- a test that holds VITE_SUPABASE_ANON_KEY keeps
// its HTTP probe beside this one.

/**
 * Every reason `rows` do NOT prove "closed to both browser roles, open to the service role".
 * [] = proven. Only a literal false is a denial and only a literal true is a grant, so a missing
 * key, a null or a non-list answer can never read as a pass; zero rows means the function is not there.
 */
export function grantProblems(rows, name) {
  if (!Array.isArray(rows)) return [`function_role_grants('${name}') did not answer a list`];
  if (rows.length === 0) return [`public.${name} has zero overloads -- a function that is not there is never a pass`];
  const out = [];
  for (const r of rows) {
    const row = r && typeof r === "object" ? r : {};
    const sig = typeof row.signature === "string" && row.signature ? row.signature : `public.${name}`;
    if (row.anon !== false) out.push(`${sig}: anon is not denied EXECUTE (read ${JSON.stringify(row.anon)})`);
    if (row.authenticated !== false) out.push(`${sig}: authenticated is not denied EXECUTE (read ${JSON.stringify(row.authenticated)})`);
    if (row.service_role !== true) out.push(`${sig}: service_role holds no EXECUTE (read ${JSON.stringify(row.service_role)}) -- a function closed to everyone proves nothing about the gate`);
  }
  return out;
}

/** One read-only rpc with the service key. Throws on a non-2xx: a 404 is the pre-migration red. */
export async function readGrants(url, key, name) {
  const res = await fetch(`${String(url).replace(/\/+$/, "")}/rest/v1/rpc/function_role_grants`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_name: name }),
  });
  if (!res.ok) {
    throw new Error(`rpc/function_role_grants returned HTTP ${res.status} -- a 404 means migration agt612_function_role_grants is not applied: ${(await res.text()).slice(0, 200)}`);
  }
  return res.json();
}
