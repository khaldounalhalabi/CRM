import { EntityRepository } from "@/shared/api/EntityRepository";
import type { SettingListRow } from "../types/SettingListRow";

export class SettingRepository extends EntityRepository<
  "settings",
  SettingListRow
> {
  protected readonly table = "settings";
  protected readonly columns = ["key", "value", "updated_at"] as const;
  protected readonly key = "key";
  protected readonly order = "key";
}
