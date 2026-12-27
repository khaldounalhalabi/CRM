import type { LeadListRow } from "@/entities/leads/types/LeadListRow";
import type { Lead } from "@/entities/leads/types/Lead";
import type { AutomationRun } from "@/entities/automation-runs/types/AutomationRun";
export type Overview = {
  counts: {
    leads: number;
    companies: number;
    contacts: number;
    due_followups: number;
    active: number;
    won: number;
  };
  pipeline: { status: string; count: number }[];
  recent: (Pick<
    Lead,
    "id" | "title" | "status" | "fit_score" | "updated_at"
  > & { company: string })[];
  runs: (Pick<
    AutomationRun,
    "task_name" | "status" | "started_at" | "finished_at"
  > & { evidence: string })[];
  queue: LeadListRow[];
  metrics: { metric: string; channel: string; count: number }[];
  zone: string;
};
