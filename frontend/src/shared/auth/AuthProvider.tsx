import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/shared/api/supabase";
import { authContext } from "./authContext";
const RECOVERY_KEY = "crm-password-recovery";
function storedRecovery(): string | null {
  try {
    return sessionStorage.getItem(RECOVERY_KEY);
  } catch {
    return null;
  }
}
function storeRecovery(identity?: string) {
  try {
    if (identity) sessionStorage.setItem(RECOVERY_KEY, identity);
    else sessionStorage.removeItem(RECOVERY_KEY);
  } catch {
    /* Storage may be unavailable. */
  }
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [recovering, setRecovering] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!supabase) return;
    let identity: string | undefined;
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      const nextIdentity = next?.user.id;
      if (identity !== nextIdentity) queryClient.clear();
      identity = nextIdentity;
      if (event === "PASSWORD_RECOVERY" && nextIdentity)
        storeRecovery(nextIdentity);
      if (!nextIdentity || event === "SIGNED_OUT") storeRecovery();
      setRecovering(
        event === "PASSWORD_RECOVERY" ||
          Boolean(nextIdentity && storedRecovery() === nextIdentity),
      );
      setSession(next);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);
  function finishRecovery() {
    storeRecovery();
    setRecovering(false);
  }
  return (
    <authContext.Provider
      value={{ session, ready, recovering, finishRecovery }}
    >
      {children}
    </authContext.Provider>
  );
}
