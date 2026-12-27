#!/usr/bin/env python3
"""Stage and deploy only the owner-approved pending migrations for hosted CRM."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

PROJECT = "ufwbalwhmixefgtdijzp"
ROOT = Path(__file__).resolve().parents[1]
LOCAL_BASELINE = "20261226153237_crm_baseline.sql"
HOSTED_BASELINE = "20261226184934_hosted_crm_baseline.sql"
HOSTED_HASH = "372828520eb48dd6848e4553d5e837f0da65fed0cdbb32b6fd3e2d0048e6153a"
MIGRATION_NAME = re.compile(r"[0-9]{14}_[a-zA-Z0-9_-]+\.sql")
POLICY_QUERY = """select value->>'enabled' as enabled,
value->>'explicit_owner_approval_required' as approval_required
from freelance_crm.settings where key='schema_change_policy'"""


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def stage_migrations(workdir):
    supabase = ROOT / "supabase"
    staged = workdir / "supabase"
    migrations = staged / "migrations"
    migrations.mkdir(parents=True)
    shutil.copyfile(supabase / "config.jsonc", staged / "config.jsonc")
    baseline = supabase / "proposals" / "002_hosted_crm_baseline.sql"
    if digest(baseline) != HOSTED_HASH:
        raise ValueError("The recorded hosted baseline has changed.")
    shutil.copyfile(baseline, migrations / HOSTED_BASELINE)
    for path in sorted((supabase / "migrations").glob("*.sql")):
        if path.name == LOCAL_BASELINE:
            continue
        if not MIGRATION_NAME.fullmatch(path.name) or path.name[:14] <= HOSTED_BASELINE[:14]:
            raise ValueError(f"Invalid or pre-hosted migration version: {path.name}")
        shutil.copyfile(path, migrations / path.name)
    files = {path.name[:14]: path for path in migrations.glob("*.sql")}
    if len(files) != len(list(migrations.glob("*.sql"))):
        raise ValueError("Duplicate migration versions.")
    return files


def parse_approvals(raw, files):
    approvals = set()
    for entry in raw.split():
        name, separator, checksum = entry.partition("=")
        if not separator or not MIGRATION_NAME.fullmatch(name) or not re.fullmatch(r"[0-9a-f]{64}", checksum):
            raise ValueError("Use filename.sql=sha256 for each approved file.")
        version = name[:14]
        if version == HOSTED_BASELINE[:14] or version in approvals:
            raise ValueError(f"Baseline or duplicate approval: {name}")
        path = files.get(version)
        if not path or path.name != name or digest(path) != checksum:
            raise ValueError(f"Approved migration does not match the repository: {name}")
        approvals.add(version)
    return approvals


def cli(workdir, *args, capture=False):
    return subprocess.run(
        ["supabase", *args, f"--remote={PROJECT}", "--workdir", str(workdir)],
        check=True, text=True, stdout=subprocess.PIPE if capture else None,
    ).stdout


def verify_policy(workdir):
    result = json.loads(cli(workdir, "db", "query", "--read-only", "--output-format=json", POLICY_QUERY, capture=True))
    if result["rows"] != [{"enabled": "true", "approval_required": "true"}]:
        raise ValueError("The live CRM schema freeze could not be verified.")


def pending_versions(workdir, files):
    result = json.loads(cli(workdir, "migration", "list", "--output-format=json", capture=True))
    target = result["target"]
    if target["project_ref"] != PROJECT or target["environment"] != "production":
        raise ValueError("Unexpected Supabase target.")
    remote = {row["remote"] for row in result["migrations"] if row["remote"]}
    local = {row["local"] for row in result["migrations"] if row["local"]}
    if local != set(files) or not remote.issubset(local) or HOSTED_BASELINE[:14] not in remote:
        raise ValueError("Hosted migration history is out of sync. Inspect it before deployment.")
    return local - remote


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Apply approved migrations after all checks.")
    args = parser.parse_args()
    if args.apply and not os.environ.get("SUPABASE_DB_PASSWORD"):
        raise ValueError("Set SUPABASE_DB_PASSWORD in repository Actions secrets.")
    with tempfile.TemporaryDirectory(prefix="crm-hosted-migrations-") as temp:
        workdir = Path(temp)
        files = stage_migrations(workdir)
        approved = parse_approvals(os.environ.get("APPROVED_MIGRATIONS", ""), files)
        verify_policy(workdir)
        pending = pending_versions(workdir, files)
        if not pending.issubset(approved):
            missing = ", ".join(files[version].name for version in sorted(pending - approved))
            raise ValueError(f"Pending migrations lack matching owner approval: {missing}")
        if not pending:
            print("Hosted migration history is current. No SQL to apply.")
            return
        print("Approved pending migrations:", ", ".join(files[version].name for version in sorted(pending)), flush=True)
        if not args.apply:
            return
        cli(workdir, "db", "push", "--skip-vault", "--dry-run")
        cli(workdir, "db", "push", "--skip-vault", "--yes")
        if pending_versions(workdir, files):
            raise ValueError("Hosted migration history did not reconcile after deployment.")
        verify_policy(workdir)
        print("Migration history and schema freeze verified.")


if __name__ == "__main__":
    main()
