import { Link } from "react-router";
import { useAuth } from "@/shared/auth/useAuth";
import { AuthCard } from "./components/AuthCard";
export function AuthCallbackPage() {
  const { ready, session } = useAuth();
  return (
    <AuthCard
      title="Email confirmation"
      description="Supabase processes your email confirmation link."
    >
      {!ready ? (
        <p className="text-sm">Verifying confirmation…</p>
      ) : (
        <>
          <p className="text-sm">
            If both required confirmations are complete, your new email will
            appear in your profile.
          </p>
          <Link
            className="mt-4 inline-block text-sm underline"
            to={session ? "/profile" : "/login"}
          >
            {session ? "Open profile" : "Sign in"}
          </Link>
        </>
      )}
    </AuthCard>
  );
}
