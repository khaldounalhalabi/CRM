import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { leadRepository } from "../api/leadRepositoryInstance";
export function useLeads(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "leads", "list", params],
    queryFn: () => leadRepository.list(params),
  });
}
