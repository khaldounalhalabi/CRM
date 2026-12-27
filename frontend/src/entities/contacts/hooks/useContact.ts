import { useQuery } from "@tanstack/react-query";
import { contactRepository } from "../api/contactRepositoryInstance";
export function useContact(id?: string) {
  return useQuery({
    queryKey: ["crm", "contacts", "detail", id],
    queryFn: () => contactRepository.get(id!),
    enabled: Boolean(id),
  });
}
