import type { Sql } from "npm:postgres@3.4.8";
import {
  NON_HUMAN,
  settingsSql,
  windowSql,
  queueSql,
  weeklySql,
} from "./acquisitionQueries.ts";
export async function overview(tx: Sql) {
  const [settings] = await tx.unsafe(settingsSql);
  const [window] = await tx.unsafe(windowSql, [
    settings.timezone,
    new Date(),
    0,
  ]);
  const queue = await tx.unsafe(queueSql, [NON_HUMAN, window.tomorrow]);
  const metrics = await tx.unsafe(weeklySql, [window.starts, window.ends, []]);
  const [counts] =
    await tx`select (select count(*)::int from freelance_crm.leads) leads, (select count(*)::int from freelance_crm.companies) companies, (select count(*)::int from freelance_crm.contacts) contacts, (select count(*)::int from freelance_crm.follow_ups where state in ('proposed','approved') and due_at <= now()) due_followups, (select count(*)::int from freelance_crm.leads where status in ('interested','meeting','proposal','negotiation')) active, (select count(*)::int from freelance_crm.leads where status='won') won`;
  const pipeline =
    await tx`select status, count(*)::int as count from freelance_crm.leads group by status order by count desc, status`;
  const recent =
    await tx`select l.id,l.title,l.status,l.fit_score,l.updated_at,c.name as company from freelance_crm.leads l join freelance_crm.companies c on c.id=l.company_id order by l.updated_at desc limit 8`;
  const runs = await tx`
    with recorded as (
      select case when task_name='daily_lead_discovery' then 'Daily Freelance Leads' else task_name end as task_name,
             status,started_at,finished_at,
             case when details ? 'scheduler_run_id' then 'Scheduler reference recorded' else 'CRM record only' end as evidence
      from freelance_crm.automation_runs
      where task_name in ('Daily Freelance Leads','daily_lead_discovery','Business Automation Prospects','Freelance Client Replies')
        and coalesce(lower(details->>'mode'),'') not like '%manual%'
        and coalesce(lower(details->>'execution_mode'),'') not like '%manual%'
        and coalesce(lower(details->>'run_key'),'') not like '%manual%'
    )
    select distinct on(task_name) task_name,status,started_at,finished_at,evidence
    from recorded order by task_name,started_at desc`;
  return {
    counts: {
      ...counts,
      due_followups: queue.filter((row) => row.follow_state != null).length,
    },
    pipeline,
    recent,
    runs,
    queue,
    metrics,
    zone: settings.timezone,
  };
}
