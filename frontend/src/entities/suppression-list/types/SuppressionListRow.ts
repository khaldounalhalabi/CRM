import type { Suppression } from "./Suppression";
export type SuppressionListRow = Pick<
  Suppression,
  "email" | "reason" | "source_message_id" | "created_at"
>;
