#!/usr/bin/env python3
"""Generate CRM types from the independent local Supabase stack."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
CLI = shutil.which('supabase') or '/home/linuxbrew/.linuxbrew/bin/supabase'
OUTPUT = ROOT / 'supabase' / 'functions' / '_shared' / 'database.types.ts'


def main():
    status = json.loads(subprocess.run([CLI, 'status', '--workdir', str(ROOT), '-o', 'json'], check=True, capture_output=True, text=True).stdout)
    if status.get('API_URL') not in ('http://127.0.0.1:55421', 'http://localhost:55421'):
        raise ValueError('Refusing to generate types from an unexpected database target.')
    with tempfile.TemporaryDirectory(prefix='crm-typegen-') as temp:
        result = Path(temp) / 'database.types.ts'
        with result.open('w') as stream:
            subprocess.run([CLI, 'gen', 'types', 'typescript', '--schema', 'freelance_crm', '--workdir', str(ROOT)], check=True, stdout=stream)
        subprocess.run([str(ROOT / 'frontend' / 'node_modules' / '.bin' / 'prettier'), '--write', str(result)], check=True)
        if 'export type Database' not in result.read_text():
            raise ValueError('Unexpected type generator output.')
        shutil.copyfile(result, OUTPUT)
    print('Generated local CRM database types.')


if __name__ == '__main__':
    main()
