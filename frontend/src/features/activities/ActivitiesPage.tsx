import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useActivities } from "@/entities/activities/hooks/useActivities";
import { ActivityTable } from "@/entities/activities/components/ActivityTable";
import { useActivity } from "@/entities/activities/hooks/useActivity";
import { ReadOnlyRecord } from "@/shared/components/ReadOnlyRecord";
export function ActivitiesPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useActivities(params);
  const detail = useActivity(recordId);
  return (
    <>
      <ActivityTable query={list} />
      {recordId && (
        <ReadOnlyRecord
          key={recordId}
          query={detail}
          basePath="/activities"
          title="Activity"
        />
      )}
    </>
  );
}
