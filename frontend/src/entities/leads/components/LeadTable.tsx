import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { LeadListRow } from "../types/LeadListRow";
import { LeadFilters } from "./LeadFilters";
export function LeadTable({
  query,
}: {
  query: UseQueryResult<Page<LeadListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/leads"
      title="Leads"
      description="Qualify opportunities and maintain the next action."
      keyField="id"
      columns={[
        "title",
        "company",
        "status",
        "fit_score",
        "discovery_channel",
        "next_action",
        "due_at",
      ]}
      addLabel="Add lead"
      filters={<LeadFilters channels={query.data?.channels ?? []} />}
    />
  );
}
