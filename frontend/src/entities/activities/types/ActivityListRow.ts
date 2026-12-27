import type { Activity } from "./Activity";
export type ActivityListRow = Pick<
  Activity,
  "id" | "lead_id" | "event_type" | "details" | "occurred_at"
>;
