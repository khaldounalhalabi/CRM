import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { createLeadSchema } from "../validation/createLeadSchema";
import { leadRepository } from "../api/leadRepositoryInstance";
export function useCreateLead() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: (values: z.output<typeof createLeadSchema>) =>
      leadRepository.create(values),
    onSuccess: invalidate,
  });
}
