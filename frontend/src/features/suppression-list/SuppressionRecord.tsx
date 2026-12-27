import { RecordSheet } from "@/shared/components/RecordSheet";
import { ReadOnlyRecord } from "@/shared/components/ReadOnlyRecord";
import { useRecordNavigation } from "@/shared/hooks/useRecordNavigation";
import { useSuppression } from "@/entities/suppression-list/hooks/useSuppression";
import { useCreateSuppression } from "@/entities/suppression-list/hooks/useCreateSuppression";
import { SuppressionForm } from "@/entities/suppression-list/components/SuppressionForm";
export function SuppressionRecord({ id }: { id: string }) {
  const isNew = id === "new";
  const record = useSuppression(isNew ? undefined : id);
  const create = useCreateSuppression();
  const navigate = useRecordNavigation("/suppression-list");
  if (!isNew)
    return (
      <ReadOnlyRecord
        query={record}
        title="Suppression"
        basePath="/suppression-list"
      />
    );
  return (
    <RecordSheet
      title="New suppression"
      description="Suppression"
      basePath="/suppression-list"
    >
      <SuppressionForm
        busy={create.isPending}
        error={create.error?.message}
        onSubmit={(values) =>
          create.mutate(values, { onSuccess: (saved) => navigate(saved.email) })
        }
      />
    </RecordSheet>
  );
}
