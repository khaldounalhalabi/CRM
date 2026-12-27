import { Badge } from "@/shared/ui/badge";
import { RecordDetails } from "./RecordDetails";
import { recordTitle } from "@/shared/lib/recordTitle";
export function RelatedRecords({
  title,
  rows,
}: {
  title: string;
  rows: object[];
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">
        {title} <Badge variant="secondary">{rows.length}</Badge>
      </h3>
      {rows.map((row, index) => (
        <details
          key={String(Reflect.get(row, "id") ?? index)}
          className="rounded-lg border p-3"
        >
          <summary className="cursor-pointer text-sm font-medium">
            {recordTitle(row, `${title} record`)}
          </summary>
          <div className="mt-3">
            <RecordDetails row={row} />
          </div>
        </details>
      ))}
    </div>
  );
}
