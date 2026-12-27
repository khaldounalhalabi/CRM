import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { updateLeadSchema } from "../validation/updateLeadSchema";
import { leadRepository } from "../api/leadRepositoryInstance";
export function useUpdateLead() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: z.output<typeof updateLeadSchema>;
    }) => leadRepository.edit(id, values),
    onSuccess: invalidate,
  });
}
