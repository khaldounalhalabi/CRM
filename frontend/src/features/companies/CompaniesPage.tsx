import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useCompanies } from "@/entities/companies/hooks/useCompanies";
import { CompanyTable } from "@/entities/companies/components/CompanyTable";
import { CompanyRecord } from "./CompanyRecord";
export function CompaniesPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useCompanies(params);
  return (
    <>
      <CompanyTable query={list} />
      {recordId && <CompanyRecord key={recordId} id={recordId} />}
    </>
  );
}
