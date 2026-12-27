import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { createLeadNoteSchema } from "../validation/createLeadNoteSchema";
import { leadNoteRepository } from "../api/leadNoteRepositoryInstance";
export function useCreateLeadNote() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: (values: z.output<typeof createLeadNoteSchema>) =>
      leadNoteRepository.create(values),
    onSuccess: invalidate,
  });
}
