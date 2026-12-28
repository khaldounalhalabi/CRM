# Freelance CRM

An independent, single-user CRM for freelance acquisition. It tracks opportunities, companies, contacts, correspondence, follow-ups, suppression, and the health of the existing scheduled acquisition workflows.

## Architecture

```mermaid
flowchart LR
    Browser[React workspace] --> Auth[Supabase Auth]
    Browser --> API[Supabase Data API]
    Browser --> Edge[Focused Edge Functions]
    API --> RLS[Authenticated RLS and grants]
    RLS --> DB[(CRM PostgreSQL)]
    Edge --> DB
    DB --> Audit[Database audit triggers]
```

The frontend uses React, Vite, strict TypeScript, React Router, TanStack Query, shadcn UI and Zod. Ordinary table reads and supported inserts/updates use the generated, typed Supabase SDK. Complex reads and transactional commands use dedicated Edge Functions.

The standalone application is intentionally single-user. Public registration and anonymous authentication are disabled, and data policies permit authenticated users. Column and operation grants preserve the CRM's supported write paths, and Edge Functions verify the configured owner UUID. Existing authorized SQL access for acquisition workflows is independent of the dashboard's Auth role.

### Frontend conventions

| Layer | Responsibility |
| --- | --- |
| `app/` | Routes, providers and layouts |
| `features/` | Pages and coordinated user workflows |
| `entities/` | Per-table models, repository classes, query hooks, validation and UI |
| `shared/` | Domain-independent Auth, Supabase SDK, UI and helpers |

Each handwritten file exports one primary declaration. Direct entity types are derived from the generated database types; create and update form schemas use Zod, with inferred inputs and outputs. The shared abstract repository handles paginated reads and individual records. Concrete repositories own their supported mutations. TanStack Query hooks stay small and invalidate CRM queries after successful mutations.

Directories and routes use kebab-case; React components, classes and types use PascalCase; functions, hooks and validation schemas use camelCase. Keep comments concise. Database fields retain their original names. Generated Supabase types and shadcn compound components retain their generated exports.

### Edge Functions

| Function | Responsibility |
| --- | --- |
| `crm-overview` | Dashboard, queue and workflow aggregates |
| `crm-lead-insights` | Filtered pipeline and lead dossier |
| `crm-search` | Full-record search |
| `crm-update-lead` | Lead edits and status transitions |
| `crm-change-follow-up` | Pause or cancel a follow-up |
| `crm-add-suppression` | Suppression and atomic follow-up cancellation |
| `crm` | Compatibility route during rollout |

Shared Edge modules handle authentication, target validation, transactions, error responses and audit context. Audit triggers record each primary dashboard mutation in the same transaction. Scheduled automation run logs and acquisition SQL access retain their existing behavior.

## Development

Prerequisites: Node.js 26, npm, Docker, Python 3 and Supabase CLI 3.8.0. Use the independent local stack only.

```bash
npm --prefix frontend ci
supabase start
python3 scripts/setup-local-owner.py
```

Run the following in separate terminals.

```bash
supabase functions serve --env-file supabase/functions/.env
npm --prefix frontend run dev
```

The setup script writes the local Auth credentials to `.local/owner-login.json`, configures `frontend/.env.development.local`, and configures the local Edge Functions. All those files are ignored. Sign in at `http://127.0.0.1:5173` using the local credentials. Mailpit is available at `http://127.0.0.1:55424` for local confirmation and recovery mail. If local account credentials change through Profile, update the protected setup credentials before rerunning the setup script.

| Local service | Port |
| --- | --- |
| Frontend | 5173 |
| API | 55421 |
| PostgreSQL | 55422 |
| Studio | 55423 |
| Mailpit | 55424 |

Fresh development databases use the same canonical migration history as production. The historical local-only baseline is preserved in `supabase/proposals/001_crm_baseline.sql`. If a pre-refactor local database has migration version `20261226153237`, preserve its volumes and use a separately authorized fresh local restore from the protected snapshot. The original CRM snapshot and historical verification are documented in [local migration verification](docs/local-migration-verification.md). The refactor's tests use synthetic data.

### Generated database types

With the independent local database running and migration history reconciled, run:

```bash
python3 scripts/generate-database-types.py
```

This produces `supabase/functions/_shared/database.types.ts`, the single generated source of database types used by the frontend and Edge Functions. The generator never targets a hosted project.

### Verification

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run test:acquisition
```

The SQL regression suite exercises both local and hosted baseline definitions using disposable PGlite databases. The isolated local integration procedure is described in the [refactor verification report](docs/production-refactor-verification.md).

## Production

Production uses the independent hosted CRM and the Vercel deployment at [crm.khaldoun.site](https://crm.khaldoun.site). Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel's production environment. Only the public URL and publishable or legacy anon key belong in the client. The build rejects server-side keys. Vercel must include source files outside the frontend root for the shared generated types.

The frontend uses standard Vite development and production modes. The production Vite build uses `npm --prefix frontend run build`; Vercel rewrites deep links to the SPA entry point. Production Auth recovery and email changes require the reviewed redirect allowlist and working email delivery to the owner's mailbox.

### Owner-approved release

The [Deploy Supabase CRM](https://github.com/khaldounalhalabi/CRM/actions/workflows/deploy-supabase.yml) workflow runs on owner pushes to `main`. Review and merge the PR to authorize deployment. It installs dependencies, runs lint and the TypeScript/Vite build, pushes pending migrations using the native Supabase CLI, and deploys the repository's Edge Functions with `--prune` to the explicitly targeted CRM project.

Keep the existing `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` Actions secrets. Before merging, the owner sets `CRM_APPROVED_MIGRATIONS` to the whitespace-separated SHA-256 digests of all approved canonical migration files. The pipeline fails closed if any SQL file is absent from the allowlist. The CLI handles migration ledger reconciliation; keep all applied migration files unchanged. The reviewed hosted Auth/Data API configuration was already applied and is recorded in `supabase/hosted-release.json`. Hosted functions use the existing `CRM_OWNER_ID` secret, Supabase's built-in connection variables and the approved public frontend origins. `--prune` removes functions absent from the repository, so review deliberate function removals and caller compatibility in PRs. See the [refactor verification report](docs/production-refactor-verification.md) for evidence and rollback.

The database contract is protected by the acquisition project's Strict Database Schema Freeze. Agents may prepare and open PRs; production changes occur exclusively through Khaldoun's approved merge and pipeline. Keep credentials, actual CRM data and correspondence outside Git. Existing workflow schedules, acquisition policies, suppression history and manual outreach approvals remain authoritative.
