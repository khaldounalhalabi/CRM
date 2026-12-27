import type { Sql } from "npm:postgres@3.4.8";
import { tables } from "./tables.ts";
import type { Table } from "./Table.ts";
import { listFilters } from "./listFilters.ts";
export async function searchRecords(
  tx: Sql,
  table: Table,
  body: Record<string, unknown>,
) {
  const { search, offset } = listFilters(body);
  const cfg = tables[table];
  const relation = tx("freelance_crm." + table);
  const filter = search
    ? "%" + search.replaceAll("%", "\\%").replaceAll("_", "\\_") + "%"
    : "%";
  const where = search ? tx`where to_jsonb(t)::text ilike ${filter}` : tx``;
  const [total] =
    await tx`select count(*)::int as count from ${relation} t ${where}`;
  const rows =
    await tx`select ${tx([...cfg.columns])} from ${relation} t ${where} order by ${tx(cfg.order)} desc, ${tx(cfg.key)} limit 50 offset ${offset}`;
  return { rows, total: total.count };
}
