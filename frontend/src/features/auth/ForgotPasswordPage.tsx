import { Link } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { FormInput } from "@/shared/components/FormInput";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { AuthCard } from "./components/AuthCard";
import { authService } from "@/shared/auth/authServiceInstance";
import { recoverySchema } from "./validation/recoverySchema";
export function ForgotPasswordPage() {
  const mutation = useMutation({
    mutationFn: (values: z.output<typeof recoverySchema>) =>
      authService.requestReset(values.email),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof recoverySchema>>({
    resolver: zodResolver(recoverySchema),
    defaultValues: { email: "" },
  });
  return (
    <AuthCard
      title="Reset password"
      description="Request a password recovery link."
    >
      {mutation.isSuccess ? (
        <p role="status" className="text-sm">
          If the account exists, a recovery link has been requested. Open it in
          this browser.
        </p>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <FieldGroup>
            <FormInput
              label="Email"
              type="email"
              autoComplete="email"
              {...register("email")}
              error={errors.email?.message}
            />
          </FieldGroup>
          <OperationError message={mutation.error?.message} />
          <SubmitButton busy={mutation.isPending} text="Send recovery link" />
        </form>
      )}
      <Link
        to="/login"
        className="mt-4 inline-block text-sm underline-offset-4 hover:underline"
      >
        Back to sign in
      </Link>
    </AuthCard>
  );
}
