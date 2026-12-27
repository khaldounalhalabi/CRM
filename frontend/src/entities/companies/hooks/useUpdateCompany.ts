import { useMutation } from "@tanstack/react-query";
import { useInvalidateCrm } from "@/shared/hooks/useInvalidateCrm";
import type { z } from "zod";
import type { updateCompanySchema } from "../validation/updateCompanySchema";
import { companyRepository } from "../api/companyRepositoryInstance";
export function useUpdateCompany() {
  const invalidate = useInvalidateCrm();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: z.output<typeof updateCompanySchema>;
    }) => companyRepository.edit(id, values),
    onSuccess: invalidate,
  });
}
