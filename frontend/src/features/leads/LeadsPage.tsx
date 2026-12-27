import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useLeads } from "@/entities/leads/hooks/useLeads";
import { LeadTable } from "@/entities/leads/components/LeadTable";
import { LeadRecord } from "./LeadRecord";
export function LeadsPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useLeads(params);
  return (
    <>
      <LeadTable query={list} />
      {recordId && <LeadRecord key={recordId} id={recordId} />}
    </>
  );
}
