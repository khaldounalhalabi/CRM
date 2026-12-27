import { useListFilters } from "@/shared/hooks/useListFilters";
import { label } from "@/shared/lib/label";
import { leadStatuses } from "../validation/leadStatuses";
const selectClass =
  "max-w-48 rounded-lg border border-input bg-background px-2.5 py-2 text-sm";
export function LeadFilters({ channels }: { channels: string[] }) {
  const { params, setFilter } = useListFilters();
  return (
    <div className="flex flex-wrap gap-2">
      <select
        aria-label="Pipeline scope"
        className={selectClass}
        value={params.scope}
        onChange={(event) => setFilter("scope", event.target.value)}
      >
        {["all", "active", "closed"].map((value) => (
          <option key={value} value={value}>
            {label(value)}
          </option>
        ))}
      </select>
      <select
        aria-label="Lead status"
        className={selectClass}
        value={params.status}
        onChange={(event) => setFilter("status", event.target.value)}
      >
        <option value="">All statuses</option>
        {leadStatuses.map((value) => (
          <option key={value} value={value}>
            {label(value)}
          </option>
        ))}
      </select>
      <select
        aria-label="Discovery channel"
        className={selectClass}
        value={params.channel}
        onChange={(event) => setFilter("channel", event.target.value)}
      >
        <option value="">All discovery channels</option>
        {channels.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
    </div>
  );
}
