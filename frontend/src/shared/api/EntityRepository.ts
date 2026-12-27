import type { TableName } from "@/shared/types/TableName";
import type { DatabaseRow } from "@/shared/types/DatabaseRow";
import type { ListParams } from "@/shared/types/ListParams";
import type { Page } from "@/shared/types/Page";
import { PAGE_SIZE } from "@/shared/config/PAGE_SIZE";
import { requireSupabase } from "./requireSupabase";
import { invokeFunction } from "./invokeFunction";

export abstract class EntityRepository<
  T extends TableName,
  ListRow = DatabaseRow<T>,
> {
  protected abstract readonly table: T;
  protected abstract readonly columns: readonly (keyof DatabaseRow<T> &
    string)[];
  protected abstract readonly order: keyof DatabaseRow<T> & string;
  protected abstract readonly key: keyof DatabaseRow<T> & string;

  protected readonly client: typeof requireSupabase;

  constructor(client = requireSupabase) {
    this.client = client;
  }

  async list(params: ListParams): Promise<Page<ListRow>> {
    if (params.search.trim())
      return invokeFunction("crm-search", { table: this.table, ...params });
    const { data, error, count } = await this.client()
      .from(this.table)
      .select(this.columns.join(","), { count: "exact" })
      .order(this.order, { ascending: false })
      .order(this.key)
      .range(params.offset, params.offset + PAGE_SIZE - 1)
      .overrideTypes<ListRow[], { merge: false }>();
    if (error) throw new Error(error.message);
    return { rows: data ?? [], total: count ?? 0 };
  }

  async get(id: string): Promise<DatabaseRow<T>> {
    const { data, error } = await this.client()
      .from(this.table)
      .select("*")
      .filter(this.key, "eq", id)
      .single();
    if (error || !data) throw new Error(error?.message ?? "Record not found.");
    return data as unknown as DatabaseRow<T>;
  }
}
