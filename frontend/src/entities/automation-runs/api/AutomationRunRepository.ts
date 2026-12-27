import { EntityRepository } from "@/shared/api/EntityRepository";
import type { AutomationRunListRow } from "../types/AutomationRunListRow";

export class AutomationRunRepository extends EntityRepository<
  "automation_runs",
  AutomationRunListRow
> {
  protected readonly table = "automation_runs";
  protected readonly columns = [
    "id",
    "task_name",
    "status",
    "started_at",
    "finished_at",
    "details",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "started_at";
}
