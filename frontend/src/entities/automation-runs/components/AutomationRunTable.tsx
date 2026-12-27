import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { AutomationRunListRow } from "../types/AutomationRunListRow";
export function AutomationRunTable({
  query,
}: {
  query: UseQueryResult<Page<AutomationRunListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/automation-runs"
      title="Automation runs"
      description="Monitor the existing external scheduled workflows."
      keyField="id"
      columns={["task_name", "status", "started_at", "finished_at", "details"]}
    />
  );
}
