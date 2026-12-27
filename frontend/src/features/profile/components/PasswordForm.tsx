import { useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/shared/ui/card";
import { FieldGroup } from "@/shared/ui/field";
import { FormInput } from "@/shared/components/FormInput";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { authService } from "@/shared/auth/authServiceInstance";
import { changePasswordSchema } from "../validation/changePasswordSchema";
export function PasswordForm({ email }: { email: string }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof changePasswordSchema>>({
    resolver: zodResolver(changePasswordSchema),
  });
  const mutation = useMutation({
    mutationFn: async (values: z.output<typeof changePasswordSchema>) => {
      await authService.changePassword(
        email,
        values.currentPassword,
        values.password,
      );
      reset();
      try {
        await authService.signOut();
      } catch {
        toast.error("Password updated. Sign out and sign in again.");
      }
    },
    onSuccess: () => {
      toast.success("Password changed.");
      void navigate("/login", { replace: true });
    },
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          Confirm your current password before choosing a new one.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <FieldGroup>
            <FormInput
              label="Current password"
              type="password"
              autoComplete="current-password"
              {...register("currentPassword")}
              error={errors.currentPassword?.message}
            />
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
          <SubmitButton busy={mutation.isPending} text="Change password" />
        </form>
      </CardContent>
    </Card>
  );
}
