"""Validate the two JSON output shapes emitted by the Supabase CLI."""

import json
import sys

POLICY_QUERY = """select value->>'enabled' as enabled,
value->>'explicit_owner_approval_required' as approval_required,
value->>'change_route' as change_route, value->>'repository' as repository
from freelance_crm.settings where key='schema_change_policy'"""
EXPECTED_POLICY = {
    "enabled": "true",
    "approval_required": "true",
    "change_route": "github_pr_only",
    "repository": "khaldounalhalabi/CRM",
}


def records(payload, key):
    rows = payload[key] if isinstance(payload, dict) else payload
    if not isinstance(rows, list) or not all(isinstance(row, dict) for row in rows):
        raise ValueError(f"Unexpected Supabase CLI {key} output.")
    return rows


def verify_policy(payload):
    if records(payload, "rows") != [EXPECTED_POLICY]:
        raise ValueError("The live CRM schema protection could not be verified.")


def verify_functions(payload):
    if not any(
        function.get("slug") == "crm"
        and function.get("status") == "ACTIVE"
        and function.get("verify_jwt") is True
        for function in records(payload, "functions")
    ):
        raise ValueError("CRM function is not active with JWT verification.")


if __name__ == "__main__":
    if sys.argv[1:] == ["policy-query"]:
        print(POLICY_QUERY)
    elif sys.argv[1:] == ["policy"]:
        verify_policy(json.load(sys.stdin))
    elif sys.argv[1:] == ["functions"]:
        verify_functions(json.load(sys.stdin))
    else:
        raise SystemExit("Use policy-query, policy, or functions.")
