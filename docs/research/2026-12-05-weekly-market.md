<!-- DeepBench | docs/research/2026-12-05-weekly-market.md | The Researcher, capability
     research-class-lens, run kind weekly-market-review, run 2026-12-05.
     Window 2026-11-28 to 2026-12-05 (ISO week 2026-W49).
     PLAYBOOK RUN: docs/runbooks/researcher-routine.md is on origin/dev, so AGT-138 has shipped and
     its Steps 0-5 were followed in place of the live routine's INTERIM text, as that interim
     paragraph instructs. THREE places where the playbook is the stricter or the newer source and
     was followed over the live prompt: (1) its PART 1 due-rule reads text_updated_at, where the
     live text still says updated_at; (2) its Step 3 ingests proposals into the findings ledger
     rather than listing them only; (3) its SHARED FINDINGS paragraph directs a wrong record or
     claim to be CORRECTED through public.apply_claim_recheck(), where the live text says only
     "Never write to market_records" -- five rechecks were applied this run, listed below. The live
     text's SES-369 sentence (the invention filing gate is shut) remains true and was obeyed:
     file_invention_proposal() was NOT called, and invention_due() was not acted on beyond reading
     `allowed` = 2.
     METER: ok -- but read the reason. routine_meter_ok() returned ok true with
     all_models_pct 36 against threshold 28.57 and reason "meter limiter is off (John)". The run
     proceeded on ok=true as STEP 0 instructs; had the limiter been on, this reading would have
     stopped the run. Flagged here and not filed: the limiter being off is John's switch.
     PROMPT DRIFT: check-routine-prompt.js --routine=researcher exits 1, the EXPECTED drift the
     playbook declares (the live trigger still runs the 2026-09-25 interim text plus John's
     2026-10-17 meter stop). A finding, not a stop, and not re-filed here. AGT-517 (partial) still
     carries the repo-block half.
     LENS: P3 and P2 both at 0 ratified (164 vs 165 proposed), so fewest-proposed breaks the tie and
     the lens is P3 - Investor Value for the EIGHTH consecutive run. The gap is unchanged from last
     week at 1 claim.
     NAPKIN: 0 ideas due, and that is a real zero, not a failed query -- all 64 rows carry a
     research_note and a researched_at, none is status done or parked, and text_updated_at is NULL
     on every row, so nothing is stale under the AGT-577 rule. No row was written. Nathan left one
     note on 2026-12-04 which under the current rule cannot make its idea due; that is AGT-831,
     filed by this lane on 2026-11-28 and still open.
     EGRESS: ok. WebSearch answered all 32 of the pass's queries. Opening pages directly failed DNS
     for every host tried (procurement.opengov.com, www.1gpa.org, bidbanana.thebidlab.com,
     www.withpavilion.com), so every market claim below is dated search text and says so.
     Precondition C3 has read ok since 2026-10-03; nothing here closes it.
     MODEL: the pass ran on claude-fable-5-2, the model scripts/agent-prompt.js printed, which
     matches public.runner_model_lanes.judgment as updated 2026-11-27 by model-watch. The method
     text in runner-cycle.md still names claude-fable-5-1 parenthetically; that literal is stale and
     the surrounding instruction to read the lane live is what was obeyed.
     TURN LOGGED: public.ai_activity_log row 85758, trace f8943176-041a-477d-8e8c-6d2da8c168b3,
     ai_type autonomous-research, tokens NULL because the harness reported only a combined figure
     (217,149 tokens across 61 tool uses) and agent-log.js takes input/output all-or-nothing --
     unmeasured, never an invented zero (AGT-176; the doc line is AGT-477's bundle).
     SETUP NOTE: this clone had no node_modules, so scripts/agent-prompt.js failed on a missing
     @vercel/functions until npm install was run. Worth one line in the playbook's Step 0.
     FILED: 4 findings into public.audit_findings for 2026-W49 (1 proposal, 1 security, 2 gaps),
     found_by researcher:weekly-market, session researcher-2026-W49. No ticket, no backlog row. -->
# The week's market — 2026-W49 (2026-11-28 → 2026-12-05)

## The one thing to read if you read nothing else

**Last week's security finding was filed at high confidence, ticketed as `AGT-829`, left `open` at
queue 757 — and over the following seven days the exposure it names got bigger.** A customer's name
sits in tracked files of this public repository. Re-measured today on last week's own two measures:
the full caller key value as a substring went from **7 tracked files to 8**, and the name in any
form from **10 files / 25 hits to 11 files / 27 hits**. `docs/backlog/BACKLOG-SNAPSHOT.md` alone
carries 14 occurrences, up from 13.

The newly affected file is `docs/harvests/AGT-671.md`, committed `14f41dc` on **2026-11-30** — two
days after the finding was raised, and the same day `AGT-829` was ticketed. The mechanism is
unchanged and still running: the ticket's own `description` carries the string, so every close-out
re-exports it into the committed snapshot. `scripts/audit-private-scan.js` still holds zero name
detectors and cannot see this class of leak at all.

In the same seven days **22 tickets were delivered**, all internal plumbing — nine bug fixes, seven
tooling items, one determinism removal and the runner-budget work — and none of them was this one.

Nothing here asks for a new ticket. `AGT-829` already carries the right three-part fix. What this
week adds is the measurement: **the exposure is not static, it grows by roughly one file a week on
its own**, which makes the queue position the thing to revisit rather than the scope. Filed as a
`security` finding, confidence high, recommending it be raised above the plumbing drain for one
cycle. The string itself is withheld from this report and from the ledger, exactly as the
2026-11-28 review withheld it; whoever builds the fix reads it from `public.mcp_caller_gates`.

## The Napkin — 2026-W49

**Nothing was due, and nothing was written.** All 64 ideas carry a `research_note` and a
`researched_at`; none is `done` or `parked`; `text_updated_at` is NULL on every row, so under the
`AGT-577` rule no idea is stale. The due set was empty by construction, not by a failed query — the
counts were re-read both ways before concluding it.

| Idea id | Verdict this run |
|---|---|
| — | none due; no idea researched and no row written |

One lead was carried into the market leg rather than written back: idea
`n_b0c467b98a124413a1246173ec485a53` received a note from the beta prospect on **2026-12-04**, and
under the current due rule a prospect's note cannot re-open an idea for research. That is exactly
the gap this lane filed on 2026-11-28; it is ticketed as **`AGT-831` and still open**. So the
highest-signal input the Napkin receives again reached no research pass. The idea's text is not
reproduced here: the Napkin is private and this repository is public.

What the week's evidence says about that idea's open question is in **The Napkin lead**, below.

## What I corrected in the week's market records

The playbook's SHARED FINDINGS paragraph says a wrong record or claim is to be corrected through
`public.apply_claim_recheck()` — never a direct UPDATE — with a verdict, a reason and the corrected
wording, which writes the before-image and one reversible decision per fact. Five were applied this
run, all under session `researcher-2026-W49`. Each is reversible through its own decision handle.

| Target | Verdict | Decision handle | What moved |
|---|---|---|---|
| `market_records` `48f793b7` — Presidio | **corrected** | `b322d2be-ca6b-4ffb-abea-effeb1589a71` | "the only general BI rival" is wrong: Ernst & Young (formerly Tallan) holds 22-04P-08. Retired and replaced. |
| `market_records` `32265dac` — 27-12P bid read | **corrected** | `cf416cb3-1a6b-4181-a45c-abf9347eb048` | Five awards to -08, not four to -07; the business-office white space is narrower than "empty"; the close date is still unconfirmed. Retired and replaced. |
| `market_records` `f0c059c2` — DecisionEd | **holds** | `5e1f04ef-ef83-4bd6-8d60-33361e9b5ed8` | The $65,876 / $32,426 price reproduces at the district's own board documents, so medium confidence can rise — with the caution that the memo *recommends* the spend and no vote was found. |
| `market_records` `89cc5bbb` — Gnosis IQ | **holds** | `d5c745e6-fe68-46d1-bfa7-d214c3ad9deb` | The award is confirmed (22-04P-05, expiring 2027-03-08); "size is not a bar" stays an unsourced inference and must not harden into a fact. |
| `vision_claims` `VC-LRN-086` | **unverified** | `ee1dacbe-653c-4067-b785-1bf46cd7d037` | Its stated premise — the provider reports cost "only per day per workspace" — has moved; the claim text was **not** rewritten, because the evidence is search text. Confidence dropped to low pending a primary read. |

Two notes on restraint. The `VC-LRN-086` recheck deliberately changes no claim text: a premise that
has moved on search-text evidence earns a flag and a confidence drop, not a rewrite. And the
corrections to the two competitor records preserve everything in them that still holds — the retired
rows survive, each replacement points back at its predecessor through `supersedes`, and a single
`reverse_decision()` on the handle above puts either one back.

## The proposals, for The Development Manager

The invention filing gate is shut (`SES-369`) and `public.file_invention_proposal()` was **not**
called. Per the playbook's Step 3 these reached the intake as findings instead, for the manager to
rule on — `finding_routes` carries the `researcher` row, so they route to the manager's own pick.

**Ingested: 4 findings for 2026-W49** — `4 findings, 4 new, 0 seen, 0 recurring, 0 ruled-out`.

| Finding | Type | Confidence | Id |
|---|---|---|---|
| Every answer names the code that served it — the survivor, `P3 - Investor Value` | proposal | medium | `03ff04cd-5f7b-4b5c-a4da-e95bdaa80b88` |
| `AGT-829`'s exposure grew while the ticket sat open | security | high | `3ded8550-a8cc-49f2-a2fe-6fef3312916e` |
| `AGT-73`/`AGT-74` have no instrument running: the judge is idle 93 days | gap | high | `872f8f08-8ce0-44f9-a21b-1feb67eddfbd` |
| `P3 - Investor Value` has never shipped as P3, and the lens keeps re-picking it | gap | high | `3123d2a9-b47c-4a81-a7aa-f7183fb7cbdd` |

**One survivor against an allowance of two, and that is an honest zero on the second slot.** The
candidate with the strongest market pull this week — the ledger checked against the provider's bill
— is barred at filing (refused 2026-09-11 and 2026-09-19) and was killed in the shortlist rather
than returned a third time. Filling the allowance would be the feature mill this lane exists to
stop.

**The time-critical item is not a proposal and is not in the ledger.** If 1GPA's 27-12P matters, its
**2026-12-09 close date rests on three third-party aggregators and no primary source**, and it is
four days away. Nobody could open the 1GPA portal from this environment. That needs a person with a
browser, not a ticket.

---

## Weekly market review - P3 - Investor Value - 2026-W49 (2026-11-28 to 2026-12-05)

Lens: P3 - Investor Value, picked by the census (0 ratified ties with the inventive class; 164 proposed against 165). Allowed: 2 proposals. **Returned: 1.** Nothing was filed and no filing function was called; the survivor is returned as data for the findings intake.

Egress: **ok**. WebSearch answered all 32 queries of this pass. Opening pages directly did not work: `procurement.opengov.com`, `www.1gpa.org`, `bidbanana.thebidlab.com` and `www.withpavilion.com` all failed name resolution under this environment's network policy, so I stopped trying further hosts. Every market finding below is therefore dated search text for the page named, and says so; where a result carried no date the row says "page date not shown" rather than guessing one. If you want next week's 1GPA re-check to read the contract directory itself, `1gpa.org`, `portal.1gpa.org` and `procurement.opengov.com` need allowing in the session's network settings.

The platform leg was run live, read-only, on 2026-12-05 against `public.ai_activity_log`, `public.backlog_items`, `public.vision_claims`, `public.report_card_usage`, `public.bench_report_card_rollup` and `git log origin/dev`. Nothing was written.

### The pitch

Your locked pitch says improving an agent is "a training operation, not a software release" (`VC-EXIT-008`). `VC-SYN-001` says investor value is a skeptical reviewer confirming a claim from the product itself, and it names three: where a number came from, what a piece of work cost, and **that an improvement was data and not code**. The board now holds a ticket for almost every piece of the first two. It holds nothing for the control arm of the third.

A ledger row today says which model answered (and `AGT-719` records that even that is the lane's model, not the serving one). `AGT-323` will say which knowledge was served. **No row says which release of the code served it.** So even when the knowledge ticket and the Skill before-and-after ticket (`AGT-74`) both ship, a reviewer looking at a better answer after a Teach write cannot rule out that a deploy landed in between. The pitch's own sentence has two halves and the platform can only ever evidence one.

This is not hypothetical. It happened two weeks ago and is sitting in the ledger:

| Day | MCP answers | Dollars | Per answer | Input tokens per answer |
|---|---|---|---|---|
| 2026-11-19 | 108 | $2.5975 | $0.024 | 21,813 |
| 2026-11-20 | 42 | $5.3707 | $0.128 | 62,287 |
| 2026-11-21 | 73 | $11.4319 | $0.157 | 75,893 |
| 2026-11-22 | 1 | $0.1698 | $0.170 | 80,202 |

Cost per answer rose about sevenfold in four days. In the same span four server commits reached `dev` (`AGT-354` on how taught material is searched and injected, `AGT-523`, `AGT-771`, `AGT-785`) and 8 Skills were created. Was the rise code, training, or the caller asking longer questions? Last week's review said "no row records why". The narrower truth is that no row records **which code**, so the question cannot even be split. I am not asserting `AGT-354` caused it; I am saying the ledger cannot confirm or clear it, and that is the gap.

The opposite case is this week. **121 commits reached `dev` between 2026-11-28 and 2026-12-05 and not one touched `api/`, `lib/`, `shared/` or `src/`.** The last server change is dated 2026-11-23 and the last screen change 2026-11-20. For eight days the product's code was provably constant, which is exactly the condition under which a training gain would be clean evidence, and nothing in the product can show a reviewer that it was so.

**The proposal: every answer names the code that served it.** One nullable column on `ai_activity_log` carrying the deployment's commit hash, read from the running function at write time, written conditionally the way `lib/activity-log.js` already writes `user_agent`. No screen, no table, no behaviour change. Predicted 2 cycles; the cheapest variant is 1.

Three things I would rule on before ruling it in, because I would rather name them than have them found:

1. **It may be a scope note, not a ticket.** `AGT-323` (what knowledge served) and `AGT-719` (what model served) are its two siblings. One ticket titled "a row says what served it: model, knowledge, code" may be the honest shape.
2. **It may be P5.** `VC-LRN-071` is still open: if "deepening something already built is an enhancement" binds this class the way it binds the inventive class, this is P5, like every survivor this lane has returned. That ruling is yours, not mine.
3. **Read alone it is an expectation.** Builder tools have done this since 2023 (below). It clears pattern 137 only as the piece that turns `AGT-323` and `AGT-74` from correlation into proof. If neither of those is going to be built, do not build this.

It is designed clear of two closed paths. `VC-REJECTED-016` rejects attributing from declared configuration rather than from what the call did, so the value must come from the running deployment, never from a version constant; `src/config.js` still declares `6.3.50` while file headers read `v7.0.1112`, which is the failure that rule exists to prevent. `VC-REJECTED-017` rejects fabricated values, so an environment that cannot supply the hash writes NULL.

### What the market says (live, dated)

**One dated primary announcement fell inside the window, and it bears directly on the lens.**

- **AWS shipped per-agent, per-trace dollars on 2026-12-01, and labelled them as not the bill.** Amazon Bedrock AgentCore added estimated cost by session, trace and span in AgentCore Observability (preview; Oregon, N. Virginia, Ohio), broken out by model inference, compute, memory, gateway and tools, plus a fleet view across accounts in Agent Registry and cost-threshold alarms ([aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-agent-fleet-cost-visibility/), 2026-12-01). A write-up quoting the AWS page gives the caveat verbatim: the costs "are estimates, not your AWS bill", calculated from usage recorded on each span ([dev.to](https://dev.to/controlcloud/agentcore-cost-visibility-each-agents-cost-within-minutes-in-3-regions-and-only-as-an-estimate-4mme), page date not shown). Two consequences. Showing what one answer cost is now a platform default at the largest vendor, so it will not impress on its own (pattern 137). And the vendor that owns both the meter and the invoice still declines to say they agree, which is the gap `VC-SYN-001` names, stated by the market's largest player. I could not re-find the AWS post by its exact title on a second search, so treat the headline as search text from the AWS domain, corroborated by one third-party quote.
- **Checking tracked spend against the bill is being productized, for one provider.** LiteLLM documents a "spend capture rate": tracked spend divided by provider-billed spend for the same UTC days, read from OpenAI's Organization Costs API, with a scheduled check and an alert below 0.9; the page says it ships in an upcoming release ([docs.litellm.ai](https://docs.litellm.ai/docs/proxy/spend_capture_rate), page date not shown). Its troubleshooting guide treats gaps under roughly 10% as rounding and boundary effects ([docs.litellm.ai](https://docs.litellm.ai/docs/troubleshoot/cost_discrepancy)). It covers OpenAI only. One practitioner post states that nobody has published a measured distribution of tracked-versus-invoiced drift ([dev.to](https://dev.to/rinava/nobody-audits-their-openai-invoice-2n5i)); its author sells a reconciliation tool, so the framing is a vendor's, but the absence of a benchmark is real as far as 32 searches could find. Langfuse's own guide draws the line the same way: cloud cost tools reconcile an invoice after the fact, while its figures are derived per request from tokens and unit prices ([langfuse.com](https://langfuse.com/resources/engineering/llm-cost-management)).
- **The provider's own cost data got finer five weeks ago.** Anthropic's release notes list the Usage and Cost Analytics API in beta on 2026-10-29 ([platform.claude.com](https://platform.claude.com/docs/en/release-notes/api)); its docs show cost grouped by `api_key_id` and filtered by workspace ([platform.claude.com](https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api)). The provider also says values can be revised for up to 30 days and that invoicing-grade totals need dates at least 30 days old ([support.claude.com](https://support.claude.com/en/articles/13694757), page date not shown). **This moves the factual premise of `VC-LRN-086`**, which holds that the provider "reports cost only per day per workspace". Per key is not per request, and that claim's conclusion (a per-answer dollar can only come from your own ledger) still stands. But a site key that maps to its own API key could now be tied to the provider's figure for that key and day. I read this from search text and third-party summaries disagree on details (one says `api_key_id` grouping is Console-only), so it is a pointer for a re-check of that claim, not a correction I am entitled to make.
- **Naming the code that served a call is old, standard practice in builder tools.** Langfuse has stamped a `release` on each trace since 2023-08-31, commonly the git commit hash, so that cost, latency and quality can be compared across deployments ([langfuse.com](https://langfuse.com/docs/observability/features/releases-and-versioning); [changelog](https://langfuse.com/changelog/2023-08-31-track-version-and-releases)). This is the market evidence for the survivor and also the honest case against calling it inventive.
- **Diligence keeps asking the question the survivor answers.** A buyer-side guide opens with a wrapper test: what share of inference is a hosted model, and what survives a model swap ([peony.ink](https://www.peony.ink/blog/ai-due-diligence), vendor-authored). Oliver Wyman's data-moat framework says data is a moat only if it improves the product in a way rivals cannot learn, and tells acquirers to apply that test in diligence ([oliverwyman.com](https://www.oliverwyman.com/our-expertise/insights/2026/sep/how-to-build-proprietary-data-moat-ai.html), 2026-09). A unit-economics guide asks for cost per successful task with invoices matched to usage logs ([dextralabs.com](https://dextralabs.com/blog/ai-unit-economics-due-diligence/), vendor-authored). None is in the window; all are consistent with what the last three reviews recorded.

**What did not appear.** No dated in-window release from Langfuse, LangSmith, Arize, Datadog or Braintrust surfaced on cost attribution; the results were pricing round-ups. No public-sector procurement analytics launch dated in the window surfaced from OpenGov, Euna, Periscope, Sovra, Procurated or Pavilion. I am reporting the absence, not inferring quiet from it: one extended search each.

#### Where this run confirmed or contradicted the week's market-record leads

Six competitor leads were handed to this pass as leads only. Each was taken back to its own source. **Two hold, three are contradicted in part, one cannot be confirmed.** I wrote no stamp to any record; these are for whoever owns them.

**1. "1GPA 27-12P closes 2026-12-09, estimated $200K-$1M" - UNCONFIRMED at a primary source.** The record was right to flag its basis. I could not reach `1gpa.org` or the OpenGov portal, and the search index of both returned the original 2021 solicitation ([procurement.opengov.com](https://procurement.opengov.com/portal/1gpa/projects/12552?section=all), released 2021-09-28, due 2022-01-05) and solicitation 27-09P, never 27-12P. What I can add: three aggregators carry the same date - Bid Banana ([listing](https://bidbanana.thebidlab.com/bid/kh6O5roIzRKJQDTtowdE)), Starbridge ([catalog](https://starbridge.ai/catalog/rfp/business-intelligence-software), which also gives a posted date of 2026-10-13) and InstantMarkets ([listing](https://www.instantmarkets.com/q/business_intelligence_and_analytics?defaultSearch=true)). Three listings almost certainly share one upstream feed, so this is corroboration of the feed, not of the date, and none would show an addendum. One supporting inference: 1GPA's vendor pages show the current 22-04P contracts expiring **2027-03-08** ([1gpa.org](https://1gpa.org/vendor/gnosis-iq-llc/)), which is what a successor solicitation closing in December would precede. A small correction to the record's own citation: the listing's host is `bidbanana.thebidlab.com`, not `bidbanana.com`. **If anything is to be decided on this date, someone must read the portal's timeline for 27-12P by hand before Wednesday.**

**2. "Four current 22-04P awards, numbering to -07" - CONTRADICTED by 1GPA's own page.** The category page for Business Intelligence & Data Analytic Solutions lists **five** vendors and the numbering runs to **-08**: DecisionEd Group (22-04P-01), Fusebox LLC (22-04P-04), Gnosis IQ LLC (22-04P-05), Presidio Networked Solutions LLC (22-04P-07) and **Ernst & Young U.S. LLP, formerly Tallan, Inc. (22-04P-08)** ([1gpa.org](https://1gpa.org/vendor-category/business-intelligencedata-analytic-solutions/); Fusebox at [1gpa.org](https://1gpa.org/vendor/fusebox-llc/)). Pavilion's mirror of the solicitation says "9 other vendors on contract" ([withpavilion.com](https://www.withpavilion.com/solicitations/6335a66f-18e7-43fd-99d7-fffcf536c7d4/contracts/recwTm6jEw6jQdry4)), which probably counts lapsed awards. The record's source was the contract directory spreadsheet dated 2026-12-03, which I could not open, so the reconciliation may be that one of the five is no longer current there. But the public vendor page disagrees with "four" and with "-07" as I read it, and the multi-vendor conclusion the record drew is strengthened, not weakened.

**3. "DecisionEd is the incumbent; Rock Island-Milan SD #41 paid $65,876 including $32,426 a year support" - HOLDS, and can be raised from medium confidence.** The figures reproduce in the district's own board documents: a memo dated 2026-05-12 recommending approval of a total expenditure of $65,876.00 for a one-year agreement, and a vendor quote dated 2026-04-30 listing $32,426.00 operational support for July 2026 to June 2027 with deployment, training and travel included ([meetings.boardbook.org](https://meetings.boardbook.org/Documents/DownloadPDF/8c1e5582-02e4-4b1b-b96b-8a969cf1f00c?org=1341); the search returned eighteen documents for this district and I could not map the excerpt to one document id with certainty, so treat the link as the district's document set). Two cautions. The memo **recommends** the expenditure; I found no vote, so "paid" is still one step ahead of the evidence. And a separate DecisionEd renewal document at the same district shows a total investment of $14,478, so this is not the only public price point in the category - there are at least two, and they differ by more than four times. Pavilion confirms DecisionEd on 22-04P-01 as an education intelligence platform for student-performance analysis ([withpavilion.com](https://www.withpavilion.com/solicitations/1bb0ea2a-3b0e-402a-ad6f-58593979d2f4/contracts/recYijE9X5koNPz7v)).

**4. "Presidio is the only general-BI rival on 22-04P and publishes no BI rate card" - first half CONTRADICTED, second half consistent but unverified.** Ernst & Young, through the former Tallan, is on 22-04P-08 and is described on 1GPA's page as a technology consulting firm and Microsoft partner that modernizes members' data estates. EY confirms Tallan joined it in February 2023 ([ey.com](https://www.ey.com/en_us/newsroom/2023/02/tallan-joins-ey-us-expanding-cloud-solution-capabilities-powered-by-microsoft)). That is a second generalist and a far larger one. On the rate card: no Appendix C for DIR-CPO-6244 surfaced at all. The Presidio DIR pricing indexes that did surface, for other contracts, are per-brand discount tables rather than BI rate cards ([presidio.com](https://www.presidio.com/wp-content/uploads/2024/12/DIR-CPO-5532_Appendix_C_Pricing_Index.pdf), 2024-12). That fits the record's reading but does not verify it for 6244.

**5. "Gnosis IQ (1-10 staff) holds an award, so vendor size is not a bar" - award HOLDS, the inference stays an inference.** Gnosis IQ LLC is on 22-04P-05, expiring 2027-03-08 ([1gpa.org](https://1gpa.org/vendor/gnosis-iq-llc/)). I could not confirm a headcount from any source. The reading that size is no bar was the record's own and is still unsourced; the presence of EY on the same award shows the vehicle admits both ends, which is weakly consistent with it and proves nothing about how a new solicitation will score.

**6. "None of the four incumbents sells procurement KPIs, spend analysis or contract views to a member's business or purchasing office" - TRUE ONLY IN ITS NARROWEST FORM, and the white space it implies is contested.** This is the disagreement that matters most this week.

- *On the contract*, the vendor descriptions support it as far as they go: DecisionEd is student performance, Gnosis IQ is student risk scoring, Presidio is IT. But the claim was tested against four vendors and there are five listed. **Fusebox** is described on 1GPA's own page as a utility data management company using automation and data analytics - that is a business-office spend product, in one category. And EY/Tallan is a custom shop that would build whatever a member asked for.
- *Off the contract*, the thing is not merely sold, it is **given away by the cooperatives themselves**. OMNIA Partners' Spend Path is a complimentary spend analysis for public agencies: OMNIA collects, cleans and categorizes about a year of accounts-payable and purchasing-card data and returns ranked contract opportunities, included with a free membership ([omniapartners.com](https://www.omniapartners.com/lp/spend-path-for-public-agencies)). E&I Cooperative Services offers a no-cost Strategic Spend Assessment for education and public-sector procurement ([eandi.org](https://www.eandi.org/solutions/strategic-spend-assessment/)). Sourcewell's 2026 strategic sourcing toolkit makes data analysis its first pillar ([sourcewell-mn.gov](https://www.sourcewell-mn.gov/sites/default/files/2026-05-13/Strategic_Sourcing_Toolkit_0526_jh1.pdf), 2026-05-13).
- *Paid, for the same buyer*: Open Architects sells K-12 finance dashboards including a Purchasing & Invoices view and a Vendor Lookup ([openarchitectsk12.com](https://openarchitectsk12.com/solutions/finance)). Procurify publishes education procurement benchmarks of 12 KPIs against more than $30B of spend ([procurify.com](https://www.procurify.com/industry/education/)).
- *And 1GPA has a separate vehicle for the business office*: solicitation 27-09P, Public Sector Business Office Operational Services, responses due 2026-09-10 ([procurement.opengov.com](https://procurement.opengov.com/portal/1gpa/projects/289296)). So the business office's absence from the BI contract's vendor blurbs is not evidence that nobody on a 1GPA contract serves it.

Read together: the accurate sentence is "no vendor *blurb on 22-04P* advertises procurement KPIs or contract views", not "nobody sells this to a school business office". The anchor price a district's purchasing office has already been offered for a spend analysis is **zero**, from an organisation it already belongs to. What I did **not** find, and this is the part of the lead that survives: none of the free offers is a product the agency keeps. They are one-time assessments scoped to the cooperative's own contract categories, built to move spend onto the cooperative's contracts. A KPI definition library, a standing contract view and a dashboard the office owns are not in any of them. That is a real difference, but it is a difference in kind that has to be argued against a free alternative, not an empty field. I checked this against the company and offerings records: I found no line that my evidence contradicts, so there is no gap to flag against either.

#### The Napkin lead

Idea `n_b0c467b98a124413a1246173ec485a53` was the week's lead line for the business-office lane; its text is not reproduced here. On the open question it shares with this lens, this week's evidence leans one way and I will say which: the two market moves that touch it are a hyperscaler shipping cost visibility **to builders** inside a developer console, and cooperatives giving analysis **to buyers** for nothing. Neither is a buyer paying for it. I found no source this week, or in the three prior reviews, showing that a buyer pays more or stays longer for it. I wrote nothing to the idea's row.

### What the job postings name

Not applicable to this lens. The postings leg belongs to the skills class (pattern 149); none was read and none is cited.

### Vision-corpus grounding cited on the row

- `VC-SYN-001` (root reading of the class, proposed): a reviewer confirms a claim from the product itself - where a number came from, what a piece of work cost, that an improvement was data and not code. The survivor serves the third.
- `VC-EXIT-008` (proposed): the locked pitch, "a training operation, not a software release". The survivor is the half of that sentence nothing evidences.
- `VC-EXIT-020` (proposed): investor-value features make the pitch demonstrable live, quality improving through training data rather than code deploys.
- `VC-EXIT-021` (proposed): complete lineage, zero unexplained rows, because diligence trust dies on one wrong number. A sevenfold move in unit cost that cannot be assigned is an unexplained row.
- `VC-EXIT-012` (proposed): the audit surface is the reviewer's diligence surface.
- `VC-EXIT-026` (proposed, the anti-clause): additional dashboards without new mechanism do not move the needle. The survivor adds a column and no display, on purpose.
- `VC-REJECTED-016` and `VC-REJECTED-017` (rejected paths, honoured): attribute from what the call did, not from declared configuration; never a fabricated value. `VC-REJECTED-018` (reconciliation bridges and catalog-seeded displays) is not approached: nothing here reconciles one display to another.
- `VC-LRN-071` (proposed, unresolved): whether deepening an existing mechanism is P5 for this class. Named above as a risk to the classification.
- `VC-LRN-027` (proposed): the class has had six competing first numbers and no ordering. The survivor deliberately adds no seventh; it is an identity on rows other numbers are computed from.
- `VC-THESIS-021` (the tiebreaker): for a VP of Product it is the control arm of an experiment. For a procurement director it is change control in plain terms - the agent answered differently because your staff taught it, not because the vendor pushed a release. It passes for the first reader clearly and for the second only once the before-and-after exists.

All of these are `proposed` or `rejected` rows. The class still has **zero ratified claims**, so nothing here rests on a ratified citation and I am not presenting any as one.

### The runners-up and why they ranked lower

1. **The ledger checked against the provider's bill - NOT PROPOSED; barred.** This was refused at filing on 2026-09-11 and 2026-09-19 and the lane's rulings bar a third return, so it is killed here without argument. I record it because the week's strongest market signal points straight at it (AWS disclaiming its own figures against the invoice; LiteLLM shipping a capture rate) and because the premise under `VC-LRN-086` has moved since the bar was set (per-key cost from the provider, 2026-10-29). Whether that reopens the question is your call. The usage leg confirms the bar is being honoured rather than forgotten: no ticket text contains "invoice", "provider bill" or "Admin API", and no file reads a provider cost report.
2. **Label each shown dollar as an estimate or as billed - KILLED.** AWS now prints that label, which makes an unlabelled dollar read as a stronger claim than it is. But the basis column is already `AGT-743`'s stated scope, and a label every large vendor prints is an expectation (pattern 137). Worth a scope note on `AGT-743`: the MCP cost block (`_meta` usage in `api/_lib/mcp.js`) reports `cost_usd` or nothing, and says nowhere that it is derived from a price book.
3. **Business-office procurement KPIs on 27-12P as the partnership proof - KILLED for this lens.** `VC-SYN-001` puts a sale after a partnership and paying customers, and `VC-LRN-015` notes the named buyer is a domain buyer, so a cooperative award is investor-relevant. But it is a customer-class move, its date is unconfirmed, it closes in four days, and the white space behind it is narrower than the lead says (above). The corrected competitor picture is the useful output, not a proposal.
4. **Grade the keyed lane's real answers before and after a Skill edit - already on the board.** `AGT-74` and `AGT-73`, both open since 2026-09-11. Not returned. What is new is a measurement that undercuts both: `public.report_card_usage` shows **0 judge runs in 7 days, 0 in 30, 3 all-time, none by a real visitor, the last on 2026-09-03**. The platform's first originated feature has graded nothing for 93 days. There is currently no measured improvement to attribute to data or to code. That is a gap for the intake, not an invention.

Dropped on sight as already ticketed from this lane's prior proposals: knowledge-bundle identity (`AGT-323`), caller identity on servings (`AGT-297`, done), locked claims bound to live checks (`AGT-579`, now removal proposed), every dollar names its rate (`AGT-619`, partial - `pricing_row_id` is on 40 of this week's rows), the licence on the record (`AA-16`), the stop that leaves no row (`AGT-691`), one answer one dollar (`AGT-743`). Held as before: cost per deliverable.

**Why one and not two.** Allowed is 2. The second-best candidate is barred and the third is another ticket's scope. Returning a second to fill the allowance would be the feature mill this lane is told to kill at the source.

### How it reaches the build queue

It does not reach it from here. This run files nothing: the survivor is ingested as a `proposal` finding for the manager to rule on, and `public.file_invention_proposal()` was not called. If it is ruled in, three facts measured today bear on whether it would ever be picked:

- **16 tickets carry the P3 class: 12 open, 3 removal proposed, 1 partial, 0 delivered or done.** No ticket has shipped while classed P3. The one lane proposal that did ship (`AGT-297`) shipped after being re-classed P9.
- **Of this week's 22 deliveries, none is P3**: nine bug fixes, seven tooling, one determinism removal, three classed P2 with no named class and two others, all internal runner, gate and harness work.
- Three of this lane's seven ticketed proposals now sit in bug-fix class (`AGT-297`, `AGT-691`, `AGT-743`). That may simply be the correct class for them; it also means the route by which this lane's work actually ships is "re-read as a defect". If the survivor is to ship, the honest framing may be the same: a ledger row that cannot say what served it is a lineage defect under `VC-EXIT-021`, and `AGT-719` already carries that framing for the model.

So the recommendation on routing is the first of the three risks above: rule it as a scope note joining `AGT-719` and `AGT-323` before ruling it as a new ticket.

### The usage signal that proves it

**Is the gap closing or widening? Neither: it is holding still, and this week the instrument went quiet.** Measured 2026-12-05 over 2026-11-28 to 2026-12-05:

| Lane (`call_source`) | Rows | Priced | Dollars | Rows naming a visitor |
|---|---|---|---|---|
| none recorded | 407 | 40 | $0.0001 | 0 |
| session (subscription, $0 by design) | 306 | 0 | - | 183 |
| mcp | 180 | 0 | - | 24 |
| ui | 0 | - | - | - |
| **Total** | **893** | **40** | **$0.0001** | |

- **No generative answer was priced this week because none was generated on a billed lane.** All 180 MCP rows are deterministic servings; the 40 priced rows are embeddings. The week before priced 74 MCP answers at $11.6017. The outside site key's last answer is dated 2026-11-22, thirteen days ago. As last week's review said, that site is your own dashboard product and was never evidence of a paying licensee; this week it is not evidence of anything.
- **No row came from a screen.** `screen_origin` is NULL on 713 rows and `mcp` on 180; `call_source` is never `ui`. The last recorded screen-originated call was noted by an earlier review as 2026-10-11 and I did not re-measure that date.
- **156 of 180 MCP servings carry no `visitor_id`, and exactly one distinct visitor is named.** I am reporting the column as read; whether the caller is identified elsewhere on those rows I did not check.
- **Rate lineage is arriving**: all 40 priced rows this week carry `pricing_row_id` (`AGT-619`, partial). That is real progress on "where a number came from" - on $0.0001 of spend.
- **The product's code did not change** (121 commits, none in `api/`, `lib/`, `shared/` or `src/`) and **the judge did not run** (0 in 30 days).

Put plainly for a reviewer: this week the platform could have shown a clean result - code constant, any gain attributable to training - and it had no traffic to measure, no judge running to measure it, and no row that could prove the code was constant. The first two are not this proposal's to fix. The third is one column.

**How the survivor would prove itself once built.** The measure is the share of generative ledger rows carrying a non-null code identity, by lane, over a rolling seven days; and the first real use is retrospective in spirit - the next time unit cost or a graded score moves, the rows either group cleanly by release or they do not, and the answer is read rather than argued. No new event is needed, and a week like this one, with no billed answers, would correctly show nothing rather than a comfortable number.

### What I am unsure of

- Every market page is search text, not a page I opened. The AWS item rests on one domain result plus one third-party quote.
- The 1GPA vendor count and numbering come from the public category page as indexed; the record's own source, the contract directory dated 2026-12-03, I could not read. The disagreement is real as far as public pages go and should be settled by opening that file.
- The board-memo link is one of eighteen documents returned for that district; the figures reproduce, the exact document id is not pinned.
- The git history in this clone is shallow (1,012 commits). It covers the window and the November span quoted, so the commit counts stand; I would not extend them further back from this checkout.
- I did not verify that the hosting environment exposes the deployment's commit hash to the function at run time. `scripts/platform-stats.js` already reads a sibling variable from it, which is why I expect it to; that is an expectation to check in design, not a measured fact.
- Whether the outside key maps to its own provider API key, which is what would make the per-key provider figure usable, I did not check, because the proposal it would feed is barred.

