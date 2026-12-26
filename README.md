# Freelance CRM

Independent React + shadcn dashboard, backed by local Supabase Auth and Edge Functions. See `AGENTS.md` for the database and outreach safeguards.

## Local development

Use `/home/linuxbrew/.linuxbrew/bin/supabase` from the repository root. Start the local stack with `supabase start` (no `--remote`). The project ID is `freelance-crm-local`, API port 55421, database port 55422, Studio port 55423. The approved migration is versioned under `supabase/migrations/`.

The protected snapshot lives in `.local/snapshot/`. The manifest holds counts and fingerprints from a read-only source export. Run `python3 scripts/restore-snapshot.py` against an empty migrated local target, or `python3 scripts/restore-snapshot.py --verify-only` to compare existing records. Access to Docker is required. The script refuses any target except the named CRM local container on the expected port.

Provision the local owner account using `python3 scripts/setup-local-owner.py`, which writes ignored credential and environment files. The browser only gets the local publishable key. Start the Edge Function with `supabase functions serve crm --env-file supabase/functions/.env` and the frontend with `cd frontend && npm run dev`.

Open http://127.0.0.1:5173 and use the local owner credentials in `.local/owner-login.json`.

## Verification

`cd frontend && npm run build && npm run lint`. Check the local snapshot fingerprints before performing any local write tests. The Edge Function denies non-owner and anonymous requests, refuses a nonlocal database target, and uses the scoped `crm_edge_api` role for CRM queries. No outreach sending or automation execution endpoints exist. Live workflow configuration and all production changes require separate approval.

Run `cd frontend && npm run test:acquisition` for the independent synthetic acquisition regression suite. Run `python3 scripts/smoke-local.py` while the local Edge Function is serving to verify owner authorization, record management and suppression behavior using disposable records. The smoke test verifies the snapshot fingerprints after cleanup.

See [local migration verification](docs/local-migration-verification.md) for the recorded migration and verification results.
