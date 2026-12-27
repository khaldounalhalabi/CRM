#!/usr/bin/env python3
"""Apply only the reviewed CRM Data API and Auth configuration during the owner release."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

PROJECT = 'ufwbalwhmixefgtdijzp'
ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / 'supabase' / 'hosted-release.json'


def approved_config():
    raw = CONFIG.read_bytes()
    if hashlib.sha256(raw).hexdigest() != os.environ.get('APPROVED_CONFIG'):
        raise ValueError('CRM_APPROVED_CONFIG does not match the reviewed hosted-release.json digest.')
    config = json.loads(raw)
    if set(config) != {'project_id', 'api', 'auth'} or set(config['api']) != {'schemas'}:
        raise ValueError('Unexpected hosted configuration scope.')
    if config['api']['schemas'] != ['public', 'graphql_public', 'freelance_crm']:
        raise ValueError('Unexpected API exposure.')
    auth = config['auth']
    if set(auth) != {'site_url', 'additional_redirect_urls', 'enable_signup', 'enable_anonymous_sign_ins', 'email'} or auth['email'] != {'double_confirm_changes': True}:
        raise ValueError('Unexpected hosted Auth configuration scope.')
    if auth['enable_signup'] is not False or auth['enable_anonymous_sign_ins'] is not False:
        raise ValueError('CRM is a single-user workspace; signups and anonymous sign-ins must be disabled.')
    return raw, auth


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    raw, auth = approved_config()
    if not args.apply:
        print('Reviewed hosted CRM configuration digest verified.')
        return
    with tempfile.TemporaryDirectory(prefix='crm-hosted-config-') as temp:
        staged = Path(temp) / 'supabase'
        staged.mkdir()
        (staged / 'config.jsonc').write_bytes(raw)
        context = [f'--remote={PROJECT}', '--workdir', temp]
        subprocess.run(['supabase', 'config', 'diff', *context], check=True)
        subprocess.run(['supabase', 'config', 'push', *context, '--yes'], check=True)
        subprocess.run(['supabase', 'config', 'diff', *context, '--exit-code'], check=True)
        origins = sorted({url for url in auth['additional_redirect_urls'] if url.count('/') == 2})
        subprocess.run(['supabase', 'secrets', 'set', *context, '--yes', f'CRM_EXPECTED_PROJECT_REF={PROJECT}', f'CRM_ALLOWED_ORIGINS={",".join(origins)}'], check=True)
        print('Reviewed Data API, Auth redirects, and Edge runtime configuration verified.')


if __name__ == '__main__':
    main()
