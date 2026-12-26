# Local CRM migration verification

Date: 26 December 2026

The standalone CRM is implemented in this repository using React, TypeScript, Vite, Tailwind CSS, the existing shadcn dashboard block, Supabase Auth and a Supabase Edge Function. No separate Node.js server is required.

## Source and target

- Source: the production portfolio's existing `freelance_crm` schema, accessed through read-only SQL queries only.
- Target: independent local Supabase project `freelance-crm-local`, database port 55422. Exact baseline migration approved by Khaldoun: SHA-256 `a2a7799cbf35d17b131a187218a3abcdb5bde477d424780fcd9f527712999ace`.
- Capture: all ten CRM tables, source counts and canonical JSON fingerprints checked before and after read-only export. The protected data files and manifest are under `.local/snapshot/` and excluded from Git.

## Reconciliation

| Table | Rows | First restore | Second clean restore |
| --- | ---: | --- | --- |
| Companies | 86 | Pass | Pass |
| Contacts | 45 | Pass | Pass |
| Leads | 86 | Pass | Pass |
| Messages | 63 | Pass | Pass |
| Lead notes | 136 | Pass | Pass |
| Follow-ups | 20 | Pass | Pass |
| Activities | 182 | Pass | Pass |
| Automation runs | 38 | Pass | Pass |
| Suppression list | 2 | Pass | Pass |
| Settings | 10 | Pass | Pass |
| **Total** | **668** | **Pass** | **Pass** |

Every source content fingerprint matches the restored local table. The first local stack was discarded and recreated from the approved versioned migration, then the same protected snapshot was imported again. The final state was checked after cleanup of disposable API test records.

Database catalog comparison passed for all ten tables, column types, defaults and nullability, 37 constraints and 26 indexes. Source RLS is enabled. Anonymous, authenticated browser and service-role principals have no private schema usage. The scoped `crm_edge_api` role can manage lead records but cannot insert messages or update automation runs. The separate local owner Auth account was created and verified. Source Auth accounts and credentials were excluded.

## Application verification

- Frontend TypeScript/Vite build and ESLint pass.
- Six ported in-memory acquisition regression tests pass, covering the reader grants, Paris week boundaries, action queue eligibility, pipeline filtering/pagination, weekly metrics, and dossier associations.
- Local Edge Function smoke tests pass for owner login, anonymous and non-owner denial, overview and pipeline queries, lead dossier retrieval, company/contact/lead creation, duplicate rejection, local qualification, unverified outreach rejection, pause/cancel and suppression reconciliation, record updates, note creation, audit readback, and read-only workflow monitors. The disposable CRM records were removed and all ten source fingerprints match again.
- Browser checks passed for sign-in, all ten dashboard management/resource views, lead details/edit access, workflow summary and mobile navigation.

## Run locally

- Dashboard: `http://127.0.0.1:5173`.
- Supabase Studio: `http://127.0.0.1:55423`.
- Local owner account: `.local/owner-login.json` (owner-only permissions).
- Re-run data verification with `python3 scripts/restore-snapshot.py --verify-only`, API smoke tests with `python3 scripts/smoke-local.py`, and frontend checks with `cd frontend && npm run build && npm run lint && npm run test:acquisition`.

## Remaining production decisions

- The source export is a point-in-time snapshot. Production can continue receiving records, so a new final snapshot or delta is required at a separately approved cutover.
- Existing external automations are monitored from captured CRM logs. The local API is the only CRM writer during local testing; before enabling coexistence with production scheduled workflows, review the shared admission locking contract and connector routing, with explicit approval of any permission changes.
- The current portfolio configuration has no approved human-reply classification mapping, so the dashboard avoids asserting a human-reply count. Settings remain review-only and outreach sending is outside the local dashboard.
- No production database DDL, data writes, deployment, repository push, scheduler changes or external outreach occurred. The portfolio checkout was used as a read-only source for reusable queries and synthetic tests. The standalone app and local data remain isolated.
