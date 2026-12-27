import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { updateFollowUpSchema } from "../validation/updateFollowUpSchema";
import { followUpRepository } from "../api/followUpRepositoryInstance";
export function useUpdateFollowUp() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: z.output<typeof updateFollowUpSchema>;
    }) => followUpRepository.edit(id, values),
    onSuccess: invalidate,
  });
}
