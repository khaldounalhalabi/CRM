import type { Sql } from "npm:postgres@3.4.8";
import { valuesFor } from "./valuesFor.ts";
import { reject } from "./reject.ts";
import { RequestError } from "./RequestError.ts";
import { auditContext } from "./auditContext.ts";
export async function changeFollowUp(
  tx: Sql,
  id: string,
  raw: unknown,
  actor: string,
) {
  const values = valuesFor("follow_ups", raw, id);
  const [old] =
    await tx`select state from freelance_crm.follow_ups where id::text=${id} for update`;
  if (!old) throw new RequestError(404, "Record not found.");
  if (["sent", "cancelled"].includes(String(old.state)))
    reject("Sent follow-up history cannot be changed.");
  await auditContext(tx, "follow_ups", actor);
  const [row] =
    await tx`update freelance_crm.follow_ups set ${tx(values)} where id::text=${id} returning *`;
  return { row };
}
