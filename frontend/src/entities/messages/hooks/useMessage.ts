import { useQuery } from "@tanstack/react-query";
import { messageRepository } from "../api/messageRepositoryInstance";
export function useMessage(id?: string) {
  return useQuery({
    queryKey: ["crm", "messages", "detail", id],
    queryFn: () => messageRepository.get(id!),
    enabled: Boolean(id),
  });
}
