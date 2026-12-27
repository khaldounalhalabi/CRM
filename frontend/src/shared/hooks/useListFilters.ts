import { useSearchParams } from "react-router";
import type { ListParams } from "@/shared/types/ListParams";
import { PAGE_SIZE } from "@/shared/config/PAGE_SIZE";
export function useListFilters() {
  const [query, setQuery] = useSearchParams();
  const page = Math.max(
    1,
    Math.min(2001, Math.floor(Number(query.get("page")) || 1)),
  );
  const params: ListParams = {
    search: (query.get("search") ?? "").slice(0, 200),
    offset: (page - 1) * PAGE_SIZE,
    scope: query.get("scope") ?? "all",
    status: query.get("status") ?? "",
    channel: query.get("channel") ?? "",
  };
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setQuery(next);
  }
  return { params, page, setFilter, search: query.toString() };
}
