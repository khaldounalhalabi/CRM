import type { UseQueryResult } from "@tanstack/react-query";
import type { Page } from "@/shared/types/Page";
import { RecordTable } from "@/shared/components/RecordTable";
import type { ContactListRow } from "../types/ContactListRow";
export function ContactTable({
  query,
}: {
  query: UseQueryResult<Page<ContactListRow>, Error>;
}) {
  return (
    <RecordTable
      query={query}
      basePath="/contacts"
      title="Contacts"
      description="Review and manage verified contact routes."
      keyField="id"
      columns={[
        "name",
        "email",
        "job_title",
        "verification_status",
        "created_at",
      ]}
      addLabel="Add contact"
    />
  );
}
