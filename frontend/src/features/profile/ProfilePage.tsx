import { useAuth } from "@/shared/auth/useAuth";
import { EmailForm } from "./components/EmailForm";
import { PasswordForm } from "./components/PasswordForm";
export function ProfilePage() {
  const { session } = useAuth();
  const email = session?.user.email;
  return email ? (
    <div className="grid max-w-3xl gap-5">
      <EmailForm email={email} />
      <PasswordForm email={email} />
    </div>
  ) : (
    <p>Email unavailable.</p>
  );
}
