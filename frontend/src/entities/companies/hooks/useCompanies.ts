import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { companyRepository } from "../api/companyRepositoryInstance";
export function useCompanies(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "companies", "list", params],
    queryFn: () => companyRepository.list(params),
  });
}
