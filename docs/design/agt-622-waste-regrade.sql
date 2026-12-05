-- DeepBench v7.0.1181 | docs/design/agt-622-waste-regrade.sql | AGT-622 -- a correct refusal is not waste.
--
-- THE DEFECT, measured live on `runner_waste_by_cause(168)` rather than reasoned about (2026-12-05):
-- 300 cycles in the window, 229 of them counted WASTE, 43 having moved a ticket -- and 136 of those
-- 229 are `runner_should_boot()` refusing exactly as designed: `weekly_pace` 66, `lanes_full` 43 at
-- `max_lanes` 1, `weekly_wall` 27. A limit working is not a wasted cycle, so the published brief's
-- "229 wasted of 296 (77.4%)" was reading a burn-down list that mostly held John's own protections.
-- Re-graded: 93 of 300 (31%).
--
-- THE JUDGMENT IS DATA, SO THIS IS AN UPDATE AND NOT A SHIP (pattern:2). `counts_as_waste` lives on
-- `runner_waste_causes`; the renderer holds no content policy about which cause is waste
-- (pattern:12). NO SETTING MOVES HERE: the pace stop, the weekly wall and `max_lanes` are John's
-- alone, and this file changes only how a cycle is COUNTED, never what refuses it.
--
-- THE SEVEN RE-GRADED (`r`) are limits working as designed with nothing to burn down. The FIVE KEPT
-- (`s`) stay WASTE on purpose: `meter_stale` is the reader failing, `no_budget_row` is a row nobody
-- created, `nothing_pickable` is an empty or too-narrow board, `lanes_full_self` is a continuation
-- counting its own lane (AGT-367 split it out as a defect), and `unattributed` is a cycle whose
-- cause nothing matched. Calling a stall a correct refusal would hide real waste just as badly.
--
-- ASSERTED IN BOTH DIRECTIONS, NEVER THE SUCCESS FLAG (.claude/rules/supabase-column-grants.md's
-- rule, applied to a data re-grade): 11 alone cannot tell a re-graded refusal from a re-graded
-- stall, so the block reads 11 remaining waste causes AND the 7 that went false AND the 5 kept
-- stalls, and raises if any of the three disagrees.
do $agt622$
declare
  r text[] := array['scheduler_off','weekly_wall','weekly_pace','hard_stop','db_pressure','lanes_full','unaffordable'];
  s text[] := array['meter_stale','no_budget_row','nothing_pickable','lanes_full_self','unattributed'];
  a integer; b integer; c integer;
begin
  update public.runner_waste_causes set counts_as_waste = false where cause = any(r);
  select count(*) filter (where counts_as_waste),
         count(*) filter (where not counts_as_waste and cause = any(r)),
         count(*) filter (where counts_as_waste and cause = any(s))
    into a, b, c from public.runner_waste_causes;
  if (a, b, c) is distinct from (11, 7, 5) then
    raise exception 'AGT-622: waste/re-graded/stalls-kept read %/%/%, expected 11/7/5', a, b, c;
  end if;
end
$agt622$;
