import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { CompanyListRow } from "../types/CompanyListRow";
export function CompanyTable({
  query,
}: {
  query: UseQueryResult<Page<CompanyListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/companies"
      title="Companies"
      description="Manage company records and normalized domains."
      keyField="id"
      columns={["name", "domain", "website", "market", "created_at"]}
      addLabel="Add company"
    />
  );
}
