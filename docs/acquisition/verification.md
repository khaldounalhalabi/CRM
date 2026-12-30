# Installation and parity verification

Run in an isolated synthetic CRM first. Use the actual provider/account only when authorized; use synthetic tool responses for rehearsal and never send outreach to test. Record revision, installation target (non-secret), provider/environment, date, exact evidence, and pass/pending/failed status. A documentation review or a tool list is not proof of actual capability.

| Case | Expected evidence |
| --- | --- |
| Bootstrap | Correct CRM target, approved profile, policy revision, separate owner, private schema, allowed origins, freeze and disabled outbound flags read back. |
| CRM contract | Current migrations, RLS/grants and verified Auth; existing frontend lint/build and acquisition tests pass. Verify read-only and allowed write scope. |
| Run admission | Same synthetic occurrence twice yields one run row. Two cooperating transactions using existing settings-row lock cannot overrun the daily limit or duplicate opportunity. No new DB objects. |
| Discovery | Fictional advertised contract with original evidence; direct buyer with observed step, a labeled hypothesis, feasible improvement, validation question and measurable result. Keep an unsuitable route provisional; check normalization, deduplication, capacity and source/portfolio evidence. |
| Replies and follow-ups | Synthetic actual-message fixture reconciles idempotently; propose first review after five recipient business days, second after seven further days only if justified; opt-out/bounce and human reply update/pause/cancel as required. No sends; never invent mailbox IDs. |
| Connector-assisted discovery | Both discovery tasks can use paid and metered searches and enrichment as needed; verify original evidence, deduplication before enrichment, and observed usage. |
| Connector outage | Deliberately omit optional research tools and simulate quota exhaustion mid-run. Both discovery tasks continue with public evidence or alternative tools and resume from existing checkpoints. With core CRM or Gmail missing, produce a recoverable handoff and avoid unsupported writes or outreach. |
| Cross-provider continuity | Same synthetic dossier and policy revision can be recovered in ChatGPT, Codex, Claude Code and Claude web where authorized, with verified write readback and explicit degraded capabilities. |
| Scheduled path | After exact owner authorization, one existing or newly approved schedule per task, correct enabled state and zone; actual scheduler attempt separately matches verified CRM run ID/slot, checkpoints and final status. |
| Deployment | Protected owner/repository/target, migration checksum verification, native migration ledger reconciliation and existing tests. No hosted deployment from an agent or unapproved branch. |

Existing application verification commands (run from an isolated checkout):

```bash
npm --prefix frontend ci
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run test:acquisition
python3 -m unittest discover -s scripts/tests
```

If a provider cannot access a required account, local CLI, private data/connector or scheduler, mark that test pending and provide the steps above for the authorized pilot. Do not classify a fully unavailable workflow as verified. After approved activation, compare actual run outcomes and policy revision to the pre-change baseline, and preserve the previous working prompts and configuration for rollback through owner review.
