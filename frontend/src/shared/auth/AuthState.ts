import type { Session } from "@supabase/supabase-js";
export type AuthState = {
  session: Session | null;
  ready: boolean;
  recovering: boolean;
  finishRecovery: () => void;
};
