import type { FollowUp } from "./FollowUp";
export type FollowUpListRow = Pick<
  FollowUp,
  | "id"
  | "lead_id"
  | "step"
  | "state"
  | "due_at"
  | "sent_message_id"
  | "created_at"
>;
