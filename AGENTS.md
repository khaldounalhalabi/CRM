# Standalone CRM project instructions

## Architecture and working directory

- This is Khaldoun's standalone freelance CRM, in `/home/khaldoun/Projects/Frontend/CRM`.
- Reuse the installed React/Vite, TypeScript, Tailwind CSS and shadcn dashboard-01 components in `frontend/`. Read relevant installed skills beneath `.agents/skills/` before changes.
- Use Supabase Auth and local Supabase Edge Functions as the API, with server-side database access and owner identity checks. Keep `freelance_crm` private and database credentials out of browser code. Do not introduce a separate Node.js server.
- Update this file when confirmed architecture, setup, operational boundaries or project conventions change.

## Local-only database and migration protection

- Read and follow the acquisition project's `Strict-Database-Schema-Freeze.md` before every Supabase operation. Its location is `/home/khaldoun/Documents/ChatGPT/Catching a freelance project`.
- The original Supabase `portfolio` database is a frozen production contract. No production schema, permission, configuration, migration, or row changes are authorized by this project. The only approved source activity for migration rehearsal is a scoped read-only export of the existing CRM schema and records.
- Use the independent local Supabase configuration. Never use `--linked`, remote `db push`, production credentials, or deployment commands for local development. Confirm targets before every mutation.
- Present exact CRM migration or permission SQL, affected objects, compatibility, validation, and rollback for Khaldoun's prior approval before execution, including the local CRM migration. Do not fix database errors by changing schema without approval.
- Keep real record exports, owner credentials, local environment files, and CLI link state out of Git and logs. Preserve IDs, timestamps, relationships, and historical records. Never import portfolio application tables or production Auth credentials.

## Acquisition workflow boundaries

- Follow the upstream project instructions, playbook, continuous improvement, zero-spending, free-first discovery, business prospecting, follow-up, and reliability policies in the acquisition project directory.
- Dashboard workflow monitoring is read-only. Reuse Daily Freelance Leads, Business Automation Prospects, and Freelance Client Replies. No duplicate workflows, scheduler changes, deployment or cutover without specific approval.
- Maintain manual approval for external outreach, follow-ups, settings changes, irreversible actions and spending. Automatic sending and follow-ups remain disabled.
- Take Gmail as the source for actual correspondence. Distinguish drafts/proposals from verified sends and replies. Preserve suppression, shared shortlist limits and CRM history. Update existing records transactionally and verify results.

## Verification

- Build and lint the frontend. Verify local Edge Function authentication, transaction behavior, deduplication, record readback, and migration reconciliation before reporting completion.
- Check the current local Supabase CLI help before using commands. Installed CLI: `/home/linuxbrew/.linuxbrew/bin/supabase`.
- Record progress and blockers accurately. The eventual production cutover is a separate proposal after the local migration and application are verified.

## Current local setup

- Supabase project ID `freelance-crm-local`, local API `http://127.0.0.1:55421`, local Postgres port `55422`, Studio port `55423`, frontend `http://127.0.0.1:5173`.
- Khaldoun approved the exact local-only baseline SQL `supabase/proposals/001_crm_baseline.sql` (SHA-256 `a2a7799cbf35d17b131a187218a3abcdb5bde477d424780fcd9f527712999ace`). Its identical versioned migration is in `supabase/migrations/`. This approval applies only to the local target and exact SQL.
- A read-only source capture is protected under `.local/snapshot/`; use `scripts/restore-snapshot.py` to reconcile it and `scripts/setup-local-owner.py` to initialize the separate local Auth account. Never commit or print the snapshot or local credentials.
- `frontend/src/components/crm/` contains the CRM workspace views built on the existing shadcn dashboard components. `supabase/functions/crm/index.ts` is the authenticated, scoped local management API.

## Verified implementation status (2026-12-26)

- The approved local baseline was restored twice from clean instances. All ten source table fingerprints match 668 real CRM records; 37 constraints and 26 indexes match the source catalog. Final disposable API test cleanup also reconciled successfully.
- Local Auth owner, private scoped Edge Function, dashboard management screens and monitoring-only workflow views are working. Build, lint, six acquisition regression tests, local API smoke checks and browser navigation checks passed.
- See `docs/local-migration-verification.md` for the acceptance evidence, limitations and future cutover dependencies. Re-run verification after changing the implementation. Preserve the local-only connection safeguards and protected snapshot. Production cutover remains separately approval-gated.
