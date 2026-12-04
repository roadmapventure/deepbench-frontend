-- DeepBench v7.0.1157 | docs/design/agt-461-session-costs.sql | AGT-461 -- one row per session:
-- what it cost. Written by scripts/session-cost.js with the service key. Additive; the down is
-- docs/design/agt-461-session-costs.down.sql. A new public table is born readable by anon
-- (.claude/rules/supabase-column-grants.md), so the revoke is by name and both directions are asserted.
create table if not exists public.session_costs (
  session_id text primary key,
  lane text not null check (lane in ('attended', 'routine')),
  session_name text,
  tickets text[] not null default '{}',
  model text,
  first_at timestamptz not null,
  last_at timestamptz not null,
  turns integer not null,
  active_minutes numeric not null,
  calls integer not null,
  tokens_total bigint not null,
  context_first bigint,
  context_peak bigint,
  sql_calls integer not null default 0,
  bookkeeping_sql_calls integer not null default 0,
  recorded_at timestamptz not null default now()
);
revoke all on public.session_costs from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_class where oid = 'public.session_costs'::regclass
             and relacl::text ~ '(anon|authenticated)=') then
    raise exception 'session_costs is open to the public key';
  end if;
  if not has_table_privilege('service_role', 'public.session_costs', 'insert') then
    raise exception 'session_costs is closed to its writer';
  end if;
end $$;
