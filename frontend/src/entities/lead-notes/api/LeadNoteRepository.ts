import { EntityRepository } from "@/shared/api/EntityRepository";
import type { LeadNoteListRow } from "../types/LeadNoteListRow";
import type { z } from "zod";
import type { createLeadNoteSchema } from "../validation/createLeadNoteSchema";

export class LeadNoteRepository extends EntityRepository<
  "lead_notes",
  LeadNoteListRow
> {
  protected readonly table = "lead_notes";
  protected readonly columns = [
    "id",
    "lead_id",
    "note_type",
    "content",
    "created_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "created_at";
  async create(values: z.output<typeof createLeadNoteSchema>) {
    const { data, error } = await this.client()
      .from("lead_notes")
      .insert(values)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
}
