import { EntityRepository } from "@/shared/api/EntityRepository";
import type { CompanyListRow } from "../types/CompanyListRow";
import type { z } from "zod";
import type { createCompanySchema } from "../validation/createCompanySchema";
import type { updateCompanySchema } from "../validation/updateCompanySchema";
import type { CompanyOption } from "../types/CompanyOption";

export class CompanyRepository extends EntityRepository<
  "companies",
  CompanyListRow
> {
  protected readonly table = "companies";
  protected readonly columns = [
    "id",
    "name",
    "domain",
    "website",
    "market",
    "created_at",
  ] as const;
  protected readonly key = "id";
  protected readonly order = "created_at";
  async create(values: z.output<typeof createCompanySchema>) {
    const { data, error } = await this.client()
      .from("companies")
      .insert(values)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  async edit(id: string, values: z.output<typeof updateCompanySchema>) {
    const { data, error } = await this.client()
      .from("companies")
      .update(values)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  async options(): Promise<CompanyOption[]> {
    const options: CompanyOption[] = [];
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await this.client()
        .from(this.table)
        .select("id,name,domain")
        .order("name")
        .order("id")
        .range(offset, offset + pageSize - 1);
      if (error) throw new Error(error.message);
      options.push(...data);
      if (data.length < pageSize) return options;
    }
  }
}
