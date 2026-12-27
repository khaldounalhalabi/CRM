import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { FormTextarea } from "@/shared/components/FormTextarea";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { createLeadNoteSchema } from "../validation/createLeadNoteSchema";
import { useCreateLeadNote } from "../hooks/useCreateLeadNote";
export function LeadNoteForm({ leadId }: { leadId: string }) {
  const mutation = useCreateLeadNote();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<
    z.input<typeof createLeadNoteSchema>,
    unknown,
    z.output<typeof createLeadNoteSchema>
  >({
    resolver: zodResolver(createLeadNoteSchema),
    defaultValues: { lead_id: leadId, note_type: "conversation", content: "" },
  });
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={handleSubmit((values) =>
        mutation.mutate(values, { onSuccess: () => reset() }),
      )}
    >
      <FieldGroup>
        <FormTextarea
          label="Add conversation note"
          {...register("content")}
          error={errors.content?.message}
        />
      </FieldGroup>
      <OperationError message={mutation.error?.message} />
      <SubmitButton busy={mutation.isPending} text="Add note" />
    </form>
  );
}
