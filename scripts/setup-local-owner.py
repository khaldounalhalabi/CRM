#!/usr/bin/env python3
"""Provision an independent local Supabase Auth owner and configure the frontend."""
import json
import pathlib
import secrets
import shlex
import subprocess
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
LOCAL_API = 'http://127.0.0.1:55421'
EMAIL = 'owner@crm.example'
CLI = '/home/linuxbrew/.linuxbrew/bin/supabase'


def private_write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    path.chmod(0o600)


def request(path, key, payload, bearer=None):
    req = urllib.request.Request(LOCAL_API + path, data=json.dumps(payload).encode(), headers={'apikey': key, 'Authorization': 'Bearer ' + (bearer or key), 'Content-Type': 'application/json'}, method='POST')
    with urllib.request.urlopen(req, timeout=15) as result:
        return json.load(result)


def main():
    names = {'api.url':'CRM_LOCAL_API_URL','auth.publishable_key':'CRM_LOCAL_PUBLIC_KEY','auth.anon_key':'CRM_LOCAL_LEGACY_ANON_KEY','auth.service_role_key':'CRM_LOCAL_SERVICE_ROLE_KEY','auth.secret_key':'CRM_LOCAL_SECRET_KEY'}
    command = [CLI, 'status', '-o', 'env']
    for key, name in names.items():
        command.extend(['--override-name', key + '=' + name])
    out = subprocess.run(command, cwd=ROOT, check=True, capture_output=True, text=True).stdout
    env = {}
    for line in out.splitlines():
        if '=' not in line:
            continue
        name, value = line.removeprefix('export ').split('=',1)
        parts = shlex.split(value)
        env[name.strip()] = parts[0] if parts else ''
    url = env.get('CRM_LOCAL_API_URL') or env.get('API_URL')
    if url not in (LOCAL_API, 'http://localhost:55421'):
        raise SystemExit('Refusing to configure a nonlocal Supabase endpoint.')
    public = env.get('CRM_LOCAL_PUBLIC_KEY') or env.get('PUBLISHABLE_KEY') or env.get('CRM_LOCAL_LEGACY_ANON_KEY') or env.get('ANON_KEY')
    admin = env.get('CRM_LOCAL_SERVICE_ROLE_KEY') or env.get('SERVICE_ROLE_KEY') or env.get('CRM_LOCAL_SECRET_KEY') or env.get('SECRET_KEY')
    if not public or not admin:
        raise SystemExit('Local Auth keys are unavailable from CLI status.')
    credentials = ROOT / '.local' / 'owner-login.json'
    if credentials.exists():
        account = json.loads(credentials.read_text())
    else:
        password = secrets.token_urlsafe(24)
        try:
            result = request('/auth/v1/admin/users', admin, {'email':EMAIL,'password':password,'email_confirm':True})
        except urllib.error.HTTPError as error:
            raise SystemExit(f'Local owner creation failed (HTTP {error.code}). Inspect local Auth configuration.')
        account = {'email':EMAIL,'password':password,'id':result['id']}
        private_write(credentials,json.dumps(account,indent=2)+'\n')
    try:
        session = request('/auth/v1/token?grant_type=password',public,{'email':account['email'],'password':account['password']})
    except urllib.error.HTTPError as error:
        raise SystemExit(f'Local owner login verification failed (HTTP {error.code}).')
    if session['user']['id'] != account['id']:
        raise SystemExit('Local owner identity differs from saved credentials.')
    private_write(ROOT / 'frontend' / '.env.development.local', f'VITE_SUPABASE_URL={LOCAL_API}\nVITE_SUPABASE_PUBLISHABLE_KEY={public}\n')
    private_write(ROOT / 'supabase' / 'functions' / '.env', f'CRM_OWNER_ID={account["id"]}\nCRM_ALLOWED_ORIGINS=http://127.0.0.1:5173,http://localhost:5173\nCRM_LOCAL_DB_HOST=supabase_db_freelance-crm-local\nCRM_LOCAL_DB_PORT=55422\n')
    print('Local owner verified. Credentials are in .local/owner-login.json (owner-only permissions).')


if __name__ == '__main__':
    main()
