import { useQuery } from "@tanstack/react-query";
import { suppressionRepository } from "../api/suppressionRepositoryInstance";
export function useSuppression(id?: string) {
  return useQuery({
    queryKey: ["crm", "suppression_list", "detail", id],
    queryFn: () => suppressionRepository.get(id!),
    enabled: Boolean(id),
  });
}
