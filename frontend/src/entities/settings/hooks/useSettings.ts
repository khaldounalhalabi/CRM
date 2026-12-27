import { useQuery } from "@tanstack/react-query";
import type { ListParams } from "@/shared/types/ListParams";
import { settingRepository } from "../api/settingRepositoryInstance";
export function useSettings(params: ListParams) {
  return useQuery({
    queryKey: ["crm", "settings", "list", params],
    queryFn: () => settingRepository.list(params),
  });
}
