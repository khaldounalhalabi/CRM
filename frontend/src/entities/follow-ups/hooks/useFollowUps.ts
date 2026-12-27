import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { followUpRepository } from "../api/followUpRepositoryInstance";
export function useFollowUps(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "follow_ups", "list", params],
    queryFn: () => followUpRepository.list(params),
  });
}
