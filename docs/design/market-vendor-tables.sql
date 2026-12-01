-- AGT-853 | docs/design/market-vendor-tables.sql | migration market_vendor_tables, applied over the Supabase MCP 2026-12-01 by design-bill-1125.
-- Source: john:runner_decisions:d16d67b4-2c80-4df4-b567-d0a6f6a117e1. Private: RLS on, no grants to anon or authenticated.
-- down: drop table public.market_site_scans, public.market_agency_vendors, public.market_vendors;
CREATE TABLE public.market_vendors (
  slug text PRIMARY KEY, name text NOT NULL, category text NOT NULL CHECK (category IN ('bidding','erp','procurement suite','transparency','open data','performance','dashboard','spend analytics')),
  relation text NOT NULL CHECK (relation IN ('competitor','adjacent','platform')), domains text[] NOT NULL DEFAULT '{}', note text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.market_agency_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES public.market_agencies(id) ON DELETE CASCADE,
  vendor_slug text NOT NULL REFERENCES public.market_vendors(slug),
  evidence_url text NOT NULL, found_on text, method text NOT NULL DEFAULT 'script', confidence text NOT NULL CHECK (confidence IN ('link','embed','text','confirmed','rejected')),
  first_seen timestamptz NOT NULL DEFAULT now(), last_seen timestamptz NOT NULL DEFAULT now(), UNIQUE (agency_id, vendor_slug));
CREATE INDEX market_agency_vendors_vendor ON public.market_agency_vendors (vendor_slug);
CREATE TABLE public.market_site_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), agency_id uuid NOT NULL REFERENCES public.market_agencies(id) ON DELETE CASCADE,
  run text NOT NULL, scanned_at timestamptz NOT NULL DEFAULT now(), outcome text NOT NULL, result jsonb NOT NULL DEFAULT '{}', UNIQUE (agency_id, run));
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['market_vendors','market_agency_vendors','market_site_scans'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t); EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated',t);
  IF has_table_privilege('anon','public.'||t,'SELECT') THEN RAISE EXCEPTION '% open',t; END IF; END LOOP; END $$;

-- migration market_trigger_types, 2026-12-01 (john-ruling 01f5aedf): two trigger types, a confidence and a date precision.
ALTER TABLE public.market_agency_triggers DROP CONSTRAINT market_agency_triggers_trigger_type_check;
ALTER TABLE public.market_agency_triggers ADD CONSTRAINT market_agency_triggers_trigger_type_check CHECK (trigger_type IN ('erp_rollout','eprocurement_rollout','new_procurement_lead','audit_finding','board_reporting_request','budget_pressure','transparency_mandate','spend_analysis','procurement_assessment'));
ALTER TABLE public.market_agency_triggers ADD COLUMN confidence text NOT NULL DEFAULT 'unconfirmed' CHECK (confidence IN ('confirmed','unconfirmed','rejected')), ADD COLUMN date_precision text CHECK (date_precision IN ('day','month','year')), ADD CONSTRAINT market_agency_triggers_once UNIQUE (agency_id, trigger_type, url);
