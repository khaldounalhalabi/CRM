# Strict Database Schema Freeze — PR-only change policy

**Status:** Mandatory supplementary project instructions (owner-authorized PR workflow)

## 1. Scope and precedence

The independent CRM uses the private `freelance_crm` schema for the dashboard and acquisition workflows. Resolve its approved project reference and repository from the installation profile. Other projects, including any portfolio database, are outside this CRM pipeline. This policy applies to all assistants, scheduled tasks and integrations. Existing production execution remains owner-approved and PR-only, including first hosted installation from the canonical migrations.

## 2. Routine database operations

- Read and inspect the actual schema, constraints, permissions and live `schema_change_policy` before database work.
- Perform authorized routine row reads and writes using the current schema, including CRM bookkeeping and workflow logs. Verify writes, preserve privacy and follow all outreach, retention, spending and scheduler controls.
- Diagnose errors and use compatible queries. If a structural change is needed, stop the affected live step and prepare an improvement PR; continue independent safe work.

## 3. PR-only development and production release

Authorized AI agents, including scheduled tasks, may independently prepare implementation changes, migration SQL, tests and documentation on a separate branch in the installation’s approved CRM repository, commit and open a reviewable PR without asking for prior permission. Search existing PRs and reuse them where relevant. Test on disposable local/synthetic environments. The repository is public; omit secrets, actual CRM data, private correspondence and sensitive operating details.

The PR must contain the exact SQL and affected objects, why the change is necessary, compatibility and dashboard/workflow impact, data preservation, security, tests, deployment and rollback plan, and SHA-256 digest for every proposed migration. Use versioned SQL under `supabase/migrations/`. Never modify already-applied migrations or repair history to bypass a mismatch.

the owner reviews and approves the exact PR revision, records approved migration digests in the owner-controlled GitHub Actions variable `CRM_APPROVED_MIGRATIONS`, and merges into `main`. Before any hosted release the owner must verify the pipeline enforces the approved migration digests and native migration history reconciliation. It applies only approved pending migrations to the named CRM target, then deploys functions. If enforcement is absent, stop that release and propose a correction. Agents may open or update proposal branches and PRs but may not merge, push to `main`, approve their own changes, set approval digests, or deploy directly. Material revision requires new owner review and matching digest.

## 4. Prohibited direct changes

Never execute production DDL or indirectly change schema objects (including tables, columns, types, defaults, constraints, indexes, views, functions, procedures, triggers, extensions, RLS, roles/grants, permissions, and API exposure) via Supabase MCP, SQL, CLI, dashboard, API, direct deployment, dynamic SQL, scheduled task or other route. The sole hosted CRM schema release path is owner-approved GitHub PR and the main-branch deployment pipeline. Do not disable or bypass this policy or the live setting. The portfolio project is outside the CRM pipeline target.

## 5. Verification and recovery

Verify the reviewed PR, merge commit, actual pipeline outcome, migrated schema/permissions and affected functionality. Record the PR URL and verified results in existing CRM activities. A draft or merged PR is not evidence that deployment succeeded. If tools, credentials or checks are unavailable, preserve the proposal and report the blocker; do not make a direct production change. Live configuration, schedules, prompts and outreach remain subject to explicit authorization for the exact change. Additional monetary budget remains zero.
