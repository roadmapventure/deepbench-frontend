-- DeepBench v7.0.1149 | docs/design/agt-816-market-tables-v2.sql | AGT-816 -- everything applied to the market tables after agt-816-market-tables.sql.
-- Applied over the Supabase MCP by design-bill-1125. Amounts are in thousands of dollars.
-- Private: RLS on, no grants to anon or authenticated; functions executable by service_role only.

-- 1. 2026-11-26 migrations that were applied without a repo copy ---------------------------------------------------------------
-- agt816_nigp_signal (john-ruling 6a29ffdc)
ALTER TABLE public.market_agencies
  ADD COLUMN IF NOT EXISTS nigp_signal text NOT NULL DEFAULT 'not-yet' CHECK (nigp_signal IN ('yes','no','not-yet')),
  ADD COLUMN IF NOT EXISTS nigp_signal_types text[] NOT NULL DEFAULT '{}' CHECK (nigp_signal_types <@ ARRAY['code_in_listings','code_on_purchasing_page','license_payment','license_contract','accreditation','achievement_award','partner_list']::text[]),
  ADD COLUMN IF NOT EXISTS nigp_evidence jsonb NOT NULL DEFAULT '{}';
CREATE INDEX IF NOT EXISTS market_agencies_nigp ON public.market_agencies (nigp_signal) WHERE nigp_signal = 'yes';
ALTER TABLE public.market_segments ADD COLUMN IF NOT EXISTS with_nigp_signal int;
-- agt816_central_purchasing (john-ruling 422cd0da)
ALTER TABLE public.market_agencies
  ADD COLUMN IF NOT EXISTS central_purchasing text NOT NULL DEFAULT 'not-yet' CHECK (central_purchasing IN ('yes','no','not-yet')),
  ADD COLUMN IF NOT EXISTS purchasing_office_url text,
  ADD COLUMN IF NOT EXISTS purchasing_lead_title text,
  ADD COLUMN IF NOT EXISTS purchasing_evidence jsonb NOT NULL DEFAULT '{}';
-- agt816_analytics_gap (john-ruling fb444a2f)
ALTER TABLE public.market_agencies
  ADD COLUMN IF NOT EXISTS purchasing_system text,
  ADD COLUMN IF NOT EXISTS spend_reporting text NOT NULL DEFAULT 'not-yet' CHECK (spend_reporting IN ('yes','no','not-yet')),
  ADD COLUMN IF NOT EXISTS performance_measures text NOT NULL DEFAULT 'not-yet' CHECK (performance_measures IN ('yes','no','not-yet')),
  ADD COLUMN IF NOT EXISTS strategic_plan text NOT NULL DEFAULT 'not-yet' CHECK (strategic_plan IN ('yes','no','not-yet')),
  ADD COLUMN IF NOT EXISTS analytics_evidence jsonb NOT NULL DEFAULT '{}';
-- the 50 states
INSERT INTO public.market_segments (code, name, description, rules, sort, crawl_enabled, crawl_note) VALUES
 ('S','State governments','The 50 state governments (central procurement offices). Both advisors rank them after counties, cities and school districts: real buyers, slower cycles.','{"unit_types":["state"]}', 0, true, 'Crawled (John added the states 2026-11-26)')
ON CONFLICT (code) DO NOTHING;

-- 2. agt816_market_data_complete (2026-12-01) -----------------------------------------------------------------------------------
-- Source data
ALTER TABLE public.market_agencies
  ADD COLUMN fips_state text, ADD COLUMN fips_county text, ADD COLUMN fips_place text,
  ADD COLUMN unit_subtype text,                 -- education service agency, dependent school system
  ADD COLUMN is_dependent boolean NOT NULL DEFAULT false, -- its spend sits inside its parent government's
  ADD COLUMN parent_type text,
  ADD COLUMN county_population int,             -- context for units that have no population of their own
  ADD COLUMN population_basis text,             -- own, county, none
  ADD COLUMN population_rank_type int,
  ADD COLUMN spend_status text CHECK (spend_status IN ('reported','part imputed','all imputed','no spending items','no finance data','not in finance list','in parent')),
  ADD COLUMN spend_imputed_pct numeric,
  ADD COLUMN spend_education_k bigint,          -- elementary and secondary education; a city that runs its schools looks larger
  ADD COLUMN spend_intergov_k bigint,           -- payments to other governments
  ADD COLUMN spend_per_capita numeric,
  ADD COLUMN spend_rank_segment int,
  ADD COLUMN website_verified text NOT NULL DEFAULT 'not-yet' CHECK (website_verified IN ('yes','no','not-yet'));
-- Capture fields for the criteria not yet discussed or set aside; none is a segment rule
ALTER TABLE public.market_agencies
  ADD COLUMN small_purchase_limit_usd numeric, ADD COLUMN cooperatives text[] NOT NULL DEFAULT '{}',
  ADD COLUMN buying_route_evidence jsonb NOT NULL DEFAULT '{}',
  ADD COLUMN procurement_analyst text NOT NULL DEFAULT 'not-yet' CHECK (procurement_analyst IN ('yes','no','not-yet')),
  ADD COLUMN procurement_staff_count int, ADD COLUMN staffing_evidence jsonb NOT NULL DEFAULT '{}',
  ADD COLUMN publishes_spend_data text NOT NULL DEFAULT 'not-yet' CHECK (publishes_spend_data IN ('yes','no','not-yet')),
  ADD COLUMN publishes_contract_data text NOT NULL DEFAULT 'not-yet' CHECK (publishes_contract_data IN ('yes','no','not-yet')),
  ADD COLUMN open_data_url text,
  ADD COLUMN reference_proximity text,
  ADD COLUMN ai_policy text NOT NULL DEFAULT 'not-yet' CHECK (ai_policy IN ('yes','no','not-yet')), ADD COLUMN ai_policy_url text,
  ADD COLUMN spend_dashboard text NOT NULL DEFAULT 'not-yet' CHECK (spend_dashboard IN ('yes','no','not-yet')), ADD COLUMN spend_dashboard_vendor text;

CREATE TABLE public.market_agency_triggers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES public.market_agencies(id) ON DELETE CASCADE,
  trigger_type text NOT NULL CHECK (trigger_type IN ('erp_rollout','eprocurement_rollout','new_procurement_lead','audit_finding','board_reporting_request','budget_pressure','transparency_mandate')),
  event_date date, url text, summary text, found_at timestamptz NOT NULL DEFAULT now(), found_by text NOT NULL);
CREATE INDEX market_agency_triggers_agency ON public.market_agency_triggers (agency_id, event_date DESC);
ALTER TABLE public.market_agency_triggers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.market_agency_triggers FROM anon, authenticated;

ALTER TABLE public.market_agency_reviews DROP CONSTRAINT market_agency_reviews_review_kind_check;
ALTER TABLE public.market_agency_reviews ADD CONSTRAINT market_agency_reviews_review_kind_check CHECK (review_kind IN
 ('import','correction','website','bid_page','public_data','spend','segment','nigp','purchasing_office','analytics_gap','buying_route','staffing','trigger','ai_policy','spend_dashboard','note'));

ALTER TABLE public.market_segments ADD COLUMN with_spend int, ADD COLUMN with_population int;

-- Counts by segment, type, state and population band
CREATE VIEW public.market_segment_counts WITH (security_invoker = true) AS
SELECT segment_code, unit_type, state,
  CASE WHEN population IS NULL THEN 'none' WHEN population < 10000 THEN 'under 10K' WHEN population < 50000 THEN '10K-50K'
       WHEN population < 100000 THEN '50K-100K' WHEN population < 500000 THEN '100K-500K' ELSE '500K+' END AS population_band,
  count(*) AS agencies, count(spend_total_k) AS with_spend, sum(spend_total_k) AS spend_total_k, sum(population) AS population_total,
  count(*) FILTER (WHERE website_url IS NOT NULL) AS with_website, count(*) FILTER (WHERE bid_page_status = 'yes') AS with_bid_page
FROM public.market_agencies GROUP BY 1,2,3,4;
REVOKE ALL ON public.market_segment_counts FROM anon, authenticated;

-- One place that recomputes ranks, segments and totals, so they cannot drift from the rows.
CREATE FUNCTION public.market_refresh() RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  UPDATE market_agencies SET
    segment_code = CASE WHEN unit_type='state' THEN 'S' WHEN spend_total_k IS NULL THEN 'U'
      WHEN unit_type='special district' OR spend_total_k < 1000 THEN 'C'
      WHEN spend_total_k BETWEEN 10000 AND 500000 THEN 'A' ELSE 'B' END,
    segment_reason = CASE WHEN unit_type='state' THEN 'state government' WHEN is_dependent THEN 'spend is inside its parent government'
      WHEN spend_total_k IS NULL THEN coalesce(spend_status,'no spend data') WHEN unit_type='special district' THEN 'special district'
      WHEN spend_total_k < 1000 THEN 'spends under $1M' WHEN spend_total_k BETWEEN 10000 AND 500000 THEN unit_type||' spending $10M-$500M'
      WHEN spend_total_k > 500000 THEN unit_type||' spending over $500M' ELSE unit_type||' spending $1M-$10M' END,
    spend_per_capita = CASE WHEN population > 0 AND spend_total_k IS NOT NULL THEN round(spend_total_k*1000.0/population,2) END,
    spend_rank_national=NULL, spend_rank_state=NULL, spend_rank_type=NULL, spend_rank_segment=NULL, population_rank_type=NULL, updated_at=now()
  WHERE true;
  WITH r AS (SELECT id, unit_type, rank() OVER (PARTITION BY unit_type='state' ORDER BY spend_total_k DESC) n,
      rank() OVER (PARTITION BY unit_type='state', state ORDER BY spend_total_k DESC) s,
      rank() OVER (PARTITION BY unit_type ORDER BY spend_total_k DESC) t, rank() OVER (PARTITION BY segment_code ORDER BY spend_total_k DESC) g
    FROM market_agencies WHERE spend_total_k IS NOT NULL AND NOT is_dependent)
  UPDATE market_agencies a SET spend_rank_national=CASE WHEN r.unit_type<>'state' THEN r.n END,
    spend_rank_state=CASE WHEN r.unit_type<>'state' THEN r.s END, spend_rank_type=r.t, spend_rank_segment=r.g FROM r WHERE a.id=r.id;
  WITH r AS (SELECT id, rank() OVER (PARTITION BY unit_type ORDER BY population DESC) p FROM market_agencies WHERE population IS NOT NULL)
  UPDATE market_agencies a SET population_rank_type=r.p FROM r WHERE a.id=r.id;
  UPDATE market_segments g SET agency_count=x.n, with_website=x.w, with_bid_page=x.b, with_public_data=x.p, with_nigp_signal=x.q, with_spend=x.ws, with_population=x.wp,
    population_total=x.pop, spend_total_k=x.sp, spend_median_k=x.med, computed_at=now(), updated_at=now()
  FROM (SELECT segment_code, count(*) n, count(website_url) w, count(*) FILTER (WHERE bid_page_status='yes') b, count(*) FILTER (WHERE public_data_status='yes') p,
      count(*) FILTER (WHERE nigp_signal='yes') q, count(spend_total_k) ws, count(population) wp, sum(population) pop, sum(spend_total_k) sp,
      percentile_cont(0.5) WITHIN GROUP (ORDER BY spend_total_k)::bigint med FROM market_agencies GROUP BY 1) x WHERE g.code=x.segment_code;
END $$;
REVOKE ALL ON FUNCTION public.market_refresh() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_refresh() TO service_role;

-- 3. Corrections were loaded through a private staging table (agt-816-market-load-v2.py), applied, and the table dropped.

-- 4. agt816_incumbent_next_date (2026-12-01) -------------------------------------------------------------------------------------
ALTER TABLE public.market_agencies
 ADD COLUMN incumbent_vendor text, ADD COLUMN incumbent_status text NOT NULL DEFAULT 'not-yet' CHECK (incumbent_status IN ('found','none-found','not-yet','site-refused')),
 ADD COLUMN next_decision_date date, ADD COLUMN next_decision_note text,
 ADD COLUMN field_status jsonb NOT NULL DEFAULT '{}', ADD COLUMN opportunity_evidence jsonb NOT NULL DEFAULT '{}';
COMMENT ON COLUMN public.market_agencies.field_status IS 'per researched field: found, not-found, site-refused, not-looked';

-- 5. agt816_executive_ask (2026-12-01, john-ruling 277f40f3) ----------------------------------------------------------------------
ALTER TABLE public.market_agencies
 ADD COLUMN executive_ask_by text[] NOT NULL DEFAULT '{}' CHECK (executive_ask_by <@ ARRAY['auditor','grand jury','governing board','mayor','chief executive','finance','procurement head','department','state','citizen committee']::text[]),
 ADD COLUMN executive_ask text, ADD COLUMN executive_ask_date date, ADD COLUMN executive_ask_url text,
 ADD COLUMN executive_ask_status text NOT NULL DEFAULT 'not-looked' CHECK (executive_ask_status IN ('confirmed','unconfirmed','none-found','site-refused','not-looked'));
COMMENT ON COLUMN public.market_agencies.executive_ask_by IS 'office asking for better purchasing data, analysis or oversight; offices only, never personal names. governing board = council, commission, supervisors. A software purchase alone is not an ask.';
