import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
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
import { changeEmailSchema } from "../validation/changeEmailSchema";
export function EmailForm({ email }: { email: string }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof changeEmailSchema>>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { email: "", currentPassword: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: z.output<typeof changeEmailSchema>) =>
      authService.changeEmail(email, values.currentPassword, values.email),
    onSuccess: () => reset(),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Email address</CardTitle>
        <CardDescription>Current email: {email}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <FieldGroup>
            <FormInput
              label="New email"
              type="email"
              autoComplete="email"
              {...register("email")}
              error={errors.email?.message}
            />
            <FormInput
              label="Current password"
              type="password"
              autoComplete="current-password"
              {...register("currentPassword")}
              error={errors.currentPassword?.message}
            />
          </FieldGroup>
          <OperationError message={mutation.error?.message} />
          {mutation.isSuccess && (
            <p role="status" className="text-sm">
              Check your inboxes for the confirmation links.
            </p>
          )}
          <SubmitButton busy={mutation.isPending} text="Change email" />
        </form>
      </CardContent>
    </Card>
  );
}
