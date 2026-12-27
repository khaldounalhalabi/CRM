import { useId, type ComponentProps } from "react";
import { Textarea } from "@/shared/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/shared/ui/field";
export function FormTextarea({
  label,
  error,
  ...props
}: ComponentProps<"textarea"> & { label: string; error?: string }) {
  const id = useId();
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
