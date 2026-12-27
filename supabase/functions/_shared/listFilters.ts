export function listFilters(body: Record<string, unknown>) {
  const search =
    typeof body.search === "string" ? body.search.trim().slice(0, 200) : "";
  const offset = Math.max(
    0,
    Math.min(100000, Math.floor(Number(body.offset) || 0)),
  );
  return { search, offset };
}
