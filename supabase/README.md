# Supabase CRM

This directory contains the independent local Supabase configuration, reviewed baseline proposals, versioned migrations, and the CRM Edge Functions.

- Ordinary CRM table operations use the Data API with authenticated RLS and narrow grants.
- Critical mutations and complex acquisition queries use focused Edge Functions.
- Database audit triggers preserve primary dashboard mutation history in the same transaction.
- `functions/_shared/database.types.ts` is the generated database contract. Regenerate it from the independent local stack using `scripts/generate-database-types.py`.
- `migrations/` contains the canonical hosted baseline and subsequent migrations, used by both fresh local development and the native production `db push`. Historical local-only SQL remains in `proposals/001_crm_baseline.sql`.
- `hosted-release.json` records the owner-reviewed production Auth/Data API configuration that has already been applied. Routine code releases do not reapply project-wide configuration. The deployment workflow validates the frontend, verifies owner-approved migration digests and the exact installation target, pushes migrations and deploys repository functions with `--prune`. Independent installations use `hosted-release.example.json` to prepare an owner-reviewed configuration. See the [setup guide](../SETUP.md).

Keep local CLI state, environment files, Auth credentials and protected snapshots out of Git. See the repository README and acquisition schema freeze for release boundaries.
