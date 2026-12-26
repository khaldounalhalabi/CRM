#!/usr/bin/env python3
"""Import the protected read-only CRM export into a fresh *local* CRM database."""
import argparse
import json
import pathlib
import subprocess
import uuid

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONTAINER = 'supabase_db_freelance-crm-local'
TABLES = ['companies', 'contacts', 'leads', 'messages', 'lead_notes', 'follow_ups', 'activities', 'automation_runs', 'suppression_list', 'settings']


def psql(sql):
    return subprocess.run(['docker', 'exec', '-i', CONTAINER, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'], input=sql, text=True, capture_output=True, check=True).stdout.strip()


def verify(manifest):
    sums = []
    for t in TABLES:
        key = 'key' if t == 'settings' else 'email' if t == 'suppression_list' else 'id'
        sums.append(f"select '{t}' as table_name,count(*)::int as count,md5(coalesce(jsonb_agg(to_jsonb(x) order by {key})::text,'[]')) as digest from freelance_crm.{t} x")
    actual = json.loads(psql("set timezone='UTC'; select jsonb_agg(to_jsonb(s)) from (" + ' union all '.join(sums) + ') s;'))
    expected = {x['table_name']: x for x in manifest['tables']}
    matches = all(expected[x['table_name']] == x for x in actual)
    for row in actual:
        print(f"{row['table_name']}: {row['count']} rows, {'PASS' if expected[row['table_name']] == row else 'FAIL'}")
    if not matches:
        raise SystemExit('Snapshot fingerprint mismatch. Preserve the source and inspect the local import.')
    print('All ten table fingerprints match the source export.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify-only', action='store_true')
    args = parser.parse_args()
    snapshot = ROOT / '.local' / 'snapshot'
    manifest = json.loads((snapshot / 'manifest.json').read_text())
    # The exact dedicated container is required. No connection URL is accepted.
    port = subprocess.run(['docker', 'port', CONTAINER, '5432/tcp'], check=True, text=True, capture_output=True).stdout
    if ':55422' not in port:
        raise SystemExit('Refusing to use a container without the expected CRM local port.')
    if not args.verify_only:
        statements = ["BEGIN;", "SET LOCAL timezone='UTC';"]
        for table in TABLES:
            data = (snapshot / (table + '.json')).read_text()
            rows = json.loads(data)
            if len(rows) != next(x['count'] for x in manifest['tables'] if x['table_name'] == table):
                raise SystemExit('Snapshot count mismatch for ' + table)
            tag = '$crm_' + uuid.uuid4().hex + '$'
            if tag in data:
                raise SystemExit('Unexpected snapshot delimiter collision.')
            statements.append(f"DO $check$ BEGIN IF EXISTS (SELECT 1 FROM freelance_crm.{table}) THEN RAISE EXCEPTION 'Import target is not empty: {table}'; END IF; END $check$;")
            statements.append(f'INSERT INTO freelance_crm.{table} SELECT * FROM jsonb_populate_recordset(NULL::freelance_crm.{table}, {tag}{data}{tag}::jsonb);')
        statements.append('COMMIT;')
        try:
            psql('\n'.join(statements))
        except subprocess.CalledProcessError:
            raise SystemExit('Local import failed and rolled back. Inspect schema and target without printing private records.')
    verify(manifest)


if __name__ == '__main__':
    main()
