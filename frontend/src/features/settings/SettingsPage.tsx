import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useSettings } from "@/entities/settings/hooks/useSettings";
import { SettingTable } from "@/entities/settings/components/SettingTable";
import { useSetting } from "@/entities/settings/hooks/useSetting";
import { ReadOnlyRecord } from "@/shared/components/ReadOnlyRecord";
export function SettingsPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useSettings(params);
  const detail = useSetting(recordId);
  return (
    <>
      <SettingTable query={list} />
      {recordId && (
        <ReadOnlyRecord
          key={recordId}
          query={detail}
          basePath="/settings"
          title="Settings"
        />
      )}
    </>
  );
}
