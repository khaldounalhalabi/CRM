import { Link, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import { FieldGroup } from "@/shared/ui/field";
import { FormInput } from "@/shared/components/FormInput";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { AuthCard } from "./components/AuthCard";
import { authService } from "@/shared/auth/authServiceInstance";
import { passwordSchema } from "./validation/passwordSchema";
import { useAuth } from "@/shared/auth/useAuth";
export function ResetPasswordPage() {
  const { session, ready, recovering, finishRecovery } = useAuth();
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: async (values: z.output<typeof passwordSchema>) => {
      await authService.resetPassword(values.password);
      finishRecovery();
      try {
        await authService.signOut();
      } catch {
        toast.error("Password updated. Sign out and sign in again.");
      }
    },
    onSuccess: () => {
      toast.success("Password updated.");
      void navigate("/login", { replace: true });
    },
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
  });
  return (
    <AuthCard
      title="Choose a new password"
      description="Set a new password for your CRM account."
    >
      {!ready ? (
        <p>Verifying recovery link…</p>
      ) : (!session || !recovering) && !mutation.isPending ? (
        <>
          <OperationError message="This recovery link is invalid or expired." />
          <Link
            to="/forgot-password"
            className="mt-4 inline-block text-sm underline"
          >
            Request a new link
          </Link>
        </>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <FieldGroup>
            <FormInput
              label="New password"
              type="password"
              autoComplete="new-password"
              {...register("password")}
              error={errors.password?.message}
            />
            <FormInput
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />
          </FieldGroup>
          <OperationError message={mutation.error?.message} />
          <SubmitButton busy={mutation.isPending} text="Update password" />
        </form>
      )}
    </AuthCard>
  );
}
