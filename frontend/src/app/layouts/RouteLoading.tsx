import { Skeleton } from "@/shared/ui/skeleton";
export function RouteLoading() {
  return (
    <main className="p-6" role="status" aria-label="Loading CRM page">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-4 h-40 w-full" />
    </main>
  );
}
