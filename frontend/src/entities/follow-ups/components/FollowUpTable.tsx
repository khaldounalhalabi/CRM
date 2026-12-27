import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { FollowUpListRow } from "../types/FollowUpListRow";
export function FollowUpTable({
  query,
}: {
  query: UseQueryResult<Page<FollowUpListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/follow-ups"
      title="Follow-ups"
      description="Review proposed follow-ups, due dates and recorded outcomes."
      keyField="id"
      columns={["lead_id", "step", "state", "due_at", "created_at"]}
    />
  );
}
