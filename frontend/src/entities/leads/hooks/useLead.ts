import { useQuery } from "@tanstack/react-query";
import { leadRepository } from "../api/leadRepositoryInstance";
export function useLead(id?: string) {
  return useQuery({
    queryKey: ["crm", "leads", "detail", id],
    queryFn: () => leadRepository.get(id!),
    enabled: Boolean(id),
  });
}
