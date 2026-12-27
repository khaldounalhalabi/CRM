import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/shared/auth/useAuth";
export function RequireAuth() {
  const { session, ready, recovering } = useAuth();
  const location = useLocation();
  if (!ready)
    return <p className="p-8 text-muted-foreground">Loading CRM session…</p>;
  if (!session)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  if (recovering) return <Navigate to="/reset-password" replace />;
  return <Outlet />;
}
