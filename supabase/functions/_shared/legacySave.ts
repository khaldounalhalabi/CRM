import type { Sql } from "npm:postgres@3.4.8";
import { valuesFor } from "./valuesFor.ts";
import { tables } from "./tables.ts";
import type { Table } from "./Table.ts";
import { RequestError } from "./RequestError.ts";
import { auditContext } from "./auditContext.ts";
export async function legacySave(
  tx: Sql,
  table: Table,
  id: string | null,
  raw: unknown,
  actor: string,
) {
  const values = valuesFor(table, raw, id);
  const cfg = tables[table];
  const relation = tx("freelance_crm." + table);
  await auditContext(tx, table, actor);
  const [row] = id
    ? await tx`update ${relation} set ${tx(values)} where ${tx(cfg.key)}::text=${id} returning *`
    : await tx`insert into ${relation} ${tx(values)} returning *`;
  if (!row) throw new RequestError(404, "Record not found.");
  return { row };
}
