#!/usr/bin/env node
// DeepBench v7.0.1195 | scripts/personal-agent.js | AGT-788 -- the render ceiling binds at the ASSEMBLED prompt: RENDER_BYTE_CEILING (393216 = 1.5 x SECTION_BYTE_CEILING) and the pure fitRecords() cut the `records` block -- the only block that yields, rows stay stored -- once the whole render is over, then re-assemble and refuse if it is still over (exit 2). The per-key overBudget() refusal is untouched and no shipped pin moved; a cut prints its own `# trimmed:` line on the lane line and arrives in --json as `trimmed`.
// Kickoff: docs/kickoffs/v7.0.1195-AGT-788-render-ceiling-binds-at-assembly.md section 5, T1.
// DeepBench v7.0.1166 | scripts/personal-agent.js | AGT-786 -- the market_check contract has ONE home: MARKET_CHECK (five fields, three ships, three verdicts) and marketCheckContract(), which marketCheckErrors() reads through SHIPS/VERDICTS and scripts/render-market-check-contract.js renders into the strategy Intent rows (no behaviour change).
// DeepBench v7.0.1130 | scripts/personal-agent.js | AGT-670 -- the Library text cap is one pure export, capLibraryText (no behaviour change), so a fixture can grade it.
// DeepBench v7.0.1123 | scripts/personal-agent.js | AGT-810 -- a sixth record store (sales_records): SALES_READ_MAP over the sales-scan, sales-rate and sales-ask slugs (never the agency rows), each record read with its data; the scan and ask also read reminders_due (salesRemindersDue, computed: 10 and 3 days before an Interested solicitation's due date, each once); validateSalesAnswer() and writeSales() (one insert, never a DELETE or PATCH; stdout push = a new strong rating or a due reminder); --principal becomes a store flag; and --crawl[=<n>] on sales-scan (renderCrawl, the pure planCrawl, writeCrawl -- the store's only PATCH, one agency row at a time). No model call anywhere.
// Kickoff: docs/kickoffs/v7.0.1123-AGT-810-bill-call-path.md.
// DeepBench v7.0.1120 | scripts/personal-agent.js | AGT-805/806 -- readStoreF and writeMarketTerms exported for market-agent.js (no behaviour change here); the four pmm writer slugs (pmm-competitors, pmm-feature-signals, pmm-customer-profile, pmm-feature-benefits) join STORE_F_WRITERS.
// DeepBench v7.0.1118 | scripts/personal-agent.js | AGT-805 -- store F: a fixed read `store_f` (readStoreF) listed FIRST on every strategy, writing, career and humor slug -- the current career_offering in full, never cut, and the current market_term rows by sightings inside STORE_F_BYTES -- with STORE_F_KINDS dropped from the Library text plan and the humor personal_sources read so nothing travels twice (catalog unchanged); `market_terms` answers written as versioned market_term Library items on STORE_F_WRITERS only; storeFWriteErrors refuses a records_to_write item of a store F kind (a change to the record is a `store_f` proposal).
// Kickoff: docs/kickoffs/v7.0.1118-AGT-805-store-f-reads-and-writes.md.
// DeepBench v7.0.1107 | scripts/personal-agent.js | AGT-783 -- a per-capability read-first rule (LIBRARY_READ_FIRST, libraryFirst): the Library items a capability names by section and trust are read ahead of the search hits, inside the same LIBRARY_BYTES; a capability absent from the map reads exactly as before.
// Kickoff: docs/kickoffs/v7.0.1107-AGT-783-weekly-records-check.md.
// DeepBench v7.0.1053 | scripts/personal-agent.js | AGT-725 -- a fixed read `profile_facts` (readProfileFacts) on four writing slugs: every current facts-section item in full, the newest LinkedIn profile's headline/About and current-role sections, and the current master resume, outside the ranked Library budget and capped at PROFILE_FACTS_BYTES (the master resume cut first, the facts never); readLibrary drops the same items from its text plan (libraryTextSkips) so nothing travels twice, catalog unchanged.
// Kickoff: docs/kickoffs/v7.0.1053-AGT-725-laura-fixed-reads.md.
// DeepBench v7.0.1052 | scripts/personal-agent.js | AGT-722 -- a fifth record store (writing_records): WRITING_READ_MAP over the ten writing kinds, every correction and grade on every render, the deny-aware Library read (personal_source_denies drops items before ranking; a client_private item outside LIBRARY_PRIVATE_SECTIONS drops too), the writing team reads (career, strategy facts, market messaging, the idea board as direction only, the postings marked apply), validateWritingAnswer() with two write guards (blocked client terms; a waiting fact stated as fact), and writeWriting() (one insert, never a DELETE or PATCH).
// Kickoff: docs/kickoffs/v7.0.1052-AGT-722-laura-call-path.md.
// DeepBench v7.0.1019 | scripts/personal-agent.js | AGT-665 -- strategy writes file market-check leads.
// DeepBench v7.0.1015 | scripts/personal-agent.js | AGT-655 -- a fourth record store (security_records): SECURITY_READ_MAP over the twelve security kinds, every correction and grade on every render, the newest collector inventory (and, for the exposure scan, the one before it) as facts with per-section byte caps, validateSecurityAnswer() (gap/document/classification rules, no private-scan detector hit anywhere), writeSecurity() (one insert, an optional findings ingest file for audit-ledger.js, never a DELETE or PATCH), and the strategy store's `security` read of the scorecard and open blockers on its advise and readiness slugs.
// Kickoff: docs/kickoffs/v7.0.1015-AGT-655-trenton-call-path.md.
// DeepBench v7.0.1010 | scripts/personal-agent.js | AGT-650 -- the mentor call path: twenty strategy kinds and two new
// slugs (weekly study, mentor review); the Library read ranked by rpc/library_search for the ask (or the capability's
// default query), falling back to trust order; four new reads -- memory (decisions, approved methods, open commitments,
// pending facts, the top study/case rows by rpc/strategy_memory_search, 20,000 B), sources, product (version, recent
// and top-need tickets, product snapshots) and goals; the team reads (market, career, napkin, week) cut to
// STRATEGY_TEAM_BYTES by question overlap, so every strategy render stays under 150,000 B; per-kind write checks
// (market check on every offer and roadmap); updates_to_write (whitelisted data keys, one PATCH per row, never a
// DELETE); and --tick/--untick, the attended confirm of pending facts and proposed methods.
// Kickoff: docs/kickoffs/v7.0.1010-AGT-650-harry-mentor-call-path.md.
// DeepBench v7.0.1008 | scripts/personal-agent.js | AGT-648 -- the Library is read by the question first: catalog items ranked by stem overlap with --ask, matches read even outside the capability sections, then trust order
// DeepBench v7.0.1007 | scripts/personal-agent.js | AGT-647 -- the Library is read by trust: 60 KB text cap, 12,000-character items, posts as one count line, no separate vision read, per-capability team reads
// DeepBench v7.0.1006 | scripts/personal-agent.js | AGT-644 -- a third record store (strategy_records), the Library read and the strategy write
// A third store keyed by capability slug exactly as the humor one (STORES, storeFor): STRATEGY_READ_MAP
// reads public.strategy_records with no --target, and every strategy `correction` AND `grade` row on
// every render (a store's correctionKinds). EXTRA_READS gains `library` -- the catalog of the
// personal_sources the agent holds a grant for (never a body, never a file's bytes), plus the section
// text only for the Library sections the capability names in LIBRARY_SECTIONS, capped at LIBRARY_BYTES
// -- and `vision`, the repo's docs/vision/*.md. --write on a strategy slug runs validateStrategyAnswer()
// (pure): an offer with a proposed price carries its basis, and a curating answer's labels name a real
// section, trust and sensitivity; then ONE strategy_records insert and one PATCH per label to the
// catalog row's labelling columns. Never a DELETE. Career and humor paths are unchanged.
// Kickoff: docs/kickoffs/v7.0.1006-AGT-644-harry-call-path.md.
// DeepBench v7.0.968 | scripts/personal-agent.js | AGT-588 -- windowed career reads
// DeepBench v7.0.935 | scripts/personal-agent.js | AGT-550 -- record sections carry HEADS, not
// bodies, and the render REFUSES a section over the byte ceiling instead of assembling it.
// DeepBench v7.0.932 | scripts/personal-agent.js | AGT-569 -- paged record reads. rest().get() was
// a single unpaged fetch, so PostgREST's 1,000-row default ceiling silently truncated every read:
// the career store holds 2,017 rows and the prompt only ever saw the oldest 1,000 (a short read,
// never an error). get() now walks Range pages to the content-range total and THROWS on a short
// read, on a missing total, and on a multi-page read with no order= (a page boundary could skip a
// row) -- the pager lives in get(), not readRecords(), so one change fixes every reader.
// DeepBench v7.0.893 | scripts/personal-agent.js | AGT-543 -- the humorist's call path. A second
// record store, keyed by capability slug exactly as the career one (pattern:13, pattern:17): STORES
// pairs each read map with its table, so HUMOR_READ_MAP (humor-weekly-draft, humor-topic-scout) reads
// public.humor_records with no --target, every humor `correction` row, and KIND_FILTERS drops a
// draft already posted or older than 14 days. READ_MAP and KINDS stay byte-same (agt-84 pins both).
// EXTRA_READS grows from one string to a list per slug: the humor slugs read recent market records,
// recent career postings (titles only), market requirements and reviews, the Napkin rows not yet
// noted under the agent's own column, the personal sources the agent holds a grant for, and the week
// with its shipped ticket titles -- one task_context key each, null when empty, repos null.
// --write on a humor slug runs validateHumorAnswer() (pure) against every phrase_set deny list:
// sunglasses last, the ceiling (data: hw-guardrails traits.length_ceiling, default 280) in code points, ASCII otherwise, at most one `!`, no `#`, no deny name, non-empty
// source refs -- a single bad draft refuses the whole answer, nothing written (pattern:10). Draft rows
// gain derived data.char_count / data.word_count; ONE humor_records insert (no target_row, no log
// row); then one PATCH per Napkin note through napkinPatch(), the agent's own two columns only
// (migration agt543_napkin_dilbert_note). Kickoff: docs/kickoffs/v7.0.893-AGT-543-dilbert-call-path.md.
//
// DeepBench v7.0.728 | scripts/personal-agent.js | AGT-156 - postingChannel() derives a posting's
// CHANNEL from the same `source` stamp postingOrigin() already reads, so the Sunday market watch can
// read the LinkedIn alert postings and only those. No 12th kind, no migration, no write-back
// re-pointing: the channel is computed here and is never a judgment a model is asked to make.
// DeepBench v7.0.706 | scripts/personal-agent.js | AGT-268 -- a fetched posting and a capability
// write-back are now told apart, and only the COUNT is split. RECORD_FIELDS selects `source`, the
// discriminator that already existed on all 310 posting rows (148 `fetch-postings <date>`, 162
// `<career-slug> <date>`, measured 2026-09-29); postingOrigin() maps it to the two-value label
// `fetched` / `write-back`; readRecords stamps that label -- never the raw `source`, which would
// name another capability's work in data (§19d/§19e Rule #1) -- on every posting it pushes; and
// postingCoverage() reduces the records THIS PROMPT CARRIES to {fetched, fetched_with_text,
// write_backs}, reaching the prompt as task_context.posting_coverage and the run as a --json key.
// Before this, nothing in the prompt told the two apart and no code computed a "fetched postings"
// count, so the 2026-09-27 "68 of 216 fetched postings had no text" was a model counting rows it
// could not distinguish; the figure is now deterministic and never a model's to judge (pattern:10).
// RECORDED DECISION (reversible, no John call): provenance is DERIVED from `source` -- no 12th
// kind, no career_records_kind_check change, no migration, no backfill, and no re-pointing of
// write-backs at a fetched row (the 16 search-surfaced match-finder titles have no fetched row).
// KIND_FILTERS is deliberately untouched: match-finder still SEES a write-back, now labelled.
// Reversible by deleting the two helpers and their three call sites.
// Kickoff: docs/kickoffs/v7.0.706-AGT-268-fetched-vs-write-back-postings.md.
//
// DeepBench v7.0.697 | scripts/personal-agent.js | AGT-106 -- READ_MAP hands the four judgment
// capabilities the record kinds their Intents already name. strengths-gaps, posting-review and
// match-finder now read `market_requirement` and `posting`; growth-review also gains `evidence`
// and `resume_fact` (finding b115bc51: its 2026-09-28 run saw 41 records, graded both rungs "not
// yet" with no evidence to cite, and returned sample_size 0 on every worth row -- an empty shelf,
// not a judgment). KIND_FILTERS gains REVIEWED_POSTINGS for the three readers whose Intents select
// postings "that carry pay" or "past their verdict": it is the exact mirror of match-finder's
// `status === 'new'` on the same per-capability seam (pattern:17, pattern:18), so the 148 raw
// intake cards -- 1,010 KB carrying neither pay nor verdict -- stay out of those prompts while
// every reviewed row is in. Match-finder's own filter is unchanged, and readRecords is untouched.
// Reversible: delete the three KIND_FILTERS entries and those readers see all 310 postings.
// Kickoff: docs/kickoffs/v7.0.697-AGT-106-read-map-record-kinds.md.
//
// DeepBench v7.0.686 | scripts/personal-agent.js | AGT-154 -- the LinkedIn Alert Review capability's
// call path. Four seams, all keyed by capability slug so no agent and no `if (capability === …)`
// enters the script (pattern:13, pattern:2): READ_MAP gains the 12th capability; KIND_FILTERS is
// re-keyed BY CAPABILITY (match-finder keeps seeing only `status=new` postings, alert review needs
// every posting row -- reposting history and the already-applied rule read old rows); loadInput()
// parses an --input-file that is JSON with a `cards` array into task_context.intake and leaves
// anything else as raw text; and EXTRA_READS puts the public competitor list on task_context.
// validateAnswer now also refuses a records_to_write url carrying a tracking form and a `posting`
// whose linkedin_job_id and url disagree -- it EXTENDS AGT-155's TRACKING_FORMS rather than
// declaring a second copy of the same rule (pattern:14).
// Kickoff: docs/kickoffs/v7.0.599-AGT-154-linkedin-alert-review.md.
//
// DeepBench v7.0.683 | scripts/personal-agent.js | AGT-155 -- the competitor leads inbox. An answer
// whose jobs[] marks a posting `competitor: true` now also files a LEAD in public.market_leads, the
// one table both lanes share. The row is built BY CODE from four named job fields
// (leadsFromAnswer), never composed by the model, so the job id, title, fit, legit verdict and act
// call cannot ride along; validateLeads refuses a lead with no company, no overlap reason or a
// tracking URL, and --write refuses the whole answer before anything is written. This script never
// reads the product lane's records and never reviews a lead -- it only files one.
// Kickoff: docs/kickoffs/v7.0.683-AGT-155-competitor-leads-inbox.md.
//
// DeepBench v7.0.598 | scripts/personal-agent.js | AGT-153 -- --fetch-linkedin-alerts: read the
// LinkedIn job-alert mail from the Yahoo inbox READ-ONLY (lib/imap-readonly.js: EXAMINE, BODY.PEEK,
// an allow-list of six verbs), parse each alert's job cards, drop the ones already stored or already
// read (a uid watermark kept in a `log` row), and write the new cards to --out as JSON for the
// caller to review. It stores no posting itself. Credentials are read by NAME from runner_secrets and
// passed straight to the reader -- never printed, never written. Kickoff:
// docs/kickoffs/v7.0.598-AGT-153-linkedin-alerts-intake.md.
//
// DeepBench v7.0.561 | scripts/personal-agent.js | AGT-84 -- the call path for a personal-lane agent
// run inside a Claude session: read its records, assemble its prompt, write its answer back, and
// fetch public job postings. First caller: jerry (Jerry Maguire, the career agent, lane personal).
//
// WHY A SCRIPT OF ITS OWN AND NOT FLAGS ON agent-prompt.js. agent-prompt.js takes the task_context
// on the command line (--task=<json>) and Windows caps argv (the AGT-86 gotcha); a render carries 30+
// records, which will not fit. So the records are read and handed to the assembly IN-PROCESS here.
// agent-prompt.js is the shared governance surface and stays untouched; this file imports its two
// exports and adds only the read map, the write and the postings fetch (pattern:8, pattern:17).
//
// ONE ASSEMBLY PATH (§19b). This script builds NO prompt text. It calls assemblePrompt() -- the same
// function api/capabilities/execute.js calls -- then resolveJudgmentModel() and renderAssembly()
// from agent-prompt.js. The task_context carries no `goal`, so db-assembly.js renders it as the
// TASK DETAILS section (AI-44), one `key: JSON` line per field, exactly as the executor would.
//
// AGENT-AGNOSTIC (§19d/§19e Rule #1, pattern:13). The agent id is a flag; the read map is keyed by
// capability slug, never by agent. The name jerry appears only in these comments -- the regression
// guard (tests/regression/agt-84-personal-agent.test.mjs) greps for it outside `//` lines.
//
// PRIVATE DATA. career_records is service-key only (AGT-82). This script prints counts, ids and the
// assembled prompt to the file or stream the caller names; it never writes a record to the repo.
//
// USAGE (credentials by NAME from public.runner_secrets, exported inline, never printed)
//   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scripts/personal-agent.js \
//     --render --agent=jerry --capability=career-resume-review [--target=pe-saas] [--ask=<text>]
//     [--input-file=<path>] [--out=<path>] [--json]
//   ... --write --agent=jerry --capability=career-resume-review --answer=<json | path to .json>
//     [--session-name=<n>] [--findings-out=<path>]   (AGT-655: security slugs only; needs --session-name)
//     ... and, when the answer's jobs[] marks a posting competitor, one market_leads row per
//     marked job; stdout gains `leads: n`.
//   ... --fetch-postings --agent=jerry
//   ... --fetch-linkedin-alerts --agent=jerry --out=<path> [--from=<addr>] [--days=<n>] [--json]
//   ... --tick=<ids> [--untick=<ids>] --agent=<strategy agent>   (AGT-650, attended only; prints
//       {confirmed, superseded, approved, dropped, library_ids}; exit 2 with the grant INSERT when the
//       agent holds no confirmed_fact grant)
//
// --render   reads the capability's kinds (READ_MAP) plus its `correction` records, assembles, and
//            prints the header + prompt (to --out when given); stderr `# model: <id>`; --json prints
//            {model, records_loaded, prompt_bytes} on stdout.
// --write    validates the answer (validateAnswer), then inserts records_to_write with
//            source '<slug> <ISO date>' and one `log` row '<slug> ran' whose data is the answer's
//            non-array top-level fields -- ONE insert statement, so nothing half-writes. Prints
//            {inserted, ids}. --answer takes inline JSON or a path to a JSON file (the runbook's
//            <scratch>.json), because an answer, like the records, can outgrow Windows argv.
// --fetch-postings  per watch_company record with data.board in greenhouse|lever|ashby and a
//            data.board_token, fetch the public board, keep product titles or a target's
//            data.titles entry, drop urls already stored, insert `posting` rows (status new).
//            A failed board is printed and skipped, never fabricated.
//
// --fetch-linkedin-alerts  reads the last --days (never fewer than 7) of alert mail from the stored
//            sender (else --from, else LINKEDIN_ALERT_SENDER), skips uids at or below the watermark,
//            drops job ids already stored as postings, writes {fetched_at, since, sender,
//            uidvalidity, cards[]} to --out, THEN inserts one `log` row 'fetch-linkedin-alerts ran'
//            (the next run's watermark), and prints {messages, cards, new, skipped_uid, known, out}.
//            No alert mail at all: surveys every linkedin.com sender and names them (exit 4).
//
// EXIT CODES: 0 ok; 2 missing/invalid input or credential, a refused answer, or a failed read/write;
// 3 the Yahoo connection or login failed (YAHOO_FAIL); 4 no alert mail from the sender, but other
// linkedin.com senders were seen.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { assemblePrompt } from '../api/prompt/db-assembly.js';
import { renderAssembly, resolveJudgmentModel } from './agent-prompt.js';
import { overBudget, recordHead } from './agent-prompt.js';
import { readMail } from '../lib/imap-readonly.js';
// AGT-655: the repo's own secret detectors, so a security answer can never carry a secret value.
import { scanText } from './audit-private-scan.js';

// Same tenant agent-prompt.js measured: every agent_configs / assignment row carries 'global'.
const TENANT = 'global';

// One Range page. PostgREST caps an unbounded GET at 1,000 rows, so a read past that needs pages.
// scripts/market-agent.js carries the identical unpaged get() (latent at 406 rows) and would share
// this constant; that is a 4th file, over this session's cap, and is FILED, not done here.
const PAGE_ROWS = 1000;

// The eleven kinds career_records_kind_check allows (measured 2026-09-23 from pg_constraint).
export const KINDS = [
  'resume_fact', 'target', 'ladder_rung', 'network_contact', 'log', 'market_requirement',
  'evidence', 'posting', 'watch_company', 'correction', 'review',
];

// What each capability reads. Keyed by capability slug, never by agent (kickoff §4).
const PROFILE = ['resume_fact', 'target', 'ladder_rung', 'evidence'];
export const READ_MAP = {
  'career-resume-review': PROFILE,
  'career-intro-pitch': PROFILE,
  'career-cover-letter': PROFILE,
  'career-strengths-gaps': [...PROFILE, 'market_requirement', 'posting'],
  'career-posting-review': [...PROFILE, 'market_requirement', 'posting'],
  'career-match-finder': [...PROFILE, 'market_requirement', 'posting'],
  'career-interview-prep': ['resume_fact', 'target', 'network_contact', 'log'],
  'career-outreach-plan': ['network_contact', 'target'],
  'career-market-watch': ['target', 'market_requirement', 'watch_company', 'posting'],
  'career-evidence-mining': ['evidence', 'resume_fact', 'target'],
  'career-growth-review': ['ladder_rung', 'target', 'log', 'review', 'evidence', 'resume_fact', 'market_requirement', 'posting'],
  'career-linkedin-alerts': ['resume_fact', 'target', 'ladder_rung', 'evidence', 'network_contact', 'posting', 'log'],
};

// AGT-543. The humor store's six kinds (humor_records_kind_check, AGT-542) and its OWN read map --
// never folded into READ_MAP, whose keys agt-84 pins to the live career-* capabilities. `correction`
// is in neither list: every humor correction row is read on every render (readRecords below).
export const HUMOR_KINDS = ['draft', 'grade', 'correction', 'topic', 'research', 'phrase_set'];
export const HUMOR_READ_MAP = {
  'humor-weekly-draft': ['draft', 'grade', 'topic', 'research', 'phrase_set'],
  'humor-topic-scout': ['draft', 'topic', 'phrase_set'],
};
// AGT-644. The strategy store's eleven kinds (strategy_records_kind_check, AGT-643) and its OWN read
// map, never folded into READ_MAP or HUMOR_READ_MAP. `correction` and `grade` are in no list: every
// one of them is read on every render (the store's correctionKinds below).
// AGT-650: the nine AGT-649 kinds (strategy_records_kind_check now allows twenty) and the two new slugs.
export const STRATEGY_KINDS = [
  'brief', 'review', 'readiness', 'offer', 'roadmap', 'acquirer', 'call', 'gap', 'research', 'correction', 'grade',
  'decision', 'commitment', 'study', 'source', 'method', 'case', 'kpi', 'target', 'fact',
];
export const STRATEGY_READ_MAP = {
  'strategy-daily-brief': ['brief', 'offer', 'acquirer', 'call', 'gap'],
  'strategy-weekly-review': ['offer', 'roadmap', 'acquirer', 'call', 'gap', 'review', 'research'],
  'strategy-readiness-check': ['readiness', 'offer', 'acquirer', 'roadmap'],
  'strategy-library-curate': ['gap'],
  'strategy-advise': ['offer', 'roadmap', 'acquirer', 'gap', 'research', 'decision', 'target', 'case'],
  'strategy-weekly-study': ['source', 'study', 'case', 'research'],
  'strategy-mentor-review': ['call', 'method', 'source', 'study', 'grade', 'kpi', 'commitment'],
};
// AGT-655. The security store's twelve kinds (security_records_kind_check, AGT-653) and its OWN read
// map, never folded into another. `correction` and `grade` are in no list: every one of them is read on
// every render (the store's correctionKinds). `inventory` is in no list either: the newest collector
// snapshot reaches the prompt as its own extra read (EXTRA_READS below), as facts, never as a head.
export const SECURITY_KINDS = [
  'inventory', 'classification', 'gap', 'scorecard', 'decision', 'digest', 'source', 'document', 'alert', 'call', 'correction', 'grade',
];
export const SECURITY_READ_MAP = {
  'security-exposure-scan': ['alert', 'gap'],
  'security-weekly-review': ['gap', 'classification', 'decision', 'source', 'scorecard', 'digest'],
  'security-deep-check': ['gap', 'classification', 'decision', 'scorecard'],
  'security-document-draft': ['document', 'classification', 'gap', 'decision'],
  'security-advise': ['gap', 'classification', 'decision', 'scorecard', 'document'],
};
// AGT-722. The writing store's ten kinds (writing_records_kind_check, AGT-721) and its OWN read map,
// never folded into another. `correction` and `grade` are in no list: every one of them is read on
// every render (the store's correctionKinds).
export const WRITING_KINDS = [
  'draft', 'proposal', 'match_report', 'fact_candidate', 'practice', 'source', 'method', 'correction', 'grade', 'rule',
];
export const WRITING_READ_MAP = {
  'writing-tailor': ['practice', 'method', 'rule', 'fact_candidate'],
  'writing-draft': ['draft', 'practice', 'method', 'rule', 'fact_candidate'],
  'writing-weekly-check': ['proposal', 'draft', 'practice', 'method', 'rule'],
  'writing-predraft': ['draft', 'match_report', 'practice', 'method', 'rule'],
  'writing-watch': ['source', 'practice', 'method'],
};
const WRITING_SLUGS = Object.keys(WRITING_READ_MAP);
// The kinds a model answer may write: never `correction` or `grade` (the principal's, written by the
// session with --principal) and never `rule` (the principal's, written only over the Supabase MCP).
export const WRITING_MODEL_KINDS = WRITING_KINDS.filter(k => !['correction', 'grade', 'rule'].includes(k));
export const WRITING_PRINCIPAL_KINDS = ['correction', 'grade'];
// AGT-810. The sales store's kinds and its OWN read map. A model answer writes only SALES_MODEL_KINDS; a
// --principal write only SALES_PRINCIPAL_KINDS (a status, a correction, a grade, a keyword call). The
// `agency` rows (the crawl's work list, ~92k) are in no list: only --crawl reads them, a batch at a time.
export const SALES_MODEL_KINDS = ['solicitation', 'rating', 'source', 'vocabulary', 'reminder'];
export const SALES_PRINCIPAL_KINDS = ['status', 'correction', 'grade', 'keyword'];
const SALES_SCAN_KINDS = ['source', 'keyword', 'solicitation', 'rating', 'status', 'vocabulary', 'reminder'];
export const SALES_READ_MAP = {
  'sales-scan': SALES_SCAN_KINDS,
  'sales-rate': SALES_SCAN_KINDS.filter(k => !['source', 'reminder'].includes(k)),
  'sales-ask': SALES_SCAN_KINDS,
};
export const SALES_STATUSES = ['New', 'Interested', 'Pass', 'Bidding', 'Won', 'Lost'];
export const SALES_REMINDER_DAYS = [10, 3];
export const CRAWL_DEFAULT = 40;
export const CRAWL_MAX = 200;
// AGT-805: `store_f` -- a change to the career offering is a proposal (data.size small|big), never a direct write.
export const PROPOSAL_TARGETS = ['linkedin', 'resume', 'store_f'];
export const STORE_F_PROPOSAL_SIZES = ['small', 'big'];
export const PUBLISHER_TYPES = ['recruiter', 'association', 'product_career', 'vendor'];
// The writing team reads' byte cuts (kickoff section 4).
export const WRITING_TEAM_BYTES = { career_writing: 8000, strategy_facts: 6000, market_messaging: 6000, napkin_direction: 5000 };
export const POSTINGS_MARKED_LIMIT = 5;
export const POSTING_TEXT_CHARS = 4000;
// One inventory section's byte cap; past it the section keeps its scalars (its counts) and drops its
// arrays, marked truncated. The whole inventory stays under INVENTORY_TOTAL_BYTES.
export const INVENTORY_SECTION_BYTES = 40000;
export const INVENTORY_TOTAL_BYTES = 150000;
// The slugs whose answer carries the same-day `urgent` flag --write reports.
export const SECURITY_URGENT_SLUGS = ['security-exposure-scan'];
// AGT-650: the query a slug with no --ask ranks its reads by (kickoff section 4). A slug with neither an
// ask nor a default reads in trust order, exactly as before.
export const STRATEGY_DEFAULT_QUERY = {
  'strategy-daily-brief': 'this week government procurement AI agents acquisitions',
  'strategy-weekly-review': 'this week government procurement AI agents acquisitions',
  'strategy-weekly-study': 'selling to government; selling a software business; AI and software product; pricing and packaging; go-to-market; founder and operator lessons',
};
// The Library's labels (personal_sources check constraints, AGT-643): eleven sections, seven trust
// levels, three sensitivities.
export const LIBRARY_SECTION_NAMES = [
  'identity', 'approach', 'ideas', 'facts', 'evidence', 'value', 'works', 'goals', 'market', 'taste', 'log',
];
export const LIBRARY_TRUST = ['john_confirmed', 'john_authored', 'measured', 'extracted', 'public_page', 'outside', 'vision'];
export const LIBRARY_SENSITIVITY = ['reusable', 'client_private', 'personal_private'];
// Which Library sections' TEXT a capability reads; every other item reaches it as a catalog line only.
export const LIBRARY_SECTIONS = {
  'strategy-daily-brief': ['value', 'ideas'],
  'strategy-weekly-review': ['value', 'approach', 'evidence', 'ideas', 'works'],
  'strategy-readiness-check': ['value', 'evidence', 'facts', 'approach'],
  'strategy-library-curate': [],
  'strategy-advise': ['value', 'approach', 'facts', 'evidence', 'works'],
  'strategy-weekly-study': [],
  'strategy-mentor-review': ['goals', 'value'],
};
// AGT-783: the Library items a capability reads FIRST -- ahead of the search hits, inside the same
// LIBRARY_BYTES -- selected by the labels an item already carries (its section and its trust), never by an
// id and never by who is reading. A capability absent from this map reads exactly as before.
export const LIBRARY_READ_FIRST = {
  'strategy-weekly-review': { sections: ['identity'], trust: ['john_confirmed', 'john_authored'] },
};
// AGT-722: the writing slugs' Library sections, in their OWN map (agt-644 pins LIBRARY_SECTIONS to the
// seven strategy slugs); readLibrary reads either. Every writing slug reads the same eight sections' text.
export const WRITING_LIBRARY_SECTIONS = Object.fromEntries(WRITING_SLUGS.map(c => [c, ['facts', 'identity', 'works', 'value', 'evidence', 'goals', 'approach', 'taste']]));
// AGT-722. The deny-aware Library's second line, keyed by capability: for a capability named here, a
// `client_private` item outside these sections never reaches the catalog. Absent capabilities are unchanged.
export const LIBRARY_PRIVATE_SECTIONS = Object.fromEntries(WRITING_SLUGS.map(c => [c, ['evidence', 'value']]));
// Career/Library lock step (John, 2026-11-23): the career slugs the principal writes with read what the
// writing slugs read -- the fixed facts read, the granted Library through the same deny-aware read, the
// goals -- plus `writing_notes`. Keyed by slug, in their OWN map (agt-722 pins WRITING_LIBRARY_SECTIONS to
// the five writing slugs). The scheduled career slugs are absent, so their renders are unchanged.
export const CAREER_LIBRARY_SLUGS = ['career-resume-review', 'career-intro-pitch', 'career-cover-letter',
  'career-strengths-gaps', 'career-posting-review', 'career-interview-prep'];
export const CAREER_LIBRARY_SECTIONS = Object.fromEntries(CAREER_LIBRARY_SLUGS.map(c => [c, ['facts', 'identity', 'works', 'value', 'evidence', 'goals', 'approach', 'taste']]));
for (const c of CAREER_LIBRARY_SLUGS) LIBRARY_PRIVATE_SECTIONS[c] = ['evidence', 'value'];
// The writing store's kinds a career render reads: the principal's corrections and grades whole, then the
// practice and method notes inside what is left of WRITING_NOTES_BYTES. NEVER `rule` (the blocked terms).
export const WRITING_NOTE_KINDS = ['correction', 'grade', 'practice', 'method'];
export const WRITING_NOTES_BYTES = 30000;
// The mark a career record carries once the Library holds the current statement of what it says.
export const SUPERSEDED_KEY = 'superseded_by';
// A capability that reads the head of every UNSECTIONED item (to label it), and how many characters.
export const LIBRARY_UNSECTIONED_HEADS = { 'strategy-library-curate': 2000 };
// The hard cap on the Library's text half; past it the catalog stays and the bodies drop.
// AGT-647: 200000 -> 60000 and a per-item cut, read in trust order, so a render carries the principal's
// highest-trust material first instead of whatever happens to sort first (the humorist's 1.2 MB lesson).
export const LIBRARY_BYTES = 60000;
export const LIBRARY_ITEM_CHARS = 12000;
// AGT-725: the fixed read's own hard cap, outside LIBRARY_BYTES; past it the master resume is cut first,
// then the profile text, never the facts. The selectors that name its items (data, never an agent id).
export const PROFILE_FACTS_BYTES = 40000;
export const PROFILE_FACTS_SECTION = 'facts';
export const PROFILE_KIND = 'linkedin_profile';
export const MASTER_RESUME_KIND = 'resume';
export const MASTER_RESUME_TITLE = /current master/i;
export const CURRENT_ROLE_DATES = /present/i;
// AGT-805: store F -- the principal's career offering and the market vocabulary map. The fixed read's
// own cap, outside LIBRARY_BYTES: the offering is never cut; past the cap the least-sighted terms drop.
export const STORE_F_KINDS = ['career_offering', 'market_term'];
export const STORE_F_BYTES = 30000;
export const STORE_F_STRENGTHS = ['strong', 'partial'];
// The slugs whose answer may carry market_terms (data; a reader-only slug such as the humor ones is absent).
export const STORE_F_WRITERS = ['strategy-weekly-review', 'strategy-weekly-study', 'strategy-advise',
  'writing-tailor', 'writing-predraft', 'writing-watch',
  'career-posting-review', 'career-match-finder', 'career-market-watch', 'career-linkedin-alerts',
  // AGT-806: the product lane's market and competitor work feeds the vocabulary map too (market-agent.js).
  'pmm-competitors', 'pmm-feature-signals', 'pmm-customer-profile', 'pmm-feature-benefits'];
// Kinds that reach the catalog as one count line each, never row by row (141 voice samples on 2026-11-11).
export const LIBRARY_COUNT_ONLY_KINDS = ['linkedin_post', 'linkedin_comment'];
// The research verdict an idea-board read keeps per entry when the agent has no note column (AGT-647).
export const NAPKIN_VERDICT_CHARS = 400;
// AGT-648: kinds a capability never reads as TEXT (they stay catalog lines). A strategy answer is about
// the business, so the principal's resumes and cover letters, which match "product" in nearly every
// ask, only crowd the cap.
const CAREER_DOC_KINDS = ['resume', 'cover_letter'];
export const LIBRARY_TEXT_SKIP_KINDS = Object.fromEntries(['strategy-daily-brief', 'strategy-weekly-review',
  'strategy-readiness-check', 'strategy-library-curate', 'strategy-advise', 'strategy-weekly-study', 'strategy-mentor-review']
  .map(c => [c, CAREER_DOC_KINDS]));
// AGT-722: the watch reads method, not the record -- every granted kind but the voice samples and the
// profile stays a catalog line.
LIBRARY_TEXT_SKIP_KINDS['writing-watch'] = ['confirmed_fact', 'cover_letter', 'document', 'goals', 'linkedin_comment',
  'linkedin_position', 'linkedin_post', 'product_snapshot', 'resume', 'synthesis', 'vision'];
// The capabilities whose answer may carry labels[] for the catalog rows.
export const LIBRARY_CURATORS = ['strategy-library-curate'];
// The write check's constants: the one emoji, always last (rule 1); the hard ceiling in code points;
// the ~200 target the summary reports against (never a quota); the 14-day window every humor read
// uses (AGO = now - 14 days, computed per call so a long-lived import never goes stale).
export const SUNGLASSES = '\u{1F60E}';
// They are DEFAULTS only: the live values are data, read at --write from the guardrails Skill row's
// traits.length_ceiling / traits.length_target (John 2026-10-23: a length rule is a writing rule, so
// it changes as data, never as code). humorLimits() falls back here when the row carries none.
export const HUMOR_CEILING = 280;
export const HUMOR_TARGET = 200;
export const HUMOR_LIMITS_SKILL = 'hw-guardrails';
const HUMOR_LIMIT_MAX = 3000; // LinkedIn's own post cap; a value above it is a typo, not a rule

// traits -> {ceiling, target}; each must be a positive integer up to HUMOR_LIMIT_MAX, else its default.
export function humorLimits(traits) {
  const pick = (v, dflt) => (Number.isInteger(v) && v > 0 && v <= HUMOR_LIMIT_MAX ? v : dflt);
  const t = traits && typeof traits === 'object' ? traits : {};
  return { ceiling: pick(t.length_ceiling, HUMOR_CEILING), target: pick(t.length_target, HUMOR_TARGET) };
}
const RECENT_MS = 14 * 24 * 3600 * 1000;
const agoIso = () => new Date(Date.now() - RECENT_MS).toISOString();
// A draft already posted, or written before the window, is not this week's material.
const LIVE_DRAFTS = {
  draft: rec => rec?.data?.status !== 'posted' && !(Date.parse(rec?.created_at) < Date.now() - RECENT_MS),
};

// A read filter, keyed by CAPABILITY and then by kind (AGT-154). It was keyed by kind alone, which
// made "postings not yet reviewed" a property of the posting kind rather than of the one capability
// that wants it -- so every later reader of `posting` silently inherited it. Match-finder's filter
// is unchanged; alert review deliberately has no entry, because its verification rules count the
// reposting history and its skip rule reads the already-applied rows, both of which live in the
// postings match-finder filters out.
// AGT-588: still no FILTER here; KIND_WINDOWS bounds its posting and log reads to 14 days.
// AGT-106: the mirror of match-finder's predicate -- it drops only the raw `status:'new'` intake
// cards (what --fetch-postings and the alert intake write) and keeps every other status, null too.
const REVIEWED_POSTINGS = { posting: rec => rec?.data?.status !== 'new' };

// AGT-156. The Sunday market watch reads the alert postings and ONLY those. Declared here, beside
// REVIEWED_POSTINGS and ahead of KIND_FILTERS, because the object literal below evaluates at module
// load; postingChannel() is a hoisted function declaration and is only called when a row is read.
const LINKEDIN_ALERT_POSTINGS = { posting: rec => postingChannel(rec) === 'linkedin-alert' };

// AGT-588: a read WINDOW in days, keyed like KIND_FILTERS; evergreen kinds are never windowed.
const RECENT_KINDS = { posting: 14, log: 14, market_requirement: 14 };
export const KIND_WINDOWS = Object.fromEntries(['career-strengths-gaps', 'career-posting-review', 'career-match-finder',
  'career-interview-prep', 'career-market-watch', 'career-linkedin-alerts', 'career-growth-review'].map(c => [c, RECENT_KINDS]));

export const KIND_FILTERS = {
  'career-match-finder': { posting: rec => rec?.data?.status === 'new' },
  // AGT-156. Sunday reads the alert postings and only those; the growth review keeps REVIEWED_POSTINGS
  // (both channels) and the alert review keeps no entry at all -- its rules count every posting row.
  'career-market-watch': LINKEDIN_ALERT_POSTINGS,
  'career-strengths-gaps': REVIEWED_POSTINGS,
  'career-posting-review': REVIEWED_POSTINGS,
  'career-growth-review': REVIEWED_POSTINGS,
  // AGT-543: both humor capabilities drop a posted or out-of-window draft.
  'humor-weekly-draft': LIVE_DRAFTS,
  'humor-topic-scout': LIVE_DRAFTS,
  // AGT-810: the scan leaves out a source that refuses automated reading; `partly` and `unknown` are tried.
  'sales-scan': { source: rec => rec?.data?.readable !== 'no' },
};

// Extra, capability-specific reads that are not the capability's own record store. The value names
// the task_context key -- one string, or (AGT-543) a list of keys, each read by EXTRA_READERS below
// and set to null when it comes back empty.
const HUMOR_EXTRA_READS = ['market', 'career', 'napkin', 'personal_sources', 'week'];
const STRATEGY_EXTRA_READS = ['library', 'market', 'career', 'napkin', 'week'];
// AGT-650: every strategy slug but curate also reads `memory` and `product`; the study and the mentor
// review read `sources`; the mentor review, the advise and the brief read `goals`.
const MENTOR_READS = ['memory', 'product'];
const WRITING_BASE_READS = ['library', 'goals'];
const WRITING_TEAM_READS = ['career_writing', 'strategy_facts', 'market_messaging', 'napkin_direction'];
// AGT-725: the fixed read of the confirmed facts, the current LinkedIn text and the master resume, listed
// FIRST so it reaches the task context before the ranked Library (facts first is the guardrail's order).
const WRITING_FIXED_READS = ['profile_facts', ...WRITING_BASE_READS];
// Central facts: the slugs outside the writing and career stores that answer or draft for the principal
// read the facts section whole (`central_facts`, the facts half of `profile_facts`, outside LIBRARY_BYTES)
// and the writing notes, listed FIRST so both reach the task context before the ranked Library.
export const CENTRAL_FACTS_SLUGS = ['strategy-readiness-check', 'strategy-advise', 'humor-weekly-draft'];
const CENTRAL_READS = ['central_facts', 'writing_notes'];
export const EXTRA_READS = {
  'career-linkedin-alerts': 'competitors',
  'humor-weekly-draft': [...CENTRAL_READS, ...HUMOR_EXTRA_READS],
  'humor-topic-scout': HUMOR_EXTRA_READS,
  // AGT-644: every strategy slug reads the Library, the team's stores and the week; the readiness
  // check and the weekly review also read the vision corpus.
  'strategy-daily-brief': [...STRATEGY_EXTRA_READS, ...MENTOR_READS, 'goals'],
  // AGT-647: no separate 'vision' read -- the vision documents are Library items (AGT-645) -- and each
  // capability reads only the team stores its job needs: the brief and the weekly review see what
  // changed (all five); a readiness check needs the Library and the market; curation needs the Library.
  'strategy-weekly-review': [...STRATEGY_EXTRA_READS, ...MENTOR_READS],
  // AGT-655: the readiness check and the advise also read `security` -- the security store's newest
  // scorecard and its open blockers (shared data; the reader names a table, never an agent).
  'strategy-readiness-check': [...CENTRAL_READS, 'library', 'market', ...MENTOR_READS, 'security'],
  'strategy-library-curate': ['library'],
  // A question or a draft review: the Library, the market and the idea board; no postings, no week.
  'strategy-advise': [...CENTRAL_READS, 'library', 'market', 'napkin', ...MENTOR_READS, 'goals', 'security'],
  'strategy-weekly-study': ['library', ...MENTOR_READS, 'sources'],
  'strategy-mentor-review': ['library', ...MENTOR_READS, 'sources', 'goals'],
  // AGT-655: every security slug reads the newest collector inventory; the exposure scan also reads the
  // one before it, so a change since the last scan is a fact, not a model's recollection.
  'security-exposure-scan': ['inventory', 'inventory_previous'],
  'security-weekly-review': ['inventory'],
  'security-deep-check': ['inventory'],
  'security-document-draft': ['inventory'],
  'security-advise': ['inventory'],
  // AGT-722: every writing slug reads the Library and the goals; all but the watch read the career,
  // strategy, market and idea-board stores (each cut to WRITING_TEAM_BYTES); the pre-draft also reads
  // the postings marked apply that carry no draft yet. Readers name tables, never agents.
  // AGT-725: all but the watch also read `profile_facts` (WRITING_FIXED_READS).
  'writing-tailor': [...WRITING_FIXED_READS, ...WRITING_TEAM_READS],
  'writing-draft': [...WRITING_FIXED_READS, ...WRITING_TEAM_READS],
  'writing-weekly-check': [...WRITING_FIXED_READS, ...WRITING_TEAM_READS],
  'writing-predraft': [...WRITING_FIXED_READS, ...WRITING_TEAM_READS, 'postings_marked'],
  'writing-watch': WRITING_BASE_READS,
  // Career/Library lock step: the same fixed reads the writing slugs carry, plus the writing notes.
  ...Object.fromEntries(CAREER_LIBRARY_SLUGS.map(c => [c, [...WRITING_FIXED_READS, 'writing_notes']])),
  // AGT-810: the scan and the ask read the reminders due today, computed (salesRemindersDue), never judged.
  'sales-scan': ['reminders_due'],
  'sales-ask': ['reminders_due'],
};
// AGT-805: store F is read FIRST by every slug of the strategy, writing, career and humor maps -- by map
// membership, data-only, never by agent; the security slugs are absent. (career-linkedin-alerts:
// 'competitors' becomes ['store_f', 'competitors'].) AGT-810: the sales map joins the list.
export const STORE_F_SLUGS = [...new Set([STRATEGY_READ_MAP, WRITING_READ_MAP, READ_MAP, HUMOR_READ_MAP, SALES_READ_MAP].flatMap(m => Object.keys(m)))];
for (const s of STORE_F_SLUGS) EXTRA_READS[s] = ['store_f', ...[].concat(EXTRA_READS[s] ?? [])];
// AGT-650: the team reads a strategy render carries are cut to these byte budgets, the rows that share
// the most stems with the query kept first (newest first on a tie, and with no query), so the memory,
// product and goals blocks fit inside the 150,000-byte render without raising LIBRARY_BYTES. Measured
// 2026-11-12 before this change: market 27 KB, career 30 KB, napkin 40 KB, week 18 KB, and the brief and
// weekly-review renders at 189 KB and 198 KB.
export const STRATEGY_TEAM_BYTES = { market: 7000, career: 6000, napkin: 8000, week: 5000 };
export const MEMORY_BYTES = 20000;
export const MEMORY_SEARCH_LIMIT = 12;
export const LIBRARY_SEARCH_LIMIT = 30;

// The evidence sources the design named, read-only (git log, files). Paths only -- no remote, no
// credential. deepbench-personal is the personal-lane clone of dev -- never the shared checkout
// C:/Projects/deepbench-frontend, which is deliberately stale. The last entry is a single file.
export const REPOS = [
  'C:/Projects/deepbench-personal',
  'C:/Projects/deepbench-backend',
  'C:/Projects/nigp-analyzer',
  'C:/Projects/interviewquestions',
  'C:/Projects/interviewquestions-evidence',
  'C:/Projects/john-leonard-profile.md',
];

const BOARDS = ['greenhouse', 'lever', 'ashby'];
const RECORD_FIELDS = 'id,kind,title,body,data,target_row,source,created_at';
const HUMOR_FIELDS = 'id,kind,title,body,data,source,created_at';
const STRATEGY_FIELDS = 'id,kind,title,body,data,source,created_at';
const SECURITY_FIELDS = 'id,kind,title,body,data,source,created_at';

// AGT-543. Which store a capability reads, decided by WHICH MAP holds its slug -- data, never an
// `if (capability === ...)` and never an agent id (pattern:2, pattern:13). The career store keeps its
// --target narrowing, its per-capability corrections and its repos; the humor store has no target_row,
// reads every correction, carries no repos, and writes through writeHumor (no `log` row).
const STORES = [
  { table: 'career_records', fields: RECORD_FIELDS, map: READ_MAP, targeted: true, allCorrections: false, repos: REPOS, write: null },
  { table: 'humor_records', fields: HUMOR_FIELDS, map: HUMOR_READ_MAP, targeted: false, allCorrections: true, repos: null, write: writeHumor },
  // AGT-644: the strategy store reads every `correction` AND every `grade` (grades travel with corrections).
  { table: 'strategy_records', fields: STRATEGY_FIELDS, map: STRATEGY_READ_MAP, targeted: false, allCorrections: true, correctionKinds: ['correction', 'grade'], repos: null, write: writeStrategy },
  // AGT-655: the security store, the same shape as the strategy one.
  { table: 'security_records', fields: SECURITY_FIELDS, map: SECURITY_READ_MAP, targeted: false, allCorrections: true, correctionKinds: ['correction', 'grade'], repos: null, write: writeSecurity },
  // AGT-722: the writing store, the same shape again.
  // AGT-810: `principal: true` -- the store takes the principal's own words through --write --principal.
  { table: 'writing_records', fields: 'id,kind,title,body,data,source,created_at', map: WRITING_READ_MAP, targeted: false, allCorrections: true, correctionKinds: ['correction', 'grade'], repos: null, write: writeWriting, principal: true },
  // AGT-810: the sales store, the writing shape plus each record's data (the facts sit there, which
  // recordHead drops) and the crawl, a flag on its scan slug that hands render and write to the crawl.
  { table: 'sales_records', fields: 'id,kind,title,body,data,source,created_at', map: SALES_READ_MAP, targeted: false, allCorrections: true, correctionKinds: ['correction', 'grade'], repos: null, write: writeSales,
    withData: true, principal: true, crawl: { slug: 'sales-scan', render: renderCrawl, write: writeCrawl } },
];

export function storeFor(capability) {
  return STORES.find(s => Object.prototype.hasOwnProperty.call(s.map, capability)) ?? null;
}

// --- AGT-543: the humor write check ------------------------------------------------------------
//
// Pure. Every rule the design marks "write check" is a property of this code path, never an
// instruction the model is asked to obey (pattern:10). Lengths are CODE POINTS ([...t]), so the
// emoji counts as one character, as the principal counts it.
export function humorCounts(text) {
  const t = String(text ?? '');
  return {
    char_count: [...t].length,
    word_count: t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length,
  };
}

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One draft text -> null when it passes, else the reason. A deny entry is matched case-insensitively
// and bounded by non-alphanumerics, and the reason names its INDEX, never the entry: the deny list is
// private (customer and product names) and a refusal message can reach a run summary.
function humorTextError(text, refs, denyList, ceiling = HUMOR_CEILING) {
  if (typeof text !== 'string' || !text) return 'has no text';
  const cps = [...text];
  if (cps[cps.length - 1] !== SUNGLASSES) return 'does not end in the sunglasses emoji (U+1F60E)';
  if (cps.length > ceiling) return `is ${cps.length} characters, over the ${ceiling} ceiling`;
  const wide = cps.slice(0, -1).find(c => c.codePointAt(0) > 0x7f);
  if (wide !== undefined) return `carries U+${wide.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} -- plain ASCII only apart from the closing emoji`;
  if ((text.match(/!/g) || []).length > 1) return 'carries more than one exclamation mark';
  if (text.includes('#')) return 'carries a hashtag';
  for (const [i, name] of (Array.isArray(denyList) ? denyList : []).entries()) {
    if (typeof name !== 'string' || !name.trim()) continue;
    if (new RegExp(`(^|[^A-Za-z0-9])${escapeRe(name.trim())}($|[^A-Za-z0-9])`, 'i').test(text)) {
      return `names deny-list entry ${i}`;
    }
  }
  if (!Array.isArray(refs) || refs.length === 0) return 'carries no source_refs';
  return null;
}

const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// The humor answer, checked before anything is written. denyList null = the deny check is skipped
// (the caller says so on stderr). Returns {ok, counts} -- one {char_count, word_count} per `draft`
// row in records_to_write, in order: the counts --write stores on those rows -- or {error}.
export function validateHumorAnswer(answer, denyList, ceiling = HUMOR_CEILING) {
  if (!isPlainObject(answer)) return { error: 'the answer must be a JSON object' };
  const items = answer.records_to_write;
  if (!Array.isArray(items)) return { error: 'the answer carries no records_to_write array' };
  const counts = [];
  for (const [i, item] of items.entries()) {
    if (!isPlainObject(item)) return { error: `records_to_write[${i}] is not an object` };
    if (!HUMOR_KINDS.includes(item.kind)) return { error: `records_to_write[${i}] has unknown kind "${item.kind}"` };
    if (typeof item.title !== 'string' || !item.title.trim()) {
      return { error: `records_to_write[${i}] (${item.kind}) has no title` };
    }
    if (item.data !== undefined && !isPlainObject(item.data)) {
      return { error: `records_to_write[${i}].data must be an object` };
    }
    if (item.kind === 'draft') {
      const why = humorTextError(item.data?.text, item.data?.source_refs, denyList, ceiling);
      if (why) return { error: `records_to_write[${i}] (draft) data.text ${why}` };
      counts.push(humorCounts(item.data.text));
    }
  }
  if (answer.drafts !== undefined) {
    if (!Array.isArray(answer.drafts)) return { error: 'drafts must be an array' };
    for (const [i, d] of answer.drafts.entries()) {
      if (!isPlainObject(d)) return { error: `drafts[${i}] is not an object` };
      const why = humorTextError(d.text, d.source_refs, denyList, ceiling);
      if (why) return { error: `drafts[${i}].text ${why}` };
    }
  }
  if (answer.napkin_notes !== undefined) {
    if (!Array.isArray(answer.napkin_notes)) return { error: 'napkin_notes must be an array' };
    for (const [i, n] of answer.napkin_notes.entries()) {
      if (!isPlainObject(n) || n.entry_id === undefined || n.entry_id === null || String(n.entry_id).trim() === '') {
        return { error: `napkin_notes[${i}] has no entry_id` };
      }
      if (typeof n.note !== 'string' || [...n.note].length > 200) {
        return { error: `napkin_notes[${i}].note is missing or over 200 characters` };
      }
    }
  }
  return { ok: true, counts };
}

// The ONE Napkin write this script makes: the agent's own two columns, named from the agent id. The
// id is checked against the column-name shape BEFORE it reaches a PostgREST select or body, so no
// flag value can address another column.
export function napkinPatch(agent, note, at) {
  if (typeof agent !== 'string' || !/^[a-z][a-z0-9_]*$/.test(agent)) {
    throw new Error(`agent id "${agent}" cannot name a Napkin column`);
  }
  return { [`${agent}_note`]: note, [`${agent}_noted_at`]: at };
}

// --- AGT-268: telling a FETCHED posting from a capability WRITE-BACK ---------------------------
//
// `source` is the discriminator that already exists on every posting row: --fetch-postings stamps
// `fetch-postings <ISO date>`, and every capability write-back stamps `<slug> <ISO date>` (measured
// 2026-09-29: 310 posting rows, 148 fetch / 162 career-). Until now `source` was never selected,
// nothing in the prompt told the two apart, and no code computed a "fetched postings" count -- so
// the 2026-09-27 "68 of 216 fetched postings had no text" was a model counting rows it could not
// distinguish. The split is now a deterministic value computed here, never a judgment a model is
// asked to make (pattern:10), at the narrowest layer that works -- no 12th kind, no migration, no
// re-pointing of write-backs, no KIND_FILTERS change (pattern:8).
//
// Reads `origin` first so it is correct on BOTH shapes: the raw PostgREST row (which carries
// `source`) and the record readRecords pushes into the prompt (which carries the label but never
// the raw `source`, §19d/§19e Rule #1).
export function postingOrigin(rec) {
  if (rec?.origin === 'fetched' || rec?.origin === 'write-back') return rec.origin;
  return String(rec?.source || '').startsWith('fetch-') ? 'fetched' : 'write-back';
}

// AGT-156: the CHANNEL -- which intake a posting arrived through -- derived from the same `source`
// stamp, and read from `channel` first so it is correct on BOTH shapes, exactly as postingOrigin():
// the raw PostgREST row carries `source`, the record readRecords pushes into the prompt carries the
// label but never the raw stamp (ARCHITECTURE.md 19d/19e Rule #1). Both write paths that produce an
// alert posting stamp a string containing `linkedin-alert`: the capability write-back
// `career-linkedin-alerts <date>` and the intake log `fetch-linkedin-alerts <date>`. Everything else
// -- `fetch-postings <date>`, `career-market-watch <date>` and every other capability stamp -- is a
// board posting.
export function postingChannel(rec) {
  if (rec?.channel === 'linkedin-alert' || rec?.channel === 'board') return rec.channel;
  return String(rec?.source || '').includes('linkedin-alert') ? 'linkedin-alert' : 'board';
}

// Over the posting records THIS PROMPT CARRIES -- the filtered set, not the table -- so the count
// can only ever claim what the capability actually saw (ARCHITECTURE.md §19k).
export function postingCoverage(rows) {
  const coverage = { fetched: 0, fetched_with_text: 0, write_backs: 0 };
  for (const rec of Array.isArray(rows) ? rows : []) {
    if (postingOrigin(rec) === 'fetched') {
      coverage.fetched += 1;
      if (rec?.data?.text || rec?.has_text) coverage.fetched_with_text += 1;
    } else {
      coverage.write_backs += 1;
    }
  }
  return coverage;
}

function fail(message) {
  console.error(`personal-agent: ${message}`);
  process.exit(2);
}

// --- AGT-155: the competitor leads inbox -------------------------------------------------------
//
// PUBLIC FACTS ONLY, BY CONSTRUCTION (pattern:10, pattern:99). The answer never composes a lead
// object. A lead is derived here from FOUR named fields of a job the answer already marked
// `competitor: true` -- company, url, competitor_why and the optional what_they_sell. The job id,
// the title, the fit, the legit verdict and the act call have no route into the row, so "public
// facts only" is a property of the code path rather than an instruction the model is asked to obey.
// The eight keys below are the row, in order; the regression guard asserts Object.keys() equals them.
export const LEAD_COLUMNS = [
  'company', 'what_they_sell', 'overlap_with_deepbench', 'public_url', 'seen_on',
  'source_capability', 'status', 'session_name',
];

export function leadsFromAnswer(answer, capability = null, seenOn = null, sessionName = null) {
  const jobs = Array.isArray(answer?.jobs) ? answer.jobs : [];
  return jobs.filter(job => job?.competitor === true).map(job => ({
    company: job.company,
    what_they_sell: job.what_they_sell ?? null,
    overlap_with_deepbench: job.competitor_why,
    public_url: job.url,
    seen_on: seenOn,
    source_capability: capability,
    status: 'new',
    session_name: sessionName,
  }));
}

// A tracking URL is a personal fact wearing a link's clothes: trackingId / otpToken identify the
// mailbox the alert was sent to, and the /comm/ form is the mail-client redirect that carries them.
// Only the canonical public posting URL is ever stored, so these are refused before any write.
//
// AGT-154 extends this ONE list to every records_to_write url rather than declaring a second copy
// (pattern:14, pattern:15): AGT-155 applied it to a lead's public_url, but the same alert url also
// reaches career_records as a posting's data.url, and a rule with two homes drifts. `/comm/` is the
// broader form of the alert review's `/comm/jobs/` and already refuses it.
export const TRACKING_FORMS = [/trackingId=/i, /otpToken=/i, /\/comm\//i];

export function validateLeads(leads) {
  if (!Array.isArray(leads)) return { error: 'leads must be an array' };
  for (const [i, lead] of leads.entries()) {
    const at = `lead[${i}]`;
    if (lead === null || typeof lead !== 'object' || Array.isArray(lead)) return { error: `${at} is not an object` };
    for (const field of ['company', 'overlap_with_deepbench', 'public_url']) {
      if (typeof lead[field] !== 'string' || !lead[field].trim()) {
        return { error: `${at} has no ${field} -- a competitor job needs a company, a competitor_why and a url` };
      }
    }
    if (!lead.public_url.startsWith('https://')) {
      return { error: `${at}.public_url is not an https:// url: ${lead.public_url}` };
    }
    const tracking = TRACKING_FORMS.find(re => re.test(lead.public_url));
    if (tracking) {
      return { error: `${at}.public_url carries a tracking form (${tracking.source}) -- store the canonical public url only` };
    }
  }
  return { ok: true };
}

// The answer's records_to_write, checked before anything is written: every item needs a kind the
// table allows and a non-empty title. The leads the answer implies are checked here too, so a bad
// lead refuses the WHOLE answer and neither table is touched. Returns {ok} or {error}.
export function validateAnswer(answer) {
  if (answer === null || typeof answer !== 'object' || Array.isArray(answer)) {
    return { error: 'the answer must be a JSON object' };
  }
  const items = answer.records_to_write;
  if (!Array.isArray(items)) return { error: 'the answer carries no records_to_write array' };
  for (const [i, item] of items.entries()) {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      return { error: `records_to_write[${i}] is not an object` };
    }
    if (!KINDS.includes(item.kind)) return { error: `records_to_write[${i}] has unknown kind "${item.kind}"` };
    if (typeof item.title !== 'string' || !item.title.trim()) {
      return { error: `records_to_write[${i}] (${item.kind}) has no title` };
    }
    if (item.data !== undefined && (item.data === null || typeof item.data !== 'object' || Array.isArray(item.data))) {
      return { error: `records_to_write[${i}].data must be an object` };
    }
    // AGT-154: no tracking url reaches career_records, and a posting's id and url must agree. Both
    // are checked HERE, before any write, so "the canonical public url only" is a property of the
    // code path and not an instruction the model is asked to obey (pattern:10).
    const url = item.data?.url;
    if (url !== undefined && typeof url !== 'string') {
      return { error: `records_to_write[${i}].data.url must be a string` };
    }
    if (typeof url === 'string') {
      const tracking = TRACKING_FORMS.find(re => re.test(url));
      if (tracking) {
        return { error: `records_to_write[${i}].data.url carries a tracking form (${tracking.source}) -- store the canonical public url only` };
      }
    }
    const jobId = item.data?.linkedin_job_id;
    if (item.kind === 'posting' && jobId !== undefined && jobId !== null) {
      const canonical = jobUrl(jobId);
      if (url !== canonical) {
        return { error: `records_to_write[${i}] is a posting for linkedin_job_id ${jobId} whose data.url is ${JSON.stringify(url)} -- it must be ${canonical}, rebuilt from the id` };
      }
    }
  }
  const leads = validateLeads(leadsFromAnswer(answer));
  if (leads.error) return leads;
  return { ok: true };
}

// Keep postings whose title word-matches "product" (case-insensitive) or contains one of the
// targets' data.titles entries; drop any url already stored and any url repeated in the batch.
export function pickPostings(postings, titles = [], existingUrls = []) {
  const seen = new Set(existingUrls);
  const wanted = (titles || []).filter(t => typeof t === 'string' && t.trim()).map(t => t.trim().toLowerCase());
  const kept = [];
  for (const p of postings || []) {
    if (!p?.url || !p?.title) continue;
    const title = String(p.title);
    const lower = title.toLowerCase();
    const match = /\bproduct\b/i.test(title) || wanted.some(t => lower.includes(t));
    if (!match || seen.has(p.url)) continue;
    seen.add(p.url);
    kept.push(p);
  }
  return kept;
}

// One board's public JSON -> [{title, url, text}]. Shapes are the boards' documented public APIs.
const stripHtml = html => String(html || '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export function normalizeBoard(board, json) {
  if (board === 'greenhouse') {
    return (json?.jobs || []).map(j => ({ title: j.title, url: j.absolute_url, text: stripHtml(j.content) }));
  }
  if (board === 'lever') {
    return (Array.isArray(json) ? json : []).map(j => ({ title: j.text, url: j.hostedUrl, text: j.descriptionPlain || stripHtml(j.description) }));
  }
  if (board === 'ashby') {
    return (json?.jobs || []).map(j => ({ title: j.title, url: j.jobUrl, text: j.descriptionPlain || stripHtml(j.descriptionHtml) }));
  }
  return [];
}

function boardUrl(board, token) {
  const t = encodeURIComponent(token);
  if (board === 'greenhouse') return `https://boards-api.greenhouse.io/v1/boards/${t}/jobs?content=true`;
  if (board === 'lever') return `https://api.lever.co/v0/postings/${t}?mode=json`;
  return `https://api.ashbyhq.com/posting-api/job-board/${t}`;
}

const idList = v => String(v ?? '').split(',').map(s => s.trim()).filter(Boolean);

export function parseArgs(argv) {
  const out = { json: false };
  const modes = [];
  for (const raw of argv) {
    const m = /^--([a-z-]+)(?:=([\s\S]*))?$/.exec(raw);
    if (!m) return { error: `unrecognized argument "${raw}"` };
    const [, key, value] = m;
    switch (key) {
      case 'render': case 'write': case 'fetch-postings': case 'fetch-linkedin-alerts': modes.push(key); break;
      case 'agent': out.agent = value; break;
      case 'capability': out.capability = value; break;
      case 'target': out.target = value; break;
      case 'ask': out.ask = value; break;
      case 'input-file': out.inputFile = value; break;
      case 'out': out.out = value; break;
      case 'answer': out.answer = value; break;
      case 'session-name': out.sessionName = value; break;
      case 'json': out.json = true; break;
      case 'from': out.from = value; break;
      case 'days': out.days = value; break;
      // AGT-650: the attended confirm. --tick names the facts to confirm and the methods to approve;
      // --untick the ones to drop. Comma-separated strategy_records ids.
      case 'tick': modes.push('tick'); out.tick = idList(value); break;
      case 'untick': out.untick = idList(value); break;
      // AGT-655: where a security --write puts the findings ingest file for scripts/audit-ledger.js.
      case 'findings-out': out.findingsOut = value; break;
      // AGT-722: the session writes the principal's own words (a grade, a correction) -- never a model answer.
      case 'principal': out.principal = true; break;
      // AGT-810: a batch of the crawl, on the slug its store names (store.crawl.slug).
      case 'crawl': out.crawl = value === undefined ? String(CRAWL_DEFAULT) : value; break;
      default: return { error: `unrecognized flag "--${key}"` };
    }
  }
  if (modes.length !== 1) return { error: 'exactly one of --render, --write, --fetch-postings, --fetch-linkedin-alerts, --tick is required' };
  out.mode = modes[0];
  if (!out.agent) return { error: '--agent=<agents.id> is required' };
  if (out.untick && out.mode !== 'tick') return { error: '--untick is used only with --tick' };
  if (out.mode === 'tick') {
    out.untick = out.untick ?? [];
    const all = [...out.tick, ...out.untick];
    if (!all.length) return { error: '--tick=<ids> [--untick=<ids>] names at least one strategy_records id' };
    const bad = all.find(id => !UUID.test(id));
    if (bad) return { error: `--tick/--untick id "${bad}" is not a uuid` };
    if (new Set(all).size !== all.length) return { error: 'an id is named twice across --tick and --untick' };
    return out;
  }
  if (out.mode === 'fetch-linkedin-alerts') {
    if (!out.out) return { error: '--out=<path> is required with --fetch-linkedin-alerts' };
    if (out.days !== undefined && !/^\d+$/.test(out.days)) return { error: '--days must be a whole number' };
    // John's week-back rule: never read fewer than 7 days.
    out.days = Math.max(7, Number(out.days ?? 7));
    return out;
  }
  if (out.mode !== 'fetch-postings') {
    if (!out.capability) return { error: '--capability=<slug> is required' };
    // AGT-543: either read map -- the career one or the humor one.
    if (!storeFor(out.capability)) return { error: `--capability "${out.capability}" is not in the read map` };
  }
  if (out.mode === 'write' && !out.answer) return { error: '--answer=<json | path> is required with --write' };
  if (out.findingsOut !== undefined && (out.mode !== 'write' || !out.findingsOut)) return { error: '--findings-out=<path> is used only with --write' };
  if (out.principal && (out.mode !== 'write' || !storeFor(out.capability)?.principal)) return { error: "--principal is used only with --write on a slug whose store takes the principal's words" };
  if (out.crawl !== undefined) {
    if (!/^\d+$/.test(out.crawl) || Number(out.crawl) < 1 || Number(out.crawl) > CRAWL_MAX) return { error: `--crawl=<n> must be a whole number 1 to ${CRAWL_MAX}` };
    if (out.mode !== 'render' && out.mode !== 'write') return { error: '--crawl is used only with --render or --write' };
    if (storeFor(out.capability)?.crawl?.slug !== out.capability) return { error: `--crawl is used only on a store's crawl slug, not "${out.capability}"` };
    out.crawl = Number(out.crawl);
  }
  if (out.findingsOut && !out.sessionName) return { error: '--findings-out needs --session-name=<name> (the ingest file is found_by session:<name>)' };
  return out;
}

function rest() {
  const root = String(process.env.SUPABASE_URL).replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_KEY;
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  async function get(pq) {
    const n = pq.split('?')[0], short = 'a short read is an error, never a smaller prompt';
    const one = /[?&]limit=/.test(pq); // a caller with its own ceiling gets one page
    const out = []; let total = 0;
    for (let from = 0; ; from += PAGE_ROWS) {
      const r = await fetch(`${root}/rest/v1/${pq}`, { headers: { ...headers, 'Range-Unit': 'items', Range: `${from}-${from + PAGE_ROWS - 1}`, Prefer: 'count=exact' } });
      if (!r.ok) throw new Error(`GET ${n} returned HTTP ${r.status} ${await r.text()}`);
      const rows = await r.json();
      total = Number(String(r.headers.get('content-range') || '').split('/')[1]);
      out.push(...rows);
      if (one) return out;
      if (!Number.isFinite(total)) throw new Error(`GET ${n} sent no content-range total -- ${short}`);
      if (rows.length < PAGE_ROWS) break;
      if (!/[?&]order=/.test(pq)) throw new Error(`GET ${n} has ${total} rows and no order= -- a page boundary may skip a row`);
    }
    if (out.length !== total) throw new Error(`GET ${n} returned ${out.length} of ${total} rows -- ${short}`);
    return out;
  }
  async function insert(table, rows) {
    const r = await fetch(`${root}/rest/v1/${table}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(rows),
    });
    if (!r.ok) throw new Error(`insert into ${table} returned HTTP ${r.status} ${await r.text()}`);
    return r.json();
  }
  // AGT-543: the Napkin note write-back, one row by id, the columns napkinPatch() names and no other.
  async function patch(pathAndQuery, body) {
    const r = await fetch(`${root}/rest/v1/${pathAndQuery}`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`PATCH ${pathAndQuery.split('?')[0]} returned HTTP ${r.status} ${await r.text()}`);
    return r.json();
  }
  // AGT-650: a read-only Postgres function (library_search, strategy_memory_search), one POST.
  async function rpc(name, body) {
    const r = await fetch(`${root}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`rpc ${name} returned HTTP ${r.status} ${await r.text()}`);
    return r.json();
  }
  return { root, headers, get, insert, patch, rpc };
}

async function readRecords(db, capability, target) {
  const store = storeFor(capability);
  const kinds = store.map[capability];
  let q = `${store.table}?kind=in.(${kinds.join(',')})&select=${store.fields}&order=created_at.asc,id.asc`;
  // A record with no target_row applies to every target; --target narrows the targeted ones. The
  // humor store has no target_row (AGT-543), so --target never narrows it.
  if (target && store.targeted) q += `&or=(target_row.is.null,target_row.eq.${encodeURIComponent(target)})`;
  const windows = KIND_WINDOWS[capability] ?? {};
  const windowed = kinds.filter(k => windows[k]);
  if (windowed.length) q += `&or=(kind.not.in.(${windowed.join(',')}),${windowed.map(k => `and(kind.eq.${k},created_at.gte.${new Date(Date.now() - windows[k] * 86400000).toISOString()})`).join(',')})`;
  const rows = await db.get(q);
  const records = Object.fromEntries(kinds.map(k => [k, []]));
  const filters = KIND_FILTERS[capability];
  for (const r of rows) {
    if (filters?.[r.kind] && !filters[r.kind](r)) continue;
    if (!store.targeted) {
      records[r.kind].push(store.withData ? { ...recordHead(r), data: r.data ?? {} } : recordHead(r));
      continue;
    }
    const rec = { ...recordHead(r), target_row: r.target_row, has_text: Boolean(r.data?.text) };
    // Lock step: a record the Library has superseded says so, so the reader prefers the Library's facts.
    if (r.data?.[SUPERSEDED_KEY]) rec[SUPERSEDED_KEY] = String(r.data[SUPERSEDED_KEY]);
    // AGT-268: a posting carries its PROVENANCE, never its raw `source` -- the stamp is
    // `<capability slug> <date>`, and a capability slug in the prompt would name another agent's
    // work in data (§19d/§19e Rule #1). The two-value label is the whole fact the reader needs.
    // AGT-156: the CHANNEL travels with the provenance, and for the same reason -- the raw `source`
    // stamp never reaches the pushed object (Rule #1), so the derived label is the whole fact.
    if (r.kind === 'posting') { rec.origin = postingOrigin(r); rec.channel = postingChannel(r); }
    records[r.kind].push(rec);
  }
  if (store.allCorrections) {
    // AGT-543: every humor correction applies to every humor run -- a rule the principal stated is
    // never scoped to one capability.
    // AGT-644: a store may name more than one always-read kind (strategy: correction and grade); then
    // each row carries its kind so a grade is told from a correction. One kind reads exactly as before.
    const ck = store.correctionKinds ?? ['correction'];
    const kindQ = ck.length === 1 ? `kind=eq.${ck[0]}` : `kind=in.(${ck.join(',')})`;
    const all = await db.get(`${store.table}?${kindQ}&select=${store.fields}&order=created_at.asc,id.asc`);
    return { records, corrections: all.map(r => ({ ...(ck.length > 1 ? { kind: r.kind } : {}), id: r.id, title: r.title, body: r.body, data: r.data, created_at: r.created_at })) };
  }
  const corrections = (await db.get(
    `career_records?kind=eq.correction&data->>capability=eq.${encodeURIComponent(capability)}&select=${RECORD_FIELDS}&order=created_at.asc,id.asc`,
  )).map(r => ({ id: r.id, title: r.title, body: r.body, data: r.data, target_row: r.target_row }));
  return { records, corrections };
}

// The platform's own week, for the growth review. runner_cycles.stamp is a TEXT label
// ('DEEPBENCH-RUNNER-AUTOMATED-...'), not a time -- a gte on it compares lexically and returned all
// 342 pushed cycles (measured 2026-09-23); started_at is the cycle's timestamptz and returned 29.
async function readWeek(db) {
  const since = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const cycles = await db.get(`runner_cycles?select=item_id,stamp,push_sha&push_sha=not.is.null&started_at=gte.${since}&order=started_at.asc`);
  const decisions = await db.get(`runner_decisions?select=id,kind,backlog_id,summary&decided_at=gte.${since}&order=decided_at.asc`);
  return { since, cycles, decisions };
}

// --input-file, read by its SHAPE and not by a flag or a capability branch (pattern:2). A file that
// parses as JSON carrying a `cards` array is the platform's own intake (what --fetch-linkedin-alerts
// writes) and becomes task_context.intake, structured, addressable by job_id; anything else -- a
// pasted posting, a note, malformed JSON -- stays the raw text task_context.input has always been.
// Exactly one of the two is ever set.
export function loadInput(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let parsed;
  try { parsed = JSON.parse(text); } catch { return { input: text, intake: null }; }
  if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) && Array.isArray(parsed.cards)) {
    return { input: null, intake: parsed };
  }
  return { input: text, intake: null };
}

// The competitor list: public company names and domains from market_records (AGT-120's table), the
// only outside data this capability reads. Never a lead, never a person -- the flag the answer sets
// is output, and AGT-155 owns the routing.
async function readCompetitors(db) {
  const rows = await db.get('market_records?kind=eq.competitor&status=neq.retired&select=title,data');
  return rows.map(r => ({ name: r.title, domain: r.data?.domain ?? null }));
}

// --- AGT-543: the humor capabilities' extra reads, each one task_context key ---------------------
//
// Every read is bounded to the last 14 days where the table carries a time, and to the columns the
// drafter needs. None names an agent: the Napkin columns are derived from the --agent flag through
// napkinPatch()'s own shape check.

// The product lane's recent copy: release notes, feature benefits, messages; never a retired one.
async function readRecentMarket(db) {
  // Heads, not bodies (John 2026-10-23): titles plus a 240-character head keep the humorist's own records the larger share of his prompt.
  const __head = (t, n = 240) => (t == null ? null : String(t).replace(/\s+/g, ' ').slice(0, n));
  const rows = await db.get(`market_records?kind=in.(release_note,feature_benefit,message)&or=(status.is.null,status.neq.retired)` +
    `&created_at=gte.${agoIso()}&select=id,kind,title,body,data,created_at&order=created_at.asc,id.asc`);
  return rows.map(r => ({ id: r.id, kind: r.kind, title: r.title, head: __head(r.body || (r.data && (r.data.headline || r.data.can_do || r.data.summary)) || ''), created_at: r.created_at }));
}

// The career lane's recent market signal: posting TITLES only (a posting's text, pay and verdict
// stay in its own lane), plus market requirements and weekly reviews.
async function readRecentCareer(db) {
  const since = agoIso();
  const postings = await db.get(`career_records?kind=eq.posting&created_at=gte.${since}&select=id,kind,title&order=created_at.asc,id.asc`);
  // Heads, not bodies (John 2026-10-23): titles plus a 240-character head keep the humorist's own records the larger share of his prompt.
  const __head = (t, n = 240) => (t == null ? null : String(t).replace(/\s+/g, ' ').slice(0, n));
  const rest_ = (await db.get(`career_records?kind=in.(market_requirement,review)&created_at=gte.${since}` +
    '&select=id,kind,title,body,data&order=created_at.asc,id.asc')).map(r => ({ id: r.id, kind: r.kind, title: r.title, head: __head(r.body || (r.data && r.data.summary) || '') }));
  return [...postings.slice(-40), ...rest_];
}

// The Napkin rows not yet noted under this agent's column -- never noted, or edited 60+ seconds after
// the note (the note's own write moves updated_at, so a 60 s margin keeps a just-noted row out).
async function readNapkin(db, args) {
  const notedAt = Object.keys(napkinPatch(args.agent, null, null))[1];
  let rows;
  try {
    rows = await db.get(`napkin_ideas?select=id,text,status,updated_at,${notedAt}&order=updated_at.asc`);
  } catch (e) {
    // AGT-644: an agent with no Napkin columns of its own (PostgREST 400, Postgres 42703 undefined
    // column) never notes an entry, so it reads the live board with its research verdicts instead.
    // An agent that HAS the columns reads exactly as before.
    if (!/HTTP 400[\s\S]*42703/.test(e.message)) throw e;
    // AGT-647: each research verdict is cut to its first NAPKIN_VERDICT_CHARS characters -- the verdict
    // word and its reason lead every note, and 62 full notes were 47 KB of one render.
    return (await db.get('napkin_ideas?select=id,text,status,research_note,updated_at&or=(archived.is.null,archived.eq.false)&order=updated_at.asc,id.asc'))
      .map(r => ({ ...r, research_note: r.research_note == null ? null : String(r.research_note).slice(0, NAPKIN_VERDICT_CHARS) }));
  }
  return rows.filter(r => r[notedAt] == null || Date.parse(r[notedAt]) <= Date.parse(r.updated_at) - 60 * 1000);
}

// --- AGT-644: the Library and the vision corpus, each one task_context key ---------------------
//
// The catalog: every CURRENT item of a kind the agent holds a grant for, labels only -- never a body,
// never a row of personal_source_files. The text half: only the items whose section the capability
// names in LIBRARY_SECTIONS (their personal_source_sections rows when there are any, else body), plus,
// for a capability in LIBRARY_UNSECTIONED_HEADS, the head of every item no one has sectioned yet.
// The text half is capped at LIBRARY_BYTES: past it the catalog stays and the remaining bodies drop.
const LIBRARY_CATALOG = 'id,kind,title,section,purpose,trust,sensitivity,audience,doc_date,version,origin';
const ID_CHUNK = 80; // ids per in.() filter, so a long list never outgrows a URL

async function getByIds(db, table, key, ids, select, order) {
  const out = [];
  for (let i = 0; i < ids.length; i += ID_CHUNK) {
    const part = ids.slice(i, i + ID_CHUNK).map(encodeURIComponent).join(',');
    out.push(...await db.get(`${table}?${key}=in.(${part})&select=${select}&order=${order}`));
  }
  return out;
}

// AGT-670: the text cap, pure. Items are kept in plan order while their JSON bytes fit; the first item
// that does not fit closes the read, so nothing after it is kept (the catalog is not this function's).
export function capLibraryText(items, bytes = LIBRARY_BYTES) {
  const text = [];
  let used = 0;
  let capped = false;
  for (const item of items) {
    const size = Buffer.byteLength(JSON.stringify(item), 'utf8');
    if (capped || used + size > bytes) { capped = true; continue; }
    used += size;
    text.push(item);
  }
  return { text, bytes: used, capped };
}

async function readLibrary(db, args) {
  const grants = await db.get(`personal_source_grants?agent_id=eq.${encodeURIComponent(args.agent)}&select=kind`);
  const kinds = [...new Set(grants.map(g => g.kind).filter(Boolean))];
  if (!kinds.length) return null;
  const rows = await db.get(`personal_sources?status=eq.current&kind=in.(${kinds.map(k => encodeURIComponent(k)).join(',')})` +
    `&select=${LIBRARY_CATALOG}&order=section.asc.nullsfirst,id.asc`);
  if (!rows.length) return null;
  // AGT-722: the deny list (personal_source_denies) and the client_private second line drop items from
  // the catalog BEFORE ranking, so a dropped item is never a catalog line, a search hit or text. An
  // agent with no deny rows, on a capability absent from LIBRARY_PRIVATE_SECTIONS, reads exactly as before.
  const denies = await db.get(`personal_source_denies?agent_id=eq.${encodeURIComponent(args.agent)}&select=source_id`);
  const allowed = libraryAllowed(rows, denies.map(d => d.source_id), args.capability);
  if (!allowed.length) return null;
  const { catalog, counts } = collapseCatalog(allowed);

  const wanted = new Set(LIBRARY_SECTIONS[args.capability] ?? WRITING_LIBRARY_SECTIONS[args.capability] ?? CAREER_LIBRARY_SECTIONS[args.capability] ?? []);
  const headChars = LIBRARY_UNSECTIONED_HEADS[args.capability] ?? 0;
  // AGT-650: the question decides what is read first, by the Library's own full-text (and, with an
  // embedding key, vector) ranking -- rpc/library_search -- in place of AGT-648's stem overlap. An item
  // the search hits is read even outside the capability's sections (only its hit sections, when the hit
  // is section-level); hits come first by score, then the capability's sections in trust order. No
  // query, an RPC error or no hit: the trust order alone, as before. Goals-section items are left to
  // the `goals` block when the slug reads it, so their text never travels twice.
  // AGT-725: likewise the facts section, the profile and the master resume when the slug reads
  // `profile_facts` (libraryTextSkips); they stay catalog lines. AGT-805: and STORE_F_KINDS on a store_f slug.
  const { skipSections, skipIds, skipKinds: storeSkips } = libraryTextSkips(args.capability, catalog);
  const skipKinds = new Set([...(LIBRARY_TEXT_SKIP_KINDS[args.capability] ?? []), ...storeSkips]);
  const query = strategyQuery(args);
  const search = query ? await libraryHits(db, query, { agentId: args.agent }) : { hits: [], method: 'trust' };
  // AGT-783: the capability's read-first items lead the plan (libraryFirst is [] for every other slug).
  const first = libraryFirst(args.capability, catalog);
  const plan = libraryPlan(catalog, search.hits, { wanted, skipKinds, skipSections, skipIds, first });
  const full = plan.map(p => p.id);
  const onlySections = new Map(plan.filter(p => p.sections).map(p => [p.id, p.sections]));
  const heads = headChars ? catalog.filter(c => !c.section).map(c => c.id) : [];
  const ids = [...full, ...heads];
  const parts = ids.length ? await getByIds(db, 'personal_source_sections', 'source_id', ids, 'id,source_id,ord,heading,body', 'source_id.asc,ord.asc') : [];
  const bySource = new Map();
  for (const p of parts) {
    const keep = onlySections.get(p.source_id);
    if (keep && !keep.has(p.id)) continue;
    if (!bySource.has(p.source_id)) bySource.set(p.source_id, []);
    bySource.get(p.source_id).push({ heading: p.heading, body: p.body });
  }
  const bodyIds = ids.filter(id => !bySource.has(id));
  const bodies = new Map((bodyIds.length ? await getByIds(db, 'personal_sources', 'id', bodyIds, 'id,body', 'id.asc') : []).map(r => [r.id, r.body]));

  const headSet = new Set(heads);
  const items = ids.map(id => {
    let item;
    if (headSet.has(id)) item = { id, head: String(bodies.get(id) ?? (bySource.get(id) ?? []).map(s => s.body).join('\n')).slice(0, headChars) };
    else if (bySource.has(id)) item = { id, text: cutItem(bySource.get(id).map(s => (s.heading ? `## ${s.heading}\n` : '') + s.body).join('\n\n')) };
    else item = { id, text: cutItem(bodies.get(id)) };
    return item;
  });
  const { text, bytes, capped } = capLibraryText(items);
  if (capped) console.error(`personal-agent: library text capped at ${LIBRARY_BYTES} bytes`);
  return { catalog, counts, text, text_bytes: bytes, text_capped: capped, ranked_by: search.hits.length ? search.method : 'trust' };
}

// --- AGT-650: the ranked reads ------------------------------------------------------------------
//
// The query a strategy read ranks by: the ask, else the capability's default, else none.
export function strategyQuery(args) {
  const q = String(args?.ask ?? '').trim() || STRATEGY_DEFAULT_QUERY[args?.capability] || '';
  return q || null;
}
// websearch_to_tsquery ANDs bare words, so a nine-word question matches almost nothing; the words are
// joined with `or` and ts_rank_cd ranks by how many of them a passage covers.
export function searchTerms(text) {
  const words = [...new Set(String(text ?? '').toLowerCase().match(/[a-z0-9][a-z0-9-]*[a-z0-9]|[a-z0-9]/g) ?? [])]
    .filter(w => w.length >= 2 && w !== 'or');
  return words.join(' or ');
}

// The query embedding, only when OPENAI_API_KEY is set: lib/vector-search.js's embedContent, the call
// logged through the AI Audit path lib/knowledge-write.js uses (logActivity). Any failure returns null
// and the search runs full-text only -- an embedding never blocks a render.
export async function queryEmbedding(text, { agentId = null, feature = 'strategy-ranked-read' } = {}) {
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) return null;
  const startTime = Date.now();
  try {
    const { embedContent } = await import('../lib/vector-search.js');
    const { embedding, usage } = await embedContent(String(text).slice(0, 8000), openaiKey);
    try {
      const { logActivity } = await import('../lib/activity-log.js');
      await logActivity({
        tenantId: TENANT, agentId, aiType: 'retrieval', feature,
        model: 'text-embedding-3-small', inputTokens: usage?.total_tokens ?? null,
        latencyMs: Date.now() - startTime, patternsUsed: ['embeddings'],
      });
    } catch (e) { console.error(`personal-agent: AI Audit log failed (${e.message}) -- the read continues`); }
    return Array.isArray(embedding) ? embedding : null;
  } catch (e) {
    console.error(`personal-agent: query embedding failed (${e.message}) -- full-text ranking only`);
    return null;
  }
}

// rpc/library_search for the query -> {hits:[{source_id, section_id, score}], method}. An error is
// reported and returns no hits, so the caller falls back to the trust order.
export async function libraryHits(db, query, opts = {}) {
  const terms = searchTerms(query);
  if (!terms) return { hits: [], method: 'trust' };
  const embedding = await queryEmbedding(query, opts);
  const body = { p_query: terms, p_limit: LIBRARY_SEARCH_LIMIT };
  if (embedding) body.p_embedding = JSON.stringify(embedding);
  try {
    const hits = await db.rpc('library_search', body);
    return { hits: Array.isArray(hits) ? hits : [], method: embedding ? 'full_text+vector' : 'full_text' };
  } catch (e) {
    console.error(`personal-agent: library_search failed (${e.message}) -- trust order`);
    return { hits: [], method: 'trust' };
  }
}

// AGT-783. Pure. The ids a capability reads first (LIBRARY_READ_FIRST), in trust order; [] when the
// capability names no rule. `catalog` has already lost the denied and the count-only items; libraryPlan
// applies the skip rules.
export function libraryFirst(capability, catalog) {
  const rule = LIBRARY_READ_FIRST[capability];
  if (!rule) return [];
  const sections = new Set(rule.sections ?? []);
  const trust = new Set(rule.trust ?? []);
  return trustOrder((catalog ?? []).filter(c => c && c.section && sections.has(c.section) && trust.has(c.trust))).map(c => c.id);
}

// Pure. Which catalog items are read as text, in what order, and (for an item the search reached only
// through some of its sections) which sections: the `first` ids whole (AGT-783), then search hits by best
// score, then the capability's own sections in trust order. A skipped kind or section is never text.
export function libraryPlan(catalog, hits, { wanted = new Set(), skipKinds = new Set(), skipSections = new Set(), skipIds = new Set(), first = [] } = {}) {
  const byId = new Map(catalog.map(c => [c.id, c]));
  const eligible = c => c && !skipKinds.has(c.kind) && !(c.section && skipSections.has(c.section)) && !skipIds.has(c.id);
  const best = new Map();
  const whole = new Set();
  const sections = new Map();
  for (const h of hits ?? []) {
    const c = byId.get(h.source_id);
    if (!eligible(c)) continue;
    best.set(c.id, Math.max(best.get(c.id) ?? -Infinity, Number(h.score) || 0));
    if (h.section_id == null) whole.add(c.id);
    else { if (!sections.has(c.id)) sections.set(c.id, new Set()); sections.get(c.id).add(h.section_id); }
  }
  const trustRank = new Map(trustOrder(catalog).map((c, i) => [c.id, i]));
  const firstIds = [...new Set(first ?? [])].filter(id => eligible(byId.get(id)));
  const lead = new Set(firstIds);
  const hitIds = [...best.keys()].filter(id => !lead.has(id)).sort((a, b) => best.get(b) - best.get(a) || trustRank.get(a) - trustRank.get(b));
  const inWanted = c => Boolean(c.section && wanted.has(c.section));
  const plan = [...firstIds.map(id => ({ id, sections: null })),
    ...hitIds.map(id => ({ id, sections: whole.has(id) || inWanted(byId.get(id)) ? null : sections.get(id) }))];
  const seen = new Set([...firstIds, ...hitIds]);
  for (const c of trustOrder(catalog.filter(c => eligible(c) && inWanted(c) && !seen.has(c.id)))) plan.push({ id: c.id, sections: null });
  return plan;
}

// Pure. A team read cut to `bytes`: rows sharing the most stems with the query first, newest first on
// a tie (every team read arrives oldest first). An object's array fields share the budget in proportion
// to their size; its other fields stay whole.
export function rankTrim(value, query, bytes) {
  if (value == null) return value;
  const stems = stemsOf(query);
  const size = v => Buffer.byteLength(JSON.stringify(v), 'utf8');
  const trimArray = (rows, budget) => {
    const ranked = rows.map((row, i) => ({ row, i, hit: stems.size ? overlap(stems, stemsOf(JSON.stringify(row))) : 0 }))
      .sort((a, b) => b.hit - a.hit || b.i - a.i);
    const kept = [];
    let used = 2;
    for (const r of ranked) {
      const s = size(r.row) + 1;
      if (used + s > budget) continue;
      used += s;
      kept.push(r.row);
    }
    return kept;
  };
  if (Array.isArray(value)) return size(value) <= bytes ? value : trimArray(value, bytes);
  if (typeof value !== 'object' || size(value) <= bytes) return value;
  const arrays = Object.entries(value).filter(([, v]) => Array.isArray(v));
  const fixed = size(Object.fromEntries(Object.entries(value).filter(([, v]) => !Array.isArray(v))));
  const total = arrays.reduce((n, [, v]) => n + size(v), 0) || 1;
  const room = Math.max(0, bytes - fixed);
  const out = { ...value };
  for (const [k, v] of arrays) out[k] = trimArray(v, Math.floor(room * size(v) / total));
  return out;
}

const MEMORY_FIELDS = 'id,kind,title,body,data,created_at';
const memoryItem = row => ({ id: row.id, kind: row.kind, title: row.title, body: row.body ?? null, data: row.data ?? {}, date: row.created_at });

// `memory`: every decision, every approved method, every open commitment, every pending fact (newest
// first), then the top MEMORY_SEARCH_LIMIT study/case rows for the query, capped at MEMORY_BYTES.
async function readMemory(db, args) {
  const standing = await db.get(`strategy_records?or=(kind.eq.decision,and(kind.eq.method,data->>status.eq.approved),` +
    `and(kind.eq.commitment,data->>status.eq.open),and(kind.eq.fact,data->>status.eq.pending))` +
    `&select=${MEMORY_FIELDS}&order=created_at.desc,id.asc`);
  const order = ['decision', 'commitment', 'method', 'fact'];
  standing.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  let studied = [];
  const query = strategyQuery(args);
  if (query) {
    const terms = searchTerms(query);
    const embedding = terms ? await queryEmbedding(query, { agentId: args.agent }) : null;
    try {
      const body = { p_query: terms, p_kinds: ['study', 'case'], p_limit: MEMORY_SEARCH_LIMIT };
      if (embedding) body.p_embedding = JSON.stringify(embedding);
      const hits = terms ? await db.rpc('strategy_memory_search', body) : [];
      const ids = (Array.isArray(hits) ? hits : []).map(h => h.id);
      const rows = ids.length ? await getByIds(db, 'strategy_records', 'id', ids, MEMORY_FIELDS, 'id.asc') : [];
      const rank = new Map(ids.map((id, i) => [id, i]));
      studied = rows.sort((a, b) => rank.get(a.id) - rank.get(b.id));
    } catch (e) {
      console.error(`personal-agent: strategy_memory_search failed (${e.message}) -- memory carries no study/case rows`);
    }
  }
  const items = [];
  let bytes = 2;
  let capped = false;
  for (const row of [...standing, ...studied]) {
    const item = memoryItem(row);
    const s = Buffer.byteLength(JSON.stringify(item), 'utf8') + 1;
    if (bytes + s > MEMORY_BYTES) { capped = true; continue; }
    bytes += s;
    items.push(item);
  }
  if (capped) console.error(`personal-agent: memory capped at ${MEMORY_BYTES} bytes`);
  return items.length ? items : null;
}

// `sources`: the active source registry, one line each.
async function readSources(db) {
  const rows = await db.get('strategy_records?kind=eq.source&data->>status=eq.active&select=id,title,data&order=title.asc,id.asc');
  return rows.map(row => ({ id: row.id, title: row.title, url: row.data?.url ?? null, topics: row.data?.topics ?? [], score: row.data?.score ?? 0, uses: row.data?.uses ?? 0 }));
}

// `product`: the CURRENT product -- the version on dev, what shipped in the last 30 days, what is open
// with the highest need, and the Library's product snapshots.
export const PRODUCT_TICKETS = 25;
async function readProduct(db) {
  const v = (await db.get('dev_version_counter?select=major,minor,patch&limit=1'))[0];
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const shipped = await db.get(`backlog_items?status=in.(done,delivered)&updated_at=gte.${since}` +
    `&select=backlog_id,title,status&order=updated_at.desc,backlog_id.asc&limit=${PRODUCT_TICKETS}`);
  const open = await db.get(`backlog_items?status=eq.open&select=backlog_id,title,status` +
    `&order=need_score.desc.nullslast,backlog_id.asc&limit=${PRODUCT_TICKETS}`);
  const snaps = await db.get('personal_sources?kind=eq.product_snapshot&status=eq.current&select=id,title,body,doc_date&order=doc_date.desc.nullslast,id.asc');
  return {
    version: v ? `${v.major}.${v.minor}.${v.patch}` : null,
    shipped_30_days: shipped,
    open_by_need: open,
    snapshots: snaps.map(row => ({ id: row.id, title: row.title, doc_date: row.doc_date, text: cutItem(row.body) })),
  };
}

// `goals`: the Library's goals section (text) and the latest kpi per data.metric.
async function readGoals(db, args) {
  // AGT-805: the career offering (section goals) reaches a store_f slug through `store_f` only.
  const { skipKinds } = libraryTextSkips(args?.capability, []);
  const items = (await db.get('personal_sources?section=eq.goals&status=eq.current&select=id,kind,title,body,trust,doc_date&order=id.asc'))
    .filter(r => !skipKinds.has(r.kind));
  const kpis = await db.get('strategy_records?kind=eq.kpi&select=id,title,data,created_at&order=created_at.desc,id.asc');
  const latest = new Map();
  for (const k of kpis) { const m = k.data?.metric; if (m != null && !latest.has(m)) latest.set(m, { id: k.id, title: k.title, ...k.data }); }
  if (!items.length && !latest.size) return null;
  return {
    items: trustOrder(items).map(row => ({ id: row.id, title: row.title, text: cutItem(row.body) })),
    kpis: [...latest.values()],
  };
}

// --- AGT-725: the fixed read of the profile and the confirmed facts -------------------------------
//
// Newest first: doc_date, then id (both descending).
const newestFirst = rows => [...rows].sort((a, b) => String(b.doc_date ?? '').localeCompare(String(a.doc_date ?? ''))
  || String(b.id).localeCompare(String(a.id)));
// Pure. Which rows the fixed read names: the newest current linkedin_profile item and the current resume
// whose title matches MASTER_RESUME_TITLE (each null when there is none).
export function profileFactsPick(rows) {
  const current = (rows ?? []).filter(r => r && (r.status == null || r.status === 'current'));
  const profile = newestFirst(current.filter(r => r.kind === PROFILE_KIND))[0] ?? null;
  const master = newestFirst(current.filter(r => r.kind === MASTER_RESUME_KIND && MASTER_RESUME_TITLE.test(String(r.title ?? ''))))[0] ?? null;
  return { profile, master };
}
// Pure. What a capability's Library text plan leaves to its own extra reads: the goals section when it
// reads `goals`; the facts section, the profile and the master resume when it reads `profile_facts`.
export function libraryTextSkips(capability, catalog) {
  const reads = [].concat(EXTRA_READS[capability] ?? []);
  const skipSections = new Set();
  const skipIds = new Set();
  // AGT-805: a slug that reads `store_f` never reads the store F kinds again as Library text.
  const skipKinds = new Set(reads.includes('store_f') ? STORE_F_KINDS : []);
  if (reads.includes('goals')) skipSections.add('goals');
  if (reads.includes('profile_facts')) {
    skipSections.add(PROFILE_FACTS_SECTION);
    const { profile, master } = profileFactsPick(catalog);
    if (profile) skipIds.add(profile.id);
    if (master) skipIds.add(master.id);
  }
  return { skipSections, skipIds, skipKinds };
}
// Pure. A profile section is the current role when it is a position (`<title> | <company> | <dates>`)
// whose last `|` field matches CURRENT_ROLE_DATES.
export function isCurrentRole(heading) {
  const parts = String(heading ?? '').split('|');
  return parts.length >= 2 && CURRENT_ROLE_DATES.test(parts[parts.length - 1]);
}
const byteSize = v => Buffer.byteLength(JSON.stringify(v), 'utf8');
// The longest head of `text` (with a cut marker) for which `whole(cut)` stays within `bytes`.
function fitText(text, whole, bytes) {
  const t = String(text ?? '');
  const cut = keep => `${t.slice(0, keep)}\n[... cut: ${t.length - keep} more characters, over PROFILE_FACTS_BYTES]`;
  let lo = 0, hi = t.length;
  while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (byteSize(whole(cut(mid))) <= bytes) lo = mid; else hi = mid - 1; }
  return cut(lo);
}
// Pure. The fixed read under `bytes`: the master resume's text is cut first (truncated: true), then the
// profile sections' bodies from the last; the facts are never cut.
export function capProfileFacts(block, bytes = PROFILE_FACTS_BYTES) {
  if (!block) return block;
  const out = { ...block };
  if (byteSize(out) <= bytes) return out;
  if (out.master_resume?.text) {
    const m = { ...out.master_resume, truncated: true };
    out.master_resume = m;
    m.text = fitText(m.text, text => ({ ...out, master_resume: { ...m, text } }), bytes);
  }
  if (byteSize(out) > bytes && out.profile?.sections?.length) {
    const sections = out.profile.sections.map(s => ({ ...s }));
    out.profile = { ...out.profile, sections, truncated: true };
    for (let i = sections.length - 1; i >= 0 && byteSize(out) > bytes; i--) {
      const withBody = body => ({ ...out, profile: { ...out.profile, sections: sections.map((s, j) => (j === i ? { ...s, body } : s)) } });
      sections[i].body = fitText(sections[i].body, withBody, bytes);
    }
  }
  if (byteSize(out) > bytes) console.error(`personal-agent: profile_facts is ${byteSize(out)} bytes -- over ${bytes} by its facts alone, which are never cut`);
  return out;
}
const joinSections = parts => parts.map(s => (s.heading ? `## ${s.heading}\n` : '') + (s.body ?? '')).join('\n\n');

// `profile_facts`: every current facts-section item in full (trust order), the newest LinkedIn profile's
// ord-0 section and current-role sections, and the current master resume in full -- each outside the
// ranked Library and its LIBRARY_BYTES, the whole capped by capProfileFacts. `ids` (every item named)
// is a non-enumerable property: readable by code, never serialized into the task context.
async function readProfileFacts(db) {
  const facts = await db.get(`personal_sources?section=eq.${PROFILE_FACTS_SECTION}&status=eq.current&select=id,title,kind,trust,doc_date,body&order=id.asc`);
  const named = await db.get(`personal_sources?status=eq.current&kind=in.(${PROFILE_KIND},${MASTER_RESUME_KIND})&select=id,kind,title,doc_date,body&order=id.asc`);
  const { profile, master } = profileFactsPick(named);
  const ids = [...facts.map(f => f.id), ...(profile ? [profile.id] : []), ...(master ? [master.id] : [])];
  if (!ids.length) return null;
  const parts = await getByIds(db, 'personal_source_sections', 'source_id', ids, 'id,source_id,ord,heading,body', 'source_id.asc,ord.asc');
  const sectionsOf = id => parts.filter(p => p.source_id === id).sort((a, b) => a.ord - b.ord);
  const fullText = row => { const s = sectionsOf(row.id); return s.length ? joinSections(s) : String(row.body ?? ''); };
  let profileOut = null;
  if (profile) {
    const s = sectionsOf(profile.id);
    const head = s.find(p => p.ord === 0) ?? null;
    const keep = s.filter(p => p === head || (p.ord > 0 && isCurrentRole(p.heading)));
    profileOut = {
      id: profile.id,
      export_heading: head?.heading ?? null,
      sections: keep.length ? keep.map(p => ({ heading: p.heading, body: p.body })) : [{ heading: profile.title, body: String(profile.body ?? '') }],
    };
  }
  const block = capProfileFacts({
    facts: trustOrder(facts).map(f => ({ id: f.id, title: f.title, kind: f.kind, trust: f.trust, text: fullText(f) })),
    profile: profileOut,
    master_resume: master ? { id: master.id, title: master.title, text: fullText(master) } : null,
  });
  Object.defineProperty(block, 'ids', { value: ids, enumerable: false });
  return block;
}

// --- AGT-805: store F, the fixed read of the career offering and the market vocabulary --------------
//
// Pure. One market_term row -> its read line. last_seen is the newest seen[].date (else doc_date).
export function storeFTerm(row) {
  const d = isPlainObject(row?.data) ? row.data : {};
  const dates = (Array.isArray(d.seen) ? d.seen : []).map(s => s?.date).filter(x => typeof x === 'string');
  const last = [...dates, row?.doc_date].filter(Boolean).sort().pop() ?? null;
  return {
    id: row.id, term: d.term ?? row.title ?? null, sightings: Number(d.sightings) || 0, meaning: d.meaning ?? null,
    matches: d.matches ?? null, in_his_words: d.in_his_words ?? null, how_to_use: d.how_to_use ?? null,
    strength: d.strength ?? null, shortfall: d.shortfall ?? null, last_seen: last,
  };
}
// Pure. The store F block under `bytes`: the offering whole, never cut; the terms by sightings desc, then
// last_seen desc, the least-sighted dropped first past the cap (terms_dropped counts them). `ids` (every
// item named) is non-enumerable, as readProfileFacts.
export function storeFBlock(offering, terms, bytes = STORE_F_BYTES) {
  if (!offering && !(terms ?? []).length) return null;
  const sorted = [...(terms ?? [])].sort((a, b) => b.sightings - a.sightings
    || String(b.last_seen ?? '').localeCompare(String(a.last_seen ?? '')) || String(a.id).localeCompare(String(b.id)));
  const block = { offering: offering ?? null, terms: sorted, terms_dropped: 0 };
  while (block.terms.length && byteSize(block) > bytes) {
    block.terms = block.terms.slice(0, -1);
    block.terms_dropped += 1;
  }
  if (byteSize(block) > bytes) console.error(`personal-agent: store_f is ${byteSize(block)} bytes -- over ${bytes} by the offering alone, which is never cut`);
  Object.defineProperty(block, 'ids', { value: [...(offering ? [offering.id] : []), ...block.terms.map(t => t.id)], enumerable: false });
  return block;
}
// `store_f`: the current career_offering item (its sections joined in ord order, in full) and the current
// market_term items. Reads kinds, never an agent (the grants decide what the Library catalog lists).
export async function readStoreF(db) {
  const rows = await db.get(`personal_sources?status=eq.current&kind=in.(${STORE_F_KINDS.join(',')})&select=id,kind,title,body,data,doc_date,version&order=id.asc`);
  const offerRow = newestFirst(rows.filter(r => r.kind === 'career_offering'))[0] ?? null;
  let offering = null;
  if (offerRow) {
    const parts = await getByIds(db, 'personal_source_sections', 'source_id', [offerRow.id], 'id,source_id,ord,heading,body', 'source_id.asc,ord.asc');
    const s = parts.sort((a, b) => a.ord - b.ord);
    offering = { id: offerRow.id, title: offerRow.title, text: s.length ? joinSections(s) : String(offerRow.body ?? '') };
  }
  return storeFBlock(offering, rows.filter(r => r.kind === 'market_term').map(storeFTerm));
}

// Pure. The store F write guard: every refusal, not just the first. A market_terms item needs term,
// matches, in_his_words and strength (partial names its shortfall); market_terms only on STORE_F_WRITERS;
// a records_to_write item of a store F kind is refused anywhere (a change to the record is a proposal).
export function storeFWriteErrors(answer, capability) {
  const errors = [];
  if (!isPlainObject(answer)) return errors;
  const terms = answer.market_terms;
  if (terms !== undefined && terms !== null) {
    if (!Array.isArray(terms)) errors.push('market_terms must be an array');
    else if (terms.length && !STORE_F_WRITERS.includes(capability)) {
      errors.push(`market_terms are written only by ${STORE_F_WRITERS.join(', ')} -- "${capability}" reads store F only`);
    } else {
      for (const [i, t] of terms.entries()) {
        if (!isPlainObject(t)) { errors.push(`market_terms[${i}] is not an object`); continue; }
        for (const k of ['term', 'matches', 'in_his_words', 'strength']) if (!hasValue(t[k])) errors.push(`market_terms[${i}] needs ${k}`);
        if (hasValue(t.strength) && !STORE_F_STRENGTHS.includes(t.strength)) errors.push(`market_terms[${i}].strength must be one of ${STORE_F_STRENGTHS.join('|')} (got ${JSON.stringify(t.strength)})`);
        if (t.strength === 'partial' && !hasValue(t.shortfall)) errors.push(`market_terms[${i}] is partial and needs shortfall`);
      }
    }
  }
  for (const [i, item] of (Array.isArray(answer.records_to_write) ? answer.records_to_write : []).entries()) {
    if (isPlainObject(item) && STORE_F_KINDS.includes(item.kind)) {
      errors.push(`records_to_write[${i}] is a ${item.kind}: store F is never written directly -- a change to the record is a proposal (target store_f)`);
    }
  }
  return errors;
}
// The Library origin of a market term: one item per term, its versions sharing the origin.
export const marketTermOrigin = term => `market-term:${String(term).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`;
// Pure. The new version of a term: the previous data overlaid with the sighting's fields, seen appended,
// sightings + 1 (sightings 1 and seen of one entry when there is no previous).
export function marketTermData(prev, item, { agent, capability, today }) {
  const fields = Object.fromEntries(['term', 'meaning', 'matches', 'in_his_words', 'how_to_use', 'strength', 'shortfall']
    .filter(k => hasValue(item[k])).map(k => [k, item[k]]));
  const before = isPlainObject(prev?.data) ? prev.data : {};
  const seen = [...(Array.isArray(before.seen) ? before.seen : []),
    { agent: agent ?? null, source: hasValue(item.source) ? item.source : capability, date: hasValue(item.seen_date) ? item.seen_date : today }];
  const data = { ...before, ...fields, seen, sightings: (Number(before.sightings) || 0) + 1 };
  if (data.strength === 'strong') delete data.shortfall;
  return data;
}
const marketTermText = d => [`${d.term}`, d.meaning && `Meaning: ${d.meaning}`, d.matches && `Matches: ${d.matches}`,
  d.in_his_words && `In his words: ${d.in_his_words}`, d.how_to_use && `How to use: ${d.how_to_use}`,
  `Strength: ${d.strength}${d.shortfall ? ` (shortfall: ${d.shortfall})` : ''}`, `Sightings: ${d.sightings}`].filter(Boolean).join('\n');
// --write: each market_terms item becomes a new current market_term version (one item row + one section
// row); the previous current version, if any, is superseded by it. Never a DELETE.
export async function writeMarketTerms(args, answer) {
  const terms = Array.isArray(answer?.market_terms) ? answer.market_terms : [];
  if (!terms.length) return;
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const db = rest();
  const today = new Date().toISOString().slice(0, 10);
  const out = [];
  for (const item of terms) {
    const origin = marketTermOrigin(item.term);
    let prev;
    try {
      prev = (await db.get(`personal_sources?kind=eq.market_term&status=eq.current&origin=eq.${encodeURIComponent(origin)}&select=id,version,data&order=version.desc&limit=1`))[0] ?? null;
    } catch (e) { return stop(e.message); }
    const data = marketTermData(prev, item, { agent: args.agent, capability: args.capability, today });
    let row;
    try {
      [row] = await db.insert('personal_sources', [{
        kind: 'market_term', title: `Market term: ${data.term}`, body: null, data, origin, section: 'market',
        trust: 'extracted', sensitivity: 'personal_private', doc_date: data.seen[data.seen.length - 1].date,
        version: prev ? (Number(prev.version) || 1) + 1 : 1, status: 'current',
      }]);
      await db.insert('personal_source_sections', [{ source_id: row.id, ord: 0, heading: data.term, body: marketTermText(data) }]);
      if (prev) await db.patch(`personal_sources?id=eq.${encodeURIComponent(prev.id)}`, { status: 'superseded', superseded_by: row.id, updated_at: new Date().toISOString() });
    } catch (e) { return stop(e.message); }
    out.push({ id: row.id, term: data.term, version: row.version, sightings: data.sightings, superseded: prev?.id ?? null });
  }
  process.stdout.write(JSON.stringify({ market_terms: out }) + '\n');
}

// AGT-722. Pure. The catalog rows a capability may see: never a denied id; and, for a capability in
// LIBRARY_PRIVATE_SECTIONS, never a client_private item outside its named sections.
export function libraryAllowed(rows, deniedIds = [], capability = null) {
  const denied = new Set(deniedIds);
  const privateOk = LIBRARY_PRIVATE_SECTIONS[capability] ?? null;
  return (rows ?? []).filter(r => !denied.has(r.id)
    && !(privateOk && r.sensitivity === 'client_private' && !privateOk.includes(r.section)));
}

// AGT-647. Pure helpers, exported for the test.
// Count-only kinds leave the catalog and come back as one {kind, count} line each.
export function collapseCatalog(rows) {
  const counts = {};
  const catalog = [];
  for (const r of rows) {
    if (LIBRARY_COUNT_ONLY_KINDS.includes(r.kind)) counts[r.kind] = (counts[r.kind] ?? 0) + 1;
    else catalog.push(r);
  }
  return { catalog, counts: Object.entries(counts).map(([kind, count]) => ({ kind, count })) };
}
// Highest trust first (LIBRARY_TRUST order; an unknown trust sorts last), then newest doc_date, then id.
export function trustOrder(items) {
  const rank = t => { const i = LIBRARY_TRUST.indexOf(t); return i === -1 ? LIBRARY_TRUST.length : i; };
  return [...items].sort((a, b) => rank(a.trust) - rank(b.trust)
    || String(b.doc_date ?? '').localeCompare(String(a.doc_date ?? '')) || String(a.id).localeCompare(String(b.id)));
}
// AGT-650: the Library is no longer read by stem overlap (rpc/library_search ranks it). stemsOf and
// overlap stay as rankTrim's team-read ranking; LIBRARY_MATCH_MIN and relevanceOrder stay only because
// a GUARD (agt-644 arm F) pins them.
// AGT-648. Word stems for matching an ask to a catalog line: lowercase words of 4+ letters, cut to
// their first 5 characters ("acquirer"/"acquisition" -> "acqui", "buyers" -> "buyer"), stop words out.
const MATCH_STOP = new Set(['what', 'which', 'would', 'should', 'could', 'with', 'from', 'that', 'this', 'into', 'most',
  'more', 'than', 'they', 'their', 'there', 'have', 'about', 'come', 'together', 'within', 'months', 'first', 'make']);
export const LIBRARY_MATCH_MIN = 2;
export function stemsOf(text) {
  return new Set(String(text ?? '').toLowerCase().match(/[a-z]{4,}/g)?.filter(w => !MATCH_STOP.has(w)).map(w => w.slice(0, 5)) ?? []);
}
export function overlap(a, b) { let n = 0; for (const s of a) if (b.has(s)) n++; return n; }
// Most question overlap first; ties fall back to trustOrder (highest trust, newest, id).
export function relevanceOrder(scored) {
  const byTrust = new Map(trustOrder(scored.map(s => s.c)).map((c, i) => [c.id, i]));
  return [...scored].sort((x, y) => y.hit - x.hit || byTrust.get(x.c.id) - byTrust.get(y.c.id));
}
// One item's text, cut to LIBRARY_ITEM_CHARS with a marker naming what was left out.
export function cutItem(text) {
  const t = String(text ?? '');
  return t.length <= LIBRARY_ITEM_CHARS ? t
    : `${t.slice(0, LIBRARY_ITEM_CHARS)}\n[... cut: ${t.length - LIBRARY_ITEM_CHARS} more characters in the Library]`;
}

// The vision corpus: docs/vision/*.md of the repo this script runs in, read-only.
function readVision() {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'vision');
  if (!fs.existsSync(dir)) return null;
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()
    .map(name => ({ name, text: fs.readFileSync(path.join(dir, name), 'utf8') }));
}

// The principal's own material, only the kinds this agent holds a grant row for.
async function readPersonalSources(db, args) {
  const grants = await db.get(`personal_source_grants?agent_id=eq.${encodeURIComponent(args.agent)}&select=kind`);
  // AGT-805: a store_f slug reads the store F kinds through `store_f` only (libraryTextSkips).
  const { skipKinds } = libraryTextSkips(args.capability, []);
  const kinds = [...new Set(grants.map(g => g.kind).filter(Boolean))].filter(k => !skipKinds.has(k));
  if (!kinds.length) return null;
  return (await db.get(`personal_sources?kind=in.(${kinds.map(k => encodeURIComponent(k)).join(',')})` +
    '&select=id,kind,title,body,data,origin,voice,created_at&order=created_at.asc,id.asc')).map(r => ({ ...recordHead(r), origin: r.origin, voice: r.voice }));
}

const HUMOR_WEEK_KINDS = ['ship', 'john-ruling', 'directive', 'ticket-status', 'removal-proposal'];
// The platform's week (readWeek) plus `ships`: the backlog titles of the week's pushed cycles.
async function readWeekShips(db) {
  const week = await readWeek(db);
  const ids = [...new Set(week.cycles.map(c => c.item_id).filter(Boolean))];
  const ships = ids.length
    ? await db.get(`backlog_items?backlog_id=in.(${ids.map(i => encodeURIComponent(`"${i}"`)).join(',')})&select=backlog_id,title`)
    : [];
  if (!week.cycles.length && !week.decisions.length) return null;
  // The humorist reads the week trimmed (John 2026-10-23, "going backwards since we built the agent":
  // raw dumps were 87% of a 1.2 MB prompt and his own grades 5%): only the decision kinds a reader
  // would recognize, newest 60, each summary cut to 220 characters. The career review reads this same trimmed week (AGT-588).
  const decisions = week.decisions
    .filter(d => HUMOR_WEEK_KINDS.includes(d.kind))
    .slice(-60)
    .map(d => ({ ...d, summary: d.summary == null ? null : String(d.summary).slice(0, 220) }));
  return { ...week, decisions, ships };
}

// --- AGT-655: the security store's extra reads --------------------------------------------------
//
// Pure. A value with every array dropped, at any depth; scalars and objects (the counts) stay.
function dropArrays(v) {
  if (!isPlainObject(v)) return v;
  return Object.fromEntries(Object.entries(v).filter(([, x]) => !Array.isArray(x)).map(([k, x]) => [k, dropArrays(x)]));
}
const jsonBytes = v => Buffer.byteLength(JSON.stringify(v ?? null), 'utf8');
// Pure. The collector snapshot as the prompt carries it: a section over `sectionBytes` keeps its
// counts and drops its arrays (`truncated: true`); then, while the whole is over `totalBytes`, the
// largest section not yet cut is cut the same way. Scalars at the top (mode, collected_at) stay.
export function capInventory(data, { sectionBytes = INVENTORY_SECTION_BYTES, totalBytes = INVENTORY_TOTAL_BYTES } = {}) {
  if (!isPlainObject(data)) return data ?? null;
  const out = { ...data };
  const cut = k => { out[k] = { ...dropArrays(out[k]), truncated: true }; };
  for (const [k, v] of Object.entries(out)) if (isPlainObject(v) && jsonBytes(v) > sectionBytes) cut(k);
  while (jsonBytes(out) > totalBytes) {
    const next = Object.entries(out).filter(([, v]) => isPlainObject(v) && !v.truncated).sort((a, b) => jsonBytes(b[1]) - jsonBytes(a[1]))[0];
    if (!next) break;
    cut(next[0]);
  }
  return out;
}
// The newest (offset 0) or second-newest (offset 1) `inventory` row's data, capped. Null when absent.
async function readInventoryAt(db, offset) {
  const rows = await db.get(`security_records?kind=eq.inventory&select=id,data,created_at&order=created_at.desc,id.desc&limit=${offset + 1}`);
  const row = rows[offset];
  return row ? { id: row.id, ...capInventory(row.data) } : null;
}
const readInventory = db => readInventoryAt(db, 0);
const readInventoryPrevious = db => readInventoryAt(db, 1);
// The strategy store's read of the security store: the newest scorecard (its head) and every open
// blocker gap, titles and tiers only. Always an object, so the key is present even when both are empty.
async function readSecurityPosture(db) {
  const [card] = await db.get('security_records?kind=eq.scorecard&select=id,kind,title,body,data,created_at&order=created_at.desc,id.desc&limit=1');
  const gaps = await db.get('security_records?kind=eq.gap&data->>tier=eq.blocker&or=(data->>status.is.null,data->>status.neq.closed)' +
    '&select=id,title,data&order=created_at.desc,id.desc'); // newest first; agt-84 pins the count of ascending clauses
  return { scorecard: card ? recordHead(card) : null, open_blockers: gaps.map(g => ({ title: g.title, tier: g.data?.tier ?? null })) };
}

// --- AGT-722: the writing store's extra reads ---------------------------------------------------
//
// Each reader names a TABLE, never an agent (Rule #1), and cuts itself to WRITING_TEAM_BYTES: the rows
// that share the most stems with the ask first, newest first on a tie (rankTrim takes rows oldest first, so
// each reads newest first and reverses: agt-84 pins the count of ascending order clauses).
const writingHead = r => ({ ...recordHead(r), data: r.data ?? {} });
async function readCareerWriting(db, args) {
  const rows = (await db.get('career_records?kind=in.(resume_fact,resume_line,evidence,correction,target)' +
    '&select=id,kind,title,body,data,created_at&order=created_at.desc,id.desc')).reverse();
  return rankTrim(rows.map(writingHead), strategyQuery(args), WRITING_TEAM_BYTES.career_writing);
}
async function readStrategyFacts(db, args) {
  const rows = (await db.get('strategy_records?kind=in.(fact,correction,decision,offer)' +
    '&select=id,kind,title,body,data,created_at&order=created_at.desc,id.desc')).reverse();
  return rankTrim(rows.map(recordHead), strategyQuery(args), WRITING_TEAM_BYTES.strategy_facts);
}
async function readMarketMessaging(db, args) {
  const rows = (await db.get('market_records?kind=in.(message,feature_benefit,ip_asset,correction)&or=(status.is.null,status.neq.retired)' +
    '&select=id,kind,title,body,data,created_at&order=created_at.desc,id.desc')).reverse();
  return rankTrim(rows.map(recordHead), strategyQuery(args), WRITING_TEAM_BYTES.market_messaging);
}
// Pure. The idea board as DIRECTION only: a row is kept when its research note reads as validated and
// not as rejected; each kept row is marked direction_only; newest first, cut to the byte budget.
export const NAPKIN_VALIDATED = /\b(validated|supported|strong|confirmed)\b/i;
export const NAPKIN_REJECTED = /\b(weak|not validated|unvalidated|rejected|parked|no evidence)\b/i;
export function napkinDirection(rows, bytes = WRITING_TEAM_BYTES.napkin_direction) {
  const kept = [];
  let used = 2;
  for (const r of rows ?? []) {
    const note = r?.research_note == null ? '' : String(r.research_note);
    if (!note.trim() || !NAPKIN_VALIDATED.test(note) || NAPKIN_REJECTED.test(note)) continue;
    const item = { id: r.id, text: r.text ?? null, status: r.status ?? null, research_note: note.slice(0, NAPKIN_VERDICT_CHARS), direction_only: true };
    const size = Buffer.byteLength(JSON.stringify(item), 'utf8') + 1;
    if (used + size > bytes) continue;
    used += size;
    kept.push(item);
  }
  return kept;
}
async function readNapkinDirection(db) {
  return napkinDirection(await db.get('napkin_ideas?select=id,text,status,research_note,updated_at' +
    '&or=(archived.is.null,archived.eq.false)&research_note=not.is.null&order=updated_at.desc,id.asc'));
}
// The postings the career records mark for application (data.verdict apply) that no writing draft
// names in data.posting_id yet: newest POSTINGS_MARKED_LIMIT, each with its text cut.
async function readPostingsMarked(db) {
  const drafted = new Set((await db.get('writing_records?kind=eq.draft&select=id,posting_id:data->>posting_id&order=id.asc'))
    .map(r => r.posting_id).filter(Boolean));
  const rows = await db.get('career_records?kind=eq.posting&data->>verdict=eq.apply&select=id,title,body,data,created_at&order=created_at.desc,id.asc');
  return rows.filter(r => !drafted.has(r.id)).slice(0, POSTINGS_MARKED_LIMIT).map(r => ({
    id: r.id,
    title: r.title,
    company: r.data?.company ?? null,
    url: r.data?.url ?? null,
    must_haves: r.data?.must_haves ?? null,
    text: String(r.data?.text ?? r.body ?? '').slice(0, POSTING_TEXT_CHARS),
  }));
}

// Career/Library lock step. Pure. The writing notes a career render carries: only WRITING_NOTE_KINDS rows
// (any other kind, `rule` first of all, is dropped here as well as in the query); the principal's
// corrections and grades are WHOLE and never cut (a correction read stays whole, agt-266); the practice
// and method notes are heads with their data, as the writing slugs read them, inside what is left of `bytes`.
export function writingNotes(rows, query = null, bytes = WRITING_NOTES_BYTES) {
  const ok = (rows ?? []).filter(r => r && WRITING_NOTE_KINDS.includes(r.kind));
  const whole = ({ id, kind, title, body, data, created_at }) => ({ id, kind, title, body: body ?? null, data: data ?? {}, created_at: created_at ?? null });
  const principal = ok.filter(r => WRITING_PRINCIPAL_KINDS.includes(r.kind)).map(whole);
  const rest = ok.filter(r => !WRITING_PRINCIPAL_KINDS.includes(r.kind)).map(writingHead);
  const room = Math.max(2, bytes - Buffer.byteLength(JSON.stringify(principal), 'utf8'));
  return [...principal, ...rankTrim(rest, query, room)];
}
// Names a TABLE and its kinds, never an agent (Rule #1). Newest first then reversed (agt-84's order pin).
async function readWritingNotes(db, args) {
  const rows = (await db.get(`writing_records?kind=in.(${WRITING_NOTE_KINDS.join(',')})` +
    '&select=id,kind,title,body,data,created_at&order=created_at.desc,id.desc')).reverse();
  return writingNotes(rows, strategyQuery(args));
}

// The facts half of the fixed read, alone: every current facts-section item in full, trust order.
async function readCentralFacts(db) {
  const block = await readProfileFacts(db);
  return block?.facts?.length ? block.facts : null;
}

const EXTRA_READERS = {
  central_facts: readCentralFacts,
  writing_notes: readWritingNotes,
  // AGT-722
  career_writing: readCareerWriting,
  strategy_facts: readStrategyFacts,
  market_messaging: readMarketMessaging,
  napkin_direction: readNapkinDirection,
  postings_marked: readPostingsMarked,
  // AGT-655
  inventory: readInventory,
  inventory_previous: readInventoryPrevious,
  security: readSecurityPosture,
  competitors: readCompetitors,
  market: readRecentMarket,
  career: readRecentCareer,
  napkin: readNapkin,
  personal_sources: readPersonalSources,
  week: readWeekShips,
  library: readLibrary,
  vision: readVision,
  // AGT-650
  memory: readMemory,
  sources: readSources,
  product: readProduct,
  goals: readGoals,
  // AGT-725
  profile_facts: readProfileFacts,
  // AGT-805
  store_f: readStoreF,
  // AGT-810
  reminders_due: async db => salesRemindersDue(await readSalesStored(db), new Date().toISOString().slice(0, 10)),
};

// AGT-788: the ceiling that binds the WHOLE assembled render, and the only cut that serves it.
// overBudget() above measures each `task_context` key alone, so a render whose keys are each inside
// SECTION_BYTE_CEILING can still assemble far past any one of them -- which is what harry's
// strategy-advise (522,105 B) and laura's writing-draft do today. 393216 is 1.5 x
// SECTION_BYTE_CEILING: the smallest multiple that trims today's renders and refuses none of them.
//
// Pure. `records` is the only block that yields here (rows stay in the store); each key is cut to the
// same per-key budget by rankTrim -- the question's rows first -- and then put back in STORED order,
// which is the order every reader of the block already expects. The budget is found by bisection
// because a per-key byte budget does not compose linearly into the object's own size.
export const RENDER_BYTE_CEILING = 393216; // 1.5 x SECTION_BYTE_CEILING (262144)
export function fitRecords(records, bytes, query = null) {
  const size = v => Buffer.byteLength(JSON.stringify(v), 'utf8');
  const from = size(records);
  if (from <= bytes) return { records, cut: null };
  const at = n => Object.fromEntries(Object.entries(records).map(([k, l]) => {
    const keep = new Set(rankTrim(l, query, n)); return [k, l.filter(r => keep.has(r))]; // stored order
  }));
  let lo = 0, hi = from;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (size(at(mid)) <= bytes) lo = mid; else hi = mid; }
  const out = at(lo);
  return { records: out, cut: { from, to: size(out) } };
}

async function render(args) {
  // AGT-810: a crawl batch is plain JSON -- nothing assembled, no model named.
  if (args.crawl !== undefined) return storeFor(args.capability).crawl.render(args);
  const db = rest();
  const caps = await db.get(`capabilities?slug=eq.${encodeURIComponent(args.capability)}&tenant_id=eq.${TENANT}&select=default_intent_slug&limit=1`);
  const intentSlug = caps[0]?.default_intent_slug;
  if (!intentSlug) fail(`capability "${args.capability}" has no capabilities row or no default_intent_slug`);

  const { records, corrections } = await readRecords(db, args.capability, args.target);
  const posting_coverage = records.posting ? postingCoverage(records.posting) : null;
  const week = args.capability === 'career-growth-review' ? await readWeekShips(db) : null;
  let input = null;
  let intake = null;
  if (args.inputFile) {
    try { ({ input, intake } = loadInput(args.inputFile)); } catch (e) { fail(`--input-file: ${e.message}`); }
  }
  // The capability's extra read, by slug -- absent for the other eleven, so task_context is unchanged
  // for them and the key is null rather than missing when the read returns nothing.
  // AGT-543: a slug's extra reads are one key or a list of keys, each read by EXTRA_READERS.
  const extra = {};
  // AGT-650: a strategy render's team reads are cut to STRATEGY_TEAM_BYTES, ranked by the query.
  const teamBytes = Object.prototype.hasOwnProperty.call(STRATEGY_READ_MAP, args.capability) ? STRATEGY_TEAM_BYTES : {};
  for (const key of [].concat(EXTRA_READS[args.capability] ?? [])) {
    let value = await EXTRA_READERS[key](db, args);
    if (teamBytes[key]) value = rankTrim(value, strategyQuery(args), teamBytes[key]);
    extra[key] = value == null || (Array.isArray(value) && !value.length) ? null : value;
  }
  const task_context = {
    ask: args.ask || null,
    target: args.target || null,
    records,
    corrections,
    posting_coverage,
    repos: storeFor(args.capability).repos,
    week,
    input,
    intake,
    ...extra,
  };

  const budget = overBudget(task_context);
  if (budget.over.length) fail(`render refused: section(s) ${budget.over.join(', ')} over the ${budget.ceiling}-byte ceiling -- ` + Object.entries(budget.sizes).map(([k, b]) => `${k}: ${b}`).join(', '));

  // AGT-788: one closure, called again after a cut -- the second assembly must be the same call.
  const assemble = async () => {
    try {
      return await assemblePrompt({
        capability_slug: args.capability,
        agent_id: args.agent,
        tenant_id: TENANT,
        task_context,
        intent_slug: intentSlug,
      });
    } catch (e) {
      fail(e.message);
    }
  };
  let assembly = await assemble();
  if (!assembly.agent_card) fail(`no agents row for --agent=${args.agent}`);

  const lane = await resolveJudgmentModel(assembly, { supabaseUrl: db.root, headers: db.headers });
  if (lane.warning) console.error(`personal-agent: ${lane.warning}`);
  if (assembly.llm) {
    assembly.llm.model = lane.model;
    assembly.llm.lane_note = lane.reason;
  }

  // AGT-788: the render is painted, measured WHOLE, and -- only if it is over the ceiling -- painted
  // again over a cut `records` block. The five statements below are what they always were; the lane
  // line is the one that changes, and only when a cut actually happened.
  const paint = () => {
    const { system_prompt, omitted } = renderAssembly(assembly);
    if (!system_prompt) fail(`capability "${args.capability}" assembled zero renderable sections for agent "${args.agent}"`);
    const header = `# ${assembly.agent_card.name} — ${assembly.agent_card.role} · capability ${assembly.capability_slug} · model ${assembly.llm?.model}`;
    const laneLine = (lane.from ? `\n# lane: judgment degraded to ${lane.model} (${lane.reason})` : '')
      + (cut ? `\n# trimmed: records ${cut.from} -> ${cut.to} bytes (ceiling ${cut.ceiling})` : '');
    const text = header + laneLine + '\n' + system_prompt + '\n';
    return { system_prompt, omitted, text };
  };
  const query = strategyQuery(args);
  let cut = null;
  const len = s => Buffer.byteLength(s, 'utf8');
  let out = paint();
  const over = len(out.text) - RENDER_BYTE_CEILING;
  if (over > 0) {
    const next = fitRecords(task_context.records, len(JSON.stringify(task_context.records)) - over - 128, query);
    task_context.records = next.records;
    cut = { ...next.cut, ceiling: RENDER_BYTE_CEILING };
    assembly = await assemble();
    if (assembly.llm) { assembly.llm.model = lane.model; assembly.llm.lane_note = lane.reason; }
    out = paint();
    if (len(out.text) > RENDER_BYTE_CEILING) fail(`render refused: ${len(out.text)} B over the ${RENDER_BYTE_CEILING}-byte ceiling with records at ${cut.to} B`);
  }
  const { system_prompt, omitted, text } = out;

  const recordsLoaded = Object.values(records).reduce((n, list) => n + list.length, 0) + corrections.length;
  console.error(`# model: ${assembly.llm?.model}`);
  if (omitted.length) console.error(`personal-agent: sections omitted (no stored content): ${omitted.join(', ')}`);

  if (args.out) fs.writeFileSync(args.out, text, 'utf8');
  if (args.json) {
    process.stdout.write(JSON.stringify({ model: assembly.llm?.model, records_loaded: recordsLoaded, prompt_bytes: Buffer.byteLength(text, 'utf8'), posting_coverage, trimmed: cut }) + '\n');
  } else if (!args.out) {
    process.stdout.write(text);
  }
}

function loadAnswer(raw) {
  const trimmed = String(raw).trim();
  const source = trimmed.startsWith('{') ? trimmed : fs.readFileSync(trimmed, 'utf8');
  return JSON.parse(source);
}

async function write(args) {
  if (args.crawl !== undefined) return storeFor(args.capability).crawl.write(args);
  let answer;
  try { answer = loadAnswer(args.answer); } catch (e) { fail(`--answer is not readable JSON: ${e.message}`); }
  // AGT-805: the store F guard runs before any store's own check; nothing is written on a refusal.
  const storeF = storeFWriteErrors(answer, args.capability);
  if (storeF.length) fail(`answer refused, nothing written: ${storeF.join('; ')}`);
  const store = storeFor(args.capability);
  if (store.write) {
    await store.write(args, answer);
    // The vocabulary follows the store's own records, never precedes them (a refused answer writes neither).
    if (!process.exitCode) await writeMarketTerms(args, answer);
    return;
  }
  const check = validateAnswer(answer);
  if (check.error) fail(`answer refused, nothing written: ${check.error}`);

  const today = new Date().toISOString().slice(0, 10);
  const source = `${args.capability} ${today}`;
  const session_name = args.sessionName || null;
  const rows = answer.records_to_write.map(item => ({
    kind: item.kind,
    title: item.title,
    body: item.body ?? null,
    data: item.data ?? {},
    target_row: item.target_row ?? null,
    source,
    session_name,
  }));
  const runData = Object.fromEntries(Object.entries(answer).filter(([, v]) => !Array.isArray(v)));
  rows.push({ kind: 'log', title: `${args.capability} ran`, body: null, data: runData, target_row: null, source, session_name });

  const db = rest();
  let inserted;
  try { inserted = await db.insert('career_records', rows); } catch (e) { fail(e.message); }

  // The leads follow the records, never precede them: a lead is a by-product of a reviewed job, and
  // filing one for an answer whose own records failed to land would put a lead in the shared inbox
  // with nothing behind it. validateAnswer already refused every bad lead above.
  const leads = leadsFromAnswer(answer, args.capability, today, session_name);
  let filed = [];
  if (leads.length) {
    try { filed = await db.insert('market_leads', leads); } catch (e) { fail(e.message); }
  }
  process.stdout.write(JSON.stringify({ inserted: inserted.length, ids: inserted.map(r => r.id), leads: filed.length }) + '\n');
  await writeMarketTerms(args, answer);
}

// AGT-543. The humor store's --write: the deny list is every phrase_set row's data.deny_list, read
// live; the whole answer is checked before anything is written; draft rows gain the derived counts
// with their text untouched; ONE humor_records insert (no target_row column, no `log` row); then one
// PATCH per Napkin note, the agent's own two columns. Exit 2 on a refusal, nothing written.
async function writeHumor(args, answer) {
  // Every exit below follows a live fetch, so it sets process.exitCode and RETURNS instead of calling
  // fail(): process.exit() while the fetch's socket is still closing aborts node on Windows
  // (libuv `!(handle->flags & UV_HANDLE_CLOSING)`, exit 3221226505 instead of 2 -- measured in this
  // build's arm D). Same exit code, same stderr line, no crash.
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const db = rest();
  let phraseSets;
  try { phraseSets = await db.get('humor_records?kind=eq.phrase_set&select=data'); } catch (e) { return stop(e.message); }
  const denyList = phraseSets.flatMap(r => (Array.isArray(r.data?.deny_list) ? r.data.deny_list : []))
    .filter(n => typeof n === 'string' && n.trim());
  if (!denyList.length) console.error('personal-agent: no phrase_set deny_list -- deny check skipped');
  let limitRows;
  try { limitRows = await db.get(`skill_profiles?slug=eq.${HUMOR_LIMITS_SKILL}&select=traits`); } catch (e) { return stop(e.message); }
  const limits = humorLimits(limitRows?.[0]?.traits);
  const check = validateHumorAnswer(answer, denyList.length ? denyList : null, limits.ceiling);
  if (check.error) return stop(`answer refused, nothing written: ${check.error}`);
  const notes = Array.isArray(answer.napkin_notes) ? answer.napkin_notes : [];
  // The agent id must be able to name its Napkin columns BEFORE the insert, so a bad id never leaves
  // the records written and the notes not.
  if (notes.length) {
    try { napkinPatch(args.agent, '', ''); } catch (e) { return stop(`answer refused, nothing written: ${e.message}`); }
  }

  const source = `${args.capability} ${new Date().toISOString().slice(0, 10)}`;
  const session_name = args.sessionName || null;
  const rows = answer.records_to_write.map(item => {
    const data = { ...(item.data ?? {}) };
    if (item.kind === 'draft') Object.assign(data, humorCounts(data.text));
    return { kind: item.kind, title: item.title, body: item.body ?? null, data, source, session_name };
  });
  let inserted = [];
  if (rows.length) {
    try { inserted = await db.insert('humor_records', rows); } catch (e) { return stop(e.message); }
  }

  let noted = 0;
  for (const n of notes) {
    try {
      const patched = await db.patch(`napkin_ideas?id=eq.${encodeURIComponent(n.entry_id)}`,
        napkinPatch(args.agent, n.note, new Date().toISOString()));
      noted += patched.length;
    } catch (e) { return stop(e.message); }
  }
  process.stdout.write(JSON.stringify({
    inserted: inserted.length,
    ids: inserted.map(r => r.id),
    napkin_notes: noted,
    target: limits.target,
    ceiling: limits.ceiling,
    drafts: check.counts.map(c => ({ ...c, over_target: c.char_count > limits.target })),
  }) + '\n');
}

// --- AGT-644: the strategy write check and write -----------------------------------------------
//
// Pure. Every refusal is a property of this code path, never an instruction the model is asked to
// obey (pattern:10): a price is never proposed without its basis, and a label names only values the
// catalog's own check constraints allow. Returns {ok, errors} -- every error, not just the first.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const nonEmpty = v => (typeof v === 'string' ? v.trim() !== '' : isPlainObject(v) ? Object.keys(v).length > 0 : Array.isArray(v) && v.length > 0);

export function validateStrategyAnswer(answer) {
  const errors = [];
  if (!isPlainObject(answer)) return { ok: false, errors: ['the answer must be a JSON object'] };
  const items = answer.records_to_write;
  if (!Array.isArray(items)) errors.push('the answer carries no records_to_write array');
  for (const [i, item] of (Array.isArray(items) ? items : []).entries()) {
    if (!isPlainObject(item)) { errors.push(`records_to_write[${i}] is not an object`); continue; }
    if (!STRATEGY_KINDS.includes(item.kind)) errors.push(`records_to_write[${i}] has unknown kind "${item.kind}"`);
    if (typeof item.title !== 'string' || !item.title.trim()) errors.push(`records_to_write[${i}] (${item.kind}) has no title`);
    if (item.data !== undefined && !isPlainObject(item.data)) { errors.push(`records_to_write[${i}].data must be an object`); continue; }
    const d = item.data ?? {};
    if (item.kind === 'offer' && d.proposed_price !== undefined && d.proposed_price !== null && !nonEmpty(d.price_basis)) {
      errors.push(`records_to_write[${i}] (offer) proposes a price with no data.price_basis`);
    }
    // AGT-650: the per-kind rules.
    for (const e of strategyRecordErrors(item.kind, d, { body: item.body })) errors.push(`records_to_write[${i}] (${item.kind}) ${e}`);
  }
  // AGT-650: updates_to_write -- {id, kind, set:{...}} patches ONLY the whitelisted data keys of its kind.
  if (answer.updates_to_write !== undefined) {
    if (!Array.isArray(answer.updates_to_write)) errors.push('updates_to_write must be an array');
    for (const [i, u] of (Array.isArray(answer.updates_to_write) ? answer.updates_to_write : []).entries()) {
      for (const e of updateErrors(u)) errors.push(`updates_to_write[${i}] ${e}`);
    }
  }
  if (answer.labels !== undefined) {
    if (!Array.isArray(answer.labels)) errors.push('labels must be an array');
    for (const [i, l] of (Array.isArray(answer.labels) ? answer.labels : []).entries()) {
      if (!isPlainObject(l)) { errors.push(`labels[${i}] is not an object`); continue; }
      if (typeof l.source_id !== 'string' || !UUID.test(l.source_id)) errors.push(`labels[${i}].source_id is not a uuid`);
      if (!LIBRARY_SECTION_NAMES.includes(l.section)) errors.push(`labels[${i}].section "${l.section}" is not one of the eleven sections`);
      if (!LIBRARY_TRUST.includes(l.trust)) errors.push(`labels[${i}].trust "${l.trust}" is not one of the seven trust levels`);
      if (!LIBRARY_SENSITIVITY.includes(l.sensitivity)) errors.push(`labels[${i}].sensitivity "${l.sensitivity}" is not one of the three`);
      if (l.superseded_by != null && (typeof l.superseded_by !== 'string' || !UUID.test(l.superseded_by))) {
        errors.push(`labels[${i}].superseded_by is not a uuid`);
      }
    }
  }
  const lead = validateLeads(marketCheckLeads(answer)); if (lead.error) errors.push(lead.error);
  return { ok: errors.length === 0, errors };
}

// AGT-650. Pure: one record's per-kind rules -> a list of error phrases (empty = ok). `update: true` is a
// merged row under an updates_to_write patch: the creation-only rules (a method is born proposed, a
// fact is born pending) do not apply, and a fact may become `expired`.
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const hasValue = v => v !== undefined && v !== null && !(typeof v === 'string' && !v.trim());
export const STUDY_BODY_CHARS = 1500;
export function strategyRecordErrors(kind, data, { body = null, update = false } = {}) {
  const d = isPlainObject(data) ? data : {};
  const e = [];
  const need = (key, why = '') => { if (!hasValue(d[key])) e.push(`needs data.${key}${why}`); };
  const oneOf = (key, values) => { if (!values.includes(d[key])) e.push(`data.${key} must be one of ${values.join('|')} (got ${JSON.stringify(d[key])})`); };
  switch (kind) {
    case 'study':
      need('url');
      if (!(Number.isInteger(d.topic) && d.topic >= 1 && d.topic <= 6)) e.push(`data.topic must be a whole number 1..6 (got ${JSON.stringify(d.topic)})`);
      if (body != null && String(body).length > STUDY_BODY_CHARS) e.push(`body is ${String(body).length} characters, over ${STUDY_BODY_CHARS}`);
      break;
    case 'source':
      need('url');
      oneOf('status', ['active', 'retired']);
      break;
    case 'case':
      need('url');
      break;
    case 'commitment':
      if (!(typeof d.due === 'string' && DAY.test(d.due))) e.push(`data.due must be YYYY-MM-DD (got ${JSON.stringify(d.due)})`);
      oneOf('status', ['open', 'done', 'dropped']);
      if (d.status === 'done') need('evidence', ' -- a done commitment carries its evidence');
      break;
    case 'decision':
      need('decided_on');
      need('reason');
      break;
    case 'method':
      if (!update && d.status !== 'proposed') e.push(`data.status must be "proposed" -- only --tick approves a method (got ${JSON.stringify(d.status)})`);
      break;
    case 'fact':
      need('statement');
      if (!update && d.status !== 'pending') e.push(`data.status must be "pending" -- only --tick confirms a fact (got ${JSON.stringify(d.status)})`);
      break;
    case 'kpi':
      need('metric');
      need('value');
      need('as_of');
      oneOf('basis', ['measured', 'john']);
      break;
    case 'target':
      need('company');
      oneOf('type', ['acquirer', 'partner', 'buyer']);
      break;
    case 'call':
      if (hasValue(d.outcome)) need('scored_on', ' -- an outcome is scored on a date');
      if (d.test !== undefined) {
        oneOf('test', ['segment', 'message', 'feature']);
        need('hypothesis', ' -- a customer test states its hypothesis');
        need('measure', ' -- a customer test states its measure');
      }
      break;
    case 'offer': case 'roadmap':
      e.push(...marketCheckErrors(d.market_check));
      if (d.patent !== undefined) e.push(...patentErrors(d.patent));
      break;
    default: break;
  }
  return e;
}

// The principal's standing mandate (2026-11-12): never recreate what the market already uses widely.
export const MARKET_CHECK = {
  fields: ['competitors', 'searched', 'verdict', 'checked_on', 'differentiator'],
  ships: ['yes', 'partial', 'no'],
  verdicts: ['white_space', 'parity', 'crowded'],
};
export const CONTRACT_PREFIX = 'MARKET CHECK CONTRACT (AGT-786, rendered -- do not hand-edit):';
export function marketCheckContract() {
  const { fields, ships, verdicts } = MARKET_CHECK;
  return `${CONTRACT_PREFIX} data.market_check on every offer and roadmap record, or the answer is refused whole. ${fields[0]} [{name, url, ships ${ships.join('|')}}]; ${fields[1]} when ${fields[0]} is empty; ${fields[2]} ${verdicts.join('|')}; ${fields[3]}; ${fields[4]} when ${verdicts[2]}.`;
}
const SHIPS = MARKET_CHECK.ships;
const VERDICTS = MARKET_CHECK.verdicts;
export function marketCheckErrors(mc) {
  if (!isPlainObject(mc)) return ['needs data.market_check {competitors, verdict, checked_on} -- every offer and roadmap is checked against the market'];
  const e = [];
  if (!Array.isArray(mc.competitors)) e.push('data.market_check.competitors must be an array');
  else {
    for (const [j, c] of mc.competitors.entries()) {
      if (!isPlainObject(c) || !hasValue(c.name) || !hasValue(c.url) || !SHIPS.includes(c.ships)) {
        e.push(`data.market_check.competitors[${j}] needs name, url and ships ${SHIPS.join('|')}`);
      }
    }
    if (!mc.competitors.length && !hasValue(mc.searched)) e.push('data.market_check names no competitor and no data.market_check.searched (what was searched)');
  }
  if (!VERDICTS.includes(mc.verdict)) e.push(`data.market_check.verdict must be one of ${VERDICTS.join('|')} (got ${JSON.stringify(mc.verdict)})`);
  if (!hasValue(mc.checked_on)) e.push('needs data.market_check.checked_on');
  if (mc.verdict === 'crowded' && !hasValue(mc.differentiator)) e.push('a crowded market_check needs data.market_check.differentiator');
  return e;
}
export function patentErrors(p) {
  if (!isPlainObject(p)) return ['data.patent must be an object {candidate, why, prior_art}'];
  const e = [];
  if (p.candidate !== true) e.push('data.patent.candidate must be true');
  if (!hasValue(p.why)) e.push('data.patent needs why');
  if (!Array.isArray(p.prior_art) || !p.prior_art.length || !p.prior_art.every(u => hasValue(u))) {
    e.push('data.patent is a candidate with no prior-art search (data.patent.prior_art: [url, ...])');
  }
  return e;
}

// The data keys an updates_to_write patch may set, by kind; anything else is refused.
export const UPDATE_KEYS = {
  commitment: ['status', 'evidence'],
  source: ['score', 'uses', 'status', 'retired_reason'],
  call: ['outcome', 'scored_on'],
  fact: ['status'],
};
export const FACT_EXPIRE_DAYS = 14;
export function updateErrors(u) {
  if (!isPlainObject(u)) return ['is not an object'];
  const e = [];
  if (typeof u.id !== 'string' || !UUID.test(u.id)) e.push('id is not a uuid');
  const keys = UPDATE_KEYS[u.kind];
  if (!keys) e.push(`kind "${u.kind}" cannot be updated (only ${Object.keys(UPDATE_KEYS).join(', ')})`);
  if (!isPlainObject(u.set) || !Object.keys(u.set).length) e.push('set must be a non-empty object');
  else if (keys) {
    for (const k of Object.keys(u.set)) if (!keys.includes(k)) e.push(`set.${k} is not an updatable key of ${u.kind} (only ${keys.join(', ')})`);
    if (u.kind === 'fact' && u.set.status !== 'expired') e.push('a fact update may only set status "expired"');
  }
  return e;
}

// The only catalog columns a label may set; status follows superseded_by and is never set alone.
const LABEL_COLUMNS = ['section', 'purpose', 'trust', 'sensitivity', 'audience', 'superseded_by'];
export function labelPatch(label, at) {
  const body = {};
  for (const c of LABEL_COLUMNS) if (label[c] !== undefined) body[c] = label[c];
  if (label.superseded_by) body.status = 'superseded';
  body.updated_at = at;
  return body;
}

export const hostOf = url => { try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return null; } };
export function marketCheckLeads(answer, capability, today, sessionName) {
  const list = v => (Array.isArray(v) ? v : []);
  return list(answer?.records_to_write).filter(r => ['offer', 'roadmap'].includes(r?.kind)).flatMap(r => {
    const mc = r.data?.market_check;
    return list(mc?.competitors).filter(c => ['yes', 'partial'].includes(c?.ships)).map(c => ({
      company: String(c.name ?? '').split(' (')[0].trim(),
      what_they_sell: null,
      overlap_with_deepbench: `Strategy market check: ships ${c.ships} on ${r.kind === 'offer' ? 'an offer' : 'a roadmap'} line`,
      public_url: c.url,
      seen_on: DAY.test(mc.checked_on) ? mc.checked_on : today,
      source_capability: capability, status: 'new', session_name: sessionName,
    }));
  });
}
export function newLeads(leads, competitors = [], inbox = []) {
  const low = s => String(s ?? '').trim().toLowerCase();
  const seen = new Set(inbox.flatMap(l => [low(l.company), hostOf(l.public_url)]));
  return leads.filter(lead => {
    const co = low(lead.company), host = hostOf(lead.public_url) ?? co;
    const listed = competitors.some(c => low(c.name) === co || low(c.name).startsWith(co + ' ') || (c.domain && (host === low(c.domain) || host.endsWith('.' + low(c.domain)))));
    if (listed || seen.has(co) || seen.has(host)) return false;
    seen.add(co).add(host);
    return true;
  });
}
export async function fileNewLeads(db, leads) {
  if (!leads.length) return [];
  const fresh = newLeads(leads, await readCompetitors(db), await db.get('market_leads?select=company,public_url&order=created_at.asc,id.asc'));
  return fresh.length ? db.insert('market_leads', fresh) : [];
}
// --write on a strategy slug: check the whole answer first (exit 2, nothing written), ONE
// strategy_records insert, then one PATCH per label -- only from a curating capability. Never a DELETE.
async function writeStrategy(args, answer) {
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const check = validateStrategyAnswer(answer);
  if (!check.ok) return stop(`answer refused, nothing written: ${check.errors.join('; ')}`);
  const labels = Array.isArray(answer.labels) ? answer.labels : [];
  if (labels.length && !LIBRARY_CURATORS.includes(args.capability)) {
    return stop(`answer refused, nothing written: labels[] are written only by ${LIBRARY_CURATORS.join(', ')}`);
  }
  const db = rest();
  // AGT-650: every update is checked against its live row BEFORE anything is written -- the kind must
  // match, a fact expires only after FACT_EXPIRE_DAYS, and the merged data must pass its kind's rules.
  const updates = Array.isArray(answer.updates_to_write) ? answer.updates_to_write : [];
  let patches = [];
  if (updates.length) {
    let live;
    try { live = await getByIds(db, 'strategy_records', 'id', updates.map(u => u.id), 'id,kind,data,created_at', 'id.asc'); } catch (e) { return stop(e.message); }
    const plan = planUpdates(updates, live, Date.now());
    if (plan.errors.length) return stop(`answer refused, nothing written: ${plan.errors.join('; ')}`);
    patches = plan.patches;
  }
  const source = `${args.capability} ${new Date().toISOString().slice(0, 10)}`;
  const session_name = args.sessionName || null;
  const rows = answer.records_to_write.map(item => ({
    kind: item.kind, title: item.title, body: item.body ?? null, data: item.data ?? {}, source, session_name,
  }));
  let inserted = [];
  if (rows.length) {
    try { inserted = await db.insert('strategy_records', rows); } catch (e) { return stop(e.message); }
  }
  let patched = 0;
  for (const l of labels) {
    try {
      patched += (await db.patch(`personal_sources?id=eq.${encodeURIComponent(l.source_id)}`, labelPatch(l, new Date().toISOString()))).length;
    } catch (e) { return stop(e.message); }
  }
  let updated = 0;
  for (const p of patches) {
    try { updated += (await db.patch(`strategy_records?id=eq.${encodeURIComponent(p.id)}`, { data: p.data })).length; } catch (e) { return stop(e.message); }
  }
  let filed = [];
  if (inserted.length) {
    try { filed = await fileNewLeads(db, marketCheckLeads(answer, args.capability, new Date().toISOString().slice(0, 10), session_name)); } catch (e) { console.error(`personal-agent: leads not filed: ${e.message}`); }
  }
  process.stdout.write(JSON.stringify({ inserted: inserted.length, ids: inserted.map(r => r.id), labels_patched: patched, updated, leads: filed.length }) + '\n');
}

// AGT-650. Pure: updates_to_write against the live rows -> {errors, patches:[{id, data}]}, one merged
// data object per row (never a DELETE, never a column other than data).
export function planUpdates(updates, liveRows, now) {
  const errors = [];
  const patches = [];
  const byId = new Map((liveRows ?? []).map(row => [row.id, row]));
  for (const [i, u] of updates.entries()) {
    const row = byId.get(u.id);
    if (!row) { errors.push(`updates_to_write[${i}] id ${u.id} is not a strategy_records row`); continue; }
    if (row.kind !== u.kind) { errors.push(`updates_to_write[${i}] names kind ${u.kind} but row ${u.id} is a ${row.kind}`); continue; }
    if (u.kind === 'fact' && now - Date.parse(row.created_at) < FACT_EXPIRE_DAYS * 86400000) {
      errors.push(`updates_to_write[${i}] expires fact ${u.id} before ${FACT_EXPIRE_DAYS} days`);
      continue;
    }
    const data = { ...(row.data ?? {}), ...u.set };
    const bad = strategyRecordErrors(u.kind, data, { update: true });
    if (bad.length) { errors.push(`updates_to_write[${i}] (${u.kind}) ${bad.join('; ')}`); continue; }
    patches.push({ id: u.id, data });
  }
  return { errors, patches };
}

// --- AGT-655: the security write check, the findings file and the write -------------------------
//
// Pure. Returns {ok, errors} -- every error, not just the first. A refusal names the field and, for a
// detector hit, the detector and the path, never the matched value (it may be a real secret).
export const GAP_TIERS = ['blocker', 'should_fix', 'nice_to_have'];
export const DOCUMENT_STATUSES = ['draft', 'approved'];
export const DATA_LABELS = ['public', 'private', 'client_confidential', 'personal'];
function eachString(v, at, out) {
  if (typeof v === 'string') out.push([at, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => eachString(x, `${at}[${i}]`, out));
  else if (isPlainObject(v)) for (const [k, x] of Object.entries(v)) { out.push([`${at} key`, k]); eachString(x, `${at}.${k}`, out); }
  return out;
}
export function securityRecordErrors(kind, data) {
  const d = isPlainObject(data) ? data : {};
  const e = [];
  const need = key => { if (!hasValue(d[key])) e.push(`needs data.${key}`); };
  const oneOf = (key, values) => { if (!values.includes(d[key])) e.push(`data.${key} must be one of ${values.join('|')} (got ${JSON.stringify(d[key])})`); };
  switch (kind) {
    case 'gap':
      need('control'); oneOf('tier', GAP_TIERS); need('fix'); need('effort'); need('cost');
      break;
    case 'document':
      oneOf('status', DOCUMENT_STATUSES);
      if (d.status === 'approved') e.push('data.status "approved" is the principal\'s word alone -- a model answer writes only "draft"');
      break;
    case 'classification':
      need('store'); oneOf('label', DATA_LABELS);
      break;
    default: break;
  }
  return e;
}
export function validateSecurityAnswer(capability, answer) {
  const errors = [];
  if (!isPlainObject(answer)) return { ok: false, errors: ['the answer must be a JSON object'] };
  if (capability !== undefined && !Object.prototype.hasOwnProperty.call(SECURITY_READ_MAP, capability)) {
    errors.push(`capability "${capability}" is not in SECURITY_READ_MAP`);
  }
  const items = answer.records_to_write;
  if (!Array.isArray(items)) errors.push('the answer carries no records_to_write array');
  for (const [i, item] of (Array.isArray(items) ? items : []).entries()) {
    if (!isPlainObject(item)) { errors.push(`records_to_write[${i}] is not an object`); continue; }
    if (!SECURITY_KINDS.includes(item.kind)) errors.push(`records_to_write[${i}] has unknown kind "${item.kind}"`);
    if (typeof item.title !== 'string' || !item.title.trim()) errors.push(`records_to_write[${i}] (${item.kind}) has no title`);
    if (item.data !== undefined && !isPlainObject(item.data)) { errors.push(`records_to_write[${i}].data must be an object`); continue; }
    for (const e of securityRecordErrors(item.kind, item.data)) errors.push(`records_to_write[${i}] (${item.kind}) ${e}`);
  }
  for (const [at, s] of eachString(answer, 'answer', [])) {
    const hits = scanText('answer', s);
    if (hits.length) errors.push(`${at} matches the private-scan detector ${[...new Set(hits.map(h => h.detector))].join(', ')} -- no secret value is ever written`);
  }
  return { ok: errors.length === 0, errors };
}

// Pure. The written gap records -> the audit-ledger.js --ingest document (one finding per gap).
export function findingsFromGaps(records, sessionName) {
  const gaps = (Array.isArray(records) ? records : []).filter(r => r?.kind === 'gap');
  return {
    found_by: `session:${sessionName}`,
    findings: gaps.map(g => {
      const d = g.data ?? {};
      return {
        kind: 'other',
        finding_type: 'security',
        confidence: ['high', 'medium', 'low'].includes(d.confidence) ? d.confidence : 'medium',
        family: 'other',
        locations: [{ location: d.where || 'inventory', text: g.title }],
        governing_fact: `${d.control}: ${hasValue(d.risk) ? d.risk : g.title}`,
        proposed_resolution: `${d.fix} (effort ${d.effort}, cost ${d.cost}, tier ${d.tier})`,
      };
    }),
  };
}

// --write on a security slug: check the whole answer first (exit 2, nothing written), ONE
// security_records insert, then the findings ingest file when gaps were written and --findings-out was
// given. Never a DELETE, never a PATCH; the session applies the file through audit-ledger.js.
async function writeSecurity(args, answer) {
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const check = validateSecurityAnswer(args.capability, answer);
  if (!check.ok) return stop(`answer refused, nothing written: ${check.errors.join('; ')}`);
  const db = rest();
  const source = `${args.capability} ${new Date().toISOString().slice(0, 10)}`;
  const session_name = args.sessionName || null;
  const rows = answer.records_to_write.map(item => ({
    kind: item.kind, title: item.title, body: item.body ?? null, data: item.data ?? {}, source, session_name,
  }));
  let inserted = [];
  if (rows.length) {
    try { inserted = await db.insert('security_records', rows); } catch (e) { return stop(e.message); }
  }
  let findingsFile = null;
  if (args.findingsOut && rows.some(r => r.kind === 'gap')) {
    try {
      fs.writeFileSync(args.findingsOut, JSON.stringify(findingsFromGaps(rows, args.sessionName), null, 2) + '\n', 'utf8');
      findingsFile = args.findingsOut;
    } catch (e) { return stop(`records written (${inserted.length}) but the findings file failed: ${e.message}`); }
  }
  const urgent = SECURITY_URGENT_SLUGS.includes(args.capability) ? answer.urgent === true : null;
  process.stdout.write(JSON.stringify({ inserted: inserted.length, ids: inserted.map(r => r.id), findings_file: findingsFile, urgent }) + '\n');
}

// --- AGT-722: the writing write check and --write -----------------------------------------------
//
// Pure. Every rule is a property of this code path, never an instruction the model is asked to obey.
// `rules` are the store's `rule` rows ({data: {blocked_terms: [...]}}); `practices` the stored practice
// rows ({data: {url, publisher_type}}), so a method citing a stored vendor practice is told apart.
// `principal: true` is the session writing the principal's own words: then ONLY correction and grade.
const httpUrl = v => typeof v === 'string' && /^https?:\/\//i.test(v.trim()) && hostOf(v.trim()) !== null;
function blockedTermRes(rules) {
  const terms = new Set();
  for (const r of rules ?? []) for (const t of Array.isArray(r?.data?.blocked_terms) ? r.data.blocked_terms : []) {
    if (typeof t === 'string' && t.trim()) terms.add(t.trim());
  }
  return [...terms].map(t => [t, new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRe(t)}(?![\\p{L}\\p{N}_])`, 'iu')]);
}
export function writingRecordErrors(kind, data, { vendorUrls = new Set() } = {}) {
  const d = isPlainObject(data) ? data : {};
  const e = [];
  const need = key => { if (!hasValue(d[key])) e.push(`needs data.${key}`); };
  const oneOf = (key, values) => { if (!values.includes(d[key])) e.push(`data.${key} must be one of ${values.join('|')} (got ${JSON.stringify(d[key])})`); };
  switch (kind) {
    case 'proposal':
      oneOf('target', PROPOSAL_TARGETS);
      if (d.target === 'store_f') oneOf('size', STORE_F_PROPOSAL_SIZES);
      for (const k of ['section', 'current', 'proposed', 'reason', 'source']) need(k);
      break;
    case 'practice':
      if (!httpUrl(d.url)) e.push('needs data.url, an http(s) link');
      need('date');
      oneOf('publisher_type', PUBLISHER_TYPES);
      break;
    case 'method': {
      const sources = Array.isArray(d.sources) ? d.sources : [];
      const urls = sources.map(s => (typeof s === 'string' ? s : s?.url)).map(u => (typeof u === 'string' ? u.trim() : u));
      if (urls.length < 2 || !urls.every(httpUrl)) { e.push('needs data.sources, an array of at least two http(s) links'); break; }
      const vendor = sources.map((s, i) => (isPlainObject(s) && s.publisher_type === 'vendor') || vendorUrls.has(urls[i]));
      if (vendor.filter(Boolean).length > 1) e.push('data.sources carries more than one vendor practice -- a vendor only corroborates');
      const independent = new Set(urls.filter((u, i) => !vendor[i]).map(hostOf));
      if (independent.size < 2) e.push(`data.sources needs two independent non-vendor sources on two distinct hosts (got ${independent.size})`);
      break;
    }
    case 'fact_candidate':
      need('statement');
      break;
    default: break;
  }
  return e;
}
export function validateWritingAnswer(capability, answer, rules = [], { principal = false, practices = [] } = {}) {
  const errors = [];
  if (!isPlainObject(answer)) return { ok: false, errors: ['the answer must be a JSON object'] };
  if (capability !== undefined && !Object.prototype.hasOwnProperty.call(WRITING_READ_MAP, capability)) {
    errors.push(`capability "${capability}" is not in WRITING_READ_MAP`);
  }
  const allowedKinds = principal ? WRITING_PRINCIPAL_KINDS : WRITING_MODEL_KINDS;
  const items = Array.isArray(answer.records_to_write) ? answer.records_to_write : null;
  if (!items) errors.push('the answer carries no records_to_write array');
  const vendorUrls = new Set();
  for (const p of [...(practices ?? []), ...(items ?? [])]) {
    if (p?.kind !== undefined && p.kind !== 'practice') continue;
    if (p?.data?.publisher_type === 'vendor' && typeof p.data.url === 'string') vendorUrls.add(p.data.url.trim());
  }
  const statements = [];
  for (const [i, item] of (items ?? []).entries()) {
    if (!isPlainObject(item)) { errors.push(`records_to_write[${i}] is not an object`); continue; }
    if (!WRITING_KINDS.includes(item.kind)) { errors.push(`records_to_write[${i}] has unknown kind "${item.kind}"`); continue; }
    if (!allowedKinds.includes(item.kind)) {
      errors.push(`records_to_write[${i}] is a ${item.kind}: ${principal ? 'a --principal write carries only correction and grade' : "that kind is the principal's word, never a model answer"}`);
      continue;
    }
    if (typeof item.title !== 'string' || !item.title.trim()) errors.push(`records_to_write[${i}] (${item.kind}) has no title`);
    if (item.data !== undefined && !isPlainObject(item.data)) { errors.push(`records_to_write[${i}].data must be an object`); continue; }
    for (const e of writingRecordErrors(item.kind, item.data, { vendorUrls })) errors.push(`records_to_write[${i}] (${item.kind}) ${e}`);
    if (item.kind === 'fact_candidate' && hasValue(item.data?.statement)) statements.push(String(item.data.statement).trim());
  }
  // Write guard 2: a draft that states a waiting fact as fact.
  for (const [i, item] of (items ?? []).entries()) {
    if (!isPlainObject(item) || item.kind !== 'draft') continue;
    const texts = eachString({ title: item.title, body: item.body, data: item.data }, `records_to_write[${i}]`, []).map(([, s]) => s);
    for (const st of statements) {
      if (texts.some(s => s.includes(st))) errors.push(`records_to_write[${i}] (draft "${item.title}") states a waiting fact as fact: a fact_candidate's statement is not a fact until the principal ticks it`);
    }
  }
  // Write guard 1: no blocked client term anywhere in the answer, whole word, any case.
  const terms = blockedTermRes(rules);
  for (const [at, s] of eachString(answer, 'answer', [])) {
    for (const [term, re] of terms) {
      if (!re.test(s)) continue;
      const m = /^answer\.records_to_write\[(\d+)\]/.exec(at);
      const rec = m && items?.[Number(m[1])];
      const where = rec ? `records_to_write[${m[1]}] (${rec.kind} "${rec.title}")` : at;
      errors.push(`${where} names the blocked client term "${term}" -- a client is never named in a writing record`);
    }
  }
  return { ok: errors.length === 0, errors };
}

// --write on a writing slug: load the rule rows and the stored practices, check the whole answer
// first (exit 2, nothing written), then ONE writing_records insert. Never a DELETE, never a PATCH.
async function writeWriting(args, answer) {
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const db = rest();
  let rules;
  let practices;
  try {
    rules = await db.get('writing_records?kind=eq.rule&select=data&order=id.asc');
    practices = await db.get('writing_records?kind=eq.practice&select=kind,data&order=id.asc');
  } catch (e) { return stop(e.message); }
  const check = validateWritingAnswer(args.capability, answer, rules, { principal: Boolean(args.principal), practices });
  if (!check.ok) return stop(`answer refused, nothing written: ${check.errors.join('; ')}`);
  const source = `${args.capability} ${new Date().toISOString().slice(0, 10)}`;
  const session_name = args.sessionName || null;
  const rows = answer.records_to_write.map(item => ({
    kind: item.kind, title: item.title, body: item.body ?? null, data: item.data ?? {}, source, session_name,
  }));
  let inserted = [];
  if (rows.length) {
    try { inserted = await db.insert('writing_records', rows); } catch (e) { return stop(e.message); }
  }
  process.stdout.write(JSON.stringify({ inserted: inserted.length, ids: inserted.map(r => r.id) }) + '\n');
}

// --- AGT-810: the sales store's write checks, reminders and crawl -------------------------------
//
// Every rule is a property of this code path, never an instruction the model is asked to obey
// (pattern:10). The store is insert-only but for the crawl's one PATCH per agency row; no DELETE.
const strOk = v => typeof v === 'string' && v.trim() !== '';
const dayOk = v => typeof v === 'string' && DAY.test(v);
const dayNum = d => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))) / 86400000;
const keyOf = r => (r?.data?.key == null ? null : String(r.data.key));
const todayUtc = () => new Date().toISOString().slice(0, 10);

export async function readSalesStored(db) {
  const rows = await db.get('sales_records?kind=in.(solicitation,rating,status,reminder,source)&select=kind,data,created_at&order=created_at.asc,id.asc');
  const of = k => rows.filter(r => r.kind === k);
  return {
    solicitations: of('solicitation'), ratings: of('rating'), statuses: of('status'), reminders: of('reminder'),
    sourceUrls: new Set(of('source').map(r => r.data?.url).filter(strOk).map(u => u.trim())),
  };
}

// Pure. Which Interested solicitations are inside a reminder window today, each window fired once:
// 3 < n <= 10 days out is the 10-day reminder, 0 <= n <= 3 the 3-day one (runs are twice a week).
export function salesRemindersDue(stored, today) {
  const newest = new Map();
  const statuses = [...(stored?.statuses ?? [])].map((r, i) => [r, i])
    .sort(([a, i], [b, j]) => String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) || i - j);
  for (const [r] of statuses) if (keyOf(r) !== null) newest.set(keyOf(r), r.data?.status);
  const fired = new Set((stored?.reminders ?? []).map(r => `${keyOf(r)}|${Number(r.data?.days_out)}`));
  const due = [];
  const seen = new Set();
  for (const s of stored?.solicitations ?? []) {
    const key = keyOf(s);
    if (key === null || seen.has(key)) continue;
    seen.add(key);
    if (newest.get(key) !== 'Interested' || !dayOk(s.data?.due) || !dayOk(today)) continue;
    const n = dayNum(s.data.due) - dayNum(today);
    const days_out = n >= 0 && n <= SALES_REMINDER_DAYS[1] ? SALES_REMINDER_DAYS[1] : n > SALES_REMINDER_DAYS[1] && n <= SALES_REMINDER_DAYS[0] ? SALES_REMINDER_DAYS[0] : null;
    if (days_out !== null && !fired.has(`${key}|${days_out}`)) due.push({ key, days_out, due: s.data.due });
  }
  return due;
}

// Pure. H1 of docs/harvests/AGT-810.md: every refusal listed, not the first.
export function validateSalesAnswer(capability, answer, stored, { principal = false, today } = {}) {
  const errors = [];
  if (!isPlainObject(answer)) return { ok: false, errors: ['the answer must be a JSON object'] };
  if (capability !== undefined && !Object.prototype.hasOwnProperty.call(SALES_READ_MAP, capability)) errors.push(`capability "${capability}" is not in SALES_READ_MAP`);
  const items = Array.isArray(answer.records_to_write) ? answer.records_to_write : null;
  if (!items) errors.push('the answer carries no records_to_write array');
  const allowed = principal ? SALES_PRINCIPAL_KINDS : SALES_MODEL_KINDS;
  const st = stored ?? {};
  const storedSol = new Map((st.solicitations ?? []).filter(r => keyOf(r) !== null).map(r => [keyOf(r), r.data ?? {}]));
  const answerSol = new Map();
  for (const item of items ?? []) if (isPlainObject(item) && item.kind === 'solicitation' && isPlainObject(item.data) && strOk(item.data.key) && !answerSol.has(item.data.key)) answerSol.set(item.data.key, item.data);
  const sourceUrls = new Set(st.sourceUrls ?? []);
  const due = salesRemindersDue(st, today ?? todayUtc());
  const solKeys = new Set();
  const ratedKeys = new Set();
  const urls = new Set();
  for (const [i, item] of (items ?? []).entries()) {
    const at = `records_to_write[${i}]`;
    if (!isPlainObject(item)) { errors.push(`${at} is not an object`); continue; }
    if (!allowed.includes(item.kind)) {
      if (!principal && item.kind === 'status') errors.push(`${at} is a status: only the principal marks a status`);
      else if (SALES_MODEL_KINDS.includes(item.kind) || SALES_PRINCIPAL_KINDS.includes(item.kind)) errors.push(`${at} is a ${item.kind}: ${principal ? `a --principal write carries only ${SALES_PRINCIPAL_KINDS.join(', ')}` : "that kind is the principal's word, never a model answer"}`);
      else errors.push(`${at} has unknown kind "${item.kind}"`);
      continue;
    }
    if (!strOk(item.title)) errors.push(`${at} (${item.kind}) has no title`);
    if (!isPlainObject(item.data)) { errors.push(`${at} (${item.kind}) data must be an object`); continue; }
    const d = item.data;
    const e = m => errors.push(`${at} (${item.kind}) ${m}`);
    switch (item.kind) {
      case 'solicitation':
        if (!strOk(d.key)) e('needs data.key');
        if (!strOk(d.agency)) e('needs data.agency');
        if (!dayOk(d.due)) e('needs data.due as YYYY-MM-DD');
        if (!httpUrl(d.url)) e('needs data.url, an http(s) link');
        if (strOk(d.key) && (storedSol.has(d.key) || solKeys.has(d.key))) e(`key "${d.key}" already stored: write the rating alone with data.amended`);
        if (strOk(d.key)) solKeys.add(d.key);
        break;
      case 'rating': {
        if (!strOk(d.key)) e('needs data.key');
        if (!['strong', 'weak'].includes(d.fit)) e('data.fit must be strong or weak');
        if (!strOk(d.why)) e('needs data.why');
        if (!['company', 'principal'].includes(d.profile)) e('data.profile must be company or principal');
        if (!strOk(d.key)) break;
        const sol = answerSol.get(d.key) ?? storedSol.get(d.key);
        if (!sol) e(`key "${d.key}" names no solicitation in this answer or stored`);
        else if (!dayOk(sol.due) || !httpUrl(sol.url)) e(`key "${d.key}": its solicitation carries no YYYY-MM-DD due date and http(s) url`);
        if (ratedKeys.has(d.key)) e(`key "${d.key}" is rated twice in this answer`);
        ratedKeys.add(d.key);
        const prior = (st.ratings ?? []).filter(r => keyOf(r) === d.key).map(r => (dayOk(r.data?.amended) ? r.data.amended : String(r.created_at ?? '').slice(0, 10)));
        if (prior.length && !(dayOk(d.amended) && prior.every(p => d.amended > p))) e(`key "${d.key}" is already rated: a second rating needs data.amended (YYYY-MM-DD) later than every stored rating of it`);
        break;
      }
      case 'source': {
        if (!httpUrl(d.url)) { e('needs data.url, an http(s) link'); break; }
        const u = d.url.trim();
        if (sourceUrls.has(u)) e(`url ${u} is already a stored source`);
        else if (urls.has(u)) e(`url ${u} is named twice`);
        urls.add(u);
        break;
      }
      case 'vocabulary':
        if (!strOk(d.their_term)) e('needs data.their_term');
        if (!strOk(d.our_term)) e('needs data.our_term');
        if (!['store_f', 'keyword', 'both'].includes(d.add_to)) e('data.add_to must be store_f, keyword or both');
        break;
      case 'reminder':
        if (!due.some(r => r.key === String(d.key) && r.days_out === d.days_out)) e(`{key: ${JSON.stringify(d.key)}, days_out: ${JSON.stringify(d.days_out)}} is not a reminder due today (${JSON.stringify(due.map(r => ({ key: r.key, days_out: r.days_out })))})`);
        break;
      case 'status':
        if (!strOk(d.key) || !storedSol.has(d.key)) e(`key ${JSON.stringify(d.key)} is not a stored solicitation`);
        if (!SALES_STATUSES.includes(d.status)) e(`data.status must be one of ${SALES_STATUSES.join(', ')}`);
        if (d.status === 'Pass' && !strOk(d.reason)) e('a Pass needs data.reason');
        break;
      case 'grade':
        if (!Number.isInteger(d.score) || d.score < 1 || d.score > 10) e('data.score must be a whole number 1 to 10');
        if (!strOk(d.phrase)) e('needs data.phrase');
        break;
      case 'keyword':
        if (!['approved', 'dropped'].includes(d.status)) e('data.status must be approved or dropped');
        break;
      case 'correction':
        if (!strOk(d.body)) e('needs a non-empty data.body');
        break;
    }
  }
  return { ok: errors.length === 0, errors };
}

// --write on a sales slug: read what is stored, check the whole answer (exit 2, nothing written), then
// ONE sales_records insert. Never a PATCH, never a DELETE.
async function writeSales(args, answer) {
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const db = rest();
  const today = todayUtc();
  let stored;
  try { stored = await readSalesStored(db); } catch (e) { return stop(e.message); }
  const check = validateSalesAnswer(args.capability, answer, stored, { principal: Boolean(args.principal), today });
  if (!check.ok) return stop(`answer refused, nothing written: ${check.errors.join('; ')}`);
  const source = `${args.capability} ${today}`;
  const session_name = args.sessionName || null;
  const rows = answer.records_to_write.map(item => ({ kind: item.kind, title: item.title, body: item.body ?? null, data: item.data ?? {}, source, session_name }));
  let inserted = [];
  if (rows.length) {
    try { inserted = await db.insert('sales_records', rows); } catch (e) { return stop(e.message); }
  }
  const strong = rows.filter(r => r.kind === 'rating' && r.data.fit === 'strong').length;
  const reminders = rows.filter(r => r.kind === 'reminder').length;
  process.stdout.write(JSON.stringify({ inserted: inserted.length, ids: inserted.map(r => r.id), strong, reminders, push: strong + reminders > 0 }) + '\n');
}

// The crawl's batch read (H2): never-searched agencies, a known website first, smallest first; a row
// whose website is `no` is never selected -- it waits for the principal's call.
const CRAWL_ORDERS = [
  '&data->>website_found=eq.yes&data->>size=not.is.null&order=data->size.asc,id.asc',
  '&data->>website_found=eq.yes&data->>size=is.null&order=id.asc',
  '&data->>website_found=eq.not-yet&data->>size=not.is.null&order=data->size.asc,id.asc',
  '&data->>website_found=eq.not-yet&data->>size=is.null&order=id.asc',
];
async function renderCrawl(args) {
  const db = rest();
  const n = Number(args.crawl);
  const rows = [];
  try {
    for (const order of CRAWL_ORDERS) {
      const left = n - rows.length;
      if (left <= 0) break;
      rows.push(...await db.get(`sales_records?kind=eq.agency&data->>solicitations_searched=eq.not-yet&select=id,title,data&limit=${left}${order}`));
    }
  } catch (e) { fail(e.message); }
  const agencies = rows.map(r => ({ id: r.id, title: r.title, type: r.data?.type ?? null, state: r.data?.state ?? null, city: r.data?.city ?? null,
    county: r.data?.county ?? null, size: r.data?.size ?? null, website_url: r.data?.website_url ?? null }));
  const text = JSON.stringify({ crawl: true, agencies }) + '\n';
  if (args.out) { fs.writeFileSync(args.out, text, 'utf8'); process.stdout.write(JSON.stringify({ crawl: true, agencies: agencies.length, out: args.out }) + '\n'); }
  else process.stdout.write(text);
}

// Pure. The crawl answer checked against the rows it names; a patch sets only the five crawl keys.
export function planCrawl(answer, rows, sourceUrls, today) {
  const errors = [];
  const list = answer?.agencies;
  if (!Array.isArray(list)) return { errors: ['the answer carries no agencies array'], patches: [], sources: [] };
  const byId = new Map((rows ?? []).map(r => [r.id, r]));
  const known = new Set(sourceUrls ?? []);
  const seen = new Set();
  const planned = new Set();
  const patches = [];
  const sources = [];
  for (const [i, a] of list.entries()) {
    const at = `agencies[${i}]`;
    if (!isPlainObject(a)) { errors.push(`${at} is not an object`); continue; }
    const row = byId.get(a.id);
    if (!row) { errors.push(`${at} id ${JSON.stringify(a.id)} is not an agency row of this batch`); continue; }
    if (seen.has(a.id)) { errors.push(`${at} id ${a.id} is named twice`); continue; }
    seen.add(a.id);
    const n0 = errors.length;
    if (!['yes', 'no'].includes(a.website_found)) errors.push(`${at} website_found must be yes or no`);
    if (a.website_found === 'yes') {
      if (!httpUrl(a.website_url)) errors.push(`${at} website_found yes needs an http(s) website_url`);
      if (!['yes', 'no'].includes(a.solicitations_searched)) errors.push(`${at} beside website_found yes, solicitations_searched must be yes or no`);
    }
    if (a.website_found === 'no' && a.solicitations_searched !== undefined) errors.push(`${at} beside website_found no, solicitations_searched is not written`);
    if (a.solicitations_searched === 'yes' && !httpUrl(a.solicitations_page)) errors.push(`${at} solicitations_searched yes needs an http(s) solicitations_page`);
    if (errors.length > n0) continue;
    const base = isPlainObject(row.data) ? row.data : {};
    if (a.website_found === 'no') { patches.push({ id: a.id, data: { ...base, website_found: 'no', checked_at: today } }); continue; }
    const page = a.solicitations_searched === 'yes' ? a.solicitations_page.trim() : null;
    patches.push({ id: a.id, data: { ...base, website_found: 'yes', website_url: a.website_url.trim(), solicitations_searched: a.solicitations_searched, solicitations_page: page, checked_at: today } });
    if (page && !known.has(page) && !planned.has(page)) {
      planned.add(page);
      sources.push({ kind: 'source', title: row.title, data: { url: page, type: 'agency', state: base.state ?? null, agency_key: base.key ?? null, readable: 'yes', checked_at: today } });
    }
  }
  return errors.length ? { errors, patches: [], sources: [] } : { errors, patches, sources };
}

async function writeCrawl(args) {
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  let answer;
  try { answer = loadAnswer(args.answer); } catch (e) { return stop(`--answer is not readable JSON: ${e.message}`); }
  const db = rest();
  const today = todayUtc();
  const ids = Array.isArray(answer?.agencies) ? [...new Set(answer.agencies.map(a => a?.id).filter(id => typeof id === 'string' && UUID.test(id)))] : [];
  let rows;
  let sourceUrls;
  try {
    rows = ids.length ? await getByIds(db, 'sales_records', 'kind=eq.agency&id', ids, 'id,title,data', 'id.asc') : [];
    sourceUrls = new Set((await db.get('sales_records?kind=eq.source&select=data&order=id.asc')).map(r => r.data?.url).filter(strOk).map(u => u.trim()));
  } catch (e) { return stop(e.message); }
  const plan = planCrawl(answer, rows, sourceUrls, today);
  if (plan.errors.length) return stop(`answer refused, nothing written: ${plan.errors.join('; ')}`);
  const session_name = args.sessionName || null;
  let sources = [];
  if (plan.sources.length) {
    try { sources = await db.insert('sales_records', plan.sources.map(s => ({ ...s, body: null, source: `agency crawl ${today}`, session_name }))); } catch (e) { return stop(e.message); }
  }
  let patched = 0;
  for (const p of plan.patches) {
    try {
      const back = await db.patch(`sales_records?id=eq.${p.id}&kind=eq.agency`, { data: p.data, updated_at: new Date().toISOString() });
      if (!Array.isArray(back) || back.length !== 1) throw new Error(`PATCH of ${p.id} matched ${Array.isArray(back) ? back.length : 0} rows`);
    } catch (e) { return stop(`${e.message} -- ${patched} of ${plan.patches.length} agency rows landed (${sources.length} sources inserted); a re-run is safe`); }
    patched += 1;
  }
  process.stdout.write(JSON.stringify({ patched, sources: sources.length }) + '\n');
}

// --- AGT-650: --tick / --untick, the attended confirm -------------------------------------------
//
// A ticked `fact` becomes a Library row (confirmed_fact, section facts, trust john_confirmed), the
// catalog rows it names in data.conflicts are superseded by it, and the fact is marked confirmed; a
// ticked `method` is approved; an unticked fact or method is dropped. The agent must hold a
// confirmed_fact grant, else the one INSERT the seed owner runs is printed and nothing is written.
export const TICK_KINDS = ['fact', 'method'];
export function planTick(rows, tickIds, untickIds, { agent, today }) {
  const errors = [];
  const byId = new Map((rows ?? []).map(row => [row.id, row]));
  const facts = [];
  const methods = [];
  const drops = [];
  for (const [ids, ticked] of [[tickIds, true], [untickIds, false]]) {
    for (const id of ids) {
      const row = byId.get(id);
      if (!row) { errors.push(`${id} is not a strategy_records row`); continue; }
      if (!TICK_KINDS.includes(row.kind)) { errors.push(`${id} is a ${row.kind}; only ${TICK_KINDS.join(' and ')} rows are ticked`); continue; }
      const want = row.kind === 'fact' ? 'pending' : 'proposed';
      if (row.data?.status !== want) { errors.push(`${id} (${row.kind}) is ${JSON.stringify(row.data?.status)}, not ${want}`); continue; }
      if (!ticked) { drops.push({ id, data: { ...row.data, status: 'dropped' } }); continue; }
      if (row.kind === 'method') { methods.push({ id, data: { ...row.data, status: 'approved', approved_on: today } }); continue; }
      const statement = row.data?.statement;
      if (!hasValue(statement)) { errors.push(`${id} (fact) has no data.statement`); continue; }
      const conflicts = Array.isArray(row.data?.conflicts) ? row.data.conflicts : [];
      const badConflict = conflicts.find(c => typeof c !== 'string' || !UUID.test(c));
      if (badConflict !== undefined) { errors.push(`${id} (fact) data.conflicts carries a non-uuid ${JSON.stringify(badConflict)}`); continue; }
      const sensitivity = row.data?.sensitivity ?? 'personal_private';
      if (!LIBRARY_SENSITIVITY.includes(sensitivity)) { errors.push(`${id} (fact) data.sensitivity "${sensitivity}" is not one of the three`); continue; }
      facts.push({
        id, data: row.data, conflicts,
        library: {
          kind: 'confirmed_fact', section: 'facts', trust: 'john_confirmed', sensitivity,
          title: String(statement).slice(0, 200), body: String(statement), doc_date: today, origin: `${agent}-tick`,
        },
      });
    }
  }
  return { errors, facts, methods, drops };
}

export function grantInsertSql(agent) {
  return `INSERT INTO public.personal_source_grants (agent_id, kind) VALUES ('${String(agent).replace(/'/g, "''")}', 'confirmed_fact') ON CONFLICT DO NOTHING;`;
}

async function tick(args) {
  const stop = message => { console.error(`personal-agent: ${message}`); process.exitCode = 2; };
  const db = rest();
  const today = new Date().toISOString().slice(0, 10);
  try {
    const grants = await db.get(`personal_source_grants?agent_id=eq.${encodeURIComponent(args.agent)}&kind=eq.confirmed_fact&select=kind`);
    if (!grants.length) return stop(`--agent=${args.agent} holds no confirmed_fact grant; nothing written. The seed owner runs:\n${grantInsertSql(args.agent)}`);
    const ids = [...args.tick, ...args.untick];
    const rows = await getByIds(db, 'strategy_records', 'id', ids, 'id,kind,data', 'id.asc');
    const plan = planTick(rows, args.tick, args.untick, { agent: args.agent, today });
    if (plan.errors.length) return stop(`tick refused, nothing written: ${plan.errors.join('; ')}`);
    const out = { confirmed: 0, superseded: 0, approved: 0, dropped: 0, library_ids: [] };
    for (const f of plan.facts) {
      const [lib] = await db.insert('personal_sources', [f.library]);
      out.library_ids.push(lib.id);
      if (f.conflicts.length) {
        const at = new Date().toISOString();
        out.superseded += (await db.patch(`personal_sources?id=in.(${f.conflicts.map(encodeURIComponent).join(',')})`,
          { status: 'superseded', superseded_by: lib.id, updated_at: at })).length;
      }
      out.confirmed += (await db.patch(`strategy_records?id=eq.${encodeURIComponent(f.id)}`,
        { data: { ...f.data, status: 'confirmed', library_id: lib.id } })).length;
    }
    for (const m of plan.methods) out.approved += (await db.patch(`strategy_records?id=eq.${encodeURIComponent(m.id)}`, { data: m.data })).length;
    for (const d of plan.drops) out.dropped += (await db.patch(`strategy_records?id=eq.${encodeURIComponent(d.id)}`, { data: d.data })).length;
    process.stdout.write(JSON.stringify(out) + '\n');
  } catch (e) { return stop(e.message); }
}

async function fetchPostings() {
  const db = rest();
  const companies = await db.get('career_records?kind=eq.watch_company&select=id,title,data');
  const targets = await db.get('career_records?kind=eq.target&select=data');
  const stored = await db.get('career_records?kind=eq.posting&select=data&order=id.asc');
  const titles = targets.flatMap(t => (Array.isArray(t.data?.titles) ? t.data.titles : []));
  const existing = stored.map(p => p.data?.url).filter(Boolean);

  const summary = { boards: 0, fetched: 0, inserted: 0, failed: [] };
  const fetchedAt = new Date().toISOString();
  const source = `fetch-postings ${fetchedAt.slice(0, 10)}`;
  for (const c of companies) {
    const board = c.data?.board;
    const token = c.data?.board_token;
    if (!BOARDS.includes(board) || !token) continue;
    summary.boards += 1;
    const company = c.data?.company || c.title;
    let postings;
    try {
      const r = await fetch(boardUrl(board, token));
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      postings = normalizeBoard(board, await r.json());
    } catch (e) {
      console.error(`personal-agent: ${board} board "${token}" failed (${e.message}) -- skipped`);
      summary.failed.push(`${board}:${token}`);
      continue;
    }
    summary.fetched += postings.length;
    const kept = pickPostings(postings, titles, existing);
    if (!kept.length) continue;
    const rows = kept.map(p => ({
      kind: 'posting',
      title: p.title,
      source,
      data: { status: 'new', board, url: p.url, title: p.title, company, fetched_at: fetchedAt, text: p.text || '' },
    }));
    try {
      const ins = await db.insert('career_records', rows);
      summary.inserted += ins.length;
      existing.push(...kept.map(p => p.url));
    } catch (e) {
      console.error(`personal-agent: storing ${board} "${token}" postings failed (${e.message}) -- skipped`);
      summary.failed.push(`${board}:${token}`);
    }
  }
  process.stdout.write(JSON.stringify(summary) + '\n');
}

// --- AGT-153: LinkedIn job-alert intake --------------------------------------------------------
export const LINKEDIN_ALERT_SENDER = 'jobalerts-noreply@linkedin.com';
export const JOB_VIEW = /linkedin\.com\/(?:comm\/)?jobs\/view\/(\d+)/;
export const YAHOO_FAIL = 'Yahoo connection failed - recreate the app password';
const ACTIVELY = /actively (hiring|recruiting)/i;
const LOG_TITLE = 'fetch-linkedin-alerts ran';

// The canonical job url: the id only, never the alert's tracking parameters.
export const jobUrl = id => `https://www.linkedin.com/jobs/view/${id}/`;

// The HTML part as lines, read by the same rule as the text part. In the HTML a card's link wraps
// its TITLE, with company and location after it, so a job-view href is held back and emitted on its
// own line just before the next different link (or a table's end, or the end) -- after the card's
// last field, exactly where the text part puts its "View job" line.
function htmlLines(html) {
  let pending = null;
  const flush = () => {
    const p = pending;
    pending = null;
    return p ? `\n${p}\n` : '';
  };
  const linked = String(html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<a\b[^>]*?href\s*=\s*["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>|<\/table\s*>/gi, (all, href, inner) => {
      if (href === undefined) return `${flush()}\n`;
      const m = JOB_VIEW.exec(href);
      const held = pending && JOB_VIEW.exec(pending);
      const out = pending && !(m && held && m[1] === held[1]) ? flush() : '';
      if (m && !pending) pending = href;
      return `${out}\n${inner}\n`;
    });
  return (linked + flush())
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|tr|td|th|li|ul|ol|table|tbody|h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

// One alert's cards. A line carrying a job-view url closes a block; the last three non-empty lines
// before it (an "actively hiring" badge dropped) are title, company, location. A missing field is
// null -- never invented. Text part first; no text part -> the same rule over the HTML.
export function parseAlertCards({ text, html } = {}) {
  const source = text ? String(text) : htmlLines(html);
  const cards = [];
  let block = [];
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line) continue;
    const m = JOB_VIEW.exec(line);
    if (!m) {
      if (!ACTIVELY.test(line)) block.push(line);
      continue;
    }
    const last = block.slice(-3);
    cards.push({ job_id: m[1], url: jobUrl(m[1]), title: last[0] ?? null, company: last[1] ?? null, location: last[2] ?? null });
    block = [];
  }
  return cards;
}

// Messages -> the new cards. A message at or below the watermark's uid (same uidvalidity) was read
// by an earlier run and is skipped; a job id already stored, or already taken this run, is dropped.
export function intakeFromMessages(messages, { knownJobIds = new Set(), watermark = null, uidvalidity = null } = {}) {
  const sameBox = watermark && watermark.uidvalidity != null && watermark.uidvalidity === uidvalidity;
  const floor = sameBox && watermark.last_uid != null && Number.isFinite(Number(watermark.last_uid)) ? Number(watermark.last_uid) : null;
  const seen = new Set();
  const cards = [];
  let skipped_uid = 0;
  let known = 0;
  let found = 0;
  let last_uid = floor;
  for (const msg of messages || []) {
    if (last_uid === null || msg.uid > last_uid) last_uid = msg.uid;
    if (floor !== null && msg.uid <= floor) { skipped_uid += 1; continue; }
    for (const card of parseAlertCards(msg)) {
      found += 1;
      if (knownJobIds.has(card.job_id)) { known += 1; continue; }
      if (seen.has(card.job_id)) continue;
      seen.add(card.job_id);
      cards.push({ ...card, message_uid: msg.uid, alert_date: msg.date ?? null });
    }
  }
  return { cards, messages: (messages || []).length, found, skipped_uid, known, last_uid };
}

// A reader error -> the exit code: the connection or login failed -> 3 (recreate the app password).
export function exitCodeFor(err) {
  return err && (err.code === 'IMAP_CONNECT_FAILED' || err.code === 'IMAP_AUTH_FAILED') ? 3 : 2;
}

function mailFail(err) {
  const code = exitCodeFor(err);
  console.error(`personal-agent: ${code === 3 ? YAHOO_FAIL : err.message}`);
  process.exit(code);
}

const senderAddress = from => {
  const m = /<([^>]+)>/.exec(String(from || ''));
  return (m ? m[1] : String(from || '')).trim().toLowerCase();
};

async function fetchLinkedinAlerts(args) {
  const db = rest();
  const secretRows = await db.get('runner_secrets?name=in.(YAHOO_IMAP_USER,YAHOO_IMAP_APP_PASSWORD)&select=name,value');
  const secret = Object.fromEntries(secretRows.map(r => [r.name, r.value]));
  if (!secret.YAHOO_IMAP_USER || !secret.YAHOO_IMAP_APP_PASSWORD) {
    fail('runner_secrets must hold both YAHOO_IMAP_USER and YAHOO_IMAP_APP_PASSWORD');
  }
  const [last] = await db.get(`career_records?kind=eq.log&title=eq.${encodeURIComponent(LOG_TITLE)}&select=data&order=created_at.desc&limit=1`);
  const watermark = last?.data || null;
  const sender = args.from || watermark?.sender || LINKEDIN_ALERT_SENDER;

  const knownJobIds = new Set();
  for (const p of await db.get('career_records?kind=eq.posting&select=data&order=id.asc')) {
    if (p.data?.linkedin_job_id) knownJobIds.add(String(p.data.linkedin_job_id));
    const m = JOB_VIEW.exec(String(p.data?.url || ''));
    if (m) knownJobIds.add(m[1]);
  }

  const mail = { host: 'imap.mail.yahoo.com', user: secret.YAHOO_IMAP_USER, password: secret.YAHOO_IMAP_APP_PASSWORD };
  let box;
  try { box = await readMail({ ...mail, from: sender, sinceDays: args.days }); } catch (e) { mailFail(e); }

  const since = new Date(Date.now() - args.days * 24 * 3600 * 1000).toISOString();
  const intake = intakeFromMessages(box.messages, { knownJobIds, watermark, uidvalidity: box.uidvalidity });

  let sendersSeen = null;
  if (!box.messages.length) {
    let survey;
    try { survey = await readMail({ ...mail, from: 'linkedin.com', sinceDays: args.days, headersOnly: true }); } catch (e) { mailFail(e); }
    const counts = new Map();
    for (const m of survey.messages) {
      const addr = senderAddress(m.from);
      if (addr) counts.set(addr, (counts.get(addr) || 0) + 1);
    }
    if (counts.size) sendersSeen = [...counts].map(([address, count]) => ({ address, count }));
  }

  const fetchedAt = new Date().toISOString();
  fs.writeFileSync(args.out, JSON.stringify({
    fetched_at: fetchedAt, since, sender, uidvalidity: box.uidvalidity,
    cards: intake.cards.map(c => ({
      job_id: c.job_id, url: c.url, title: c.title, company: c.company, location: c.location,
      message_uid: c.message_uid, alert_date: c.alert_date,
    })),
  }, null, 2) + '\n', 'utf8');

  // Only after the file is written: the run log, which is the next run's watermark.
  const data = {
    uidvalidity: box.uidvalidity, last_uid: intake.last_uid, sender, since,
    messages: intake.messages, cards: intake.found, new: intake.cards.length,
  };
  if (sendersSeen) data.senders_seen = sendersSeen;
  try {
    await db.insert('career_records', [{
      kind: 'log', title: LOG_TITLE, body: null, data, target_row: null,
      source: `fetch-linkedin-alerts ${fetchedAt.slice(0, 10)}`,
    }]);
  } catch (e) { fail(e.message); }

  process.stdout.write(JSON.stringify({
    messages: intake.messages, cards: intake.found, new: intake.cards.length,
    skipped_uid: intake.skipped_uid, known: intake.known, out: args.out,
  }) + '\n');

  if (sendersSeen) {
    console.error(`personal-agent: no alert mail from ${sender}; seen: ${sendersSeen.map(s => `${s.address} (${s.count})`).join(', ')}`);
    process.exitCode = 4;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) fail(args.error);
  if (!process.env.SUPABASE_URL) fail('SUPABASE_URL not set');
  if (!process.env.SUPABASE_SERVICE_KEY) fail('SUPABASE_SERVICE_KEY not set');
  if (args.mode === 'render') return render(args);
  if (args.mode === 'write') return write(args);
  if (args.mode === 'fetch-linkedin-alerts') return fetchLinkedinAlerts(args);
  if (args.mode === 'tick') return tick(args);
  return fetchPostings();
}

// Entry guard, same shape as agent-prompt.js: importing this module (the regression guard does)
// must not run it. Windows argv[1] and import.meta.url can disagree on drive-letter case.
if (process.argv[1]
    && path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()) {
  main().catch(e => fail(e.message));
}
