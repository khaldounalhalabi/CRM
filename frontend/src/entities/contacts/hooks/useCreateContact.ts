import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { createContactSchema } from "../validation/createContactSchema";
import { contactRepository } from "../api/contactRepositoryInstance";
export function useCreateContact() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: (values: z.output<typeof createContactSchema>) =>
      contactRepository.create(values),
    onSuccess: invalidate,
  });
}
