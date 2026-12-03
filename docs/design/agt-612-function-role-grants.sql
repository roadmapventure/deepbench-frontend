-- DeepBench v7.0.1151 | docs/design/agt-612-function-role-grants.sql | AGT-612 -- one read-only home for "which roles may EXECUTE public.<name>", so a test proves a browser-key denial with the service key the runner already holds.
--
-- THE MIRROR of migration `agt612_function_role_grants`. Everything below the VERBATIM marker is
-- the migration as designed (kickoff docs/kickoffs/v7.0.1151-AGT-612-anon-denial-read-from-the-grant.md).
--
-- WHY. A runner container holds SUPABASE_SERVICE_KEY and never the public (anon) key, so every
-- "the browser key is DENIED rpc/<fn>" arm declared itself not-run on every unattended cycle.
-- The denial those arms probe over HTTP is one fact inside the database: has_function_privilege().
-- This function reads that fact for every overload of one public function name and nothing else.
--
-- WHAT CHANGES
--   1. public.function_role_grants(text)  NEW, STABLE, write-free, SECURITY INVOKER.
--      One row per overload of public.<p_name>: signature, anon, authenticated, service_role.
--      Zero rows = no such function. EXECUTE: service_role only (revoked BY NAME, SES-315).
-- NOT TOUCHED: public.audit_flow_checks(), every other function, every table, row and grant.
--
-- WHAT IT DOES NOT PROVE: that the gateway maps the public key to role anon. That mapping is the
-- hosting platform's, not this schema's; a test that holds VITE_SUPABASE_ANON_KEY keeps its HTTP probe.
--
-- DOWN: public.capture_migration_down(<cycle>, 'agt612_function_role_grants',
--   '[{"kind":"function","identity":"public.function_role_grants(text)"}]') before the apply;
--   the function is new, so the captured down drops it. Nothing else to restore.
-- Guard: tests/regression/agt-239-outcomes-first.test.mjs arm D. Reader: tests/regression/_lib/grant-probe.js.
-- Governing: docs/ARCHITECTURE.md section 19v; .claude/rules/supabase-column-grants.md (SES-315 addendum).
--
-- ---- THE MIGRATION, VERBATIM ---
-- search_path is pinned to pg_catalog, so `signature` always reads schema-qualified.
CREATE FUNCTION public.function_role_grants(p_name text)
RETURNS TABLE(signature text, anon boolean, authenticated boolean, service_role boolean)
LANGUAGE sql
STABLE
SET search_path TO 'pg_catalog'
AS $fn$
  select p.oid::regprocedure::text,
         has_function_privilege('anon', p.oid, 'EXECUTE'),
         has_function_privilege('authenticated', p.oid, 'EXECUTE'),
         has_function_privilege('service_role', p.oid, 'EXECUTE')
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = p_name
   order by 1;
$fn$;

COMMENT ON FUNCTION public.function_role_grants(text) IS
  'AGT-612: one row per overload of public.<p_name> -- may anon / authenticated / service_role EXECUTE it (has_function_privilege). Read-only. Zero rows = no such function.';

-- Functions default OPEN in this project: revoke the three BY NAME (SES-315), then grant the one.
REVOKE ALL ON FUNCTION public.function_role_grants(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.function_role_grants(text) TO service_role;

-- THE GATE. Any raise rolls the whole migration back: nothing applied.
DO $gate$
declare
  n integer;
  bad integer;
begin
  select count(*) into n
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace
   where s.nspname = 'public' and p.proname = 'function_role_grants';
  if n <> 1 then
    raise exception 'AGT-612 GATE: pg_proc holds % overloads of public.function_role_grants, expected exactly 1 (.claude/rules/supabase-function-signature.md)', n;
  end if;

  -- both directions, read straight from the catalog (never through the function under test)
  if has_function_privilege('anon', 'public.function_role_grants(text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.function_role_grants(text)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.function_role_grants(text)', 'EXECUTE') then
    raise exception 'AGT-612 GATE: EXECUTE on public.function_role_grants(text) is not anon=false authenticated=false service_role=true (SES-315)';
  end if;

  -- the reader agrees with the catalog for EVERY function name in public, itself included
  select count(*) into bad
    from (select p.proname,
                 count(*) as n,
                 count(*) filter (where has_function_privilege('anon', p.oid, 'EXECUTE')) as a,
                 count(*) filter (where has_function_privilege('authenticated', p.oid, 'EXECUTE')) as b,
                 count(*) filter (where has_function_privilege('service_role', p.oid, 'EXECUTE')) as c
            from pg_proc p join pg_namespace s on s.oid = p.pronamespace
           where s.nspname = 'public'
           group by p.proname) d
   cross join lateral
         (select count(*) as n,
                 count(*) filter (where g.anon) as a,
                 count(*) filter (where g.authenticated) as b,
                 count(*) filter (where g.service_role) as c
            from public.function_role_grants(d.proname::text) g) f
   where d.n <> f.n or d.a <> f.a or d.b <> f.b or d.c <> f.c;
  if bad <> 0 then
    raise exception 'AGT-612 GATE: public.function_role_grants() disagrees with has_function_privilege() on % function name(s)', bad;
  end if;

  -- a name that is not there reads as zero rows, never as a denial
  select count(*) into n from public.function_role_grants('agt612_no_such_function');
  if n <> 0 then
    raise exception 'AGT-612 GATE: a missing function read as % row(s), expected 0', n;
  end if;
  select count(*) into n from public.function_role_grants(null);
  if n <> 0 then
    raise exception 'AGT-612 GATE: a null name read as % row(s), expected 0', n;
  end if;
end
$gate$;

NOTIFY pgrst, 'reload schema';
