import type { Resource } from "@/lib/crm";
export type Field = {
  key: string;
  label?: string;
  type?: "text" | "textarea" | "number" | "date" | "select" | "company";
  required?: boolean;
  options?: string[];
};
export type ResourceConfig = {
  title: string;
  description: string;
  columns: string[];
  fields?: Field[];
  create?: boolean;
  appendOnly?: boolean;
};
const statuses = [
  "discovered",
  "qualified",
  "approved",
  "awaiting_reply",
  "interested",
  "meeting",
  "proposal",
  "negotiation",
  "won",
  "lost",
  "not_interested",
  "unsubscribed",
  "bounced",
  "on_hold",
];
export const resources: Record<Resource, ResourceConfig> = {
  leads: {
    title: "Leads",
    description: "Qualify opportunities and maintain the next action.",
    columns: [
      "title",
      "company",
      "status",
      "fit_score",
      "discovery_channel",
      "next_action",
      "due_at",
    ],
    create: true,
    fields: [
      { key: "company_id", type: "company", required: true },
      { key: "title", required: true },
      { key: "opportunity_key", required: true },
      { key: "status", type: "select", options: statuses },
      { key: "fit_score", type: "number" },
      {
        key: "demand_type",
        type: "select",
        options: [
          "unverified",
          "advertised_contract",
          "hiring_signal",
          "inferred",
          "inbound",
        ],
      },
      { key: "recommended_service" },
      { key: "evidence_url" },
      { key: "evidence_date", type: "date" },
      { key: "fit_reason", type: "textarea" },
      { key: "eligibility_notes", type: "textarea" },
      { key: "next_action", type: "textarea" },
      { key: "handover_summary", type: "textarea" },
      { key: "first_contact_draft", type: "textarea" },
    ],
  },
  companies: {
    title: "Companies",
    description: "Manage company records and normalized domains.",
    columns: ["name", "domain", "website", "market", "created_at"],
    create: true,
    fields: [
      { key: "name", required: true },
      { key: "domain", required: true },
      { key: "website" },
      { key: "market" },
    ],
  },
  contacts: {
    title: "Contacts",
    description: "Review and manage verified contact routes.",
    columns: [
      "name",
      "email",
      "job_title",
      "verification_status",
      "created_at",
    ],
    create: true,
    fields: [
      { key: "company_id", type: "company", required: true },
      { key: "name" },
      { key: "email" },
      { key: "job_title" },
      { key: "apollo_id" },
      { key: "source_url" },
      {
        key: "verification_status",
        type: "select",
        options: [
          "unverified",
          "publicly_listed",
          "provider_verified",
          "bounced",
        ],
      },
    ],
  },
  messages: {
    title: "Correspondence",
    description: "Verified message history from the CRM.",
    columns: [
      "subject",
      "direction",
      "sender",
      "recipient",
      "classification",
      "occurred_at",
    ],
  },
  follow_ups: {
    title: "Follow-ups",
    description: "Review proposed follow-ups, due dates and recorded outcomes.",
    columns: ["lead_id", "step", "state", "due_at", "created_at"],
    fields: [
      {
        key: "state",
        type: "select",
        options: ["paused", "cancelled"],
        required: true,
      },
    ],
  },
  lead_notes: {
    title: "Lead notes",
    description: "Research, conversations, commitments and handovers.",
    columns: ["note_type", "content", "created_at"],
  },
  activities: {
    title: "Activity",
    description: "Record history and workflow-level improvements.",
    columns: ["event_type", "lead_id", "details", "occurred_at"],
  },
  automation_runs: {
    title: "Automation runs",
    description: "Monitor the existing external scheduled workflows.",
    columns: ["task_name", "status", "started_at", "finished_at", "details"],
  },
  suppression_list: {
    title: "Suppression",
    description: "Respect opt-outs and failed contact routes.",
    columns: ["email", "reason", "created_at"],
    create: true,
    appendOnly: true,
    fields: [
      { key: "email", required: true },
      { key: "reason", type: "textarea", required: true },
      { key: "source_message_id" },
    ],
  },
  settings: {
    title: "Settings",
    description:
      "Inspect the acquisition policy and current CRM configuration.",
    columns: ["key", "value", "updated_at"],
  },
};
