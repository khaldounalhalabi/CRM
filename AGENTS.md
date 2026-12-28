# Standalone CRM project instructions

## Architecture and working directory

- This is Khaldoun's standalone freelance CRM, in `/home/khaldoun/Projects/Frontend/CRM`.
- Reuse the installed React/Vite, TypeScript, Tailwind CSS and shadcn dashboard-01 components in `frontend/`. Read relevant installed skills beneath `.agents/skills/` before changes.
- Use Supabase Auth and the typed Supabase SDK for ordinary CRM reads and supported writes. The single-user CRM uses authenticated RLS with public signup and anonymous sign-in disabled. Keep database credentials out of browser code. Complex queries and critical workflows use focused Edge Functions with owner identity checks and restricted SQL access. No separate Node.js server. Database audit triggers handle primary dashboard mutations.
- Update this file when confirmed architecture, setup, operational boundaries or project conventions change.

## Architecture rules for AI agents

These conventions apply to additions, fixes, and refactors. Inspect the nearest existing module before introducing a new pattern. Keep changes compatible with existing callers, CRM behavior, and the database contract. Enforce these conventions through agent review and implementation decisions. Do not add architecture-specific CI checks, lint rules, or custom enforcement scripts.

### Frontend layers

The dependency direction is `app` → `features` → `entities` → `shared`. A layer may import from any layer below it. Maintain acyclic dependencies.

| Layer | Responsibilities |
| --- | --- |
| `app/` | Application entry, providers, route definitions, protected layouts and navigation. |
| `features/` | Pages, user workflows and composition across entities. Features coordinate the entity hooks and components they need. |
| `entities/` | One module per Supabase CRM table, including its model, repository, data hooks, validation and entity-specific UI. |
| `shared/` | Domain-independent Supabase and Auth infrastructure, repository contract, shared UI, theme, configuration, primitives and reusable utilities. |

- Keep imports within a layer local to that module. Compose cross-entity behavior in a feature. Shared modules must never import from features, entities, or app.
- Keep routing and providers in app. Move business workflows to features, and keep table-specific behavior inside the corresponding entity. Only extract shared code when it provides a genuine reusable responsibility.
- Use explicit imports through `@/` for cross-module dependencies and relative imports within a module. Avoid broad barrel exports and circular imports.

### Entities and repositories

- Use the existing entity structure for each database-backed resource: `api/`, `components/`, `hooks/`, `types/` and `validation/` as needed. Create directories and files to serve actual operations.
- Treat an entity model as the contract between application code and the generated Supabase table definitions. `supabase/functions/_shared/database.types.ts` is the canonical generated source. Use `DatabaseRow<TableName>` and generated row/insert/update definitions. Never hand-edit the generated file or duplicate table definitions. Regenerate types from the independent local schema with the existing generation command when necessary.
- Derive list projections and view-specific types with `Pick`, `Omit` or narrow extensions of the entity model. Define separate response types for calculated or aggregate data whose shape differs from a table row. Preserve actual database column names, defaults, nullability and relationships.
- Use a concrete `<Entity>Repository` class extending `shared/api/EntityRepository.ts`. The abstract class owns common list/detail behavior and the injectable Supabase client dependency. Concrete repositories own table selection, key, ordering, projection, entity-specific operations and any required query overrides.
- Keep the repository interface small and explicit. Expose only supported operations on each entity, with appropriately typed inputs and results. Reuse the existing repository instance in `api/`. Do not replace repositories with large objects of functions, add unrestricted generic CRUD methods, or introduce extra abstraction or inheritance layers without a concrete need.
- Keep SDK queries, Edge Function invocation, and data transformations in repositories or dedicated service classes. UI components and route modules consume entity hooks and service interfaces. Use pure functions for stateless helpers and functional components for React UI.

### Server state and forms

- Use simple TanStack Query hooks such as `useCompanies`, `useCompany`, `useCreateCompany` and `useUpdateCompany`. Keep each hook in its own file. Call the concrete repository from `queryFn` or `mutationFn` directly.
- Start CRM query keys with `crm`, followed by the entity or aggregate, operation and all inputs that affect the result. Reuse `ListParams`, `Page`, `PAGE_SIZE`, `useListFilters` and the abstract repository's pagination contract. Preserve query identity, stable ordering, server-side pagination and the existing search semantics.
- Reuse `useInvalidateCrm` after successful mutations to refresh affected records and dependent dashboards. Keep mutation retries disabled for operations that may have side effects. Preserve session-scoped caching and clear the query cache when the authenticated identity changes. Keep requests conditional when their inputs are unavailable.
- Render loading, error, empty and success states using the query result. Avoid duplicate server state in React state, fetch effects for routine queries, manual refresh counters, and cache abstractions that duplicate TanStack Query. Keep transient UI state close to the components that own it.
- Use Zod validation schemas in the entity's `validation/` directory, named for their operation such as `createCompanySchema.ts` or `updateLeadSchema.ts`. Use React Hook Form and `zodResolver` for forms. Infer input and output types with `z.input` and `z.output` from the schema. Do not create parallel handwritten create/update/insert types.
- Make validated payloads compatible with generated Supabase insert/update types and the repository's supported columns. Preserve intentional conversions such as trimmed text, nulls, normalized email/domain, optional fields and numeric bounds. Validation in the browser is for UX; retain authoritative validation, constraints and workflow checks at the server/database.

### Routing, UI, authentication and appearance

- Use React Router for all page and record navigation. Register routes in `app/router.tsx`; use protected layouts, lazy route modules, links/navigation APIs, route parameters and URL search parameters for record identity, paging and filters. Preserve deep linking, direct refreshes, browser history and the Vercel SPA rewrite. Do not recreate navigation with component state or manual history handling.
- Keep entity-specific tables, forms and record UI in the entity's `components/`; coordinate them in features. Reuse `RecordTable`, `RecordSheet`, form fields, error feedback, and installed shadcn primitives when appropriate. Keep UI functional, accessible, responsive and composed with semantic HTML and Tailwind theme tokens.
- Keep the existing single `ThemeProvider` in `shared/theme/` at the application root. Use `useTheme` and `ThemeToggle` for light, dark and system modes. Preserve persisted preference, system color-scheme tracking, initial theme application and consistent themed notifications. Use semantic shadcn color tokens and avoid introducing a second provider or separate theme state.
- Keep the Supabase client in `shared/api/supabase.ts`, environment validation in `shared/config/`, and session/account behavior in `shared/auth/`. Reuse `AuthService`, `AuthProvider`, `useAuth` and `RequireAuth`. Keep account changes in the profile feature and recovery in auth. Preserve current-password verification, email confirmation, PKCE recovery, sign-out and identity-based cache clearing.
- Use standard Vite development and production environments exclusively. Development targets the independent local stack through `.env.development.local`; production uses deployment-provided environment values. Only the Supabase URL and publishable/legacy anon key belong in frontend configuration. Retain the build-time key checks. Keep deployment project identifiers in operational target safeguards and credentials in protected environment variables. Do not reintroduce custom hosted mode or hardcoded application endpoints/credentials.

### Supabase access and critical workflows

- Use the typed Supabase Data API directly for ordinary table reads, lists, filtering and supported simple inserts/updates. Company/contact creation and edits, initial discovered lead creation and lead note appends use direct SDK operations. Keep regular SDK operations in entity repositories.
- Use Edge Functions for complex aggregate reads, calculated lead pipelines/dossiers, full-record search, and workflow mutations requiring atomicity or coordinated side effects. Preserve the existing endpoint responsibility of `crm-overview`, `crm-lead-insights`, `crm-search`, `crm-update-lead`, `crm-change-follow-up` and `crm-add-suppression`. Add focused functions for genuinely new responsibilities; do not extend the legacy `crm` route into a catch-all API. Retain its compatibility until the approved cutover and caller verification are complete.
- Separate request/auth handling, runtime configuration, domain validation, SQL queries and transaction logic. Keep reusable server modules in `supabase/functions/_shared/`. Reuse `serveCrm`, the scoped `crm_edge_api` role, parameterized SQL, transaction-local context and consistent error responses. Keep JWT verification, configured owner checks, allowed origins and database-target validation. Never ship service-role or database credentials to the browser.
- Preserve the single-user authenticated RLS contract, disabled signup/anonymous sign-in, and existing operation-specific and column-specific grants. Keep protected history, settings, suppression and critical state transitions behind their approved operations. Do not grant broad CRUD access, bypass RLS, or move critical transactional operations into client-side sequences.
- Dashboard audit activities are created by database triggers in the same transaction as the primary mutation. Direct SDK operations use the authenticated identity; focused Edge Function commands set the transaction-local audit context. Reuse those mechanisms and avoid manual duplicate dashboard audit inserts. Preserve explicit acquisition workflow/activity logs and historical audit records. Cascades must retain their existing audit and transaction semantics.
- Preserve the authorized SQL access, existing grants and behavior of Codex, ChatGPT and scheduled acquisition workflows. Do not replace those access routes with browser credentials or change their permissions as a side effect of frontend changes. Any required permission or schema revision follows the database freeze and owner-approved migration pipeline below.

### Naming and code quality

| Element | Convention | Examples |
| --- | --- | --- |
| Directories, URL paths | kebab-case | `follow-ups/`, `/follow-ups/:recordId` |
| Components, classes, types and interfaces | PascalCase | `LeadForm.tsx`, `LeadRepository.ts`, `Lead.ts` |
| Hooks, functions, instances and schemas | camelCase, with descriptive suffixes | `useLeads.ts`, `leadRepositoryInstance.ts`, `createLeadSchema.ts` |
| Fixed configuration constants | UPPER_SNAKE_CASE | `PAGE_SIZE` |
| Database tables, columns and wire fields | Existing Supabase naming | `lead_notes`, `company_id` |

- Each handwritten file exports one primary class, component, hook, type, interface, schema, function or value. Keep private helpers and private types in the owning file when cohesive. Put independently reused declarations in their own named files. Preserve generated Supabase/shadcn exports and the existing grouped acquisition SQL definitions.
- Use strict TypeScript and type-only imports where appropriate. Avoid `any`, broad type assertions, untyped record models, blanket lint suppressions and disabling strict checks. Keep unavoidable SDK typing adaptations at the narrow infrastructure boundary.
- Prefer clear descriptive names, focused modules, normal formatting, shallow inheritance and straightforward control flow. Keep comments short and explain constraints or non-obvious intent. Remove obsolete template code, unused dependencies and redundant logic. Avoid new abstractions whose only responsibility is forwarding another call.

## Database environments and migration protection

- Read and follow the acquisition project's `Strict-Database-Schema-Freeze.md` before every Supabase operation. Its location is `/home/khaldoun/Documents/ChatGPT/Catching a freelance project`.
- The independent hosted `CRM` project (`ufwbalwhmixefgtdijzp`) and original `portfolio` project (`bmfgtfadddainejlcqmy`) are frozen production contracts. Use hosted CRM only for authorized routine CRM operations and the owner-approved production release. Development exclusively targets local Supabase. Source portfolio CRM is retained pending verified cutover and separate owner-reviewed cleanup; this repository pipeline must never target portfolio.
- Use the independent local Supabase configuration for development. Never use `--linked`, remote `db push`, production credentials, or deployment commands for local development. Confirm targets before every mutation. Hosted deployment and structural changes are executed exclusively by the owner-approved PR/main pipeline.
- Codex and ChatGPT may independently prepare migrations, code, tests and documentation on a separate branch and open reviewable PRs without prior approval. Include exact SQL, affected objects, SHA-256, compatibility, validation and rollback. Test on disposable local/synthetic data. No direct production schema changes via Supabase MCP, SQL, CLI, dashboard or API.
- Khaldoun's review and merge of the exact PR revision into `main` is the production approval for its code, migrations and hosted configuration. The owner must also register the exact SHA-256 digests in the owner-controlled `CRM_APPROVED_MIGRATIONS` Actions variable before merge. The pipeline verifies all canonical migration files against this allowlist; native Supabase CLI reconciles migration history. All schema freeze and acquisition safeguards continue to apply.
- Keep real record exports, owner credentials, local environment files, and CLI link state out of Git and logs. Preserve IDs, timestamps, relationships, and historical records. Never import portfolio application tables or production Auth credentials.

## Acquisition workflow boundaries

- Follow the upstream project instructions, playbook, continuous improvement, zero-spending, free-first discovery, business prospecting, follow-up, and reliability policies in the acquisition project directory.
- Dashboard workflow monitoring is read-only. Reuse Daily Freelance Leads, Business Automation Prospects, and Freelance Client Replies. No duplicate workflows. Propose workflow changes through PRs; exact live scheduler/configuration changes require owner-approved activation.
- Maintain manual approval for external outreach, follow-ups, settings changes, irreversible actions and spending. Automatic sending and follow-ups remain disabled.
- Take Gmail as the source for actual correspondence. Distinguish drafts/proposals from verified sends and replies. Preserve suppression, shared shortlist limits and CRM history. Update existing records transactionally and verify results.

## Verification

- Build and lint the frontend. Verify local Edge Function authentication, transaction behavior, deduplication, record readback, and migration reconciliation before reporting completion.
- Check the current local Supabase CLI help before using commands. Installed CLI: `/home/linuxbrew/.linuxbrew/bin/supabase`.
- Record progress and blockers accurately. Verify all three existing scheduled workflows in hosted CRM before any old-schema removal.

## Current local setup

- Supabase project ID `freelance-crm-local`, local API `http://127.0.0.1:55421`, local Postgres port `55422`, Studio port `55423`, frontend `http://127.0.0.1:5173`.
- Preserve the historical local-only baseline `supabase/proposals/001_crm_baseline.sql` (SHA-256 `a2a7799cbf35d17b131a187218a3abcdb5bde477d424780fcd9f527712999ace`). The active migration directory begins with the exact deployed hosted baseline `20261226184934_hosted_crm_baseline.sql` so fresh development databases and hosted CRM share one migration history. If an existing local database still has version `20261226153237`, preserve its data and volumes; use an authorized fresh local restore from the protected snapshot when needed. Never repair its ledger or reset real records to force reconciliation.
- A read-only source capture is protected under `.local/snapshot/`; use `scripts/restore-snapshot.py` to reconcile it and `scripts/setup-local-owner.py` to initialize the separate local Auth account. Never commit or print the snapshot or local credentials.
- The refactor organizes CRM UI under `frontend/src/entities/` and `frontend/src/features/`, with shadcn primitives under `frontend/src/shared/ui/`. The focused Edge Functions and compatibility route are under `supabase/functions/`.

## Verified implementation status (2026-12-26)

- The approved local baseline was restored twice from clean instances. All ten source table fingerprints match 668 real CRM records; 37 constraints and 26 indexes match the source catalog. Final disposable API test cleanup also reconciled successfully.
- Local Auth owner, private scoped Edge Function, dashboard management screens and monitoring-only workflow views are working. Build, lint, six acquisition regression tests, local API smoke checks and browser navigation checks passed.
- See `docs/local-migration-verification.md` for the acceptance evidence, limitations and future cutover dependencies. Re-run verification after changing the implementation. Preserve the explicit connection safeguards and protected snapshot.

## Hosted CRM cutover (2026-12-27)

- Hosted Supabase project `ufwbalwhmixefgtdijzp` has the separately approved exact baseline `supabase/proposals/002_hosted_crm_baseline.sql` (SHA-256 `372828520eb48dd6848e4553d5e837f0da65fed0cdbb32b6fd3e2d0048e6153a`), independently authenticated owner and deployed CRM Edge Function.
- The frontend is deployed at `https://crm.khaldoun.site` with the production Vercel environment configuration. Authorized frontend origins are the custom domain and `https://crm-khaldounalhalabis-projects.vercel.app`. Owner credentials are protected in `.local/hosted-owner-login.json`. Use standard development mode with the local Supabase stack and `.env.development.local`. Keep the local server stopped unless needed for development.
- Final verified source snapshot contains 668 records across ten tables. All table fingerprints matched on import; the approved target freeze setting was updated afterward. Three existing tasks now target hosted CRM and are enabled at their original schedules. Scheduled-run checks remain pending before source removal.

## Supabase deployment pipeline

- `.github/workflows/deploy-supabase.yml` runs automatically on owner pushes to `main`. Keep the workflow simple: install frontend dependencies, run lint and the TypeScript/Vite build, run native `supabase db push`, then run native `supabase functions deploy --prune`. Explicitly target `ufwbalwhmixefgtdijzp`. Agents must not merge PRs, push directly to main, or deploy directly. Only Khaldoun reviews and merges PRs.
- Keep `supabase/migrations/` identical to the canonical hosted migration history, starting with the already-recorded baseline `20261226184934_hosted_crm_baseline.sql`. Never modify applied migration SQL or repair migration history. Keep the owner-controlled digest verification and native Supabase migration reconciliation. Do not reintroduce migration-staging scripts, whole-project config diff checks or redundant release steps.
- Configure the existing Actions secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`. Keep the existing hosted `CRM_OWNER_ID` secret, default JWT verification and the approved frontend origins. `--prune` makes an absent local Edge Function a deployment removal; include function removals and caller compatibility in owner review. The hosted Auth/Data API configuration has already been applied; retain `supabase/hosted-release.json` as the reviewed configuration record. Propose any future required configuration change explicitly through the owner-approved PR pipeline.

## Autonomous pull request contributions

- Use a separate branch in `khaldounalhalabi/CRM`; Codex, ChatGPT and existing scheduled acquisition tasks may independently open or update reviewable PRs for CRM features, database migrations, Edge Functions, tests, and acquisition workflow improvements. Search for duplicate PRs and retain a stable improvement key. No permission is needed to prepare or open a PR.
- Include evidence, exact scope and files, actual tests, dashboard/workflow compatibility, security, cost, rollback, and migration SHA-256 digests. The repo is public; do not include private customer records, correspondence, secrets, or sensitive acquisition operating material. Propose sanitized changes to private workflow sources and include synchronization/activation instructions.
- Khaldoun alone reviews and merges PRs, triggering the existing main-branch CI deployment. Agents may verify the actual results after merge and record them in the CRM; no direct Supabase schema execution, self-approval, direct main pushes or direct deployments. Maintain the zero-spending, outreach and scheduler safeguards.

## Refactor verification (local proposal)

- The authenticated Data API/audit migration has been tested on an isolated local stack and against both baseline definitions on synthetic PGlite data. The hosted migration ledger now records that migration and its canonical baseline. The reviewed hosted configuration was applied on the owner-merged release; the former whole-project diff failed on unrelated remote-only properties before function deployment.
- See `docs/production-refactor-verification.md` for the precise scope and release dependencies. Preserve existing agent access and verify all scheduled workflows before retiring compatibility endpoints.
