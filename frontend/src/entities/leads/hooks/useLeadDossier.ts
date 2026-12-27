import { useQuery } from "@tanstack/react-query";
import { leadRepository } from "../api/leadRepositoryInstance";
export function useLeadDossier(id?: string) {
  return useQuery({
    queryKey: ["crm", "leads", "dossier", id],
    queryFn: () => leadRepository.dossier(id!),
    enabled: Boolean(id),
  });
}
