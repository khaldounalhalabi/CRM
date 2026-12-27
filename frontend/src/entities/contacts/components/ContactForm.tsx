import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { FormInput } from "@/shared/components/FormInput";
import { FormSelect } from "@/shared/components/FormSelect";
import { updateContactSchema } from "../validation/updateContactSchema";
import type { Contact } from "../types/Contact";
import type { SelectOption } from "@/shared/types/SelectOption";
import { verificationStatuses } from "../validation/verificationStatuses";
import { label } from "@/shared/lib/label";

export function ContactForm({
  companies,
  row,
  onSubmit,
  busy,
  error,
}: {
  companies: readonly SelectOption[];
  row?: Contact;
  onSubmit: (values: z.output<typeof updateContactSchema>) => void;
  busy: boolean;
  error?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof updateContactSchema>,
    unknown,
    z.output<typeof updateContactSchema>
  >({
    resolver: zodResolver(updateContactSchema),
    defaultValues: {
      company_id: row?.company_id ?? "",
      name: row?.name ?? "",
      email: row?.email ?? "",
      job_title: row?.job_title ?? "",
      apollo_id: row?.apollo_id ?? "",
      source_url: row?.source_url ?? "",
      verification_status: row
        ? (verificationStatuses.find(
            (value) => value === row.verification_status,
          ) ?? "unverified")
        : "unverified",
    },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FieldGroup>
        <FormSelect
          label="Company"
          {...register("company_id")}
          error={errors.company_id?.message}
          options={companies}
        />
        <FormInput
          label="Name"
          {...register("name")}
          error={errors.name?.message}
        />
        <FormInput
          label="Email"
          {...register("email")}
          error={errors.email?.message}
          type="email"
        />
        <FormInput
          label="Job title"
          {...register("job_title")}
          error={errors.job_title?.message}
        />
        <FormInput
          label="Apollo ID"
          {...register("apollo_id")}
          error={errors.apollo_id?.message}
        />
        <FormInput
          label="Source URL"
          {...register("source_url")}
          error={errors.source_url?.message}
        />
        <FormSelect
          label="Verification status"
          {...register("verification_status")}
          error={errors.verification_status?.message}
          options={verificationStatuses.map((value) => ({
            value,
            label: label(value),
          }))}
        />
      </FieldGroup>
      <OperationError message={error} />
      <SubmitButton busy={busy} />
    </form>
  );
}
