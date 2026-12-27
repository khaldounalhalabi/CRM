import type { Sql } from "npm:postgres@3.4.8";
import { tables } from "./tables.ts";
import type { Table } from "./Table.ts";
import { RequestError } from "./RequestError.ts";
export async function readRecord(tx: Sql, table: Table, id: string) {
  const cfg = tables[table];
  const relation = tx("freelance_crm." + table);
  const [row] =
    await tx`select * from ${relation} where ${tx(cfg.key)}::text=${id}`;
  if (!row) throw new RequestError(404, "Record not found.");
  return row;
}
