import type { Sql } from "npm:postgres@3.4.8";
import { valuesFor } from "./valuesFor.ts";
import { auditContext } from "./auditContext.ts";
export async function addSuppression(tx: Sql, raw: unknown, actor: string) {
  const values = valuesFor("suppression_list", raw, null);
  await auditContext(tx, "suppression_list", actor);
  const [row] =
    await tx`insert into freelance_crm.suppression_list ${tx(values)} returning *`;
  await tx`update freelance_crm.follow_ups f set state='cancelled' where state in ('proposed','approved','paused') and exists (select 1 from freelance_crm.messages m where m.lead_id=f.lead_id and (lower(m.recipient)=${row.email} or lower(m.sender)=${row.email}))`;
  return { row };
}
