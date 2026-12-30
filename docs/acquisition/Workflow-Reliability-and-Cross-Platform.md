# Cross-platform acquisition and execution reliability

Applies to all AI providers, interactive work and the three acquisition workflows. Read the project instructions and all applicable policies. Their authorization and safety rules remain binding.

## Shared architecture

The CRM repository contains the canonical operating documents and task templates. Load the owner’s separately protected installation profile. Synchronize provider project sources on approved activation. Embed the essential operating rules and approved profile values in saved task prompts, since scheduled sessions may lack repository access.

The approved independent Supabase CRM, private `freelance_crm`, stores verified business state. Gmail establishes actual correspondence. Authorized portfolio evidence establishes professional claims, with dated verified public portfolio/resume evidence as fallback. Maintain each record once across all providers and tasks. No customer data exports belong in the repository.

| Operation                     | Preferred route                                               | Recovery route                                                                                                   |
|-------------------------------|---------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| Discovery                     | Built-in web search and original business/employer pages      | Authorized browser for public pages, alternate official sources, local-language queries and relevant directories |
| Optional incremental research | Effective authorized connector operation, including paid enrichment            | Continue either discovery task via other authorized tools and original public evidence                            |
| Portfolio match               | Live portfolio overview/list and detailed matching case study | Verified public portfolio/resume; record retrieval date and limitations                                          |
| CRM                           | Authorized Supabase SQL connector                             | Another already configured authorized private SQL access, if available; otherwise structured provisional handoff |
| Correspondence                | Direct Gmail search and thread reads                          | Authorized Gmail browser when available; otherwise hold outreach and queue changes, retain handoff               |
| Scheduling                    | Existing approved provider schedules with self-contained instructions       | Manual agent recovery using the matching task template; no duplicate scheduled tasks                             |

Discover live capability and connection status at each start. A tool name does not prove a valid connection,
permissions, pricing or scheduled availability. Check a small substantive read where warranted. Choose the most effective available research route, including paid or metered operations. Switch sources when a tool
is unavailable or fails. Respect access restrictions and protect credentials and CRM data.

## Discovery and qualification

Daily Freelance Leads targets advertised contract roles, agency subcontracting and credible hiring and product signals in the profile’s freelance markets. Business Automation Prospects searches the distinct direct-business markets. Both share the positive numeric live CRM ceiling. Continue in batches and admit every genuinely qualified prospect as time and verification capacity allow. Use the live CRM time zone and count same-day admissions. No per-task caps or reserved quotas.

Expand direct-client coverage beyond large enterprises and procurement portals: newly launched/bootstrapped startups,
non-technical founders, growing SMEs and traditional firms in local services, clinics, logistics, property,
manufacturing, distribution and commerce. Search recent startup announcements, business directories, incubator cohorts,
public business registries, company service instructions, forms and operational pages. Verify the company and a specific
observed step on an original source. Check whether a digital alternative already exists. Absence of a vacancy or website
is insufficient evidence to prove an operational problem. If a credible improvement is inferred, record it as such.

Use the established 100-point score: technical/service fit 35, demand evidence 35, engagement/eligibility 20, contact
and evidence quality 10. Record the component scores and why. Technical/service fit considers documented project
experience, a feasible initial project and likely business usefulness; demand evidence considers observed operating
steps, repetition, growth signals, current needs and confidence. Eligibility considers contractor access, language,
geography, maturity, procurement complexity and any evidenced budget signals; use unknown for budget when unpublished.
Contact quality considers verified route, decision-maker accessibility, evidence freshness and channel suitability.
Record potential longer-term collaboration separately in fit reasoning. Direct cases may merit research without an
explicit request; inferred purchasing intent scores conservatively. Confirmed explicit demand is a positive signal. No
high score overrides on-hold restrictions, missing required contact permission or uncertain identity. Keep research-only
findings distinct from outreach-ready leads.

Each direct opportunity includes one observed fact, one clearly marked hypothesis, a small feasible service proposal,
one validation question, and one measurable outcome (without invented savings). Consider admin automation, customer
self-service, CRM and internal tools, integrations, reporting, modernizing websites/apps, AI assistants and document
workflows where supported. Draft a concise, truthful business-specific proposal in the approved draft language only for a suitable route.
Respect applicable outreach restrictions, supplier routes, opt-outs and the Germany-specific policy. No unapproved
sending, application, draft in Gmail, campaign, invitation or follow-up.

## Execution and recovery

1. Establish task name, scheduled slot, execution mode and policy revision. Read the live schema freeze setting first,
   then applicable settings and current constraints in separate compact reads. Use one statement per ordinary SQL tool
   call. If unreadable, stop affected CRM writes and outbound actions, but continue safe research and Gmail reads.
   Do not stop at orientation when checks pass.
2. Before expensive research or formatting, find or create the existing run record with a deterministic logical key in
   `automation_runs.details.run_key`: task + scheduled occurrence (UTC), or a distinct manual identifier. Prefer
   scheduler run ID when available and record it separately. Search legacy rows by exact task/known aliases and time
   window. Reuse an unfinished matching run only when no active writer remains; skip a verified completed identical run.
   Serialize cooperating run admissions in a short transaction by locking the existing daily_shortlist_limit settings
   row FOR UPDATE and then checking/inserting before commit. No unique run-key constraint exists in the frozen schema.
   An atomic transaction must use a verified authorized route with locking, checks and writes in the same transaction;
   separate tool calls must never be assumed to share a transaction. Avoid arbitrary multi-query batches. If
   transaction support or concurrent safety cannot be established, retain a provisional handoff and continue independent
   safe work. Store the assigned row ID, checkpoint,
   evidence links, verified counts and unresolved candidates.
3. Use small independent transactions. Complete a first verified candidate or reply reconciliation before broadening
   coverage. Normalize domain/email, use stable company-specific opportunity keys, check aliases, duplicate postings,
   Gmail IDs, suppressions and prior history. Use existing uniqueness constraints and conflict-safe writes; never reset
   terminal states or create a synthetic email. Verify each batch by readback. For shared daily shortlist admissions,
   serialize cooperating writers using a short transaction with the existing daily_shortlist_limit settings row locked
   FOR UPDATE, re-read capacity and relevant duplicate checks inside the transaction, then insert and commit. If
   transactions cannot be reliably supported, keep cases provisional rather than exceeding the limit. Never execute direct DDL. Propose new database objects or workflow fixes through owner-reviewed CRM GitHub PRs.
4. Inspect missing or ambiguous read results and use a narrower SELECT for a retry where appropriate. Retry transient read failures or safe idempotent writes at most twice, with increasing backoff (e.g. 2 and 4 seconds
   when supported) and provider guidance. Authentication, permissions, quota and invalid data need diagnosis or
   fallback; do not loop. After an uncertain write, first read by the stable key. Never retry an external send blindly.
   After retries are exhausted, record the error and continue independent stages.
5. Update the run row after each material stage (orientation, evidence, verification, persistence, finalization). Store
   minimal provenance, coverage, source and capability results, cost, error category and retry count, saved lead IDs or
   message IDs, and outstanding work. Use short outputs and reserve time for closing the record. If the run is
   interrupted, recover by the same run key, read back saved records and resume only incomplete work. Existing status
   permits running/completed/partial/failed; use details.outcome=blocked when blocked. Mark partial if a required stage
   is outstanding, failed if no productive required work can proceed, completed when required work and final readback
   pass. Zero new qualified leads can be completed.
6. Compare native scheduler history with CRM run records. Scheduler completion indicates orchestration only. A stale
   running record whose scheduler run has ended should be reconciled to partial/failed based on evidence, preserving
   original metadata and recording reconciliation time/source. Never invent completion, costs, or lead counts. If no CRM
   entry exists, report the gap; do not invent a successful run. Use the already-authorized tasks; alternative
   scheduling needs separate coordination to avoid duplicate execution.

When CRM or Gmail is unavailable, create a compact recovery handoff in the current report: task, run key or known time,
completed stage, normalized company/domain, opportunity key, dated original evidence, contact route, portfolio evidence,
provisional score/status, checks missing, rows confirmed, last error, retry history and next step. Do not send.
Reconcile against current state before importing later.

## Reporting and improvement

Report scheduler history and verified CRM outcome separately. Use stable alert identifiers for messages, follow-up
review items and persistent blockers; material state changes or explicit reminders may justify re-alert. Record
preparation and verification, not notification delivery. Continue independent stages when a connector fails. Review
results by workflow/source with matched time windows: unique companies screened/saved/contacted, confirmed messages,
replies, bounces, meetings, proposals/wins, quality of contact routes, failures, recovery, cost and coverage. Unknowns
remain unknown. Compare small samples cautiously. Reuse previously verified portfolio cases and prior research within a
run; revalidate time-sensitive sourcing, eligibility and correspondence.

## Acceptance checks

- Interactive normal path: live freeze, CRM/Gmail/portfolio reads, public evidence, duplicate and limit checks and
  verified row-level write of genuine operational facts.
- Degraded path: deliberately omit optional connectors; search public sources, preserve research if core tools
  unavailable and never infer successful persistence.
- Idempotency: repeat orientation with same company/opportunity or Gmail key; preserve existing statuses, avoid
  duplicate records and verify current constraints.
- Scheduled path: inspect each next actual run's scheduler status, task name, checkpoint/final row and readback. Saved
  prompt changes alone do not prove scheduled reliability.
- Cross-platform continuity: compare the same CRM record from an interactive and scheduled/other-platform execution,
  along with current project-source and task-prompt revision. Document unavailable capabilities.
