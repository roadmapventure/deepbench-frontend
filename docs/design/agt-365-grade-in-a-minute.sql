-- DeepBench v7.0.1171 | docs/design/agt-365-grade-in-a-minute.sql | AGT-365
-- Migration agt365_grade_in_a_minute. ONE DO block, so the whole of it lands or none of it does.
-- A health reading is graded a minute after it fires, not five, and the test line issues no new
-- grant while the newest reading is fired but not yet graded.
-- UNDO, in this order: select cron.unschedule('db-health-grade'); then run
-- runner_migration_downs.down_sql for up_name agt365_grade_in_a_minute (captured before the apply).
DO $agt365$
DECLARE
  v_def  text := pg_get_functiondef('public.db_health_tick()'::regprocedure);
  v_acq  text := pg_get_functiondef('public.test_slot_acquire(text, uuid)'::regprocedure);
  c_for  constant text := E'  FOR r IN\n';
  c_end  constant text := E'  END LOOP;\n';
  c_if   constant text := E'  IF v_held < coalesce(v_cap, 0) AND v_pos = 1 THEN\n';
  v_loop text;
  s      text;
  v_rid  bigint;
  a      record;
  v_c    jsonb;
  v_row  record;
  n      integer;
BEGIN
  -- (1) The three markers, each exactly once in the live bodies; nothing is retyped from memory.
  FOREACH s IN ARRAY ARRAY[c_for, c_end] LOOP
    IF (length(v_def) - length(replace(v_def, s, ''))) / length(s) <> 1 THEN
      RAISE EXCEPTION 'agt365: tick marker % does not occur exactly once', quote_literal(s);
    END IF;
  END LOOP;
  IF (length(v_acq) - length(replace(v_acq, c_if, ''))) / length(c_if) <> 1 THEN
    RAISE EXCEPTION 'agt365: the acquire grant line does not occur exactly once';
  END IF;
  IF position(c_end IN v_def) < position(c_for IN v_def) THEN
    RAISE EXCEPTION 'agt365: tick markers out of order';
  END IF;
  v_loop := substr(v_def, position(c_for IN v_def),
                   position(c_end IN v_def) + length(c_end) - position(c_for IN v_def));
  IF position('$fn$' IN v_loop) > 0 THEN RAISE EXCEPTION 'agt365: the loop holds the dollar tag'; END IF;

  -- (2) db_health_complete(): the tick's completing loop, moved byte for byte.
  EXECUTE $hdr$CREATE OR REPLACE FUNCTION public.db_health_complete()
 RETURNS jsonb
 LANGUAGE plpgsql
 SET statement_timeout TO '60s'
 SET search_path TO 'pg_catalog', 'public'
AS $fn$
DECLARE
  v_t     jsonb;
  r       record;
  v_m     record;
  v_p     record;
  v_cur   jsonb;
  v_prev  record;
  v_prevj jsonb;
  v_pms   integer;
  v_g     record;
  v_secs  numeric;
  v_done  integer := 0;
  v_errs  text[] := '{}';
BEGIN
  -- AGT-365: db_health_tick()'s step (1), moved here byte for byte so the tick and the
  -- db-health-grade job (a minute behind it) run ONE loop.
  IF NOT pg_try_advisory_xact_lock(237) THEN
    RETURN jsonb_build_object('skipped', 'another health run holds advisory lock 237');
  END IF;
  SELECT s.db_health_thresholds INTO v_t FROM public.runner_settings s WHERE s.id = 1;
$hdr$ || v_loop || $ftr$  RETURN jsonb_build_object('completed', v_done, 'errors', to_jsonb(v_errs));
END
$fn$$ftr$;
  EXECUTE 'REVOKE ALL ON FUNCTION public.db_health_complete() FROM PUBLIC, anon, authenticated, service_role';

  -- (3) The tick calls it where the loop was.
  EXECUTE replace(v_def, v_loop, $call$  v_cur  := public.db_health_complete();   -- AGT-365: the loop lives there
  v_done := coalesce((v_cur->>'completed')::integer, 0);
  v_errs := v_errs || ARRAY(SELECT jsonb_array_elements_text(coalesce(v_cur->'errors', '[]'::jsonb)));
$call$);

  -- (4) The line issues no NEW grant on a reading it has not read.
  EXECUTE replace(v_acq, c_if, $if$  -- AGT-365: no NEW grant while the newest reading is fired but not yet graded (90 s at most).
  IF v_held < coalesce(v_cap, 0) AND v_pos = 1
     AND NOT EXISTS (SELECT 1 FROM public.db_health_readings d
                      WHERE d.id = (SELECT max(x.id) FROM public.db_health_readings x)
                        AND d.level IS NULL AND d.error IS NULL
                        AND d.fired_at > now() - interval '90 seconds') THEN
$if$);

  -- (5) The grading job, a minute behind db-health-tick.
  PERFORM cron.schedule('db-health-grade', '1-56/5 * * * *', 'select public.db_health_complete()');

  -- (6) THE DISCRIMINATOR: a fixture walk undone by its own exception.
  BEGIN
    UPDATE public.db_health_readings SET level = 'green', reasons = '{}'
     WHERE level IN ('red', 'amber') AND fired_at >= now() - interval '16 minutes';
    INSERT INTO public.db_health_readings (fired_at, taken_at, level, reasons)
    VALUES (now() - interval '120 seconds', now(), 'green', '{}');
    INSERT INTO net._http_response (id, status_code, content, created) VALUES
      (-365001, 200, E'node_memory_SwapTotal_bytes 2000000000\nnode_memory_SwapFree_bytes 1000000000\n', now() - interval '99 seconds'),
      (-365002, 200, NULL, now() - interval '99 seconds');
    INSERT INTO public.db_health_readings (fired_at, metrics_request_id, probe_request_id)
    VALUES (now() - interval '40 seconds', -365001, -365002) RETURNING id INTO v_rid;

    PERFORM 1 FROM public.test_slot_acquire('agt365-a');
    UPDATE public.test_slots SET requested_at = 'epoch' WHERE holder = 'agt365-a';
    UPDATE public.runner_settings SET test_slot_capacity =
      (SELECT count(*) + 1 FROM public.test_slots WHERE state = 'held') WHERE id = 1;

    -- A1: raw red written, not graded, 40 s old: NO grant though the line is green, free and ours.
    SELECT * INTO a FROM public.test_slot_acquire('agt365-a');
    IF a.granted OR a.level <> 'green' OR a.held >= a.capacity OR a.position <> 1 THEN
      RAISE EXCEPTION 'agt365 A1: %', to_jsonb(a); END IF;

    -- A2 (control): the same reading 100 s old: the hold is over, the grant is issued.
    UPDATE public.db_health_readings SET fired_at = now() - interval '100 seconds' WHERE id = v_rid;
    SELECT * INTO a FROM public.test_slot_acquire('agt365-a');
    IF NOT a.granted THEN RAISE EXCEPTION 'agt365 A2: %', to_jsonb(a); END IF;

    -- A3: graded on demand: red by its own raw measure.
    v_c := public.db_health_complete();
    SELECT * INTO v_row FROM public.db_health_readings WHERE id = v_rid;
    IF coalesce((v_c->>'completed')::integer, 0) < 1 OR v_row.level IS DISTINCT FROM 'red' OR v_row.taken_at IS NULL
       OR NOT (v_row.reasons @> ARRAY['swap used 1000 MB >= red 850 MB']) THEN
      RAISE EXCEPTION 'agt365 A3: % %', v_c, to_jsonb(v_row); END IF;

    -- A4: no grant after the red is graded.
    SELECT * INTO a FROM public.test_slot_acquire('agt365-b');
    IF a.granted OR a.level <> 'red' OR a.capacity <> 0 THEN RAISE EXCEPTION 'agt365 A4: %', to_jsonb(a); END IF;

    RAISE EXCEPTION 'AGT365_UNDO';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM <> 'AGT365_UNDO' THEN RAISE; END IF;
  END;

  -- (7) Both directions, never the success flag.
  SELECT count(*) INTO n FROM pg_proc p JOIN pg_namespace ns ON ns.oid = p.pronamespace
   WHERE ns.nspname = 'public' AND p.proname IN ('db_health_tick', 'db_health_complete', 'test_slot_acquire');
  IF n <> 3 THEN RAISE EXCEPTION 'agt365: % functions, expected 3 (one overload each)', n; END IF;
  IF has_function_privilege('anon', 'public.db_health_complete()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.db_health_complete()', 'EXECUTE')
     OR has_function_privilege('service_role', 'public.db_health_complete()', 'EXECUTE')
     OR NOT has_function_privilege('postgres', 'public.db_health_complete()', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.test_slot_acquire(text, uuid)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.test_slot_acquire(text, uuid)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.db_health_tick()', 'EXECUTE') THEN
    RAISE EXCEPTION 'agt365: grants are not as designed';
  END IF;
  SELECT count(*) INTO n FROM cron.job WHERE jobname = 'db-health-grade' AND schedule = '1-56/5 * * * *' AND active;
  IF n <> 1 THEN RAISE EXCEPTION 'agt365: % db-health-grade jobs, expected 1', n; END IF;
  IF EXISTS (SELECT 1 FROM public.test_slots WHERE holder LIKE 'agt365-%')
     OR EXISTS (SELECT 1 FROM net._http_response WHERE id IN (-365001, -365002)) THEN
    RAISE EXCEPTION 'agt365: a fixture survived';
  END IF;
END
$agt365$;
