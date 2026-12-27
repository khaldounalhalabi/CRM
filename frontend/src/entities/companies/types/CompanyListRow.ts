import type { Company } from "./Company";
export type CompanyListRow = Pick<
  Company,
  "id" | "name" | "domain" | "website" | "market" | "created_at"
>;
