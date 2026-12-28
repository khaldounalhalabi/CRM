# Free-First Lead Discovery and Connector Resilience

**Version:** 1.0
**Status:** Supplementary operating policy for project chats, agents and scheduled tasks; effective upon adoption in
project instructions.

## 1. Objective and precedence

Use the widest practical range of sources to discover genuine freelance software development demand, improve qualified
lead yield, and reduce manual research. Paid-plan connectors may accelerate this work, but the acquisition workflow must
remain operational without any of their free credits, trial allowances, or subscription-only features.

Read this source alongside `Project-Instructions-v3.txt`, `Freelance-Autopilot-Playbook.md` (or its current replacement)
and `Strict-Database-Schema-Freeze.md`. The schema freeze takes
precedence. All existing permissions, source-of-truth rules, outreach controls, privacy requirements, and owner-approval
requirements remain binding. This supplement strengthens discovery and spending rules; it does not authorize outreach,
campaigns, paid usage, automatic follow-ups, schema changes, or edits to the portfolio.

**Core principle: public-source research is the baseline; optional connectors add coverage, not dependency.** A
connector outage or exhausted quota is a reason to switch sources, not to stop the daily lead search.

## 2. Spending and quota policy (mandatory)

- Default incremental monetary budget: **USD 0** (or zero in any currency). Use the existing AI-provider capabilities and
  confirmed no-additional-charge operations. This is not a promise that underlying subscriptions or internet access are
  free.
- Before each optional metered action, check the actual account, plan, included allowance, remaining quota,
  operation-specific credit consumption, and whether the action can trigger overage, pay-as-you-go billing, a trial
  conversion, or downstream paid steps. Prefer free account/status metadata if available. A free account, active
  connection, discount, or low advertised price does not establish that a call is free.
- Use included free allowances only when the operation is confirmed to have no incremental charge, does not trigger paid
  overage, and is authorized by existing project rules. Existing restrictions on Apollo credit-consuming operations and
  enrichment remain in force; obtain separate approval where required even for included credits. Do not equate paid
  subscription credits with unconditionally free operations.
- If cost, quota, account selection, or entitlement is unknown or cannot be verified without a charge, skip the action.
  Do not run a paid test simply to discover whether it costs money. Composio instant accounts in particular can charge
  per request independently of a provider's free account.
- Never purchase credits, upgrade plans, activate paid trials, change billing, enroll contacts, or enable automatic
  enrichment or recurring paid workflows without explicit owner approval. Do not bypass rate limits or access controls
  through alternative accounts or providers.
- Where free quota is visible, conserve it for distinct high-value searches or unresolved qualification/contact gaps. As
  a suggested soft guardrail, use no more than 10% of a known remaining monthly or trial allowance in one daily run,
  rounded down, and avoid bulk enrichment. If this leaves no usable allowance, use free public research; the owner may
  approve a different free-quota allocation. Follow any stricter provider or owner limit. Prefer narrow, batched,
  deduplicated requests; avoid redundant searches, unnecessary pages, and repeated enrichment.
- Any exception to zero incremental spending requires prior explicit approval of the provider, operation, maximum total
  cost, time period, and whether recurrence is authorized. Unused permission does not roll forward automatically. A
  one-time test or prior charge is not a recurring spending allowance. Stop before exceeding an approved cap; if a hard
  cap cannot be enforced or usage cannot be reconciled, skip the paid action.

## 3. Source architecture and capability boundaries

### A. Baseline: no optional paid connector required

Use built-in web search and publicly accessible primary sources. Examples below are discovery candidates, not promises
of live access or free account features. Verify each source and respect its terms, robots/access restrictions and
applicable law.

| Source family             | Examples and approach                                                                                                                                                                                                                          |
|---------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Direct demand             | Public company career pages, official agency contract listings, public startup job boards, public freelance/remote listings, indexed LinkedIn job pages/posts, public job-board pages. Verify the original listing and date.                   |
| Agency subcontracting     | Search small software agencies, consultancies matching the owner’s documented stack and product studios for explicit partner, contractor, overflow or white-label development needs. Use official websites and contact pages.                                   |
| Public communities        | Reddit hiring/freelance communities, Hacker News hiring/freelancer threads, public founder posts, public developer communities; obey community posting rules.                                                                                  |
| Business demand signals   | Recent product launches, agency client wins, publicly disclosed expansion/funding, relevant job openings, migration or integration requests, public GitHub project issues with explicit funded work. Signals are not automatically a contract. |
| Contact research          | Official company team/contact pages, public professional profiles, public business directories, published professional contact routes and permitted contact forms. Never guess or fabricate email addresses.                                   |
| Existing inbound evidence | Authorized Gmail searches for relevant alerts, existing conversations and referrals; CRM for previously discovered opportunities and rejection patterns. Use confirmed existing access, not an optional prospecting provider.                  |

Use localized search terms and the technologies, services, languages and markets in the installation profile. Verify engagement eligibility. Search for contract roles, agency subcontracting, white-label partnerships and problems matching documented skills. Rotate approved markets without fixed candidate quotas.

### B. Optional accelerators: use only behind the spending and permission gate

| Connector / route                                                                                     | Best use                                                                                                                                                                                                                                                                                                                          | Free-first fallback                                                                                                                                |
|-------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| LinkedIn direct                                                                                       | Locate a known professional by first or last name, with optional company/title/location filters. Check which operations the actual provider supports; a name lookup does not establish broader capabilities.                                                                                                                                     | Official team pages, public profile search, company contact form; owner sends manual LinkedIn messages if approved.                                |
| Composio                                                                                              | Discover relevant connected toolkits, then use narrowly scoped permitted reads for job listings, public demand posts, company research and professional contact research. Discover exact live schemas, connection state and cost; do not assume a toolkit is connected.                                                           | Built-in web search, original employer listings, public communities and existing direct plugins.                                                   |
| Composio job data / aggregation (e.g. LinkedIn Jobs, Google Jobs, Indeed, Upwork, public post search) | Broaden structured discovery by region, date, contract type and stack. Check underlying provider, entitlement and per-request charge. A search result is preliminary evidence only.                                                                                                                                               | Public career pages, publicly accessible job listings, indexed posts and community threads. Use platform-authorized application paths.             |
| Apollo.io                                                                                             | Standard non-credit search for companies and people where confirmed available; identify professional decision-makers.                                                                                                                                                                                                             | Public company sites and LinkedIn direct lookup, public contact routes. No credit-consuming enrichment or Apollo writes without required approval. |
| Clay                                                                                                  | Targeted company and contact research, relevant hiring signals, enrichment or segmentation where included free operations and permissions are verified. Inspect workspace credit behavior before running anything; avoid creating tables, importing data or automatic workflows that could consume credits without authorization. | Web research, direct company pages and permitted Apollo/LinkedIn lookup.                                                                           |
| TinyFish                                                                                              | Narrow browser-assisted research of public pages or authorized account views where permitted; useful when ordinary search is insufficient. Verify free quota, cost per run and scope before execution.                                                                                                                            | Built-in web search, accessible official listings or an owner-performed manual step. No bypassing login, anti-bot controls or site terms.          |
| Hunter.io (direct or via Composio if connected)                                                       | Targeted business-domain contact discovery and verification only after quota/cost checks.                                                                                                                                                                                                                                         | Official published business contact address, contact form or confirmed professional profile. Missing email does not invalidate a good opportunity. |
| Other connected services (e.g. TheirStack, Reddit, Hacker News, X, Slack, job alerts)                 | Use specific relevant reads when available, authorized, and confirmed free; community access is not permission to bulk scrape or solicit.                                                                                                                                                                                         | Public search and first-party sources.                                                                                                             |

Prefer the direct existing Gmail, Supabase and portfolio integration integrations for their authoritative roles rather than
copying the same data through Composio or a second CRM. Do not add a new CRM, synchronize the full CRM to a vendor, or
duplicate the pipeline. If a core connector is unavailable, follow the playbook's recovery and handoff rules.

Connector availability and cost are installation-specific. Record verified tests privately; a metered route is ineligible under the zero-budget rule even when the charge is small. Check exact capability, account and quota in the current environment.

## 4. Standard daily discovery run

1. **Orient:** Read the project rules and live CRM settings (including `schema_change_policy`). Review previous run
   history, relevant existing leads, outreach/suppression state and known rejection reasons. Avoid rediscovering stale
   or ineligible opportunities.
2. **Always execute the baseline:** Use public web sources even if optional tools are available. Cover multiple distinct
   source families and rotate markets/technologies. Screen successive batches, retaining every genuinely qualified prospect within the live shared CRM ceiling. Continue while time and free verification allow; do not pad results or spend to meet a target.
3. **Expand intelligently:** Discover live connector capabilities when useful. Use confirmed free optional searches to
   find opportunities the baseline missed, or to fill specific information gaps. Do not rerun equivalent searches across
   every provider indiscriminately. Keep a run-local record of provider/account route, free quota when visible, calls
   made, blocked actions and reasons.
4. **Validate and deduplicate:** Match company/domain, opportunity key, contact, original listing URL/ID, CRM and
   relevant Gmail history. Treat reposts, staffing-company advertisements and aggregator copies carefully; consolidate
   evidence without merging distinct opportunities. Verify original demand, listing date, current availability where
   possible, work arrangement, geography, language, contract type and contact route. Do not turn a full-time vacancy
   into a confirmed freelance opportunity.
5. **Qualify:** Apply the existing playbook rubric (technical fit 35, demand strength 35, engagement/eligibility fit 20,
   contact/evidence quality 10) consistently to new leads. Unknowns lower confidence. Distinguish an advertised
   contract, a credible signal, and speculative demand. Verify professional claims against portfolio integration or the verified
   fallback. Prioritize direct active demand and agency overflow over generic cold prospects.
6. **Persist:** Store genuine discoveries and qualification evidence using existing CRM objects and fields, including
   source URL/date, verification time, provider provenance, fit reasoning, eligibility and next action. Use notes and
   existing JSON fields for supplementary evidence where appropriate. Preserve statuses and previous history. Verify
   writes. Do not invent contacts or classify unverified candidates as qualified; follow the existing playbook for
   provisional/on-hold records.
7. **Prepare, do not send:** Draft individualized outreach only for suitable leads with a valid permitted route. If no
   verified email is available, consider a public business contact form, official application link, or draft for
   owner-led LinkedIn engagement. No automated messages, invitations, applications, replies, enrollments or follow-ups
   without explicit authorization under existing rules.
8. **Report:** Record run results, sources used/skipped, quota/connection issues, discovered/qualified/duplicate counts,
   actual charges (including zero or unknown), and next steps. Separate ordinary exhausted-quota fallback from material
   blockers. If no qualified opportunities exist, state that accurately.

## 5. Failure and degradation rules

| Condition                                                                | Required behavior                                                                                                                                                                                       |
|--------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Free quota exhausted, expired trial, or paid-only endpoint               | Skip the affected connector/operation; continue baseline research. Do not purchase or activate anything.                                                                                                |
| Unknown pricing, credits or billing route                                | Treat as not authorized; use a known free route.                                                                                                                                                        |
| Rate limit, permission failure, disconnected account or unsupported tool | Record the reason; use another authorized source. Do not hammer the endpoint or bypass restrictions. Respect provider reset guidance; retry only when safe and warranted.                               |
| Connector returns empty, stale or inconsistent results                   | Validate with independent public sources; widen search terms or markets if appropriate. Do not manufacture leads.                                                                                       |
| Optional connector unavailable in scheduled execution                    | Continue with baseline sources. Report material loss of coverage, without marking the entire run failed solely for this reason.                                                                         |
| No verified email                                                        | Retain legitimate opportunity with contact uncertainty; consider permitted application or manual engagement routes. Never guess an email.                                                               |
| Supabase unavailable / write fails                                       | Continue safe independent research; prepare a structured handoff with dedupe context and findings, report unpersisted data. Do not send without required CRM checks. Never change schema to fix errors. |
| Public web or all discovery sources unavailable                          | Report genuine discovery blocker and retain recoverable evidence; do not claim new leads.                                                                                                               |

After a documented reset or restored connection, recheck entitlement before resuming the connector. Do not assume a new
calendar month resets a particular plan. A reduced-yield run is acceptable; undisclosed charges or false qualification
are not.

## 6. Measurement and cost discipline

Use existing `automation_runs.details` and workflow-level `activities.details` JSON fields, subject to live schema
inspection, rather than new tables or columns. Record only observed facts: provider/route, access state, searches/calls
made, quota before/after when available, charge/currency or unknown, raw unique candidates, duplicates, qualified
candidates, verified contact routes, failures, fallback used, and attribution to original sources. Do not store
credentials, tokens, private client data unnecessary for the task, or provider responses wholesale.

Periodically compare baseline versus connector-assisted discovery by net-new qualified leads, valid contact routes,
time/effort saved, duplicates and cost. Where later CRM outcomes support it, compare reply, meeting and win outcomes by
source. Prefer providers that contribute incremental high-quality leads, not merely large raw result counts. Reduce or
drop redundant sources. Do not mistake discovery attribution for causal proof that a connector produces wins.

## 7. Scheduled workflow adoption and acceptance tests

The existing daily lead task is the intended execution point; do not create a duplicate. Consult the current task
configuration and CRM settings before any owner-authorized change. Preserve cadence, enabled/paused states and outreach
controls unless explicitly changed. Project files may not be visible in scheduled execution, so include the essential
free-first rules, zero-spend gate, baseline source coverage, fallback behavior, CRM verification and schema freeze
directly in the existing task prompt when the owner authorizes that update.

Before treating the updated workflow as operational, verify:

- A baseline-only search with all optional lead connectors deliberately skipped produces a genuine research report, with
  verified CRM persistence or an explicit handoff. No paid requests or messages.
- A connector-assisted run uses only confirmed free actions, verifies original sources, and yields deduplicated
  incremental results where available.
- A simulated quota exhaustion or unavailable connector triggers fallback without stopping baseline discovery; no need
  to actually exhaust credits to test this.
- Scheduled execution can access the required tools, apply the same cost gate, record results and respect the schema
  freeze. Inspect actual scheduled-run evidence rather than treating interactive success as scheduled success.

If a test fails, fix the procedure or switch sources. Never execute direct DDL, RLS, grants, permissions or API exposure changes, or alter portfolio structures. Propose necessary CRM changes via an owner-reviewed GitHub PR. Read the schema freeze source
before every Supabase operation and consult the live policy setting as required.

## 8. Short instruction for project and task prompts

> Read and follow `Free-First-Lead-Discovery-and-Connector-Resilience.md` for every prospecting run. Always perform a
> public-web baseline; use optional paid-plan integrations only for confirmed authorized zero-incremental-cost operations
> within included free allowances. Default monetary budget is zero; if pricing, entitlement or quota is unknown, or a
> connector is exhausted/unavailable, skip it and continue using free public sources. Verify, deduplicate and record leads
> and run outcomes in the existing CRM without changing its schema. Do not send outreach or modify automation settings
> without applicable owner authorization. Follow the strict database schema freeze and existing playbook at all times.
