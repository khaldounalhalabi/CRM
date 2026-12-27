import { EntityRepository } from "@/shared/api/EntityRepository";
import type { FollowUpListRow } from "../types/FollowUpListRow";
import type { z } from "zod";
import type { updateFollowUpSchema } from "../validation/updateFollowUpSchema";
import { invokeFunction } from "@/shared/api/invokeFunction";
import type { FollowUp } from "../types/FollowUp";

export class FollowUpRepository extends EntityRepository<
  "follow_ups",
  FollowUpListRow
> {
  protected readonly table = "follow_ups";
  protected readonly columns = [
    "id",
    "lead_id",
    "step",
    "state",
    "due_at",
    "sent_message_id",
    "created_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "due_at";
  async edit(id: string, values: z.output<typeof updateFollowUpSchema>) {
    const { row } = await invokeFunction<{ row: FollowUp }>(
      "crm-change-follow-up",
      { id, values },
    );
    return row;
  }
}
