# Freelance CRM

An independent, owner-operated CRM for freelance software development opportunities. It brings lead dossiers, company and contact management, pipeline tracking, correspondence, follow-ups, and acquisition workflow monitoring into one private dashboard.

## Features

- **Acquisition dashboard** — pipeline, outreach activity, action queue, and workflow health.
- **Lead management** — search and filter opportunities, review evidence, update qualification and next actions, and append notes.
- **Companies and contacts** — maintain normalized records with duplicate protection.
- **Correspondence and follow-ups** — review recorded communications, pause or cancel reminders, and manage suppression records.
- **Workflow monitoring** — inspect recorded discovery and reply-monitor runs, results, errors, and activity history.
- **Owner-only access** — Supabase Auth and a scoped Edge Function protect private CRM data.

## Architecture

```mermaid
flowchart LR
    Browser[React dashboard] --> Auth[Supabase Auth]
    Browser --> Edge[CRM Edge Function]
    Edge --> Auth
    Edge --> DB[(Private PostgreSQL CRM)]
```

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| UI | shadcn/ui, Tailwind CSS, Lucide |
| API | Supabase Edge Functions, TypeScript |
| Authentication | Supabase Auth |
| Database | PostgreSQL on Supabase |
| Regression tests | Node.js test runner, PGlite |

## Repository structure

```text
frontend/                  React dashboard and regression tests
supabase/
  config.jsonc             Independent local Supabase configuration
  functions/crm/           Authenticated CRM API and acquisition queries
  migrations/              Reviewed, versioned database migrations
  proposals/               Exact reviewed migration SQL
scripts/                   Local owner, restore and API verification tools
docs/                      Migration verification notes
AGENTS.md                  Project and database protection rules
```

## Getting started

### Prerequisites

- Node.js 26 and npm (the versions used for local verification)
- Python 3
- Docker Engine or Docker Desktop
- Supabase CLI 3.8 or a compatible version

The existing Linux development setup installs Supabase at `/home/linuxbrew/.linuxbrew/bin/supabase`. The local owner and smoke-test scripts currently expect that path.

### 1. Clone the repository and install dependencies

```bash
git clone git@github.com:khaldounalhalabi/CRM.git
cd CRM
npm --prefix frontend ci
```

### 2. Start local Supabase

```bash
supabase start
```

Run the command from the repository root. The independent project ID is `freelance-crm-local`, and the reviewed CRM migration is applied to the local database.

### 3. Create the local owner account

```bash
python3 scripts/setup-local-owner.py
```

This provisions an independent owner account and writes the local login credentials to `.local/owner-login.json`. It also configures the frontend's local publishable key and the Edge Function's owner identity. These files are ignored by Git.

### 4. Start the API and dashboard

Run each command in its own terminal.

```bash
# From the repository root
supabase functions serve crm --env-file supabase/functions/.env
```

```bash
# From the repository root
npm --prefix frontend run dev
```

Sign in using the credentials generated in step 3.

| Local service | Address |
| --- | --- |
| CRM dashboard | [127.0.0.1:5173](http://127.0.0.1:5173) |
| Supabase API | [127.0.0.1:55421](http://127.0.0.1:55421) |
| Supabase Studio | [127.0.0.1:55423](http://127.0.0.1:55423) |
| PostgreSQL | `127.0.0.1:55422` |

## Hosted CRM dashboard

The production CRM uses its own Supabase project (`ufwbalwhmixefgtdijzp`) with hosted Auth, private PostgreSQL and the deployed CRM Edge Function. The React frontend is deployed at [crm.khaldoun.site](https://crm.khaldoun.site) and can also run locally on demand. The protected `frontend/.env.hosted.local` selects the hosted endpoint and publishable key.

```bash
npm --prefix frontend run dev -- --mode hosted
```

Sign in using the separate hosted owner account. Its generated credentials are stored in the protected, Git-ignored `.local/hosted-owner-login.json`. Local development uses the default mode and its independent local Supabase stack.

## Data migration and verification

A fresh installation starts with the CRM schema and an empty database. An authorized migration rehearsal can restore a protected, separately supplied snapshot under `.local/snapshot/`. The private source records and manifest are deliberately excluded from the repository.

The restore script verifies the local container identity and imports records transactionally into an empty migrated target.

```bash
# Requires a protected snapshot and an empty, migrated local database
python3 scripts/restore-snapshot.py

# Compare the current local records with the snapshot manifest
python3 scripts/restore-snapshot.py --verify-only
```

The standalone schema and data migration have been verified through two clean local restores, including record fingerprints, database constraints, indexes, and access permissions. See the [migration verification report](docs/local-migration-verification.md).

## Tests

```bash
npm --prefix frontend run build
npm --prefix frontend run lint
npm --prefix frontend run test:acquisition
```

The acquisition tests use an isolated synthetic database fixture. They cover permission restrictions, pipeline filtering, follow-up eligibility, weekly metrics, and lead dossiers.

With the local stack running and the protected snapshot restored, run the API smoke suite to check authentication, mutations, deduplication, and suppression behavior. Disposable test records are cleaned up and the snapshot is reconciled afterward.

```bash
python3 scripts/smoke-local.py
```

## Contributing through pull requests

Codex and ChatGPT can prepare CRM features, Edge Function updates, workflow improvement proposals and database migrations independently on separate branches and open reviewable pull requests. Include the exact implementation, evidence, compatibility, tests and rollback. Migration PRs include SHA-256 digests for every proposed SQL file. Khaldoun reviews and merges the exact changes; the deployment pipeline applies approved migrations and then deploys functions. Direct production DDL or direct backend deployment by agents is forbidden. Agents must never merge their own PRs or push to `main`.

This repository is public. Keep credentials, actual CRM data and private correspondence outside Git. For acquisition workflow changes involving private operating sources, submit a sanitized implementation or proposal with the exact non-sensitive changes and synchronization instructions. Live task configuration and schedules require owner-approved activation.

## Supabase deployment pipeline

Use [Deploy Supabase CRM](https://github.com/khaldounalhalabi/CRM/actions/workflows/deploy-supabase.yml) in GitHub Actions. Pushes to `main` by Khaldoun, including merged pull requests, trigger deployment. It retains the owner check, validates the frontend, targets the independent CRM project explicitly, serializes releases, applies approved pending migrations, and then deploys the CRM Edge Function.

Configure these repository Actions secrets in Settings → Secrets and variables → Actions:

| Secret | Purpose |
| --- | --- |
| `SUPABASE_ACCESS_TOKEN` | Supabase CLI token with the CRM project's database read and function deployment permissions, plus migration permissions when required. |
| `SUPABASE_DB_PASSWORD` | Hosted CRM database password, required by the automated migration preflight. |

For each new migration in `supabase/migrations/`, review the exact SQL, obtain Khaldoun's explicit approval and compute its digest with `sha256sum supabase/migrations/<filename>.sql`. Before merging, Khaldoun records the approved `filename.sql=sha256` pairs (space separated) in the repository Actions variable `CRM_APPROVED_MIGRATIONS` under Settings → Secrets and variables → Actions → Variables. The variable can be empty until a migration is needed. All pending migrations must match these independently recorded approvals; the same approvals may be retained after a partial release. If a migration is unapproved, the release stops before updating Supabase.

The hosted database already has migration version `20261226184934` recorded. The deployment script stages the exact hosted baseline from `supabase/proposals/002_hosted_crm_baseline.sql` under this version and adds subsequent migration files. The original local-only baseline remains available for local development. The pipeline checks the live schema freeze and remote migration history before pushing, previews the changes, and checks both afterward. History mismatches stop the release for review.

The workflow runs automatically on owner pushes and merges to `main`. Existing function secrets and owner identity are managed in Supabase. For functions, the pipeline verifies active JWT verification and both production CORS origins. Perform an authenticated dashboard smoke check after a deployment. If a release fails, inspect the logged stage and migration history before retrying. Any corrective migration requires exact approval.

## Security and operations

- The `freelance_crm` schema is private. The browser uses a publishable key and an authenticated Edge Function; database credentials stay server-side.
- The API validates the configured owner identity and restricts writes through a scoped database role.
- Automated outreach and follow-up sending are disabled. The dashboard monitors existing external workflows, and user-reviewed CRM actions update records in the explicitly selected environment.
- Real CRM snapshots, credentials, local environment files, and Supabase CLI link state are excluded from Git.
- Database migration and deployment are governed by the schema-freeze and owner-approval rules in [AGENTS.md](AGENTS.md).

## Project status

The local standalone CRM is implemented and verified. The hosted database migration reconciled all 668 source records across ten tables before the approved target freeze-setting update. Hosted authentication and the deployed Edge Function passed verification. Existing workflows have been redirected and resumed. Final scheduled-run verification and separately approved removal of the old portfolio schema remain pending.
