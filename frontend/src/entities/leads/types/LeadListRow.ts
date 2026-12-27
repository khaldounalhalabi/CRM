import type { Lead } from "./Lead";
export type LeadListRow = Pick<
  Lead,
  "id" | "title" | "status" | "fit_score" | "next_action"
> & {
  company: string;
  discovery_channel: string;
  outreach_channel: string;
  latest_touch: string | null;
  recipient_state: string;
  due_at: string | null;
  follow_state: string | null;
};
