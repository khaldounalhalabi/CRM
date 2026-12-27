import type { Sql } from "npm:postgres@3.4.8";
import { CLOSED } from "./acquisitionStatuses.ts";
import { settingsSql } from "./acquisitionQueries.ts";
import { config } from "./config.ts";
import { valuesFor } from "./valuesFor.ts";
import { reject } from "./reject.ts";
import { RequestError } from "./RequestError.ts";
import { auditContext } from "./auditContext.ts";
const terminal = [...CLOSED];
const pauseStatuses = [
  "on_hold",
  "interested",
  "meeting",
  "proposal",
  "negotiation",
];
export async function updateLead(
  tx: Sql,
  id: string,
  raw: unknown,
  actor: string,
) {
  const values = valuesFor("leads", raw, id);
  if (["qualified", "approved"].includes(String(values.status))) {
    if (config.database?.hosted) {
      await tx`select key from freelance_crm.settings where key='daily_shortlist_limit' for update`;
    } else {
      // Legacy isolated local rehearsal has no concurrent scheduled writers.
      await tx`lock table freelance_crm.leads in share row exclusive mode`;
    }
  }
  const [old] =
    await tx`select * from freelance_crm.leads where id::text=${id} for update`;
  if (!old) throw new RequestError(404, "Record not found.");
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
  if (values.status === "awaiting_reply" && old?.status !== "awaiting_reply") {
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
  await auditContext(tx, "leads", actor);
  const [row] =
    await tx`update freelance_crm.leads set ${tx(values)} where id::text=${id} returning *`;
  if (terminal.includes(String(row.status) as (typeof CLOSED)[number]))
    await tx`update freelance_crm.follow_ups set state='cancelled' where lead_id=${row.id} and state in ('proposed','approved','paused')`;
  if (pauseStatuses.includes(String(row.status)))
    await tx`update freelance_crm.follow_ups set state='paused' where lead_id=${row.id} and state in ('proposed','approved')`;
  return { row };
}
