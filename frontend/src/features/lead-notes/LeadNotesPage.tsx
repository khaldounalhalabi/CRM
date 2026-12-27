import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useLeadNotes } from "@/entities/lead-notes/hooks/useLeadNotes";
import { LeadNoteTable } from "@/entities/lead-notes/components/LeadNoteTable";
import { useLeadNote } from "@/entities/lead-notes/hooks/useLeadNote";
import { ReadOnlyRecord } from "@/shared/components/ReadOnlyRecord";
export function LeadNotesPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useLeadNotes(params);
  const detail = useLeadNote(recordId);
  return (
    <>
      <LeadNoteTable query={list} />
      {recordId && (
        <ReadOnlyRecord
          key={recordId}
          query={detail}
          basePath="/lead-notes"
          title="Lead notes"
        />
      )}
    </>
  );
}
