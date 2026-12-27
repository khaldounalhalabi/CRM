import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { activityRepository } from "../api/activityRepositoryInstance";
export function useActivities(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "activities", "list", params],
    queryFn: () => activityRepository.list(params),
  });
}
