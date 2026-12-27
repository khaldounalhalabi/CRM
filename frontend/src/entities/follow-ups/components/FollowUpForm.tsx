import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { FormSelect } from "@/shared/components/FormSelect";
import { updateFollowUpSchema } from "../validation/updateFollowUpSchema";
import type { FollowUp } from "../types/FollowUp";
import { label } from "@/shared/lib/label";
const followStates = ["paused", "cancelled"] as const;

export function FollowUpForm({
  row,
  onSubmit,
  busy,
  error,
}: {
  row?: FollowUp;
  onSubmit: (values: z.output<typeof updateFollowUpSchema>) => void;
  busy: boolean;
  error?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof updateFollowUpSchema>,
    unknown,
    z.output<typeof updateFollowUpSchema>
  >({
    resolver: zodResolver(updateFollowUpSchema),
    defaultValues: {
      state: row?.state === "cancelled" ? "cancelled" : "paused",
    },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FieldGroup>
        <FormSelect
          label="State"
          {...register("state")}
          error={errors.state?.message}
          options={followStates.map((value) => ({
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
