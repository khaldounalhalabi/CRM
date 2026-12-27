import { useQuery } from "@tanstack/react-query";
import { companyRepository } from "../api/companyRepositoryInstance";
export function useCompany(id?: string) {
  return useQuery({
    queryKey: ["crm", "companies", "detail", id],
    queryFn: () => companyRepository.get(id!),
    enabled: Boolean(id),
  });
}
