import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { FormInput } from "@/shared/components/FormInput";
import { FormSelect } from "@/shared/components/FormSelect";
import { FormTextarea } from "@/shared/components/FormTextarea";
import { updateLeadSchema } from "../validation/updateLeadSchema";
import type { Lead } from "../types/Lead";
import type { SelectOption } from "@/shared/types/SelectOption";
import { leadStatuses } from "../validation/leadStatuses";
import { demandTypes } from "../validation/demandTypes";
import { label } from "@/shared/lib/label";

export function LeadForm({
  companies,
  row,
  onSubmit,
  busy,
  error,
}: {
  companies: readonly SelectOption[];
  row?: Lead;
  onSubmit: (values: z.output<typeof updateLeadSchema>) => void;
  busy: boolean;
  error?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof updateLeadSchema>,
    unknown,
    z.output<typeof updateLeadSchema>
  >({
    resolver: zodResolver(updateLeadSchema),
    defaultValues: {
      company_id: row?.company_id ?? "",
      title: row?.title ?? "",
      opportunity_key: row?.opportunity_key ?? "",
      status: row
        ? (leadStatuses.find((value) => value === row.status) ?? "discovered")
        : undefined,
      fit_score: String(row?.fit_score ?? ""),
      demand_type: row
        ? (demandTypes.find((value) => value === row.demand_type) ??
          "unverified")
        : "unverified",
      recommended_service: row?.recommended_service ?? "",
      evidence_url: row?.evidence_url ?? "",
      evidence_date: row?.evidence_date ?? "",
      fit_reason: row?.fit_reason ?? "",
      eligibility_notes: row?.eligibility_notes ?? "",
      next_action: row?.next_action ?? "",
      handover_summary: row?.handover_summary ?? "",
      first_contact_draft: row?.first_contact_draft ?? "",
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
          label="Title"
          {...register("title")}
          error={errors.title?.message}
        />
        <FormInput
          label="Opportunity key"
          {...register("opportunity_key")}
          error={errors.opportunity_key?.message}
        />
        {row && (
          <FormSelect
            label="Status"
            {...register("status")}
            error={errors.status?.message}
            options={leadStatuses.map((value) => ({
              value,
              label: label(value),
            }))}
          />
        )}
        <FormInput
          label="Fit score"
          {...register("fit_score")}
          error={errors.fit_score?.message}
          type="number"
          min={0}
          max={100}
        />
        <FormSelect
          label="Demand type"
          {...register("demand_type")}
          error={errors.demand_type?.message}
          options={demandTypes.map((value) => ({ value, label: label(value) }))}
        />
        <FormInput
          label="Recommended service"
          {...register("recommended_service")}
          error={errors.recommended_service?.message}
        />
        <FormInput
          label="Evidence URL"
          {...register("evidence_url")}
          error={errors.evidence_url?.message}
        />
        <FormInput
          label="Evidence date"
          {...register("evidence_date")}
          error={errors.evidence_date?.message}
          type="date"
        />
        <FormTextarea
          label="Fit reason"
          {...register("fit_reason")}
          error={errors.fit_reason?.message}
        />
        <FormTextarea
          label="Eligibility notes"
          {...register("eligibility_notes")}
          error={errors.eligibility_notes?.message}
        />
        <FormTextarea
          label="Next action"
          {...register("next_action")}
          error={errors.next_action?.message}
        />
        <FormTextarea
          label="Handover summary"
          {...register("handover_summary")}
          error={errors.handover_summary?.message}
        />
        <FormTextarea
          label="First contact draft"
          {...register("first_contact_draft")}
          error={errors.first_contact_draft?.message}
        />
      </FieldGroup>
      <OperationError message={error} />
      <SubmitButton busy={busy} />
    </form>
  );
}
