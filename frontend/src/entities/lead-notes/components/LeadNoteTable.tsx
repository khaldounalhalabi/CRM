import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { LeadNoteListRow } from "../types/LeadNoteListRow";
export function LeadNoteTable({
  query,
}: {
  query: UseQueryResult<Page<LeadNoteListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/lead-notes"
      title="Lead notes"
      description="Research, conversations, commitments and handovers."
      keyField="id"
      columns={["note_type", "content", "created_at"]}
    />
  );
}
