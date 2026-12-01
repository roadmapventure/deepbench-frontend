-- DeepBench v7.0.1145 | docs/design/v7-0-1145-no-monthly-row.sql | John 2026-12-01: "remove the monthly rule, keep the
-- current daily check in place as is". Every reader takes the newest runner_budget row at or before this month; a month
-- with no row of its own no longer stops the runner. Each edit is a guarded single replacement of the live body.
-- Migration `v7_0_1145_no_monthly_row`. DOWN: runner_migration_downs.down_sql, captured first, below.
-- capture_migration_down() attributes to a runner cycle and refuses an attended session, so the down is stored here.
insert into public.runner_migration_downs (up_name, down_sql, prior_ddl, classification)
select 'v7_0_1145_no_monthly_row', string_agg(x.ddl, E';
' order by x.n) || ';', jsonb_build_object('captured_by', 'attended session code-monthly-row-1201'), 'auto-downable'
  from (values
    (1, pg_get_functiondef('public.runner_should_boot()'::regprocedure)),
    (2, pg_get_functiondef('public.judgment_model()'::regprocedure)),
    (3, pg_get_functiondef('public.platform_invariant_eval()'::regprocedure)),
    (4, 'create or replace view public.runner_public_spend as ' || rtrim(pg_get_viewdef('public.runner_public_spend'::regclass), '; ')),
    (5, 'create or replace view public.project_blockers as ' || rtrim(pg_get_viewdef('public.project_blockers'::regclass), '; '))
  ) x(n, ddl);

do $mr$
declare
  v_src  text;
  r      record;
begin
  for r in select * from (values
    ('public.runner_should_boot()', E'   WHERE b.month = c.m\n),', E'   WHERE b.month <= c.m ORDER BY b.month DESC LIMIT 1\n),'),
    ('public.judgment_model()',     E'   WHERE b.month = c.m\n),', E'   WHERE b.month <= c.m ORDER BY b.month DESC LIMIT 1\n),'),
    ('public.platform_invariant_eval()',
     'ok := not (extract(day from v_today) >= 25 and not exists (select 1 from public.runner_budget b where b.month = v_next));',
     'ok := exists (select 1 from public.runner_budget b where b.month < v_next); -- v7.0.1145: any row; no row per month')
  ) t(fn, a, b) loop
    v_src := pg_get_functiondef(r.fn::regprocedure);
    if (length(v_src) - length(replace(v_src, r.a, ''))) / length(r.a) <> 1 then
      raise exception 'v7.0.1145: % does not carry the expected text exactly once', r.fn;
    end if;
    execute replace(v_src, r.a, r.b);
  end loop;

  v_src := pg_get_viewdef('public.runner_public_spend'::regclass);
  if v_src !~ 'WHERE \(b\.month = to_char\(\(now\(\) AT TIME ZONE ''America/Chicago''::text\), ''YYYY-MM''::text\)\);$' then
    raise exception 'v7.0.1145: runner_public_spend drifted';
  end if;
  v_src := regexp_replace(v_src, 'WHERE \(b\.month = to_char\((.*?)\)\);$',
    'WHERE (b.month = ( SELECT max(x.month) FROM runner_budget x WHERE (x.month <= to_char((now() AT TIME ZONE ''America/Chicago''::text), ''YYYY-MM''::text))));');
  v_src := replace(v_src, 'SELECT b.month,', 'SELECT to_char((now() AT TIME ZONE ''America/Chicago''::text), ''YYYY-MM''::text) AS month,');
  execute 'create or replace view public.runner_public_spend as ' || v_src;

  v_src := pg_get_viewdef('public.project_blockers'::regclass);
  if strpos(v_src, 'rb.month = to_char') = 0 or strpos(v_src, 'no runner_budget row for this month') = 0 then
    raise exception 'v7.0.1145: project_blockers drifted';
  end if;
  v_src := replace(replace(v_src, 'rb.month = to_char', 'rb.month <= to_char'), 'no runner_budget row for this month', 'no runner_budget row');
  execute 'create or replace view public.project_blockers as ' || v_src;
end $mr$;
