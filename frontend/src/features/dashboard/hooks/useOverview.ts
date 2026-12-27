import { useQuery } from "@tanstack/react-query";
import { invokeFunction } from "@/shared/api/invokeFunction";
import type { Overview } from "../types/Overview";
export function useOverview() {
  return useQuery({
    queryKey: ["crm", "overview"],
    queryFn: () => invokeFunction<Overview>("crm-overview"),
  });
}
