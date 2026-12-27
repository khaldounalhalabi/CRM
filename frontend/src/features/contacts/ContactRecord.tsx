import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { RecordSheet } from "@/shared/components/RecordSheet";
import { RecordDetails } from "@/shared/components/RecordDetails";
import { OperationError } from "@/shared/components/OperationError";
import { recordTitle } from "@/shared/lib/recordTitle";
import { useRecordNavigation } from "@/shared/hooks/useRecordNavigation";
import { useContact } from "@/entities/contacts/hooks/useContact";
import { useCreateContact } from "@/entities/contacts/hooks/useCreateContact";
import { useUpdateContact } from "@/entities/contacts/hooks/useUpdateContact";
import { ContactForm } from "@/entities/contacts/components/ContactForm";
import { useCompanyOptions } from "@/entities/companies/hooks/useCompanyOptions";

export function ContactRecord({ id }: { id: string }) {
  const isNew = id === "new";
  const [editing, setEditing] = useState(isNew);
  const record = useContact(isNew ? undefined : id);
  const create = useCreateContact();
  const update = useUpdateContact();
  const navigate = useRecordNavigation("/contacts");
  const companies = useCompanyOptions(editing);
  const options = (companies.data ?? []).map((company) => ({
    value: company.id,
    label: `${company.name} (${company.domain})`,
  }));
  const row = record.data;
  return (
    <RecordSheet
      title={
        isNew ? "New contact" : row ? recordTitle(row, "Contacts") : "Contacts"
      }
      description="Contacts"
      basePath="/contacts"
    >
      <OperationError
        message={record.error?.message || companies.error?.message}
      />
      {!isNew && record.isPending && (
        <p className="text-muted-foreground">Loading record…</p>
      )}
      {editing && companies.isPending && (
        <p className="text-muted-foreground">Loading companies…</p>
      )}
      {editing &&
        (isNew || row) &&
        !companies.isPending &&
        !companies.isError && (
          <ContactForm
            row={row}
            companies={options}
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
