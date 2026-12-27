import type { Sql } from "npm:postgres@3.4.8";
import {
  NON_HUMAN,
  countSql,
  pipelineSql,
  channelsSql,
} from "./acquisitionQueries.ts";
import { CLOSED } from "./acquisitionStatuses.ts";
import { statuses } from "./statuses.ts";
import { listFilters } from "./listFilters.ts";
export async function leadPipeline(tx: Sql, body: Record<string, unknown>) {
  const { search, offset } = listFilters(body);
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
  const rows = await tx.unsafe(pipelineSql, [...args, 50, offset, NON_HUMAN]);
  const channels = await tx.unsafe(channelsSql);
  return {
    rows,
    total: total.total,
    channels: channels.map((r) => r.channel),
  };
}
