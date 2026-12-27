import { EntityRepository } from "@/shared/api/EntityRepository";
import type { ContactListRow } from "../types/ContactListRow";
import type { z } from "zod";
import type { createContactSchema } from "../validation/createContactSchema";
import type { updateContactSchema } from "../validation/updateContactSchema";

export class ContactRepository extends EntityRepository<
  "contacts",
  ContactListRow
> {
  protected readonly table = "contacts";
  protected readonly columns = [
    "id",
    "company_id",
    "name",
    "email",
    "job_title",
    "apollo_id",
    "source_url",
    "verification_status",
    "created_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "created_at";
  async create(values: z.output<typeof createContactSchema>) {
    const { data, error } = await this.client()
      .from("contacts")
      .insert(values)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  async edit(id: string, values: z.output<typeof updateContactSchema>) {
    const { data, error } = await this.client()
      .from("contacts")
      .update(values)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
}
