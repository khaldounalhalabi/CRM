import { Navigate, Link, useLocation } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { FieldGroup } from "@/shared/ui/field";
import { FormInput } from "@/shared/components/FormInput";
import { SubmitButton } from "@/shared/components/SubmitButton";
import { OperationError } from "@/shared/components/OperationError";
import { supabase } from "@/shared/api/supabase";
import { AuthCard } from "./components/AuthCard";
import { authService } from "@/shared/auth/authServiceInstance";
import { loginSchema } from "./validation/loginSchema";
import { useAuth } from "@/shared/auth/useAuth";
export function LoginPage() {
  const { session, ready, recovering } = useAuth();
  const location = useLocation();
  const mutation = useMutation({
    mutationFn: (values: z.output<typeof loginSchema>) =>
      authService.signIn(values.email, values.password),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const requested =
    typeof location.state?.from === "string" &&
    location.state.from.startsWith("/") &&
    !location.state.from.startsWith("//")
      ? location.state.from
      : "/";
  if (!ready)
    return <p className="p-8 text-muted-foreground">Loading session…</p>;
  if (session)
    return <Navigate to={recovering ? "/reset-password" : requested} replace />;
  return (
    <AuthCard
      title="Freelance CRM"
      description="Sign in to your CRM workspace."
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
      >
        <FieldGroup>
          <FormInput
            label="Email"
            type="email"
            autoComplete="username"
            {...register("email")}
            error={errors.email?.message}
          />
          <FormInput
            label="Password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
            error={errors.password?.message}
          />
        </FieldGroup>
        <OperationError
          message={
            !supabase
              ? "CRM Supabase is not configured. See the project README."
              : mutation.error?.message
          }
        />
        <fieldset disabled={!supabase}>
          <SubmitButton busy={mutation.isPending} text="Sign in" />
        </fieldset>
        <Link
          to="/forgot-password"
          className="text-sm underline-offset-4 hover:underline"
        >
          Forgot password?
        </Link>
      </form>
    </AuthCard>
  );
}
