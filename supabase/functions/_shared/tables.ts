import type { Database } from "./database.types.ts";
type Tables = Database["freelance_crm"]["Tables"];
type ResourceConfig = {
  [Name in keyof Tables]: {
    key: keyof Tables[Name]["Row"];
    columns: readonly (keyof Tables[Name]["Row"])[];
    order: keyof Tables[Name]["Row"];
    writable: readonly (keyof Tables[Name]["Row"])[];
  };
};

export const tables = {
  leads: {
    key: "id",
    columns: [
      "id",
      "company_id",
      "title",
      "opportunity_key",
      "status",
      "fit_score",
      "demand_type",
      "next_action",
      "updated_at",
    ],
    order: "updated_at",
    writable: [
      "company_id",
      "title",
      "opportunity_key",
      "status",
      "fit_score",
      "fit_reason",
      "recommended_service",
      "demand_type",
      "evidence_url",
      "evidence_date",
      "eligibility_notes",
      "first_contact_draft",
      "handover_summary",
      "next_action",
    ],
  },
  companies: {
    key: "id",
    columns: ["id", "name", "domain", "website", "market", "created_at"],
    order: "created_at",
    writable: ["name", "domain", "website", "market"],
  },
  contacts: {
    key: "id",
    columns: [
      "id",
      "company_id",
      "name",
      "email",
      "job_title",
      "apollo_id",
      "source_url",
      "verification_status",
      "created_at",
    ],
    order: "created_at",
    writable: [
      "company_id",
      "name",
      "email",
      "job_title",
      "apollo_id",
      "source_url",
      "verification_status",
    ],
  },
  messages: {
    key: "id",
    columns: [
      "id",
      "lead_id",
      "direction",
      "sender",
      "recipient",
      "subject",
      "summary",
      "classification",
      "occurred_at",
    ],
    order: "occurred_at",
    writable: [],
  },
  follow_ups: {
    key: "id",
    columns: [
      "id",
      "lead_id",
      "step",
      "state",
      "due_at",
      "sent_message_id",
      "created_at",
    ],
    order: "due_at",
    writable: ["state"],
  },
  lead_notes: {
    key: "id",
    columns: ["id", "lead_id", "note_type", "content", "created_at"],
    order: "created_at",
    writable: ["lead_id", "note_type", "content", "source_url"],
  },
  activities: {
    key: "id",
    columns: ["id", "lead_id", "event_type", "details", "occurred_at"],
    order: "occurred_at",
    writable: [],
  },
  automation_runs: {
    key: "id",
    columns: [
      "id",
      "task_name",
      "status",
      "started_at",
      "finished_at",
      "details",
    ],
    order: "started_at",
    writable: [],
  },
  suppression_list: {
    key: "email",
    columns: ["email", "reason", "source_message_id", "created_at"],
    order: "created_at",
    writable: ["email", "reason", "source_message_id"],
  },
  settings: {
    key: "key",
    columns: ["key", "value", "updated_at"],
    order: "key",
    writable: [],
  },
} as const satisfies ResourceConfig;
