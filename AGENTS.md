# Standalone CRM project instructions

## Architecture and working directory

- This is the standalone freelance CRM repository. Use its checkout root, not a machine-specific path. For onboarding or acquisition, read [SETUP.md](SETUP.md) and [docs/acquisition/README.md](docs/acquisition/README.md), then load the owner's approved private installation profile.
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
- Preserve the authorized SQL access, existing grants and behavior of authorized AI providers and scheduled acquisition workflows. Do not replace those access routes with browser credentials or change their permissions as a side effect of frontend changes. Any required permission or schema revision follows the database freeze and owner-approved migration pipeline below.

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

- Read and follow `docs/acquisition/Strict-Database-Schema-Freeze.md` before every Supabase operation. Confirm the exact approved installation profile, project target and live policy.
- Every independent hosted CRM is a frozen production contract. Use its dedicated approved target only for authorized routine CRM operations and the owner-approved production release. Development exclusively targets isolated local Supabase. Portfolio and other owners’ projects are outside the CRM pipeline.
- Use the independent local Supabase configuration for development. Never use `--linked`, remote `db push`, production credentials, or deployment commands for local development. Confirm targets before every mutation. Hosted deployment and structural changes are executed exclusively by the owner-approved PR/main pipeline.
- Authorized AI agents may independently prepare migrations, code, tests and documentation on a separate branch and open reviewable PRs without prior approval. Include exact SQL, affected objects, SHA-256, compatibility, validation and rollback. Test on disposable local/synthetic data. No direct production schema changes via Supabase MCP, SQL, CLI, dashboard or API.
- The owner’s review and merge of the exact PR revision into `main` is the production approval for its code, migrations and hosted configuration. The owner must also register the exact SHA-256 digests in the owner-controlled `CRM_APPROVED_MIGRATIONS` Actions variable before merge. The pipeline verifies all canonical migration files against this allowlist; native Supabase CLI reconciles migration history. All schema freeze and acquisition safeguards continue to apply.
- Keep real record exports, owner credentials, local environment files, and CLI link state out of Git and logs. Preserve IDs, timestamps, relationships, and historical records. Never import portfolio application tables or production Auth credentials.

## Acquisition workflow boundaries

- Follow the canonical [acquisition policies](docs/acquisition/README.md), including the workflow templates and the private installation profile. ChatGPT, Codex, Claude Code, Claude web and other agents use the same rules.
- Use available authorized research tools, including paid and metered searches and enrichment, as needed for customer acquisition. Maintain efficient public-source fallback when optional connectors are absent.
- Dashboard workflow monitoring is read-only. Reuse Daily Freelance Leads, Business Automation Prospects, and Freelance Client Replies. No duplicate workflows. Propose workflow changes through PRs; exact live scheduler/configuration changes require owner-approved activation.
- Maintain manual approval for external outreach, follow-ups, settings changes and irreversible actions. Automatic sending and follow-ups remain disabled.
- Take Gmail as the source for actual correspondence. Distinguish drafts/proposals from verified sends and replies. Preserve suppression, shared shortlist limits and CRM history. Update existing records transactionally and verify results.

## Verification

- Build and lint the frontend. Verify local Edge Function authentication, transaction behavior, deduplication, record readback, and migration reconciliation before reporting completion.
- Check the installed Supabase CLI version and current help before using commands. The CLI must be available on PATH.
- Record progress and blockers accurately. Verify all three existing scheduled workflows in hosted CRM before any old-schema removal.

## Local setup

- Use the independent local Supabase project ID `freelance-crm-local`, API `http://127.0.0.1:55421`, local Postgres port `55422`, Studio port `55423`, frontend `http://127.0.0.1:5173`. Check the ports and volumes before startup. See [SETUP.md](SETUP.md) and [README.md](README.md).
- Preserve the canonical migration history. The historical local-only baseline `supabase/proposals/001_crm_baseline.sql` is evidence; current fresh local installations use `supabase/migrations/`. Never repair ledger history or reset real records to force reconciliation. Historical snapshot/verification reports describe the original installation and are not onboarding data.
- `scripts/setup-local-owner.py` initializes a separate local Auth account. Keep `.local/`, protected snapshots, local Auth credentials and CLI link state out of Git. Do not copy the original owner's records into a fresh installation.

## Supabase deployment pipeline

- `.github/workflows/deploy-supabase.yml` runs only on approved owner pushes to main. The existing original deployment keeps its exact owner/repository/target safeguards; independent installations configure `CRM_DEPLOY_REPOSITORY`, `CRM_DEPLOY_OWNER` and `CRM_DEPLOY_PROJECT_REF` to their dedicated target. The workflow rejects protected original targets from forks. Agents never merge, directly push to main, or deploy directly.
- Validate frontend build/lint, exact owner-approved `CRM_APPROVED_MIGRATIONS` digests, native CLI migration reconciliation, and target before deploying. Keep all applied migrations unchanged. Never disable digest verification or rewrite history.
- Configure the Actions secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`, the hosted `CRM_OWNER_ID`, default JWT verification and exact `CRM_ALLOWED_ORIGINS` for independent installations. Use `supabase/hosted-release.example.json` as a reference for an installation-specific reviewed Auth/Data API configuration; retain the historical original `supabase/hosted-release.json` as release evidence. `--prune` removes absent functions, so review removals and caller compatibility. Any hosted configuration/schema changes follow the owner-approved release procedure.

## Autonomous pull request contributions

- Use a separate branch in the approved CRM repository; authorized agents may independently open or update reviewable PRs for CRM features, migrations, functions, tests and acquisition workflow improvements. Search for duplicates and retain a stable improvement key.
- Include evidence, exact scope and files, actual tests, dashboard/workflow compatibility, security, cost, rollback, and migration SHA-256 digests. The upstream repository is public; do not include private records, correspondence, secrets or sensitive operating material. Propose sanitized changes with private synchronization/activation instructions.
- The owner alone reviews and merges PRs and registers approved digest values. Verify actual CI outcomes and CRM results when approved. No direct schema execution, self-approval, main pushes or direct deployments by agents. Preserve manual outreach and existing schedule safeguards.

## Historical verification

- [Local migration verification](docs/local-migration-verification.md) and [production refactor verification](docs/production-refactor-verification.md) document checks of the original installation. Re-run applicable tests using disposable synthetic data for a new installation. Preserve existing agent access and verify scheduled workflows before retiring compatibility endpoints or any old schema.
