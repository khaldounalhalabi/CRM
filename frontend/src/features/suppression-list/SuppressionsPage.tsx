import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useSuppressions } from "@/entities/suppression-list/hooks/useSuppressions";
import { SuppressionTable } from "@/entities/suppression-list/components/SuppressionTable";
import { SuppressionRecord } from "./SuppressionRecord";
export function SuppressionsPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useSuppressions(params);
  return (
    <>
      <SuppressionTable query={list} />
      {recordId && <SuppressionRecord key={recordId} id={recordId} />}
    </>
  );
}
