import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { RecordSheet } from "@/shared/components/RecordSheet";
import { RecordDetails } from "@/shared/components/RecordDetails";
import { OperationError } from "@/shared/components/OperationError";
import { recordTitle } from "@/shared/lib/recordTitle";
import { useRecordNavigation } from "@/shared/hooks/useRecordNavigation";
import { useCompany } from "@/entities/companies/hooks/useCompany";
import { useCreateCompany } from "@/entities/companies/hooks/useCreateCompany";
import { useUpdateCompany } from "@/entities/companies/hooks/useUpdateCompany";
import { CompanyForm } from "@/entities/companies/components/CompanyForm";

export function CompanyRecord({ id }: { id: string }) {
  const isNew = id === "new";
  const [editing, setEditing] = useState(isNew);
  const record = useCompany(isNew ? undefined : id);
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const navigate = useRecordNavigation("/companies");
  const row = record.data;
  return (
    <RecordSheet
      title={
        isNew
          ? "New company"
          : row
            ? recordTitle(row, "Companies")
            : "Companies"
      }
      description="Companies"
      basePath="/companies"
    >
      <OperationError message={record.error?.message} />
      {!isNew && record.isPending && (
        <p className="text-muted-foreground">Loading record…</p>
      )}
      {editing && (isNew || row) && (
        <CompanyForm
          row={row}
          busy={create.isPending || update.isPending}
          error={create.error?.message ?? update.error?.message}
          onSubmit={(values) => {
            if (isNew) {
              create.mutate(values, {
                onSuccess: (saved) => navigate(saved.id),
              });
            } else {
              update.mutate(
                { id, values },
                { onSuccess: () => setEditing(false) },
              );
            }
          }}
        />
      )}
      {!editing && row && (
        <>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                update.reset();
                setEditing(true);
              }}
            >
              Edit record
            </Button>
          </div>
          <RecordDetails row={row} />
        </>
      )}
    </RecordSheet>
  );
}
