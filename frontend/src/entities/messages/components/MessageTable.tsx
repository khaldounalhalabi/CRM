import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { MessageListRow } from "../types/MessageListRow";
export function MessageTable({
  query,
}: {
  query: UseQueryResult<Page<MessageListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/messages"
      title="Correspondence"
      description="Verified message history from the CRM."
      keyField="id"
      columns={[
        "subject",
        "direction",
        "sender",
        "recipient",
        "classification",
        "occurred_at",
      ]}
    />
  );
}
