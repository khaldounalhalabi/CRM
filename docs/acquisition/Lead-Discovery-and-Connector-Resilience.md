# Lead Discovery and Connector Resilience

**Version:** 2.0

## 1. Objective and precedence

Acquire suitable customers and improve qualified lead yield through the most effective available research channels.
Paid and metered research, searches, contact discovery, verification and enrichment are authorized as needed for
acquisition using the owner's authorized accounts. Use public primary sources to verify demand, eligibility and contact
routes. Maintain a productive discovery path with every optional research connector absent.

Read this source alongside `Project-Instructions-v3.txt`, `Freelance-Autopilot-Playbook.md` and
`Strict-Database-Schema-Freeze.md`. Preserve the schema freeze, account permissions, privacy, source-of-truth rules,
outreach approval, manual follow-up approval, and owner-controlled live settings and schedules.

## 2. Efficient use of available tools

- Discover current capabilities, account access and supported operations at runtime. Select sources by expected
  incremental qualified opportunities, evidence quality, coverage and time saved. Use paid APIs, credits and
  enrichment whenever they materially help. There is no workflow-imposed spending ceiling or per-call cost approval.
- Screen buyer fit and check existing CRM/Gmail evidence before enrichment. Reuse verified current research, batch
  distinct candidates and request only missing information. Stop duplicate searches and low-yield enrichment. Use
  observed usage and conversion outcomes to improve subsequent runs.
- Respect provider access permissions, actual quotas, rate limits and tool-required confirmations. Account provisioning,
  connection and billing configuration remain owner-controlled settings changes. Research access does not confer
  permission to send messages, enroll contacts in campaigns or alter other external records.
- If a connector is absent, disconnected, exhausted or unreliable, immediately switch to another authorized source.
  Public web search and original business/employer pages form an independent fallback for both discovery workflows.
  Do not interrupt discovery simply to obtain a particular plugin or connector.

## 3. Source architecture and capability boundaries

### A. Baseline: independent public research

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

### B. Optional research routes

| Connector / route | Best use | Fallback |
| --- | --- | --- |
| LinkedIn | Professional role and company verification, relevant buyer signals where supported. | Official team pages, public profiles and company contact routes. |
| Composio | Discover connected toolkits and exact live schemas for job listings, demand posts, company and contact research. | Built-in web search, original employer listings, public communities and existing direct plugins. |
| Apollo.io | Company and people search, targeted contact enrichment and verification. | Public company sites, permitted professional profiles and published business routes. |
| Clay | Targeted company and contact enrichment, hiring signals and segmentation. Check workspace scope and effects of operations. | Web research and another authorized enrichment route. |
| TinyFish | Narrow browser-assisted research on accessible public pages and authorized account views. | Built-in web search, accessible official listings or a manual research handoff. |
| Hunter.io | Business-domain contact discovery and verification. | Published business email, permitted form or verified professional profile. |
| Other connected services (e.g. TheirStack, Reddit, Hacker News, X, Slack, job alerts) | Specific relevant searches and evidence where available and authorized. | Public search and first-party sources. |

Use the existing direct Gmail, Supabase and portfolio integration for their authoritative roles. Avoid duplicating CRM
records or transferring private customer data to unapproved providers. Check actual research availability in each
execution environment. An aggregator result is preliminary evidence; confirm material facts against original sources.

## 4. Standard daily discovery run

1. **Orient:** Read the project rules and live CRM settings (including `schema_change_policy`). Review previous run
   history, relevant existing leads, outreach/suppression state and known rejection reasons. Avoid rediscovering stale
   or ineligible opportunities.
2. **Search and verify:** Choose useful available research routes and verify original public evidence. Cover multiple distinct
   source families and rotate markets/technologies. Screen successive batches, retaining every genuinely qualified prospect within the live shared CRM ceiling. Continue while time and verification capacity allow; stop expanding when further research adds little value or shared capacity is reached.
3. **Expand intelligently:** Discover live connector capabilities when useful. Use targeted optional searches to
   find opportunities the baseline missed, or to fill specific information gaps. Do not rerun equivalent searches across
   every provider indiscriminately. Keep a run-local record of provider/account route, usage when visible, calls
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

| Condition | Required behavior |
| --- | --- |
| Connector absent, disconnected, quota exhausted, expired entitlement or unsupported operation | Record the affected capability and switch immediately to another available research route, including public sources. Resume the connector when access is restored. |
| Rate limit or permission failure | Respect provider guidance and access restrictions; retry only when safe and warranted. Continue with alternative sources. |
| Empty, stale or inconsistent results | Validate with independent public sources; widen relevant search terms or markets as appropriate. Never manufacture leads. |
| Public web unavailable | Use authorized alternative discovery tools and original evidence where accessible. Keep unverified findings provisional. Report a blocker only when required evidence cannot be obtained. |
| No verified email | Retain a legitimate opportunity with contact uncertainty; consider permitted applications or manual engagement routes. Never guess an email. |
| Supabase unavailable / write fails | Continue independent research and prepare a structured handoff with deduplication context. Report unpersisted data; hold outreach until required checks pass. Never change schema to fix errors. |
| Gmail unavailable | Continue research, preserve correspondence checks as outstanding, and hold affected outreach or reply/queue mutations. |

## 6. Measurement and efficiency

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

Reuse Daily Freelance Leads, Business Automation Prospects and Freelance Client Replies. On owner-approved activation,
replace outdated project instructions and saved task prompts with the reviewed revision. Render prompts with the updated
private profile using `scripts/render_automation_prompts.py`. Preserve provider-specific recovery supplements, cadence and
enabled state. Capture the previous prompts, private profile and settings privately for rollback before modifying them.
Embed the permitted paid research, tool fallback, evidence, CRM verification and schema freeze rules directly in the
saved prompts. During activation, set the existing `paid_enrichment` setting to JSON `true` using the authorized routine
row-operation path and verify it by readback. This retains compatibility with existing agents. The policy authorizes metered research independently of this legacy compatibility flag. Record the previous value for rollback.
Remove any obsolete spending clauses from the private installation profile during the same reviewed activation. If the
existing `acquisition_strategy` JSON includes `additional_budget_usd`, remove that key and replace its `connectors`
clause with this policy's authorized research and fallback guidance. Preserve all other strategy values, including buyer,
market, eligibility and outreach rules. Verify the resulting settings and log the decision through an authorized routine
row operation.

Verify the following before treating the updated workflow as operational:

- Both discovery tasks can use available paid or metered research and enrichment for qualified opportunities and verify
  original evidence and deduplication. Use synthetic tool results for rehearsal and actual authorized account evidence
  for live verification.
- With all optional research connectors absent, both tasks use public search and original sources and produce verified
  CRM results or an explicit handoff. Simulate outages and rate limits without consuming resources just to exhaust them.
- A connector failure mid-run preserves checkpoints and continues through alternatives without repeating completed work.
- Scheduled prompts reflect the reviewed policy revision; inspect actual execution, run records and final readback.
  Continue to require manual outreach and follow-up approval.

Rollback restores the previous approved policy documents, saved prompts and legacy setting value through the same
owner-approved activation procedure. Preserve acquired records and history. Read the schema freeze before every
Supabase operation and consult the live policy setting as required.

## 8. Short instruction for project and task prompts

> Read `Lead-Discovery-and-Connector-Resilience.md`. Use available authorized research tools, including paid or metered
> searches and enrichment, as needed to acquire customers. Prioritize relevant, verified buyers, avoid redundant calls,
> and switch to public research or another authorized source when connectors are absent or fail. Verify original
> evidence, deduplicate, record outcomes in the existing CRM and respect the schema freeze and outreach authorization.
