-- DeepBench v7.0.1152 | docs/design/v7-0-1152-fill-fours.sql | AGT-856 -- victoria_daily_check() arm 2 counts 4s and 5s
-- John, 2026-12-03: "Yes, 4s too". A graded 4 that fits moves into a running project even at ten, as a 5 did.
-- Applied as migration `v7_0_1152_fill_fours`. Down: runner_migration_downs where up_name = 'v7_0_1152_fill_fours'
-- (the whole prior definition, `= 5`). Every other predicate of arm 2 is unchanged; read the live body with
-- select pg_get_functiondef('public.victoria_daily_check()'::regprocedure);
DO $m$
DECLARE d text := pg_get_functiondef('public.victoria_daily_check()'::regprocedure);
  a text := '          -- P2, CHANGED: the 5s and only the 5s (requirements d.3). `effective_need_score` is
          -- AGT-483''s lift, read from its one home.
       AND public.effective_need_score(b.id) = 5';
  b text := '          -- P2, CHANGED AGAIN (AGT-856, John 2026-12-03 "Yes, 4s too"): the 4s and 5s. A graded 4
          -- or 5 that fits moves in even at ten; 3s keep the floor rule. The `fives` / `five_ids` keys
          -- and the `five_outside_projects` reason keep their names and now count 4s and 5s.
          -- `effective_need_score` is AGT-483''s lift, read from its one home.
       AND public.effective_need_score(b.id) >= 4';
BEGIN
  IF (length(d) - length(replace(d, a, ''))) / length(a) <> 1 THEN
    RAISE EXCEPTION 'v7.0.1152: the 5-only predicate is not present exactly once';
  END IF;
  EXECUTE replace(d, a, b);
END $m$;
