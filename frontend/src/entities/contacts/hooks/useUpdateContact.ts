import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { updateContactSchema } from "../validation/updateContactSchema";
import { contactRepository } from "../api/contactRepositoryInstance";
export function useUpdateContact() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: z.output<typeof updateContactSchema>;
    }) => contactRepository.edit(id, values),
    onSuccess: invalidate,
  });
}
