import type { Sql } from "npm:postgres@3.4.8";
import {
  NON_HUMAN,
  contactsSql,
  detailSql,
} from "./acquisitionQueries.ts";
import { readRecord } from "./readRecord.ts";
export async function leadDossier(tx: Sql, id: string) {
  const row = await readRecord(tx, "leads", id);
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
