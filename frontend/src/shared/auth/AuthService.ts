import { requireSupabase } from "@/shared/api/requireSupabase";
export class AuthService {
  async signIn(email: string, password: string) {
    const { data, error } = await requireSupabase().auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
    return data.user;
  }
  async signOut() {
    const { error } = await requireSupabase().auth.signOut();
    if (error) throw new Error(error.message);
  }
  async requestReset(email: string) {
    const { error } = await requireSupabase().auth.resetPasswordForEmail(
      email,
      { redirectTo: `${window.location.origin}/reset-password` },
    );
    if (error) throw new Error(error.message);
  }
  async resetPassword(password: string) {
    const { error } = await requireSupabase().auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }
  async changeEmail(
    currentEmail: string,
    currentPassword: string,
    email: string,
  ) {
    await this.signIn(currentEmail, currentPassword);
    const { error } = await requireSupabase().auth.updateUser(
      { email },
      { emailRedirectTo: `${window.location.origin}/auth/callback` },
    );
    if (error) throw new Error(error.message);
  }
  async changePassword(
    email: string,
    currentPassword: string,
    password: string,
  ) {
    await this.signIn(email, currentPassword);
    const { error } = await requireSupabase().auth.updateUser({
      password,
      current_password: currentPassword,
    });
    if (error) throw new Error(error.message);
  }
}
