# Standalone CRM project instructions

## Architecture and working directory

- This is Khaldoun's standalone freelance CRM, in `/home/khaldoun/Projects/Frontend/CRM`.
- Reuse the installed React/Vite, TypeScript, Tailwind CSS and shadcn dashboard-01 components in `frontend/`. Read relevant installed skills beneath `.agents/skills/` before changes.
- Use Supabase Auth and local Supabase Edge Functions as the API, with server-side database access and owner identity checks. Keep `freelance_crm` private and database credentials out of browser code. Do not introduce a separate Node.js server.
- Update this file when confirmed architecture, setup, operational boundaries or project conventions change.

## Database environments and migration protection

- Read and follow the acquisition project's `Strict-Database-Schema-Freeze.md` before every Supabase operation. Its location is `/home/khaldoun/Documents/ChatGPT/Catching a freelance project`.
- The independent hosted `CRM` project (`ufwbalwhmixefgtdijzp`) and original `portfolio` project (`bmfgtfadddainejlcqmy`) are frozen production contracts. Use the hosted CRM only in explicit hosted mode for authorized routine CRM operations. Source portfolio CRM is retained pending verified cutover and separately approved exact deletion SQL.
- Use the independent local Supabase configuration for development. Never use `--linked`, remote `db push`, production credentials, or deployment commands for local development. Confirm targets before every mutation. Hosted deployment and structural changes require explicit scoped approval.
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
- Record progress and blockers accurately. Verify all three existing scheduled workflows in hosted CRM before any old-schema removal.

## Current local setup

- Supabase project ID `freelance-crm-local`, local API `http://127.0.0.1:55421`, local Postgres port `55422`, Studio port `55423`, frontend `http://127.0.0.1:5173`.
- Khaldoun approved the exact local-only baseline SQL `supabase/proposals/001_crm_baseline.sql` (SHA-256 `a2a7799cbf35d17b131a187218a3abcdb5bde477d424780fcd9f527712999ace`). Its identical versioned migration is in `supabase/migrations/`. This approval applies only to the local target and exact SQL.
- A read-only source capture is protected under `.local/snapshot/`; use `scripts/restore-snapshot.py` to reconcile it and `scripts/setup-local-owner.py` to initialize the separate local Auth account. Never commit or print the snapshot or local credentials.
- `frontend/src/components/crm/` contains the CRM workspace views built on the existing shadcn dashboard components. `supabase/functions/crm/index.ts` is the authenticated, scoped local management API.

## Verified implementation status (2026-12-26)

- The approved local baseline was restored twice from clean instances. All ten source table fingerprints match 668 real CRM records; 37 constraints and 26 indexes match the source catalog. Final disposable API test cleanup also reconciled successfully.
- Local Auth owner, private scoped Edge Function, dashboard management screens and monitoring-only workflow views are working. Build, lint, six acquisition regression tests, local API smoke checks and browser navigation checks passed.
- See `docs/local-migration-verification.md` for the acceptance evidence, limitations and future cutover dependencies. Re-run verification after changing the implementation. Preserve the explicit connection safeguards and protected snapshot.

## Hosted CRM cutover (2026-12-27)

- Hosted Supabase project `ufwbalwhmixefgtdijzp` has the separately approved exact baseline `supabase/proposals/002_hosted_crm_baseline.sql` (SHA-256 `372828520eb48dd6848e4553d5e837f0da65fed0cdbb32b6fd3e2d0048e6153a`), independently authenticated owner and deployed CRM Edge Function.
- Start the local frontend in explicit hosted mode using `npm --prefix frontend run dev -- --mode hosted`. The ignored `frontend/.env.hosted.local` selects the hosted URL and publishable key. Owner credentials are protected in `.local/hosted-owner-login.json`. The frontend is deployed at `https://crm.khaldoun.site`; the Edge Function also permits the exact Vercel origin `https://crm-khaldounalhalabis-projects.vercel.app`. Keep the local server stopped unless needed for development.
- Final verified source snapshot contains 668 records across ten tables. All table fingerprints matched on import; the approved target freeze setting was updated afterward. Three existing tasks now target hosted CRM and are enabled at their original schedules. Scheduled-run checks remain pending before source removal.

## Supabase deployment pipeline

- `.github/workflows/deploy-supabase.yml` runs automatically on owner pushes to `main`, including merged pull requests, explicitly targets `ufwbalwhmixefgtdijzp`, and verifies the CRM frontend before deployment. Never add or change an approved migration checksum without Khaldoun's explicit prior approval of that exact SQL.
- `scripts/deploy-hosted-migrations.py` stages the already-recorded hosted baseline `20261226184934_hosted_crm_baseline.sql` from proposal 002, excludes the local-only baseline, verifies the live freeze and migration ledger, and requires exact SHA-256 approval for every pending migration before `db push`, using the owner-controlled repository Actions variable `CRM_APPROVED_MIGRATIONS`. It checks the ledger again after applying. Do not repair migration history or bypass these checks to get a release through.
- Configure the repository Actions secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` (the latter for migrations). Never commit or print credentials. The workflow retains JWT verification and validates the two authorized frontend origins. See README for the run procedure.
