import type { Message } from "./Message";
export type MessageListRow = Pick<
  Message,
  | "id"
  | "lead_id"
  | "direction"
  | "sender"
  | "recipient"
  | "subject"
  | "summary"
  | "classification"
  | "occurred_at"
>;
