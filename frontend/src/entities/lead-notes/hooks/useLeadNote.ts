import { useQuery } from "@tanstack/react-query";
import { leadNoteRepository } from "../api/leadNoteRepositoryInstance";
export function useLeadNote(id?: string) {
  return useQuery({
    queryKey: ["crm", "lead_notes", "detail", id],
    queryFn: () => leadNoteRepository.get(id!),
    enabled: Boolean(id),
  });
}
