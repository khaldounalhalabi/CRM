import { EntityRepository } from "@/shared/api/EntityRepository";
import type { ActivityListRow } from "../types/ActivityListRow";

export class ActivityRepository extends EntityRepository<
  "activities",
  ActivityListRow
> {
  protected readonly table = "activities";
  protected readonly columns = [
    "id",
    "lead_id",
    "event_type",
    "details",
    "occurred_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "occurred_at";
}
