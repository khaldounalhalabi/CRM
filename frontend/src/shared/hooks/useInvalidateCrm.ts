import { useQueryClient } from "@tanstack/react-query";
export function useInvalidateCrm() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ["crm"] });
}
