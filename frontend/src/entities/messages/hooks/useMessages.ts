import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { messageRepository } from "../api/messageRepositoryInstance";
export function useMessages(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "messages", "list", params],
    queryFn: () => messageRepository.list(params),
  });
}
