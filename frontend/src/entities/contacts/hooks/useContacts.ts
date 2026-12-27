import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { contactRepository } from "../api/contactRepositoryInstance";
export function useContacts(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "contacts", "list", params],
    queryFn: () => contactRepository.list(params),
  });
}
