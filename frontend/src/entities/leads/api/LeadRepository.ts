import { EntityRepository } from "@/shared/api/EntityRepository";
import type { LeadListRow } from "../types/LeadListRow";
import type { z } from "zod";
import type { createLeadSchema } from "../validation/createLeadSchema";
import type { updateLeadSchema } from "../validation/updateLeadSchema";
import { invokeFunction } from "@/shared/api/invokeFunction";
import type { Lead } from "../types/Lead";
import type { ListParams } from "@/shared/types/ListParams";
import type { Page } from "@/shared/types/Page";
import type { LeadDossier } from "../types/LeadDossier";

export class LeadRepository extends EntityRepository<"leads", LeadListRow> {
  protected readonly table = "leads";
  protected readonly columns = [
    "id",
    "company_id",
    "title",
    "opportunity_key",
    "status",
    "fit_score",
    "demand_type",
    "next_action",
    "updated_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "updated_at";
  async create(values: z.output<typeof createLeadSchema>) {
    const { data, error } = await this.client()
      .from("leads")
      .insert(values)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  async edit(id: string, values: z.output<typeof updateLeadSchema>) {
    const { row } = await invokeFunction<{ row: Lead }>("crm-update-lead", {
      id,
      values,
    });
    return row;
  }
  override list(params: ListParams): Promise<Page<LeadListRow>> {
    return invokeFunction("crm-lead-insights", { action: "list", ...params });
  }
  dossier(id: string): Promise<LeadDossier> {
    return invokeFunction("crm-lead-insights", { action: "get", id });
  }
}
