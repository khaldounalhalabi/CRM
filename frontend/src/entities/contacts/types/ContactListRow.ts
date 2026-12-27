import type { Contact } from "./Contact";
export type ContactListRow = Pick<
  Contact,
  | "id"
  | "company_id"
  | "name"
  | "email"
  | "job_title"
  | "apollo_id"
  | "source_url"
  | "verification_status"
  | "created_at"
>;
