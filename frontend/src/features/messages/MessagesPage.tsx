import { useParams } from "react-router";
import { useListFilters } from "@/shared/hooks/useListFilters";
import { useMessages } from "@/entities/messages/hooks/useMessages";
import { MessageTable } from "@/entities/messages/components/MessageTable";
import { useMessage } from "@/entities/messages/hooks/useMessage";
import { ReadOnlyRecord } from "@/shared/components/ReadOnlyRecord";
export function MessagesPage() {
  const { recordId } = useParams();
  const { params } = useListFilters();
  const list = useMessages(params);
  const detail = useMessage(recordId);
  return (
    <>
      <MessageTable query={list} />
      {recordId && (
        <ReadOnlyRecord
          key={recordId}
          query={detail}
          basePath="/messages"
          title="Correspondence"
        />
      )}
    </>
  );
}
