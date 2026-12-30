# Acquisition workflow knowledge

Read the [root setup guide](../../SETUP.md) for a new installation. Use an owner's private, verified installation profile and a specific reviewed Git revision. The CRM is the operational record; Gmail is authoritative for actual message/thread correspondence; documented portfolio/resume evidence establishes professional claims. All agents and tasks use the same CRM, workflow identities and safety rules.

| Document | Responsibility |
| --- | --- |
| [Project instructions](Project-Instructions-v3.txt) | Bootstrap and mandatory operating rules |
| [Freelance Autopilot Playbook](Freelance-Autopilot-Playbook.md) | Daily work, dossier, CRM and correspondence |
| [Strict database schema freeze](Strict-Database-Schema-Freeze.md) | Required before every Supabase operation |
| [Lead discovery and connector resilience](Lead-Discovery-and-Connector-Resilience.md) | Effective research, paid tool use and independent fallback |
| [Business automation prospects](Business-Automation-Prospects-Addendum.md) | Direct-business workflow |
| [Direct-client acquisition strategy](Direct-Client-Acquisition-Strategy.md) | Buyer fit, channel and disclosure rules |
| [Follow-up and replies](Follow-Up-Queue-and-Reply-Management.md) | Queue eligibility and reconciliation |
| [Cross-platform reliability](Workflow-Reliability-and-Cross-Platform.md) | Atomic admission, checkpointing and recovery |
| [Continuous improvement](Continuous-Workflow-Improvement.md) | Evidence-based improvement with owner-reviewed PRs |
| [Automation prompts](Automation-Prompts.md) | Three canonical task templates |
| [Verification](verification.md) | Manual, degraded and scheduled acceptance |

## Separate the installation profile from shared rules

The [example profile](profile.example.json) describes which values must be confirmed. Copy it into `.local/acquisition-profile.json` or an equivalently protected per-owner workspace. The example is illustrative and cannot be used as live configuration. The profile only supplies context; an authenticated owner and live authorized settings establish permission and actual capacity. Set provider-specific connectors and credentials separately. For non-Gmail correspondence, keep the existing Gmail identifier contract and use a private manual handoff rather than inventing message IDs; propose any genuinely necessary integration contract changes through normal review.

Subscribe to or pull a reviewed repository revision. When updating a provider project, copy the changed shared documents and exact reviewed prompts into its authorized project context, read back the revision, and preserve the private owner profile. An upload or saved prompt alone is insufficient proof of activation. Never use these templates to overwrite live settings or scheduler configurations without approval. Use stable run/admission keys and the same suppression and shared capacity checks across providers.
