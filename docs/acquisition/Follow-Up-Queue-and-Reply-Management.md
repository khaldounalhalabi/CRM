# Follow-up queue and reply management

**Version:** 1.0
**Status:** Supplementary operating policy; read together with the existing project instructions and playbook.

## 1. Purpose and non-negotiable safeguards

Maintain a reliable, shared follow-up queue for both Daily Freelance Leads and Business Automation Prospects, so
suitable unanswered inquiries do not disappear from the standalone CRM dashboard. A proposed follow-up is an
internal review item, not permission to contact anyone.

Read and comply with Strict-Database-Schema-Freeze.md,
Free-First-Lead-Discovery-and-Connector-Resilience.md, Business-Automation-Prospects-Addendum.md,
Project-Instructions-v3.txt and Freelance-Autopilot-Playbook.md. Before any Supabase operation read the schema freeze
and consult the live `schema_change_policy`. Use only the existing private `freelance_crm` tables in Supabase project
identified in the installation profile. No direct DDL, schema, permission or portfolio changes, or paid operations. Authorized AI agents may propose migrations and workflow improvements via owner-reviewed CRM GitHub PRs. Additional budget is zero. Keep `automatic_sending` and `automatic_follow_ups` false unless the owner
explicitly authorizes a separate change. Approval of this policy is not blanket sending authority.

## 2. Queue creation and timing

- After a verified initial outreach or authorized application, record the actual event in the CRM and assess follow-up
  eligibility immediately. Do not leave an eligible unanswered lead without a next action. Use actual sent time or
  documented submission time, not discovery date or a draft date.
- First proposed follow-up: five business days after initial outreach; second: seven business days after the actual
  first follow-up, only if a second reminder has a specific justified purpose and the first did not promise to stop.
  Maximum two unsolicited follow-ups per lead, and fewer where local rules, previous commitments, channel rules or
  commercial judgment require. Active two-way negotiations and requested communications are handled separately.
- Business days are based on the recipient's confirmed market/workweek and known public holidays. Use the actual
  recipient time zone for counting and choose normal working hours for the proposed review. Do not count the send day.
  If location or holiday information is uncertain, use a conservative later review date and record the assumption;
  recheck before sending. Defer appropriately during year-end closures, holidays and out-of-office periods. A due date
  is the earliest review date, not a scheduled send.
- Only create a proposed item when an appropriate contact route and reasonable prospect of a useful reply exist. For
  stale vacancies, inferred demand, uncertain eligibility or cross-channel duplication, use a research/review next
  action or hold instead of repeated pitches. Verify the current opportunity and route before sending; do not assume
  public contact details constitute consent. Follow applicable local outreach rules, particularly the Germany
  restrictions in the Business Automation Prospects addendum.
- Do not use a no-reply address, customer support or unrelated HR route as a substitute sales channel. A form receipt
  does not authorize another submission or an unsolicited email. For procurement forms, talent pools, platform
  applications, LinkedIn and Telegram, assess the legitimate status-check route and use a manual next action unless a
  suitable follow-up is separately justified. Never duplicate an application or introduce an alternative contact without
  appropriate authorization.
- Respect owner instructions not to pursue, explicit recipient preferences, prior promises to stop, opt-outs, bounced
  addresses and shared recruitment channels. Do not schedule a second follow-up merely because the numerical maximum is
  two. After the last justified reminder, await response without further unsolicited contact; do not invent a rejection.

## 3. Reconcile before proposing or sending

For each candidate, retrieve the existing lead, company, relevant contacts, messages, notes, activities and follow-ups.
Check Gmail's actual original thread, related searches (including replies on other threads and delivery errors),
suppression list, recorded non-email correspondence, latest status and current source. Verify sender/recipient identity
and whether the same opening is represented by multiple agencies or channels. Never infer delivery from Gmail SENT. Do
not send if the CRM or Gmail cannot be checked, identity is ambiguous, channel/eligibility remains unsuitable, or
evidence is stale without revalidation.

- Human reply: stop pending unsolicited reminders; pause pending proposals while the dossier and next action are
  reviewed. Negative reply, opt-out or terminal outcome: cancel inapplicable proposals, update the lead and suppress
  where warranted. Preserve all history.
- Hard bounce: suppress the failed address and cancel associated pending proposals; never retry the address. Distinguish
  a lead with a legitimate alternative application from a failed email. A temporary failure is a review blocker, not
  automatic permission to retry.
- Automated acknowledgment: save as such; it is not commercial interest. Respect any stated processing period.
  Out-of-office: adjust the review date after the stated return if appropriate. No reply: retain `awaiting_reply`; do
  not manufacture a rejection.
- Immediately before a send, repeat the applicable checks and obtain the owner's explicit authorization for the named
  lead(s) and follow-up(s). Keep the message short, specific, truthful and in the original appropriate thread when
  possible. Use documented portfolio facts only; avoid new promises about prices, timing or availability. Include a
  clear respectful way to decline further contact where relevant. No automatic replies, enrollment or external actions
  from review-only workflows.

## 4. Existing CRM contract and verification

Use `follow_ups.lead_id`, `step`, `due_at`, `state`, `sent_message_id` as they already exist. Allowed states are
`proposed`, `approved`, `sent`, `cancelled`, `paused` subject to live constraints. Use `proposed` for internal review
only. Preserve uniqueness on lead/step and avoid duplicate rows or resetting sent/cancelled steps; use existing records
and notes for rationale and corrections. Record relevant non-email events in notes/activities, never fabricate Gmail
message IDs.

For an actual send, record the exact Gmail message ID, thread ID, timestamp, recipient, actual body and classification
in `messages`; link `follow_ups.sent_message_id` to the existing internal `messages.id` UUID, not the Gmail text ID.
Mark sent only after successful Gmail verification. If the send result is uncertain, reconcile Gmail before retrying.
Update `leads.next_action`, `handover_summary`, `context_updated_at` and `updated_at` as appropriate; append material
notes or activities. Preserve prior evidence and statuses. Read back the queue and message linkage after writes. If a
data query fails, correct it within the existing contract; never change schema to resolve an error.

Live settings may store the approved rules as JSON in the existing `settings` table, using `follow_up_policy`; this is a
row-level configuration record, not a trigger, migration or execution mechanism. `automatic_sending` and
`automatic_follow_ups` remain false. Log material policy changes/backfills in `activities` with a null lead_id. Use
existing `automation_runs` for actual scheduled execution outcomes, not manual changes masquerading as scheduled runs.

## 5. Recurring workflow and dashboard

Both lead-discovery workflows share the queue; research-only runs must never create follow-ups for uncontacted
prospects. Any chat that records authorized outreach must also evaluate queue eligibility. The existing Freelance Client
Replies task is the preferred place to reconcile replies, cancel/pause inappropriate items, find missing eligible review
items and report newly due proposals for the owner's approval. Consult the live scheduler; do not create duplicate tasks.
Changes to saved automation instructions, schedule or enabled state require applicable owner authorization. An uploaded
file or settings row alone does not change a saved task prompt; when authorized, include the essential rules in that
task's saved instructions, preserve its cadence and enablement, and verify actual runs and CRM readback. Avoid repeated
notifications for an already reported unchanged queue; use existing activities/notes with stable identifiers and verify
before reporting. Never automatically send or claim a notification reached the user unless supported.

On review, summarize overdue proposed items, approved items, future proposed items, sent/cancelled/paused counts,
missing eligible proposals, excluded reasons, and any actionable replies or blockers. Distinguish proposals from emails
sent, delivery and actual client interest. Report separate manual/status-check cases (e.g. form, platform or messaging
app) without pretending a valid email channel exists. Apply deduplication across both discovery workflows and maintain
the existing dashboard contract. If a source or tool is unavailable, state the limitation and retain a recoverable
handoff; do not send or make up dates or outcomes.

## 6. Short mandatory project instruction

Read and follow `Follow-Up-Queue-and-Reply-Management.md` whenever recording outreach, reviewing replies, proposing
follow-ups or managing the acquisition workflow. After every verified outreach, evaluate queue eligibility; propose the
first review after five recipient business days, a second after seven further business days only if justified, maximum
two. Respect holidays, suppressions, human replies, prior promises, applicable channel rules and opt-outs. Reconcile
against Gmail and the existing CRM before any proposed or authorized send. Proposed queue items are not sending
authorization; automatic sending and automatic follow-ups remain disabled. Never change the schema, spend money or
create duplicate automations. Verify all CRM writes.
