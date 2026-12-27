import { EntityRepository } from "@/shared/api/EntityRepository";
import type { SuppressionListRow } from "../types/SuppressionListRow";
import type { z } from "zod";
import type { createSuppressionSchema } from "../validation/createSuppressionSchema";
import { invokeFunction } from "@/shared/api/invokeFunction";
import type { Suppression } from "../types/Suppression";

export class SuppressionRepository extends EntityRepository<
  "suppression_list",
  SuppressionListRow
> {
  protected readonly table = "suppression_list";
  protected readonly columns = [
    "email",
    "reason",
    "source_message_id",
    "created_at",
  ] as const;
  protected readonly key = "email";
  protected readonly order = "created_at";
  async create(values: z.output<typeof createSuppressionSchema>) {
    const { row } = await invokeFunction<{ row: Suppression }>(
      "crm-add-suppression",
      { values },
    );
    return row;
  }
}
