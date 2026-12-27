import { Link } from "react-router";
export function NotFound() {
  return (
    <div className="p-8">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <Link className="underline" to="/">
        Return to dashboard
      </Link>
    </div>
  );
}
