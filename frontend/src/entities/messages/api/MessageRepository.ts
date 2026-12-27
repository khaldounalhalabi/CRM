import { EntityRepository } from "@/shared/api/EntityRepository";
import type { MessageListRow } from "../types/MessageListRow";

export class MessageRepository extends EntityRepository<
  "messages",
  MessageListRow
> {
  protected readonly table = "messages";
  protected readonly columns = [
    "id",
    "lead_id",
    "direction",
    "sender",
    "recipient",
    "subject",
    "summary",
    "classification",
    "occurred_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "occurred_at";
}
