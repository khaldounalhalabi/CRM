import type { Lead } from "./Lead";
import type { DatabaseRow } from "@/shared/types/DatabaseRow";
export type LeadDossier = {
  row: Lead & {
    recipient_state?: string;
    discovery_channel?: string;
    outreach_channel?: string;
  };
  company: DatabaseRow<"companies">;
  contacts: (Pick<
    DatabaseRow<"contacts">,
    "id" | "name" | "email" | "job_title" | "verification_status" | "source_url"
  > & { associated: boolean; suppressed: boolean })[];
  notes: DatabaseRow<"lead_notes">[];
  messages: DatabaseRow<"messages">[];
  followups: DatabaseRow<"follow_ups">[];
  activities: DatabaseRow<"activities">[];
};
