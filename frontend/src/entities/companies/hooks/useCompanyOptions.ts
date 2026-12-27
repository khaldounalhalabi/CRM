import { useQuery } from "@tanstack/react-query";
import { companyRepository } from "../api/companyRepositoryInstance";
export function useCompanyOptions(enabled: boolean) {
  return useQuery({
    queryKey: ["crm", "companies", "options"],
    queryFn: () => companyRepository.options(),
    enabled,
  });
}
