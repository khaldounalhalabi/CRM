import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { suppressionRepository } from "../api/suppressionRepositoryInstance";
export function useSuppressions(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "suppression_list", "list", params],
    queryFn: () => suppressionRepository.list(params),
  });
}
