import { useId, type ComponentProps } from "react";
import { Field, FieldLabel, FieldError } from "@/shared/ui/field";
import type { SelectOption } from "@/shared/types/SelectOption";
export function FormSelect({
  label,
  error,
  options,
  ...props
}: ComponentProps<"select"> & {
  label: string;
  options: readonly SelectOption[];
  error?: string;
}) {
  const id = useId();
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <select
        {...props}
        id={id}
        className="w-full rounded-lg border border-input bg-background px-2.5 py-2 text-sm focus-visible:outline-ring"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        <option value="">Select…</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
