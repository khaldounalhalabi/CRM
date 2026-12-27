import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { SuppressionListRow } from "../types/SuppressionListRow";
export function SuppressionTable({
  query,
}: {
  query: UseQueryResult<Page<SuppressionListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/suppression-list"
      title="Suppression"
      description="Respect opt-outs and failed contact routes."
      keyField="email"
      columns={["email", "reason", "created_at"]}
      addLabel="Add suppression"
    />
  );
}
