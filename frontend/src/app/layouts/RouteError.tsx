import { Link, useRouteError } from "react-router";
import { errorMessage } from "@/shared/lib/errorMessage";
export function RouteError() {
  const error = useRouteError();
  return (
    <div className="p-8">
      <h1 className="text-xl font-semibold">Unable to load this page</h1>
      <p role="alert" className="text-destructive">
        {errorMessage(error)}
      </p>
      <Link className="underline" to="/">
        Return to dashboard
      </Link>
    </div>
  );
}
