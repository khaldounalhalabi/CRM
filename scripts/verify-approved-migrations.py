#!/usr/bin/env python3
"""Fail closed before native Supabase deployment unless every migration is owner-approved."""

import hashlib
import os
from pathlib import Path
import re
import sys


def verify(migrations: Path, approved: str) -> None:
    digests = approved.split()
    if not digests or any(not re.fullmatch(r"[0-9a-f]{64}", digest) for digest in digests):
        raise ValueError("CRM_APPROVED_MIGRATIONS must contain owner-approved SHA-256 digests, separated by whitespace.")
    files = sorted(migrations.glob("*.sql"))
    if not files:
        raise ValueError("Canonical migration directory is empty.")
    approved_set = set(digests)
    for file in files:
        digest = hashlib.sha256(file.read_bytes()).hexdigest()
        if digest not in approved_set:
            raise ValueError(f"Migration digest is not approved: {file.name} ({digest})")
    print(f"Verified owner-approved digests for {len(files)} canonical migrations.")


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    try:
        verify(root / "supabase/migrations", os.environ.get("CRM_APPROVED_MIGRATIONS", ""))
    except (ValueError, OSError) as error:
        sys.exit(str(error))


if __name__ == "__main__":
    main()
