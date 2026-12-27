# CRM production architecture refactor

This proposal keeps the existing ten CRM tables, columns, constraints, indexes, IDs, relationships and historical records. It changes application code, authenticated API permissions, dashboard validation/auditing triggers, and reviewed service configuration. The source portfolio project and live acquisition schedules are outside the release target.

## Exact reviewed release inputs

| Input | SHA-256 |
| --- | --- |
| `supabase/migrations/20261227152644_crm_authenticated_data_api.sql` | `79638b0445287ad9bfd463eb7ea8eefbc34564f056e11c58711faf48596e3ad6` |
| `supabase/hosted-release.json` | `53c9030001f65322e266e6a2ec1297c91073b969c4bfb85591e56edd1505f77b` |

The migration grants `authenticated` schema usage and SELECT on the ten existing tables. INSERT/UPDATE grants are column-specific for companies and contacts, with restricted INSERT for initial discovered leads and append-only notes. Direct updates to lead status, follow-ups, settings, suppression and history are excluded. Existing `crm_edge_api`, service/SQL connection privileges, and the local acquisition reader grants are preserved. No new CRUD grants are made to `anon`.

The authenticated RLS policies require an authenticated non-anonymous identity. The release verifies that exactly one non-deleted Auth account exists and disables new registration and anonymous sign-in. Account changes preserve this identity. The existing owner UUID check continues to protect the Edge Functions.

`crm_internal` contains the normalization and audit triggers. The unexposed audit function executes under a restricted non-login role with only activity insertion privileges, and client execution is revoked. For direct operations the audit records the authenticated identity; focused Edge Function commands set a transaction-local audit context for their primary mutation. Existing acquisition SQL and synthetic cascades do not generate duplicate dashboard audit entries. Audit `fields` for direct/trigger-backed updates represents changed fields rather than the original submitted payload keys; prior records are retained.

## Verification evidence

All checks were performed using synthetic local data, without contacting or modifying production.

- Strict TypeScript frontend build and ESLint pass. Vite separates the router, Supabase SDK, validation, and lazy feature chunks. The production build rejects server-side keys.
- Deno type checking passes for all seven Edge Function entry points. The existing acquisition regression tests pass. Two additional PGlite cases apply the exact migration to both baseline definitions, compare fingerprints for all ten tables, and compare their constraints/indexes before and after the migration. They exercise authenticated/anonymous access, audit writes, protected updates, existing Edge grants and the local acquisition reader.
- The isolated Supabase stack at loopback port 56421 generated the committed TypeScript types and successfully applied the local baseline and the new migration. `scripts/smoke-refactor.py` passed the direct Data API, normalization, deduplication, unauthorized mutation, audit, owner identity, pipeline, search, atomic lead qualification, follow-up, suppression, dossier and legacy endpoint checks. It also checked that existing SQL writes to acquisition tables do not create dashboard audit events. Disposable records were cleaned by the script.
- Browser checks exercised authenticated deep links, direct table access, company creation/editing, lead creation and notes, theme switching and persistence, profile access and sign-out. The final browser run also confirmed cached company-list reuse across navigation, contact creation and record reloads. A follow-up smoke check verified the Vite-compatible theme provider follows the system setting, persists the selected theme, and avoids the initial hydration and client script warnings. Local Mailpit recovery succeeded, including PKCE link verification and login with the recovered password. A wrong current password was rejected; the changed password was verified through Auth. Both local email confirmation messages were received and the new email authenticated with the same owner UUID.
- The reviewed hosted config file passed local `supabase config validate`, the approval digest check passed, and the deployment output regression tests passed.

The isolated stack uses a separate project ID `freelance-crm-refactor-test`; it does not restore or mutate the protected original snapshot. To reproduce, copy the local config and migrations to a disposable workdir, replace the project ID and local ports (5542x with 5642x), start it locally, create a synthetic Auth user and save its credentials in an owner-only file with `email`, `password`, `id`, `url`, `publishable` and `admin` keys. Serve the functions there with `CRM_OWNER_ID`, `CRM_ALLOWED_ORIGINS`, `CRM_LOCAL_DB_HOST` and `CRM_LOCAL_DB_PORT` set for that stack. Run `python3 scripts/smoke-refactor.py /path/to/protected/synthetic-owner.json`. The smoke script refuses any other API port or container name. Run the normal frontend and SQL tests from the repository root as documented in the README.

## Production deployment and rollback

Before merging, Khaldoun reviews the migration and exact configuration manifest. Set the owner-controlled workflow variables to the reviewed values:

```text
CRM_APPROVED_MIGRATIONS=20261227152644_crm_authenticated_data_api.sql=79638b0445287ad9bfd463eb7ea8eefbc34564f056e11c58711faf48596e3ad6
CRM_APPROVED_CONFIG=53c9030001f65322e266e6a2ec1297c91073b969c4bfb85591e56edd1505f77b
```

Keep any still-required previously approved migration entries in the first variable. The owner must also review the exact hosted Auth redirect URLs, ensure the single account is the intended owner, verify that production email delivery can reach its old and new addresses, and ensure the Vercel build includes the shared generated types outside `frontend/`. Supabase's default hosted email service has restricted recipients and limited delivery; verify the existing SMTP configuration or approve a zero-cost setup before relying on hosted password recovery or email changes.

Stage the Vercel frontend release so it becomes active **after** the owner-approved Supabase pipeline succeeds. The existing `crm` endpoint stays compatible throughout migration and deployment. The main pipeline checks the live freeze, Auth account count, reviewed migration/configuration digests and migration ledger, then deploys only the listed functions and verifies JWT protection and both CORS origins. The scoped config manifest exposes the CRM schema through the API and sets the exact allowed Auth redirects; it never pushes the full local Supabase config. The owner must approve the manifest before activation.

After release, verify owner sign-in, readback, simple write audit records, critical transactions, recovery mail and the three existing scheduled workflows with their original authorized SQL paths. No new scheduled workflow or outreach action is introduced. Hosted release and actual scheduled-run verification remain pending owner review. Keep the compatibility endpoint until all callers and rollback requirements are verified.

For rollback, restore the previous frontend while the compatibility endpoint remains available. If database access must be revoked, prepare a new owner-approved migration removing the newly introduced authenticated grants/policies, triggers, internal functions/role and schema, followed by a reviewed API exposure configuration update. Preserve historical audit rows and previously applied migration files. No table or record restoration should be necessary for this additive migration. Never bypass the deployment digest checks or repair migration history to roll back.
