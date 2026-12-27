import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { automationRunRepository } from "../api/automationRunRepositoryInstance";
export function useAutomationRuns(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "automation_runs", "list", params],
    queryFn: () => automationRunRepository.list(params),
  });
}
