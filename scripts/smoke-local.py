#!/usr/bin/env python3
"""Exercise the local CRM API using disposable records and restore snapshot fidelity."""
import json
import pathlib
import re
import shlex
import subprocess
import urllib.error
import urllib.request
import uuid

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:55421'
CONTAINER = 'supabase_db_freelance-crm-local'
CLI = '/home/linuxbrew/.linuxbrew/bin/supabase'


def http(path, public, body=None, token=None, method='POST'):
    headers = {'apikey': public, 'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status, json.loads(resp.read() or '{}')
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read() or '{}')


def expect(result, expected, message):
    status, payload = result
    if status != expected:
        raise AssertionError(f'{message}: expected HTTP {expected}, got {status}: {payload.get("error", "request failed")}')
    print('PASS:', message)
    return payload


def admin_key():
    output = subprocess.run([CLI,'status','-o','env','--override-name','auth.service_role_key=CRM_ADMIN','--override-name','auth.secret_key=CRM_SECRET'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    env={}
    for line in output.splitlines():
        if '=' in line:
            key,value=line.removeprefix('export ').split('=',1)
            parts=shlex.split(value)
            if parts: env[key.strip()]=parts[0]
    return env.get('CRM_ADMIN') or env.get('SERVICE_ROLE_KEY') or env.get('CRM_SECRET') or env.get('SECRET_KEY')


def clean(ids, suppression_email=None):
    if not ids:
        return
    safe_ids = ','.join("'" + str(uuid.UUID(x)) + "'" for x in ids.values())
    statements=['BEGIN;']
    if suppression_email:
        if not re.fullmatch(r'test@smoke-[a-f0-9]{12}\.example', suppression_email): raise AssertionError('Refusing to delete a non-synthetic suppression entry')
        statements.append(f"delete from freelance_crm.activities where details->>'record_id'='{suppression_email}';")
        statements.append(f"delete from freelance_crm.suppression_list where email='{suppression_email}';")
    statements.append(f"delete from freelance_crm.activities where details->>'record_id' in ({safe_ids}) or lead_id::text in ({safe_ids});")
    for key in ('followup1','followup2'):
        if key in ids: statements.append(f"delete from freelance_crm.follow_ups where id='{ids[key]}';")
    if 'message' in ids: statements.append(f"delete from freelance_crm.messages where id='{ids['message']}';")
    if 'note' in ids: statements.append(f"delete from freelance_crm.lead_notes where id='{ids['note']}';")
    if 'lead' in ids: statements.append(f"delete from freelance_crm.leads where id='{ids['lead']}';")
    if 'contact' in ids: statements.append(f"delete from freelance_crm.contacts where id='{ids['contact']}';")
    if 'company' in ids: statements.append(f"delete from freelance_crm.companies where id='{ids['company']}';")
    statements.append('COMMIT;')
    subprocess.run(['docker','exec','-i',CONTAINER,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],input='\n'.join(statements),text=True,check=True,capture_output=True)


def main():
    env=dict(line.split('=',1) for line in (ROOT/'frontend'/'.env.development.local').read_text().splitlines() if '=' in line)
    if env.get('VITE_SUPABASE_URL') != BASE: raise SystemExit('Refusing to test nonlocal API.')
    public=env['VITE_SUPABASE_PUBLISHABLE_KEY']
    owner=json.loads((ROOT/'.local'/'owner-login.json').read_text())
    login=expect(http('/auth/v1/token?grant_type=password',public,{'email':owner['email'],'password':owner['password']}),200,'Independent owner login')
    token=login['access_token']
    endpoint='/functions/v1/crm'
    call=lambda body: http(endpoint,public,body,token)
    expect(http(endpoint,public,{'action':'overview'}),401,'Anonymous CRM API denied')
    before=expect(call({'action':'overview'}),200,'Owner overview with migrated CRM records')
    rows=expect(call({'action':'list','table':'leads','scope':'all','offset':0}),200,'Lead pipeline list')
    if rows['total'] != before['counts']['leads']: raise AssertionError('Pipeline total differs from overview')
    if rows['rows']:
        expect(call({'action':'get','table':'leads','id':rows['rows'][0]['id']}),200,'Full lead dossier')
    admin=admin_key()
    suffix=uuid.uuid4().hex[:12]
    test_account=None
    ids={}
    suppression_email=None
    try:
        if not admin: raise AssertionError('Local Auth admin key unavailable for non-owner test')
        password=uuid.uuid4().hex+uuid.uuid4().hex
        test_account=expect(http('/auth/v1/admin/users',admin,{'email':f'nonowner-{suffix}@crm.example','password':password,'email_confirm':True},admin),200,'Create disposable local non-owner')
        other=expect(http('/auth/v1/token?grant_type=password',public,{'email':test_account['email'],'password':password}),200,'Disposable non-owner login')
        expect(http(endpoint,public,{'action':'overview'},other['access_token']),403,'Non-owner CRM API denied')
        company={'name':'Local migration smoke '+suffix,'domain':f'smoke-{suffix}.example','market':'Synthetic local test'}
        ids['company']=expect(call({'action':'save','table':'companies','values':company}),200,'Create a disposable company')['row']['id']
        expect(call({'action':'save','table':'companies','values':company}),409,'Reject duplicate company domain')
        ids['contact']=expect(call({'action':'save','table':'contacts','values':{'company_id':ids['company'],'email':f'test@smoke-{suffix}.example','name':'Local test'}}),200,'Create contact')['row']['id']
        ids['lead']=expect(call({'action':'save','table':'leads','values':{'company_id':ids['company'],'title':'Synthetic migration smoke','opportunity_key':'smoke-'+suffix}}),200,'Create lead')['row']['id']
        expect(call({'action':'save','table':'leads','id':ids['lead'],'values':{'status':'qualified','fit_score':85}}),200,'Qualify a lead within the local shared limit')
        expect(call({'action':'save','table':'leads','id':ids['lead'],'values':{'status':'awaiting_reply'}}),400,'Reject unverified outreach status')
        ids.update({key:str(uuid.uuid4()) for key in ('message','followup1','followup2')})
        synthetic_email=f'test@smoke-{suffix}.example'
        fixture_sql=f"""
        begin;
        insert into freelance_crm.messages (id,lead_id,contact_id,gmail_message_id,gmail_thread_id,direction,sender,recipient,classification,subject,occurred_at) values ('{ids['message']}','{ids['lead']}','{ids['contact']}','synthetic-{suffix}','synthetic-{suffix}','outbound','owner@crm.example','{synthetic_email}','initial_outreach','LOCAL SYNTHETIC TEST ONLY',now());
        insert into freelance_crm.follow_ups(id,lead_id,step,due_at,state) values ('{ids['followup1']}','{ids['lead']}',1,now()+interval '7 days','proposed'),('{ids['followup2']}','{ids['lead']}',2,now()+interval '14 days','proposed');
        commit;
        """
        subprocess.run(['docker','exec','-i',CONTAINER,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],input=fixture_sql,text=True,check=True,capture_output=True)
        expect(call({'action':'save','table':'follow_ups','id':ids['followup1'],'values':{'state':'paused'}}),200,'Pause a proposed follow-up')
        suppression_email=synthetic_email
        expect(call({'action':'save','table':'suppression_list','values':{'email':synthetic_email,'reason':'Synthetic local smoke test'}}),200,'Add a suppression record')
        for followup_id in (ids['followup1'],ids['followup2']):
            followup=expect(call({'action':'get','table':'follow_ups','id':followup_id}),200,'Read back suppression reconciliation')
            if followup['row']['state']!='cancelled': raise AssertionError('Suppression did not cancel pending follow-up')
        expect(call({'action':'save','table':'leads','id':ids['lead'],'values':{'status':'on_hold','next_action':'Local smoke test'}}),200,'Update lead and next action')
        ids['note']=expect(call({'action':'save','table':'lead_notes','values':{'lead_id':ids['lead'],'note_type':'conversation','content':'Synthetic local test note'}}),200,'Append lead note')['row']['id']
        dossier=expect(call({'action':'get','table':'leads','id':ids['lead']}),200,'Read back saved lead and history')
        if dossier['row']['status']!='on_hold' or not dossier['notes'] or not dossier['activities']: raise AssertionError('Saved dossier or audit history missing')
        expect(call({'action':'save','table':'automation_runs','values':{'status':'running'}}),400,'Automation monitoring is read-only')
    finally:
        clean(ids,suppression_email)
        if test_account and test_account.get('id'):
            http('/auth/v1/admin/users/'+test_account['id'],admin,None,admin,'DELETE')
    subprocess.run(['python3',str(ROOT/'scripts'/'restore-snapshot.py'),'--verify-only'],check=True)
    print('Local API smoke checks passed and disposable CRM records were removed.')


if __name__ == '__main__':
    main()
