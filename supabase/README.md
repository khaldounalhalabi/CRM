# Supabase CRM

This directory contains the independent local Supabase configuration, reviewed baseline proposals, versioned migrations, and the CRM Edge Functions.

- Ordinary CRM table operations use the Data API with authenticated RLS and narrow grants.
- Critical mutations and complex acquisition queries use focused Edge Functions.
- Database audit triggers preserve primary dashboard mutation history in the same transaction.
- `functions/_shared/database.types.ts` is the generated database contract. Regenerate it from the independent local stack using `scripts/generate-database-types.py`.
- `hosted-release.json` contains the owner-reviewed production configuration. The main-branch pipeline verifies the owner-merged PR revision and configuration scope before applying it to the independent CRM project.

Keep local CLI state, environment files, Auth credentials and protected snapshots out of Git. See the repository README and acquisition schema freeze for release boundaries.
