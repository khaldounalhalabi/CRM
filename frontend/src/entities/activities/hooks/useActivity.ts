import { useQuery } from "@tanstack/react-query";
import { activityRepository } from "../api/activityRepositoryInstance";
export function useActivity(id?: string) {
  return useQuery({
    queryKey: ["crm", "activities", "detail", id],
    queryFn: () => activityRepository.get(id!),
    enabled: Boolean(id),
  });
}
