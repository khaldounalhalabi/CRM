import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { RecordSheet } from "@/shared/components/RecordSheet";
import { RecordDetails } from "@/shared/components/RecordDetails";
import { OperationError } from "@/shared/components/OperationError";
import { recordTitle } from "@/shared/lib/recordTitle";
import { useRecordNavigation } from "@/shared/hooks/useRecordNavigation";
import { useLeadDossier } from "@/entities/leads/hooks/useLeadDossier";
import { useCreateLead } from "@/entities/leads/hooks/useCreateLead";
import { useUpdateLead } from "@/entities/leads/hooks/useUpdateLead";
import { LeadForm } from "@/entities/leads/components/LeadForm";
import { useCompanyOptions } from "@/entities/companies/hooks/useCompanyOptions";
import { RelatedRecords } from "@/shared/components/RelatedRecords";
import { LeadNoteForm } from "@/entities/lead-notes/components/LeadNoteForm";

export function LeadRecord({ id }: { id: string }) {
  const isNew = id === "new";
  const [editing, setEditing] = useState(isNew);
  const record = useLeadDossier(isNew ? undefined : id);
  const create = useCreateLead();
  const update = useUpdateLead();
  const navigate = useRecordNavigation("/leads");
  const companies = useCompanyOptions(editing);
  const options = (companies.data ?? []).map((company) => ({
    value: company.id,
    label: `${company.name} (${company.domain})`,
  }));
  const row = record.data?.row;
  return (
    <RecordSheet
      title={isNew ? "New lead" : row ? recordTitle(row, "Leads") : "Leads"}
      description="Leads"
      basePath="/leads"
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
          <LeadForm
            row={row}
            companies={options}
            busy={create.isPending || update.isPending}
            error={create.error?.message ?? update.error?.message}
            onSubmit={(values) => {
              if (isNew) {
                const { status: _status, ...initialValues } = values;
                void _status;
                create.mutate(initialValues, {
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
          {record.data && (
            <>
              <RelatedRecords
                title="Company"
                rows={record.data.company ? [record.data.company] : []}
              />
              <RelatedRecords title="Contacts" rows={record.data.contacts} />
              <LeadNoteForm leadId={id} />
              <RelatedRecords title="Notes" rows={record.data.notes} />
              <RelatedRecords
                title="Correspondence"
                rows={record.data.messages}
              />
              <RelatedRecords title="Follow-ups" rows={record.data.followups} />
              <RelatedRecords title="Activity" rows={record.data.activities} />
            </>
          )}
        </>
      )}
    </RecordSheet>
  );
}
