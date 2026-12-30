# Set up an independent freelance acquisition workflow

This is the entry point for an owner or an AI agent starting from a CRM repository link. The application is a single-user CRM. Each installation owns its database, authentication, deployment, configuration and records.

## 1. Discover the installation and obtain decisions

Read `AGENTS.md`, the [project instructions](docs/acquisition/Project-Instructions-v3.txt), [schema freeze](docs/acquisition/Strict-Database-Schema-Freeze.md) and [operating manual](docs/acquisition/Freelance-Autopilot-Playbook.md). Then use the [capability checklist](docs/acquisition/providers/generic.md) to identify what this agent and account can actually do.

Ask for the owner's repository, dedicated Supabase project (or isolated local rehearsal), portfolio/resume evidence, documented services, markets for each search, languages, eligibility limits, CRM time zone, daily shortlist ceiling, communication preferences and desired workflow schedules. Use the [profile example](docs/acquisition/profile.example.json) to prepare `.local/acquisition-profile.json`, a Git-ignored private file. The owner verifies the profile before execution. Put no keys, passwords, mailbox exports, lead records or correspondence in it. Store secrets separately in authorized connectors, protected Actions secrets and local environment files. A web-only agent can guide the owner or an authorized local agent through the commands using the same profile contract; never claim an installation or write it cannot verify.

Verify account access and supported operations before activating hosting, integrations or schedules. Acquisition may use authorized paid and metered research operations as needed. Record missing capabilities and continue with available public and alternative sources.

## 2. Establish the CRM

### Disposable local rehearsal

Use a new repository checkout and isolated local Docker/Supabase instance with no production credentials or real data. Confirm the local ports and project ID are available. Follow [Development](README.md#development) to install dependencies, start the local stack and initialize the local owner. Run the existing tests, then rehearse provider operations with synthetic records. Do not reset another installation or reuse its database volumes.

### Independent hosted installation

- The owner creates a separate repository/fork and dedicated Supabase project. Verify the exact project ref, API URL, owner and repository, and confirm neither a portfolio project nor another CRM is the target. An owner-approved production release through the existing main-branch CI workflow is the only hosted migration path. Never link an agent's local CLI to a production project or run a direct schema/deployment command.
- Prepare the repository's deployment configuration for owner review. Set the required protected GitHub Actions variables/credentials described in [Production](README.md#production), including the exact approved migration SHA-256 digests. For the existing original installation, keep the current approved target and owner. For an independent fork, use its own explicit deployment target, repository and owner; the default original installation must never deploy from a fork. Review the migration ledger and immutable canonical files. Do not reapply a historical proposal or repair ledger history.
- Prepare the hosted Auth and Data API settings using [the installation template](supabase/hosted-release.example.json) as a reference and an installation-specific reviewed configuration. Enable `freelance_crm` in the API schemas for the existing RLS-protected authenticated Data API contract, disable public signup and anonymous sign-in, and use the owner's actual frontend and exact callback/recovery URLs. Configure the single authenticated CRM owner UUID, JWT verification and exact allowed frontend origins. Prepare any hosted API exposure, permissions or structural/configuration changes through the owner-approved release procedure. Never weaken the installed policies or use public access to make an AI connector work. No agent applies the database changes directly.
- The owner configures the deployment's `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from their independent project. Use a valid hosted HTTPS frontend and verify Auth sign-in, recovery and email changes; configure mail delivery through the owner's authorized service. Never use a server-side key in the frontend.
- The authorized owner/administrator provisioning route creates the dedicated Auth user with verified identity, using the reviewed single-user configuration. Store credentials outside Git. Set `CRM_OWNER_ID` for functions to the verified Auth UUID. Check exact target and grants again, verify the release pipeline, deployed migration versions and functions, and use test fixtures before enabling acquisition.

## 3. Initialize the existing acquisition settings

The canonical migrations establish the CRM schema. They do not automatically populate the business settings below. This step uses **routine row operations only** on the approved dedicated CRM, with an authorized private transactional route. Read the freeze policy first. Inspect the live settings table, columns, constraints and target. On a fresh empty installation, if the policy row is absent, obtain the owner's explicit approval to initialize it with the conservative policy below, confirm it by readback, and only then initialize other missing settings after review. Missing/unknown safety settings in an existing CRM block affected writes; investigate and preserve its established configuration. Never replace existing values automatically.

| Key | JSON value for a fresh installation |
| --- | --- |
| `schema_change_policy` | `{"enabled":true,"change_route":"github_pr_only","explicit_owner_approval_required":true,"rule":"Authorized routine rows and read-only inspection; owner-approved PR/main CI only for hosted structural changes; no direct DDL."}`. The owner confirms it explicitly; no direct structural changes. |
| `automatic_sending` | `false` |
| `automatic_follow_ups` | `false` |
| `paid_enrichment` | `true` (legacy compatibility setting for agents that still read it). |
| `daily_shortlist_limit` | Owner-approved positive integer, shared across both searches; choose a modest value for rehearsal. |
| `timezone` | Owner-approved valid IANA zone from the profile. |
| `follow_up_policy` | Owner-approved JSON expressing the five- and seven-business-day review intervals, max two and manual sending restrictions. |
| `acquisition_strategy` | Owner-approved JSON for target buyer/market scope and optional location disclosure preference, using the [direct acquisition strategy](docs/acquisition/Direct-Client-Acquisition-Strategy.md). |

Use the existing `freelance_crm.settings(key, value)` contract with parameters, conflict-safe insertion of missing keys and a readback. For example, on a fresh installation with explicit owner confirmation and actual constraints inspected, `INSERT INTO freelance_crm.settings (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING RETURNING key, value;` is a row operation, not a migration. Check each resulting value against the approved profile and policy; log meaningful decisions using existing workflow-level activities. Don't write live settings during mere document loading or provider onboarding.

## 4. Set up the provider

| Environment | Guide |
| --- | --- |
| ChatGPT project/web | [ChatGPT](docs/acquisition/providers/chatgpt.md) |
| Codex | [Codex](docs/acquisition/providers/codex.md) |
| Claude Code | [Claude Code](docs/acquisition/providers/claude-code.md) |
| Claude web | [Claude web](docs/acquisition/providers/claude-web.md) |
| Kimi or another agent | [Generic capability contract](docs/acquisition/providers/generic.md) |

For all providers, verify policy revision, private CRM read access and reliable atomic transactions, Gmail message/thread identity, public research, portfolio evidence, and Git/PR access. A tool name is insufficient evidence of entitlement or semantics. Test with synthetic data before live write authorization. Never transfer existing private CRM information to another AI environment without the owner's explicit authorization for that provider and scope.

## 5. Exercise the workflows and schedule only after approval

Read the [operating contract](docs/acquisition/README.md). Render the three self-contained prompts from the canonical template at the exact reviewed repository revision:

```bash
python3 scripts/render_automation_prompts.py --profile .local/acquisition-profile.json --task 'Daily Freelance Leads'
python3 scripts/render_automation_prompts.py --profile .local/acquisition-profile.json --task 'Business Automation Prospects'
python3 scripts/render_automation_prompts.py --profile .local/acquisition-profile.json --task 'Freelance Client Replies'
```

A provider with no shell can assemble prompts by joining the equivalent sections in `docs/acquisition/Automation-Prompts.md` and the approved non-secret profile context plus policy revision. Check the assembled instructions. Do not put credentials, private customer facts or current message bodies into a saved prompt. Owner reviews and authorizes exact prompts, schedule, time zone and enabled state. Consult live scheduler first; preserve existing identities and slots, register only missing approved workflows and avoid overlapping provider schedules for the same CRM. A manual run uses a distinct identifier; a recovery uses the same unfinished occurrence only after checking no active writer.

Start with manual dry/rehearsal cases from [verification](docs/acquisition/verification.md). Then verify actual next scheduled attempts and corresponding CRM records. When scheduling or CRM persistence is unavailable, report the exact missing capability and preserve a private structured handoff. No automatic outbound sends or follow-ups.
