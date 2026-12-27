import type { Database } from "@database/types";
import type { TableName } from "./TableName";
export type DatabaseRow<T extends TableName> =
  Database["freelance_crm"]["Tables"][T]["Row"];
