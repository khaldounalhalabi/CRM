## Change

Describe the problem, proposed change, evidence, and affected CRM or acquisition workflow.

## Verification

- Tests and actual results
- Compatibility, security and privacy considerations
- Deployment/activation and rollback plan

## Migration review (if applicable)

- Exact versioned SQL files and SHA-256 digests (`sha256sum supabase/migrations/<filename>.sql`)
- Affected objects and data, compatibility and validation
- Owner must review the exact revision and record matching hashes in `CRM_APPROVED_MIGRATIONS` before merging

## Workflow review (if applicable)

- Affected tasks or operating sources and exact proposed non-sensitive changes
- Synchronization, schedule/enablement impact, and activation/verification steps

Only the owner merges and authorizes deployment. Keep credentials, real CRM records, private correspondence and sensitive operating details out of this public repository.
