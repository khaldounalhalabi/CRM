#!/usr/bin/env python3
"""Render the existing acquisition task prompts from the shared policy sections."""

import argparse
import json
import re
import subprocess
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from pathlib import Path


TASKS = (
    "Daily Freelance Leads",
    "Business Automation Prospects",
    "Freelance Client Replies",
)
DISCOVERY_TASKS = TASKS[:2]
SHARED_EXECUTION = "Shared execution rules"
SHARED_DISCOVERY = "Shared discovery rules"


PROFILE_FIELDS = {
    "owner_display_name", "crm_project_ref", "crm_repository", "portfolio_evidence",
    "services", "languages", "freelance_markets", "direct_business_markets", "market_rotation",
    "eligibility_and_channel_rules", "location_disclosure", "draft_language", "timezone",
    "daily_shortlist_limit",
}
LIST_FIELDS = {"portfolio_evidence", "services", "languages", "freelance_markets", "direct_business_markets"}


def load_profile(path: Path) -> dict:
    profile = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(profile, dict) or set(profile) != PROFILE_FIELDS:
        raise ValueError("Profile must contain exactly the documented fields. Keep credentials and records separate.")
    for key in PROFILE_FIELDS - {"daily_shortlist_limit"}:
        value = profile[key]
        entries = value if key in LIST_FIELDS else [value]
        if not isinstance(entries, list) or not entries or any(
            not isinstance(item, str) or not item.strip() or "REPLACE" in item.upper()
            for item in entries
        ):
            raise ValueError(f"Confirm the private profile field: {key}")
    if not re.fullmatch(r"local|[a-z0-9]{20}", profile["crm_project_ref"]):
        raise ValueError("Use the confirmed hosted CRM project ref or 'local' for an isolated rehearsal.")
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", profile["crm_repository"]):
        raise ValueError("Use the approved owner/repository identifier.")
    limit = profile["daily_shortlist_limit"]
    if type(limit) is not int or limit <= 0:
        raise ValueError("Daily shortlist limit must be a positive integer approved by the owner.")
    try:
        ZoneInfo(profile["timezone"])
    except ZoneInfoNotFoundError as error:
        raise ValueError("Use the approved IANA time zone.") from error
    return profile


def render_prompts(template: Path, profile: dict, revision: str) -> dict[str, str]:
    sections = re.split(r"^## (.+)$", template.read_text(encoding="utf-8"), flags=re.M)
    names = sections[1::2]
    required = {SHARED_EXECUTION, SHARED_DISCOVERY, *TASKS}
    if len(names) != len(required) or set(names) != required:
        raise ValueError("Expected one shared execution section, one discovery section and three task sections.")

    content = {name: body.strip() for name, body in zip(names, sections[2::2])}
    if any(not body for body in content.values()):
        raise ValueError("Prompt sections must not be empty.")

    prompts = {}
    for task in TASKS:
        context = (
            f"POLICY REVISION: {revision}\n"
            "APPROVED INSTALLATION CONTEXT (verify authorization and live settings before actions):\n"
            + json.dumps(profile, indent=2, ensure_ascii=False)
        )
        parts = [content[task], context, content[SHARED_EXECUTION]]
        if task in DISCOVERY_TASKS:
            parts.append(content[SHARED_DISCOVERY])
        prompts[task] = "\n\n".join(parts)
    return prompts


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--task", choices=TASKS, help="Render one task as plain text; omit to render all as JSON.")
    parser.add_argument("--profile", type=Path, required=True, help="Approved, private non-secret installation profile.")
    parser.add_argument("--revision", help="Exact reviewed Git revision; defaults to the current commit.")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    template = root / "docs/acquisition/Automation-Prompts.md"
    try:
        profile = load_profile(args.profile)
        revision = subprocess.check_output(
            ["git", "rev-parse", "HEAD"], cwd=root, text=True
        ).strip()
        if args.revision and args.revision != revision:
            raise ValueError("Check out the exact requested policy revision before rendering.")
        if subprocess.check_output(
            ["git", "status", "--porcelain", "--", "docs/acquisition", "scripts/render_automation_prompts.py"],
            cwd=root, text=True
        ).strip():
            raise ValueError("Commit or restore pending shared policy changes before rendering a pinned prompt.")
        prompts = render_prompts(template, profile, revision)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.error(str(error))
    if args.task:
        print(prompts[args.task])
    else:
        print(json.dumps(prompts, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
