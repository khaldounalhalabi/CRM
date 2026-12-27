import { Link } from "react-router";
import type { UseQueryResult } from "@tanstack/react-query";
import { buttonVariants } from "@/shared/ui/button";
import { RecordSheet } from "./RecordSheet";
import { RecordDetails } from "./RecordDetails";
import { OperationError } from "./OperationError";
import { recordTitle } from "@/shared/lib/recordTitle";
export function ReadOnlyRecord<T extends object>({
  query,
  basePath,
  title,
}: {
  query: UseQueryResult<T, Error>;
  basePath: string;
  title: string;
}) {
  const row = query.data;
  const leadId: unknown = row && Reflect.get(row, "lead_id");
  return (
    <RecordSheet
      title={row ? recordTitle(row, title) : title}
      description={title}
      basePath={basePath}
    >
      <OperationError message={query.error?.message} />
      {query.isPending && (
        <p className="text-muted-foreground">Loading record…</p>
      )}
      {row && (
        <>
          {typeof leadId === "string" && (
            <Link
              className={buttonVariants({ variant: "outline" })}
              to={`/leads/${encodeURIComponent(leadId)}`}
            >
              Open lead
            </Link>
          )}
          <RecordDetails row={row} />
        </>
      )}
    </RecordSheet>
  );
}
