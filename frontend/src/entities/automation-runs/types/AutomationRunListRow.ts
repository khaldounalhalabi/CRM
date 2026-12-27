import type { AutomationRun } from "./AutomationRun";
export type AutomationRunListRow = Pick<
  AutomationRun,
  "id" | "task_name" | "status" | "started_at" | "finished_at" | "details"
>;
