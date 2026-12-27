#!/usr/bin/env python3
"""Exercise the refactored CRM using a separate synthetic local stack."""
import argparse
import json
from pathlib import Path
import subprocess
import urllib.error
import urllib.request
import uuid


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('credentials', type=Path, help='Protected synthetic owner credentials JSON')
    args = parser.parse_args()
    account = json.loads(args.credentials.read_text())
    base, public = account['url'], account['publishable']
    if base != 'http://127.0.0.1:56421' and base != 'http://localhost:56421':
        raise SystemExit('Refusing to run against anything except the disposable refactor stack.')
    container = 'supabase_db_freelance-crm-refactor-test'

    def sql(statement):
        result = subprocess.run(['docker', 'exec', '-i', container, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'], input=statement, text=True, capture_output=True, check=True)
        return result.stdout.strip()

    def request(path, method='GET', values=None, token=None, key=public):
        headers = {'apikey': key, 'Content-Type': 'application/json', 'Accept-Profile': 'freelance_crm', 'Content-Profile': 'freelance_crm', 'Prefer': 'return=representation'}
        if token:
            headers['Authorization'] = 'Bearer ' + token
        req = urllib.request.Request(base + path, method=method, headers=headers, data=json.dumps(values).encode() if values is not None else None)
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                return response.status, json.loads(response.read() or '{}')
        except urllib.error.HTTPError as error:
            return error.code, json.loads(error.read() or '{}')

    def expect(result, expected, message):
        status, payload = result
        valid = expected if isinstance(expected, tuple) else (expected,)
        if status not in valid:
            reason = payload.get('message', payload.get('error', 'request failed')) if isinstance(payload, dict) else 'unexpected response'
            raise AssertionError(f'{message}: expected {valid}, received {status}: {reason}')
        print('PASS:', message, flush=True)
        return payload

    assert sql("select current_database()") == 'postgres'
    login = expect(request('/auth/v1/token?grant_type=password', 'POST', {'email': account['email'], 'password': account['password']}), 200, 'Synthetic owner sign in')
    token = login['access_token']
    def rest(table, method='GET', values=None, filters=''):
        return request('/rest/v1/' + table + filters, method, values, token)
    def edge(name, values, actor=token):
        return request('/functions/v1/' + name, 'POST', values, actor)

    suffix = uuid.uuid4().hex[:12]
    email = f'test@smoke-{suffix}.example'
    ids = {}
    other = None
    try:
        expect(request('/rest/v1/companies?select=id'), (401, 403), 'Anonymous database access denied')
        expect(edge('crm-overview', {}, None), (401, 403), 'Anonymous Edge access denied')
        company = {'name': ' Synthetic Company ', 'domain': f'SMOKE-{suffix}.EXAMPLE', 'market': ' Test '}
        row = expect(rest('companies', 'POST', company), 201, 'Direct company insertion')[0]
        ids['company'] = row['id']
        assert row['domain'] == f'smoke-{suffix}.example' and row['name'] == 'Synthetic Company' and row['market'] == 'Test'
        expect(rest('companies', 'POST', company), 409, 'Duplicate normalized domain rejected')
        expect(rest('companies', 'PATCH', {'name': 'Updated company'}, f'?id=eq.{row["id"]}'), 200, 'Direct company update')
        expect(rest('companies', 'PATCH', {'domain': 'bad domain'}, f'?id=eq.{row["id"]}'), 400, 'Server validates domain')
        ids['contact'] = expect(rest('contacts', 'POST', {'company_id': ids['company'], 'email': email.upper(), 'name': ' Test Contact '}), 201, 'Direct contact insertion')[0]['id']
        expect(rest('contacts', 'PATCH', {'job_title': ' Engineer '}, f'?id=eq.{ids["contact"]}'), 200, 'Direct contact update')
        row = expect(rest('leads', 'POST', {'company_id': ids['company'], 'title': ' Test Lead ', 'opportunity_key': suffix}), 201, 'Direct discovered lead insertion')[0]
        ids['lead'] = row['id']
        assert row['status'] == 'discovered'
        expect(rest('leads', 'POST', {'company_id': ids['company'], 'title': 'Rejected', 'opportunity_key': suffix+'-invalid', 'status': 'approved'}), (400,403), 'Direct status bypass rejected')
        expect(rest('leads', 'PATCH', {'status': 'won'}, f'?id=eq.{ids["lead"]}'), (400,403), 'Direct critical update rejected')
        ids['note'] = expect(rest('lead_notes', 'POST', {'lead_id': ids['lead'], 'note_type': 'conversation', 'content': ' Test note '}), 201, 'Direct note append')[0]['id']
        expect(rest('lead_notes', 'PATCH', {'content': 'Rejected'}, f'?id=eq.{ids["note"]}'), (400,403), 'Historical notes are append-only')
        expect(rest('activities', 'POST', {'event_type': 'forged'}), (400,403), 'Audit log cannot be forged')
        expect(rest('companies', 'DELETE', filters=f'?id=eq.{ids["company"]}'), (400,403), 'Deletion rejected')
        expect(rest('settings', 'PATCH', {'value': False}, '?key=eq.schema_change_policy'), (400,403), 'Settings protected')
        expected_audits = 6
        assert int(sql(f"select count(*) from freelance_crm.activities where details->>'owner_id'='{account['id']}' and details->>'record_id' in ('{ids['company']}','{ids['contact']}','{ids['lead']}','{ids['note']}')")) == expected_audits
        print('PASS: Direct mutations have exactly one audit entry each', flush=True)
        sql("insert into freelance_crm.settings(key,value) values ('daily_shortlist_limit','100'),('timezone','\"Europe/Paris\"') on conflict (key) do nothing;")
        expect(edge('crm-overview', {}), 200, 'Scoped overview')
        expect(edge('crm-lead-insights', {'action': 'list', 'scope': 'all'}), 200, 'Scoped pipeline')
        expect(edge('crm-search', {'table': 'companies', 'search': suffix}), 200, 'Complex search')
        expect(edge('crm-update-lead', {'id': ids['lead'], 'values': {'status': 'qualified', 'fit_score': 85}}), 200, 'Atomic lead qualification')
        expect(edge('crm-update-lead', {'id': ids['lead'], 'values': {'status': 'awaiting_reply'}}), 400, 'Unverified outreach rejected')
        ids.update({key: str(uuid.uuid4()) for key in ('message', 'followup1', 'followup2', 'run')})
        sql(f"""begin;
          insert into freelance_crm.messages (id,lead_id,contact_id,gmail_message_id,gmail_thread_id,direction,sender,recipient,classification,subject,occurred_at) values ('{ids['message']}','{ids['lead']}','{ids['contact']}','synthetic-{suffix}','synthetic-{suffix}','outbound','owner@example.test','{email}','initial_outreach','SYNTHETIC',now());
          insert into freelance_crm.follow_ups(id,lead_id,step,due_at,state) values ('{ids['followup1']}','{ids['lead']}',1,now()+interval '7 days','proposed'),('{ids['followup2']}','{ids['lead']}',2,now()+interval '14 days','proposed');
          insert into freelance_crm.automation_runs(id,task_name,status) values ('{ids['run']}','Daily Freelance Leads','completed');
          commit;""")
        expect(edge('crm-change-follow-up', {'id': ids['followup1'], 'values': {'state': 'paused'}}), 200, 'Atomic follow-up pause')
        expect(edge('crm-add-suppression', {'values': {'email': email, 'reason': 'Synthetic suppression'}}), 200, 'Atomic suppression')
        assert all(row['state'] == 'cancelled' for row in expect(rest('follow_ups', filters=f'?lead_id=eq.{ids["lead"]}'), 200, 'Read suppressed follow-ups'))
        expect(edge('crm-lead-insights', {'action': 'get', 'id': ids['lead']}), 200, 'Full lead dossier')
        expect(edge('crm', {'action': 'get', 'table': 'leads', 'id': ids['lead']}), 200, 'Legacy compatibility route')
        audits = sql(f"select count(*) from freelance_crm.activities where event_type='crm_owner_edit' and details->>'record_id' in ('{ids['lead']}','{ids['followup1']}','{ids['followup2']}','{email}')")
        assert int(audits) == 4, 'Command audit must include the root mutations exactly once'
        print('PASS: Edge mutations audited exactly once; cascade and ordinary SQL writes preserved', flush=True)
        other = expect(request('/auth/v1/admin/users', 'POST', {'email': f'other-{suffix}@example.test', 'password': suffix+'long-password', 'email_confirm': True}, account['admin'], account['admin']), 200, 'Create disposable authenticated account')
        other_token = expect(request('/auth/v1/token?grant_type=password', 'POST', {'email': other['email'], 'password': suffix+'long-password'}), 200, 'Second authenticated sign-in')['access_token']
        expect(request('/rest/v1/companies?select=id', token=other_token), 200, 'Authenticated-only policy (single-user deployment)')
        expect(edge('crm-overview', {}, other_token), 403, 'Edge owner identity check retained')
        print('All synthetic CRM checks passed.', flush=True)
    finally:
        if ids:
            safe = ','.join("'" + str(uuid.UUID(value)) + "'" for value in ids.values())
            commands = ['BEGIN;', f"delete from freelance_crm.activities where lead_id::text in ({safe}) or details->>'record_id' in ({safe},'{email}');", f"delete from freelance_crm.suppression_list where email='{email}';"]
            for key, table in [('followup1','follow_ups'),('followup2','follow_ups'),('message','messages'),('note','lead_notes'),('lead','leads'),('contact','contacts'),('company','companies'),('run','automation_runs')]:
                if key in ids:
                    commands.append(f"delete from freelance_crm.{table} where id='{uuid.UUID(ids[key])}';")
            commands.append('COMMIT;')
            sql('\n'.join(commands))
        if other:
            request('/auth/v1/admin/users/' + other['id'], 'DELETE', token=account['admin'], key=account['admin'])


if __name__ == '__main__':
    main()
