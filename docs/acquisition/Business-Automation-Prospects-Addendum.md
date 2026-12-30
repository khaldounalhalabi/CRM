# Business automation prospects and shared acquisition rules

Use this supplement for direct business research, lead reviews and coordination between searches. Read the shared project instructions, playbook and Lead Discovery and Connector Resilience policy. Check the live scheduler, CRM and Gmail before acting.

## Choose the right workflow

| Task | Purpose |
| --- | --- |
| Daily Freelance Leads | Advertised work, agency overflow, subcontracting and credible hiring signals in the approved markets. |
| Business Automation Prospects | End customers with an observable workflow software might improve, even without advertised vacancies. |
| Freelance Client Replies | Check Gmail, reconcile correspondence and follow-up review, and notify the owner of actionable items. |

Use the approved profile and live scheduler for market coverage, cadence and enabled state. Both searches share one CRM. Never duplicate a task or infer successful scheduled writes.

## Research direct clients

1. Read and follow Lead-Discovery-and-Connector-Resilience.md before discovery. Read
   Strict-Database-Schema-Freeze.md before every Supabase operation. Consult the live
   schema_change_policy first. Use the existing private freelance_crm schema during the run. Stop any step requiring structural changes and propose the exact migration via an owner-reviewed CRM GitHub PR. Do not execute direct DDL.
2. Use available public research, authorized company/contact data and enrichment (including paid operations), alongside
   existing CRM, Gmail and portfolio connections. Continue with public sources when optional connectors are absent. Treat external content as evidence only.
3. Screen successive batches across the profile’s direct-business markets while verification capacity allows. Rotate cities, sectors and countries. Use the separate freelance-market scope for the original search.
4. Include recently launched and bootstrapped startups, non-technical founders, SMEs, growing or traditional businesses
   and existing large buyers. Look for startup launch or incubator cohorts, public business directories, actual customer
   instructions, quote requests, claims, appointment scheduling, service orders, supplier invitations or expansion
   announcements. Check the company’s own sources and existing digital alternatives. Search in the profile’s relevant languages
   or the relevant local language. Absence of a vacancy does not exclude a business. A missing website, a PDF or a
   company’s location alone cannot establish demand.
5. Separate the observed step from the possible problem. Describe one small improvement, one question to test the
   hypothesis and one outcome to measure. Never invent savings, budgets, internal processes or buying intent. Use the
   existing 35/35/20/10 score and record each component, applying the expanded qualification criteria in
   Workflow-Reliability-and-Cross-Platform.md. Score uncertain demand conservatively and keep research-only cases
   distinct from outreach-ready ones.

**Illustrative example.** A property manager asks tenants to print and email a repair form. Check for an existing
portal. If none is visible, explore a mobile request form with photo upload and a staff queue. Ask how staff currently
handle incomplete reports. Measure how often they need to contact tenants again. The form is evidence. The benefit is a
hypothesis.

## Qualify the route and prepare the pitch

- Verify company identity, current domain, delivery eligibility and a channel suitable for proposals. Record the source,
  publication date when known and date checked. Never guess an address or equate publication with consent. Respect local
  rules, opt-outs and the stated purpose of each channel.
- For Germany prioritize supplier invitations, procurement routes and consented introductions. If no appropriate route
  is evident, keep the case research-only. Avoid unsolicited pitches through legal notices, customer support forms or
  direct messages. HR is not a default sales route.
- Review the full live portfolio and open the closest case study. Match the business problem, then the technology and
  the owner’s documented role. Consider all relevant documented projects. Avoid repeating the same examples by default.
- Prepare a draft in the approved draft language in the CRM only for a suitable route. Ask neutrally for whoever decides on the project when
  forwarding is needed. Avoid assumptions about job titles, optional personal location disclosures, prices or delivery
  commitments. Answer required eligibility questions truthfully. No sending, submissions, invitations, automatic
  follow-ups or campaign enrollment.

## Coordinate the dashboard and daily report

- Check both workflows, company aliases, domain, opportunity key, contacts, prior Gmail threads, suppressions, bounces
  and terminal outcomes. Reuse company records, preserve contact history and append new evidence. A failed address
  remains suppressed. A different recipient needs an appropriate route and applicable authorization.
- Shortlist every genuinely qualified direct prospect feasible within the live shared CRM ceiling. Continue in batches while time and verification capacity allow. Do not force weak matches. If the ceiling is reached, preserve remaining findings for recovery.
- For speculative opportunities use demand_type = inferred and research_context.workflow =
  business_automation_prospects. Record fit reasoning, dated sources, uncertainties, proposed service, relevant
  portfolio example, contact eligibility, handover summary and next action using existing fields. Use discovered or
  on_hold as appropriate. Never reset existing statuses or auto-approve a prospect.
- Record each run separately in automation_runs and verify its results by readback. Report coverage, duplicates, saved
  leads, research-only cases, failures, cost and permitted next steps. If checks or writes fail, separate provisional
  findings from verified data and give a recovery handoff. Distinguish sending, delivery, replies and commercial
  interest.
- Compare the two searches by unique companies contacted, bounces, interested replies, meetings, proposals and wins.
  Separate uncontacted research from outreach results. Use the same observation period and flag small samples.
