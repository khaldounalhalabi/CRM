import { useState } from "react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/shared/ui/button";
import { RecordSheet } from "@/shared/components/RecordSheet";
import { RecordDetails } from "@/shared/components/RecordDetails";
import { OperationError } from "@/shared/components/OperationError";
import { useFollowUp } from "@/entities/follow-ups/hooks/useFollowUp";
import { useUpdateFollowUp } from "@/entities/follow-ups/hooks/useUpdateFollowUp";
import { FollowUpForm } from "@/entities/follow-ups/components/FollowUpForm";
export function FollowUpRecord({ id }: { id: string }) {
  const [editing, setEditing] = useState(false);
  const record = useFollowUp(id);
  const update = useUpdateFollowUp();
  const row = record.data;
  return (
    <RecordSheet
      title="Follow-up"
      description="Follow-ups"
      basePath="/follow-ups"
    >
      <OperationError message={record.error?.message} />
      {record.isPending && (
        <p className="text-muted-foreground">Loading record…</p>
      )}
      {row &&
        (editing ? (
          <FollowUpForm
            row={row}
            busy={update.isPending}
            error={update.error?.message}
            onSubmit={(values) =>
              update.mutate(
                { id, values },
                { onSuccess: () => setEditing(false) },
              )
            }
          />
        ) : (
          <>
            <div className="flex gap-2">
              {!["sent", "cancelled"].includes(row.state) && (
                <Button variant="outline" onClick={() => setEditing(true)}>
                  Edit record
                </Button>
              )}
              <Link
                className={buttonVariants({ variant: "outline" })}
                to={`/leads/${row.lead_id}`}
              >
                Open lead
              </Link>
            </div>
            <RecordDetails row={row} />
          </>
        ))}
    </RecordSheet>
  );
}
