import { use } from "react";
import { authContext } from "./authContext";
export function useAuth() {
  const auth = use(authContext);
  if (!auth) throw new Error("AuthProvider is required.");
  return auth;
}
