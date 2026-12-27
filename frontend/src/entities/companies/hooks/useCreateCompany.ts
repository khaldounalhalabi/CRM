import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { createCompanySchema } from "../validation/createCompanySchema";
import { companyRepository } from "../api/companyRepositoryInstance";
export function useCreateCompany() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: (values: z.output<typeof createCompanySchema>) =>
      companyRepository.create(values),
    onSuccess: invalidate,
  });
}
