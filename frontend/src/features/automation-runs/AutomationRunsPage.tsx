import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useAutomationRuns } from "@/entities/automation-runs/hooks/useAutomationRuns";
import { AutomationRunTable } from "@/entities/automation-runs/components/AutomationRunTable";
import { useAutomationRun } from "@/entities/automation-runs/hooks/useAutomationRun";
import { ReadOnlyRecord } from "@/shared/components/ReadOnlyRecord";
export function AutomationRunsPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useAutomationRuns(params);
  const detail = useAutomationRun(recordId);
  return (
    <>
      <AutomationRunTable query={list} />
      {recordId && (
        <ReadOnlyRecord
          key={recordId}
          query={detail}
          basePath="/automation-runs"
          title="Automation runs"
        />
      )}
    </>
  );
}
