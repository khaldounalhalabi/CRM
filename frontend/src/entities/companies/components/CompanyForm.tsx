import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { FormInput } from "@/shared/components/FormInput";
import { updateCompanySchema } from "../validation/updateCompanySchema";
import type { Company } from "../types/Company";

export function CompanyForm({
  row,
  onSubmit,
  busy,
  error,
}: {
  row?: Company;
  onSubmit: (values: z.output<typeof updateCompanySchema>) => void;
  busy: boolean;
  error?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof updateCompanySchema>,
    unknown,
    z.output<typeof updateCompanySchema>
  >({
    resolver: zodResolver(updateCompanySchema),
    defaultValues: {
      name: row?.name ?? "",
      domain: row?.domain ?? "",
      website: row?.website ?? "",
      market: row?.market ?? "",
    },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FieldGroup>
        <FormInput
          label="Name"
          {...register("name")}
          error={errors.name?.message}
        />
        <FormInput
          label="Domain"
          {...register("domain")}
          error={errors.domain?.message}
        />
        <FormInput
          label="Website"
          {...register("website")}
          error={errors.website?.message}
        />
        <FormInput
          label="Market"
          {...register("market")}
          error={errors.market?.message}
        />
      </FieldGroup>
      <OperationError message={error} />
      <SubmitButton busy={busy} />
    </form>
  );
}
