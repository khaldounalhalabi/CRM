import { useQuery } from "@tanstack/react-query";
import { followUpRepository } from "../api/followUpRepositoryInstance";
export function useFollowUp(id?: string) {
  return useQuery({
    queryKey: ["crm", "follow_ups", "detail", id],
    queryFn: () => followUpRepository.get(id!),
    enabled: Boolean(id),
  });
}
