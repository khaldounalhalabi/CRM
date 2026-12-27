import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { FormInput } from "@/shared/components/FormInput";
import { FormTextarea } from "@/shared/components/FormTextarea";
import { createSuppressionSchema } from "../validation/createSuppressionSchema";

export function SuppressionForm({
  onSubmit,
  busy,
  error,
}: {
  onSubmit: (values: z.output<typeof createSuppressionSchema>) => void;
  busy: boolean;
  error?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof createSuppressionSchema>,
    unknown,
    z.output<typeof createSuppressionSchema>
  >({
    resolver: zodResolver(createSuppressionSchema),
    defaultValues: {
      email: "",
      reason: "",
      source_message_id: "",
    },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FieldGroup>
        <FormInput
          label="Email"
          {...register("email")}
          error={errors.email?.message}
          type="email"
        />
        <FormTextarea
          label="Reason"
          {...register("reason")}
          error={errors.reason?.message}
        />
        <FormInput
          label="Source message ID"
          {...register("source_message_id")}
          error={errors.source_message_id?.message}
        />
      </FieldGroup>
      <OperationError message={error} />
      <SubmitButton busy={busy} />
    </form>
  );
}
