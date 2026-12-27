import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { leadNoteRepository } from "../api/leadNoteRepositoryInstance";
export function useLeadNotes(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "lead_notes", "list", params],
    queryFn: () => leadNoteRepository.list(params),
  });
}
