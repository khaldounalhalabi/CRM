import type { Sql } from "npm:postgres@3.4.8";
import type { Table } from "./Table.ts";
export async function auditContext(tx: Sql, table: Table, actor: string) {
  await tx`select set_config('crm.audit_table', ${table}, true), set_config('crm.audit_actor', ${actor}, true)`;
}
