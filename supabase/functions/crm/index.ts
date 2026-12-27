import postgres from "npm:postgres@3.4.8";
import {
  NON_HUMAN,
  settingsSql,
  windowSql,
  queueSql,
  pipelineSql,
  countSql,
  channelsSql,
  weeklySql,
  contactsSql,
  detailSql,
} from "./acquisition-queries.ts";
import { CLOSED } from "./acquisition-statuses.ts";

const dbUrl = Deno.env.get("SUPABASE_DB_URL") ?? "";
const ownerId = Deno.env.get("CRM_OWNER_ID") ?? "";
const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const authKey =
  Deno.env.get("SUPABASE_ANON_KEY") ??
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
  "";
// The hosted application is explicitly bound to the independent CRM project.
const hostedRef = "ufwbalwhmixefgtdijzp";
const hostedUrl = `https://${hostedRef}.supabase.co`;
const hosted = supabaseUrl === hostedUrl;
const origins = new Set(["http://127.0.0.1:5173", "http://localhost:5173"]);
if (hosted) {
  origins.add("https://crm.khaldoun.site");
  origins.add("https://crm-khaldounalhalabis-projects.vercel.app");
}
const allowedDatabase = (() => {
  try {
    const url = new URL(dbUrl);
    const host = url.hostname;
    if (hosted) {
      const direct =
        host === `db.${hostedRef}.supabase.co` &&
        (!url.port || url.port === "5432");
      const pooler =
        host.endsWith(".pooler.supabase.com") &&
        decodeURIComponent(url.username) === `postgres.${hostedRef}` &&
        ["5432", "6543"].includes(url.port);
      return (direct || pooler) && url.pathname === "/postgres";
    }
    return (
      host === "supabase_db_freelance-crm-local" ||
      host === "db" ||
      (["localhost", "127.0.0.1", "host.docker.internal"].includes(host) &&
        url.port === "55422")
    );
  } catch {
    return false;
  }
})();
const sql = allowedDatabase
  ? postgres(dbUrl, {
      max: 3,
      prepare: false,
      idle_timeout: 15,
      ...(hosted ? { ssl: "require" as const } : {}),
    })
  : null;

const tables = {
  leads: {
    key: "id",
    columns: [
      "id",
      "company_id",
      "title",
      "opportunity_key",
      "status",
      "fit_score",
      "demand_type",
      "next_action",
      "updated_at",
    ],
    order: "updated_at",
    writable: [
      "company_id",
      "title",
      "opportunity_key",
      "status",
      "fit_score",
      "fit_reason",
      "recommended_service",
      "demand_type",
      "evidence_url",
      "evidence_date",
      "eligibility_notes",
      "first_contact_draft",
      "handover_summary",
      "next_action",
    ],
  },
  companies: {
    key: "id",
    columns: ["id", "name", "domain", "website", "market", "created_at"],
    order: "created_at",
    writable: ["name", "domain", "website", "market"],
  },
  contacts: {
    key: "id",
    columns: [
      "id",
      "company_id",
      "name",
      "email",
      "job_title",
      "apollo_id",
      "source_url",
      "verification_status",
      "created_at",
    ],
    order: "created_at",
    writable: [
      "company_id",
      "name",
      "email",
      "job_title",
      "apollo_id",
      "source_url",
      "verification_status",
    ],
  },
  messages: {
    key: "id",
    columns: [
      "id",
      "lead_id",
      "direction",
      "sender",
      "recipient",
      "subject",
      "summary",
      "classification",
      "occurred_at",
    ],
    order: "occurred_at",
    writable: [],
  },
  follow_ups: {
    key: "id",
    columns: [
      "id",
      "lead_id",
      "step",
      "state",
      "due_at",
      "sent_message_id",
      "created_at",
    ],
    order: "due_at",
    writable: ["state"],
  },
  lead_notes: {
    key: "id",
    columns: ["id", "lead_id", "note_type", "content", "created_at"],
    order: "created_at",
    writable: ["lead_id", "note_type", "content", "source_url"],
  },
  activities: {
    key: "id",
    columns: ["id", "lead_id", "event_type", "details", "occurred_at"],
    order: "occurred_at",
    writable: [],
  },
  automation_runs: {
    key: "id",
    columns: [
      "id",
      "task_name",
      "status",
      "started_at",
      "finished_at",
      "details",
    ],
    order: "started_at",
    writable: [],
  },
  suppression_list: {
    key: "email",
    columns: ["email", "reason", "source_message_id", "created_at"],
    order: "created_at",
    writable: ["email", "reason", "source_message_id"],
  },
  settings: {
    key: "key",
    columns: ["key", "value", "updated_at"],
    order: "key",
    writable: [],
  },
} as const;

type Table = keyof typeof tables;
const tableNames = Object.keys(tables);
const terminal = [...CLOSED];
const pauseStatuses = [
  "on_hold",
  "interested",
  "meeting",
  "proposal",
  "negotiation",
];
const statuses = [
  "discovered",
  "qualified",
  "approved",
  "awaiting_reply",
  "interested",
  "meeting",
  "proposal",
  "negotiation",
  "on_hold",
  ...terminal,
];
class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const reject = (message: string): never => {
  throw new RequestError(400, message);
};
const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    reject("A record is required.");
  return value as Record<string, unknown>;
};
function valuesFor(table: Table, raw: unknown, id: string | null) {
  const input = record(raw);
  const values: Record<string, string | number | null> = {};
  const allowed: readonly string[] = tables[table].writable;
  if (!allowed.length) reject("This resource is read-only.");
  for (const [k, v] of Object.entries(input)) {
    if (!allowed.includes(k)) reject("Field is not editable: " + k);
    if (v !== null && typeof v !== "string" && typeof v !== "number")
      reject("Invalid field: " + k);
    values[k] = typeof v === "string" ? v.trim() || null : (v as number | null);
  }
  for (const field of ["email", "domain"])
    if (typeof values[field] === "string")
      values[field] = values[field].toLowerCase();
  if (
    typeof values.domain === "string" &&
    !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(values.domain)
  )
    reject("Enter a normalized company domain.");
  if (
    typeof values.email === "string" &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
  )
    reject("Enter a valid email address.");
  if ("fit_score" in values && values.fit_score !== null) {
    const n = Number(values.fit_score);
    if (!Number.isInteger(n) || n < 0 || n > 100)
      reject("Fit score must be an integer from 0 to 100.");
    values.fit_score = n;
  }
  if (!id) {
    const required: Partial<Record<Table, string[]>> = {
      leads: ["company_id", "title", "opportunity_key"],
      companies: ["name", "domain"],
      contacts: ["company_id"],
      lead_notes: ["lead_id", "note_type", "content"],
      suppression_list: ["email", "reason"],
    };
    for (const f of required[table] ?? [])
      if (!values[f]) reject("Required field: " + f);
    if (table === "contacts" && !values.email && !values.apollo_id)
      reject("A contact requires an email or an Apollo ID.");
    if (table === "leads") values.status = "discovered";
  }
  if (
    table === "leads" &&
    values.status &&
    !statuses.includes(String(values.status))
  )
    reject("Invalid lead status.");
  if (
    table === "follow_ups" &&
    (!id || !["paused", "cancelled"].includes(String(values.state)))
  )
    reject(
      "You can pause or cancel an existing follow-up. Review eligibility in the acquisition workflow before proposing or approving a send.",
    );
  if (id && ["lead_notes", "suppression_list"].includes(table))
    reject("This history is append-only.");
  if (!Object.keys(values).length) reject("No editable values supplied.");
  return values;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origins.has(origin) ? origin : "",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });
  if (origin && !origins.has(origin))
    return json({ error: "Origin is not allowed." }, 403);
  if (req.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (!sql || !ownerId || !supabaseUrl || !authKey)
    return json(
      {
        error:
          "CRM configuration is incomplete or does not match the authorized database.",
      },
      503,
    );
  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer "))
    return json({ error: "Authentication required." }, 401);
  try {
    const auth = await fetch(supabaseUrl + "/auth/v1/user", {
      headers: { authorization, apikey: authKey },
    });
    if (!auth.ok) return json({ error: "Invalid session." }, 401);
    const user = await auth.json();
    if (user.id !== ownerId || user.is_anonymous)
      return json({ error: "CRM owner access required." }, 403);
    const body = record(await req.json());
    const action = String(body.action ?? "");
    const result = await sql.begin(async (tx) => {
      await tx`SET LOCAL ROLE crm_edge_api`;
      if (action === "overview") {
        const [settings] = await tx.unsafe(settingsSql);
        const [window] = await tx.unsafe(windowSql, [
          settings.timezone,
          new Date(),
          0,
        ]);
        const queue = await tx.unsafe(queueSql, [NON_HUMAN, window.tomorrow]);
        const metrics = await tx.unsafe(weeklySql, [
          window.starts,
          window.ends,
          [],
        ]);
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
            due_followups: queue.filter((row) => row.follow_state != null)
              .length,
          },
          pipeline,
          recent,
          runs,
          queue,
          metrics,
          zone: settings.timezone,
        };
      }
      const table = String(body.table ?? "") as Table;
      if (!tableNames.includes(table)) reject("Unknown CRM resource.");
      const cfg = tables[table];
      const relation = tx("freelance_crm." + table);
      const id = typeof body.id === "string" ? body.id : null;
      if (action === "list") {
        const search =
          typeof body.search === "string"
            ? body.search.trim().slice(0, 200)
            : "";
        const offset = Math.max(
          0,
          Math.min(100000, Math.floor(Number(body.offset) || 0)),
        );
        if (table === "leads") {
          const scope = ["all", "active", "closed"].includes(String(body.scope))
            ? String(body.scope)
            : "all";
          const status = statuses.includes(String(body.status))
            ? String(body.status)
            : "";
          const channel =
            typeof body.channel === "string" ? body.channel.slice(0, 100) : "";
          const args = [scope, CLOSED, status, channel, search];
          const [total] = await tx.unsafe(countSql, args);
          const rows = await tx.unsafe(pipelineSql, [
            ...args,
            50,
            offset,
            NON_HUMAN,
          ]);
          const channels = await tx.unsafe(channelsSql);
          return {
            rows,
            total: total.total,
            channels: channels.map((r) => r.channel),
          };
        }
        const filter = search
          ? "%" + search.replaceAll("%", "\\%").replaceAll("_", "\\_") + "%"
          : "%";
        const where = search
          ? tx`where to_jsonb(t)::text ilike ${filter}`
          : tx``;
        const [total] =
          await tx`select count(*)::int as count from ${relation} t ${where}`;
        const rows =
          await tx`select ${tx([...cfg.columns])} from ${relation} t ${where} order by ${tx(cfg.order)} desc, ${tx(cfg.key)} limit 50 offset ${offset}`;
        return { rows, total: total.count };
      }
      if (action === "get") {
        if (!id) reject("Record identifier required.");
        const [row] =
          await tx`select * from ${relation} where ${tx(cfg.key)}::text=${id}`;
        if (!row) throw new RequestError(404, "Record not found.");
        if (table !== "leads") return { row };
        const [company] =
          await tx`select * from freelance_crm.companies where id=${row.company_id}`;
        const contacts = await tx.unsafe(contactsSql, [id]);
        const [dossier] = await tx.unsafe(detailSql, [NON_HUMAN, id]);
        const notes =
          await tx`select * from freelance_crm.lead_notes where lead_id=${id} order by created_at desc`;
        const messages =
          await tx`select * from freelance_crm.messages where lead_id=${id} order by occurred_at desc`;
        const followups =
          await tx`select * from freelance_crm.follow_ups where lead_id=${id} order by step`;
        const activities =
          await tx`select * from freelance_crm.activities where lead_id=${id} order by occurred_at desc`;
        return {
          row: {
            ...row,
            recipient_state: dossier?.recipient_state,
            discovery_channel: dossier?.discovery_channel,
            outreach_channel: dossier?.outreach_channel,
          },
          company,
          contacts,
          notes,
          messages,
          followups,
          activities,
        };
      }
      if (action === "save") {
        const values = valuesFor(table, body.values, id);
        let old: Record<string, unknown> | undefined;
        if (
          table === "leads" &&
          id &&
          ["qualified", "approved"].includes(String(values.status))
        ) {
          if (hosted) {
            await tx`select key from freelance_crm.settings where key='daily_shortlist_limit' for update`;
          } else {
            // Legacy isolated local rehearsal has no concurrent scheduled writers.
            await tx`lock table freelance_crm.leads in share row exclusive mode`;
          }
        }
        if (id) {
          [old] =
            await tx`select * from ${relation} where ${tx(cfg.key)}::text=${id} for update`;
          if (!old) throw new RequestError(404, "Record not found.");
        }
        if (table === "leads" && id) {
          if (
            terminal.includes(String(old?.status) as (typeof CLOSED)[number]) &&
            values.status &&
            values.status !== old?.status
          )
            reject(
              "Preserve terminal lead outcomes; record a correction in the acquisition workflow.",
            );
          if (
            typeof values.status === "string" &&
            ["qualified", "approved"].includes(values.status) &&
            old?.status === "discovered"
          ) {
            const [limit] =
              await tx`select value from freelance_crm.settings where key='daily_shortlist_limit'`;
            const [zone] = await tx.unsafe(settingsSql);
            const [admitted] =
              await tx`select count(*)::int as count from freelance_crm.leads where created_at >= (date_trunc('day',now() at time zone ${zone.timezone}) at time zone ${zone.timezone}) and status <> 'discovered'`;
            if (
              !Number.isInteger(Number(limit?.value)) ||
              admitted.count >= Number(limit?.value)
            )
              reject(
                "The shared daily shortlist limit has been reached or is unavailable.",
              );
          }
          if (
            values.status === "awaiting_reply" &&
            old?.status !== "awaiting_reply"
          ) {
            const [sent] =
              await tx`select id from freelance_crm.messages where lead_id=${id} and direction='outbound' limit 1`;
            if (!sent)
              reject(
                "Record verified outreach before marking a lead as awaiting a reply.",
              );
          }
          if (
            ["unsubscribed", "bounced"].includes(String(values.status)) &&
            old?.status !== values.status
          )
            reject(
              "Record the explicit suppression in the acquisition workflow before changing this outcome.",
            );
          values.updated_at = new Date().toISOString();
          values.context_updated_at = values.updated_at;
        }
        if (
          table === "follow_ups" &&
          ["sent", "cancelled"].includes(String(old?.state))
        )
          reject("Sent follow-up history cannot be changed.");
        const [row] = id
          ? await tx`update ${relation} set ${tx(values)} where ${tx(cfg.key)}::text=${id} returning *`
          : await tx`insert into ${relation} ${tx(values)} returning *`;
        if (
          table === "leads" &&
          terminal.includes(String(row.status) as (typeof CLOSED)[number])
        )
          await tx`update freelance_crm.follow_ups set state='cancelled' where lead_id=${row.id} and state in ('proposed','approved','paused')`;
        if (table === "leads" && pauseStatuses.includes(String(row.status)))
          await tx`update freelance_crm.follow_ups set state='paused' where lead_id=${row.id} and state in ('proposed','approved')`;
        if (table === "suppression_list")
          await tx`update freelance_crm.follow_ups f set state='cancelled' where state in ('proposed','approved','paused') and exists (select 1 from freelance_crm.messages m where m.lead_id=f.lead_id and (lower(m.recipient)=${row.email} or lower(m.sender)=${row.email}))`;
        const leadId =
          table === "leads"
            ? row.id
            : table === "lead_notes" || table === "follow_ups"
              ? row.lead_id
              : null;
        await tx`insert into freelance_crm.activities (lead_id,event_type,details) values (${leadId},'crm_owner_edit',${tx.json({ resource: table, record_id: row[cfg.key], operation: id ? "updated" : "created", fields: Object.keys(values), owner_id: user.id })})`;
        return { row };
      }
      reject("Unknown action.");
    });
    return json(result);
  } catch (e) {
    if (e instanceof RequestError) return json({ error: e.message }, e.status);
    const code = (e as { code?: string }).code;
    if (code === "23505")
      return json(
        { error: "A record with the same unique key already exists." },
        409,
      );
    if (
      code === "23503" ||
      code === "23514" ||
      code === "23502" ||
      code === "22P02"
    )
      return json(
        { error: "The record violates the existing CRM data contract." },
        400,
      );
    return json(
      {
        error:
          "CRM operation failed. Confirm the configured database and migration are ready.",
      },
      500,
    );
  }
});
