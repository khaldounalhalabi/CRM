import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { SettingListRow } from "../types/SettingListRow";
export function SettingTable({
  query,
}: {
  query: UseQueryResult<Page<SettingListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/settings"
      title="Settings"
      description="Inspect the acquisition policy and current CRM configuration."
      keyField="key"
      columns={["key", "value", "updated_at"]}
    />
  );
}
