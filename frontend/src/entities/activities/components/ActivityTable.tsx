import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { ActivityListRow } from "../types/ActivityListRow";
export function ActivityTable({
  query,
}: {
  query: UseQueryResult<Page<ActivityListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/activities"
      title="Activity"
      description="Record history and workflow-level improvements."
      keyField="id"
      columns={["event_type", "lead_id", "details", "occurred_at"]}
    />
  );
}
