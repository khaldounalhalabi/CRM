import { useQuery } from "@tanstack/react-query";
import { automationRunRepository } from "../api/automationRunRepositoryInstance";
export function useAutomationRun(id?: string) {
  return useQuery({
    queryKey: ["crm", "automation_runs", "detail", id],
    queryFn: () => automationRunRepository.get(id!),
    enabled: Boolean(id),
  });
}
