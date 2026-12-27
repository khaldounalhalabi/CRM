import { tables } from "./tables.ts";
import type { Table } from "./Table.ts";
import { reject } from "./reject.ts";
export function tableFrom(value: unknown): Table {
  if (typeof value !== "string" || !Object.hasOwn(tables, value))
    return reject("Unknown CRM resource.");
  return value as Table;
}
