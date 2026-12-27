import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useFollowUps } from "@/entities/follow-ups/hooks/useFollowUps";
import { FollowUpTable } from "@/entities/follow-ups/components/FollowUpTable";
import { FollowUpRecord } from "./FollowUpRecord";
export function FollowUpsPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useFollowUps(params);
  return (
    <>
      <FollowUpTable query={list} />
      {recordId && <FollowUpRecord key={recordId} id={recordId} />}
    </>
  );
}
