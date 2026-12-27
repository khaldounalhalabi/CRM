import { useQuery } from "@tanstack/react-query";
import { settingRepository } from "../api/settingRepositoryInstance";
export function useSetting(id?: string) {
  return useQuery({
    queryKey: ["crm", "settings", "detail", id],
    queryFn: () => settingRepository.get(id!),
    enabled: Boolean(id),
  });
}
