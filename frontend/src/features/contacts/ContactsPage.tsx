import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useContacts } from "@/entities/contacts/hooks/useContacts";
import { ContactTable } from "@/entities/contacts/components/ContactTable";
import { ContactRecord } from "./ContactRecord";
export function ContactsPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useContacts(params);
  return (
    <>
      <ContactTable query={list} />
      {recordId && <ContactRecord key={recordId} id={recordId} />}
    </>
  );
}
