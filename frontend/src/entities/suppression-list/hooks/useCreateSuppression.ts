import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { createSuppressionSchema } from "../validation/createSuppressionSchema";
import { suppressionRepository } from "../api/suppressionRepositoryInstance";
export function useCreateSuppression() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: (values: z.output<typeof createSuppressionSchema>) =>
      suppressionRepository.create(values),
    onSuccess: invalidate,
  });
}
