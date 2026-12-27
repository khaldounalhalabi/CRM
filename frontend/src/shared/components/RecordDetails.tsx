import { display } from "@/shared/lib/display";
import { label } from "@/shared/lib/label";
export function RecordDetails({ row }: { row: object }) {
  return (
    <dl className="grid gap-3">
      {Object.entries(row).map(([key, value]) => (
        <div key={key} className="border-b pb-2">
          <dt className="text-xs font-medium text-muted-foreground">
            {label(key)}
          </dt>
          <dd className="mt-1 whitespace-pre-wrap break-words text-sm">
            {display(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
