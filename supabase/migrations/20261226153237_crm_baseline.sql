-- PROPOSED LOCAL-ONLY CRM baseline and scoped API permissions.
-- Source: read-only catalog inventory of existing freelance_crm. No remote execution.
BEGIN;
CREATE ROLE portfolio_acquisition_reader NOLOGIN;
CREATE ROLE crm_edge_api NOLOGIN;
GRANT crm_edge_api TO postgres;
CREATE SCHEMA freelance_crm;
REVOKE ALL ON SCHEMA freelance_crm FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA freelance_crm TO portfolio_acquisition_reader, crm_edge_api;

CREATE TABLE freelance_crm."activities" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid,
  "event_type" text NOT NULL,
  "details" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE freelance_crm."automation_runs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "task_name" text NOT NULL,
  "started_at" timestamp with time zone DEFAULT now() NOT NULL,
  "finished_at" timestamp with time zone,
  "status" text DEFAULT 'running'::text NOT NULL,
  "details" jsonb DEFAULT '{}'::jsonb NOT NULL
);
CREATE TABLE freelance_crm."companies" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "domain" text NOT NULL,
  "website" text,
  "market" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE freelance_crm."contacts" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "company_id" uuid NOT NULL,
  "email" text,
  "name" text,
  "job_title" text,
  "apollo_id" text,
  "source_url" text,
  "verification_status" text DEFAULT 'unverified'::text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE freelance_crm."follow_ups" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid NOT NULL,
  "step" smallint NOT NULL,
  "due_at" timestamp with time zone NOT NULL,
  "state" text DEFAULT 'proposed'::text NOT NULL,
  "sent_message_id" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE freelance_crm."lead_notes" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid NOT NULL,
  "note_type" text NOT NULL,
  "content" text NOT NULL,
  "source_url" text,
  "source_message_id" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE freelance_crm."leads" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "company_id" uuid NOT NULL,
  "opportunity_key" text NOT NULL,
  "title" text NOT NULL,
  "status" text DEFAULT 'discovered'::text NOT NULL,
  "fit_score" integer,
  "fit_reason" text,
  "recommended_service" text,
  "demand_type" text DEFAULT 'unverified'::text NOT NULL,
  "evidence_url" text,
  "evidence_date" date,
  "evidence_verified_at" timestamp with time zone,
  "eligibility_notes" text,
  "first_contact_draft" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "research_context" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "handover_summary" text,
  "next_action" text,
  "context_updated_at" timestamp with time zone
);
CREATE TABLE freelance_crm."messages" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid NOT NULL,
  "contact_id" uuid,
  "gmail_message_id" text NOT NULL,
  "gmail_thread_id" text NOT NULL,
  "direction" text NOT NULL,
  "sender" text NOT NULL,
  "recipient" text NOT NULL,
  "subject" text,
  "summary" text,
  "occurred_at" timestamp with time zone NOT NULL,
  "classification" text,
  "notification_recorded_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "body_text" text
);
CREATE TABLE freelance_crm."settings" (
  "key" text NOT NULL,
  "value" jsonb NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE freelance_crm."suppression_list" (
  "email" text NOT NULL,
  "reason" text NOT NULL,
  "source_message_id" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE freelance_crm."leads" ADD CONSTRAINT "leads_company_id_opportunity_key_key" UNIQUE (company_id, opportunity_key);
ALTER TABLE freelance_crm."leads" ADD CONSTRAINT "leads_demand_type_check" CHECK (demand_type = ANY (ARRAY['unverified'::text, 'advertised_contract'::text, 'hiring_signal'::text, 'inferred'::text, 'inbound'::text]));
ALTER TABLE freelance_crm."leads" ADD CONSTRAINT "leads_fit_score_check" CHECK (fit_score >= 0 AND fit_score <= 100);
ALTER TABLE freelance_crm."leads" ADD CONSTRAINT "leads_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."leads" ADD CONSTRAINT "leads_status_check" CHECK (status = ANY (ARRAY['discovered'::text, 'qualified'::text, 'approved'::text, 'awaiting_reply'::text, 'interested'::text, 'meeting'::text, 'proposal'::text, 'negotiation'::text, 'won'::text, 'lost'::text, 'not_interested'::text, 'unsubscribed'::text, 'bounced'::text, 'on_hold'::text]));
ALTER TABLE freelance_crm."companies" ADD CONSTRAINT "companies_domain_check" CHECK (domain = lower(domain));
ALTER TABLE freelance_crm."companies" ADD CONSTRAINT "companies_domain_key" UNIQUE (domain);
ALTER TABLE freelance_crm."companies" ADD CONSTRAINT "companies_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_apollo_id_key" UNIQUE (apollo_id);
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_check" CHECK (email IS NOT NULL OR apollo_id IS NOT NULL);
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_email_check" CHECK (email = lower(email));
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_email_key" UNIQUE (email);
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_verification_status_check" CHECK (verification_status = ANY (ARRAY['unverified'::text, 'publicly_listed'::text, 'provider_verified'::text, 'bounced'::text]));
ALTER TABLE freelance_crm."follow_ups" ADD CONSTRAINT "follow_ups_lead_id_step_key" UNIQUE (lead_id, step);
ALTER TABLE freelance_crm."follow_ups" ADD CONSTRAINT "follow_ups_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."follow_ups" ADD CONSTRAINT "follow_ups_state_check" CHECK (state = ANY (ARRAY['proposed'::text, 'approved'::text, 'sent'::text, 'cancelled'::text, 'paused'::text]));
ALTER TABLE freelance_crm."follow_ups" ADD CONSTRAINT "follow_ups_step_check" CHECK (step > 0);
ALTER TABLE freelance_crm."suppression_list" ADD CONSTRAINT "suppression_list_email_check" CHECK (email = lower(email));
ALTER TABLE freelance_crm."suppression_list" ADD CONSTRAINT "suppression_list_pkey" PRIMARY KEY (email);
ALTER TABLE freelance_crm."activities" ADD CONSTRAINT "activities_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."automation_runs" ADD CONSTRAINT "automation_runs_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."automation_runs" ADD CONSTRAINT "automation_runs_status_check" CHECK (status = ANY (ARRAY['running'::text, 'completed'::text, 'failed'::text, 'partial'::text]));
ALTER TABLE freelance_crm."settings" ADD CONSTRAINT "settings_pkey" PRIMARY KEY (key);
ALTER TABLE freelance_crm."messages" ADD CONSTRAINT "messages_direction_check" CHECK (direction = ANY (ARRAY['outbound'::text, 'inbound'::text]));
ALTER TABLE freelance_crm."messages" ADD CONSTRAINT "messages_gmail_message_id_key" UNIQUE (gmail_message_id);
ALTER TABLE freelance_crm."messages" ADD CONSTRAINT "messages_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."lead_notes" ADD CONSTRAINT "lead_notes_note_type_check" CHECK (note_type = ANY (ARRAY['research'::text, 'conversation'::text, 'requirement'::text, 'decision'::text, 'commitment'::text, 'handover'::text, 'correction'::text]));
ALTER TABLE freelance_crm."lead_notes" ADD CONSTRAINT "lead_notes_pkey" PRIMARY KEY (id);
ALTER TABLE freelance_crm."leads" ADD CONSTRAINT "leads_company_id_fkey" FOREIGN KEY (company_id) REFERENCES freelance_crm.companies(id);
ALTER TABLE freelance_crm."contacts" ADD CONSTRAINT "contacts_company_id_fkey" FOREIGN KEY (company_id) REFERENCES freelance_crm.companies(id);
ALTER TABLE freelance_crm."follow_ups" ADD CONSTRAINT "follow_ups_lead_id_fkey" FOREIGN KEY (lead_id) REFERENCES freelance_crm.leads(id);
ALTER TABLE freelance_crm."follow_ups" ADD CONSTRAINT "follow_ups_sent_message_id_fkey" FOREIGN KEY (sent_message_id) REFERENCES freelance_crm.messages(id);
ALTER TABLE freelance_crm."activities" ADD CONSTRAINT "activities_lead_id_fkey" FOREIGN KEY (lead_id) REFERENCES freelance_crm.leads(id);
ALTER TABLE freelance_crm."messages" ADD CONSTRAINT "messages_contact_id_fkey" FOREIGN KEY (contact_id) REFERENCES freelance_crm.contacts(id);
ALTER TABLE freelance_crm."messages" ADD CONSTRAINT "messages_lead_id_fkey" FOREIGN KEY (lead_id) REFERENCES freelance_crm.leads(id);
ALTER TABLE freelance_crm."lead_notes" ADD CONSTRAINT "lead_notes_lead_id_fkey" FOREIGN KEY (lead_id) REFERENCES freelance_crm.leads(id);
CREATE INDEX leads_status_created_at_idx ON freelance_crm.leads USING btree (status, created_at);
CREATE INDEX contacts_company_id_idx ON freelance_crm.contacts USING btree (company_id);
CREATE INDEX follow_ups_state_due_at_idx ON freelance_crm.follow_ups USING btree (state, due_at);
CREATE INDEX follow_ups_sent_message_id_idx ON freelance_crm.follow_ups USING btree (sent_message_id);
CREATE INDEX activities_lead_id_occurred_at_idx ON freelance_crm.activities USING btree (lead_id, occurred_at);
CREATE INDEX automation_runs_task_name_started_at_idx ON freelance_crm.automation_runs USING btree (task_name, started_at);
CREATE INDEX messages_lead_id_occurred_at_idx ON freelance_crm.messages USING btree (lead_id, occurred_at);
CREATE INDEX messages_contact_id_idx ON freelance_crm.messages USING btree (contact_id);
CREATE INDEX messages_gmail_thread_id_idx ON freelance_crm.messages USING btree (gmail_thread_id);
CREATE INDEX lead_notes_lead_id_created_at_idx ON freelance_crm.lead_notes USING btree (lead_id, created_at);
ALTER TABLE freelance_crm."activities" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."activities" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."activities" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."activities" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."automation_runs" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."automation_runs" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."automation_runs" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."automation_runs" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."companies" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."companies" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."companies" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."companies" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."contacts" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."contacts" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."contacts" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."contacts" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."follow_ups" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."follow_ups" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."follow_ups" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."follow_ups" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."lead_notes" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."lead_notes" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."lead_notes" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."lead_notes" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."leads" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."leads" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."leads" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."leads" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."messages" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."messages" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."messages" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."messages" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."settings" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."settings" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."settings" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."settings" FOR SELECT TO crm_edge_api USING (true);
ALTER TABLE freelance_crm."suppression_list" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE freelance_crm."suppression_list" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON freelance_crm."suppression_list" TO crm_edge_api;
CREATE POLICY crm_edge_select ON freelance_crm."suppression_list" FOR SELECT TO crm_edge_api USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."contacts" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."messages" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."follow_ups" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."leads" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."companies" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."activities" FOR SELECT TO portfolio_acquisition_reader USING (((lead_id IS NOT NULL) AND (event_type = 'auto_reply_received'::text)));
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."lead_notes" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."suppression_list" FOR SELECT TO portfolio_acquisition_reader USING (true);
CREATE POLICY "portfolio_acquisition_read" ON freelance_crm."settings" FOR SELECT TO portfolio_acquisition_reader USING ((key = 'timezone'::text));
GRANT SELECT ("id", "lead_id", "event_type", "occurred_at") ON freelance_crm."activities" TO portfolio_acquisition_reader;
GRANT SELECT ("id", "name", "domain", "website", "market") ON freelance_crm."companies" TO portfolio_acquisition_reader;
GRANT SELECT ("id", "company_id", "email", "name", "job_title", "source_url", "verification_status") ON freelance_crm."contacts" TO portfolio_acquisition_reader;
GRANT SELECT ("id", "lead_id", "step", "due_at", "state", "sent_message_id", "created_at") ON freelance_crm."follow_ups" TO portfolio_acquisition_reader;
GRANT SELECT ("id", "lead_id", "note_type", "content", "source_url", "created_at") ON freelance_crm."lead_notes" TO portfolio_acquisition_reader;
GRANT SELECT ("id", "company_id", "title", "status", "fit_score", "fit_reason", "recommended_service", "demand_type", "evidence_url", "evidence_date", "evidence_verified_at", "eligibility_notes", "created_at", "research_context", "handover_summary", "next_action", "context_updated_at") ON freelance_crm."leads" TO portfolio_acquisition_reader;
GRANT SELECT ("id", "lead_id", "contact_id", "gmail_message_id", "gmail_thread_id", "direction", "sender", "recipient", "subject", "summary", "occurred_at", "classification") ON freelance_crm."messages" TO portfolio_acquisition_reader;
GRANT SELECT ("key", "value") ON freelance_crm."settings" TO portfolio_acquisition_reader;
GRANT SELECT ("email") ON freelance_crm."suppression_list" TO portfolio_acquisition_reader;
GRANT INSERT ON freelance_crm."companies" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."companies" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT INSERT ON freelance_crm."contacts" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."contacts" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT INSERT ON freelance_crm."leads" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."leads" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT INSERT ON freelance_crm."follow_ups" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."follow_ups" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT INSERT ON freelance_crm."suppression_list" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."suppression_list" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT INSERT ON freelance_crm."lead_notes" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."lead_notes" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT INSERT ON freelance_crm."activities" TO crm_edge_api;
CREATE POLICY crm_edge_insert ON freelance_crm."activities" FOR INSERT TO crm_edge_api WITH CHECK (true);
GRANT UPDATE ON freelance_crm."companies" TO crm_edge_api;
CREATE POLICY crm_edge_update ON freelance_crm."companies" FOR UPDATE TO crm_edge_api USING (true) WITH CHECK (true);
GRANT UPDATE ON freelance_crm."contacts" TO crm_edge_api;
CREATE POLICY crm_edge_update ON freelance_crm."contacts" FOR UPDATE TO crm_edge_api USING (true) WITH CHECK (true);
GRANT UPDATE ON freelance_crm."leads" TO crm_edge_api;
CREATE POLICY crm_edge_update ON freelance_crm."leads" FOR UPDATE TO crm_edge_api USING (true) WITH CHECK (true);
GRANT UPDATE ON freelance_crm."follow_ups" TO crm_edge_api;
CREATE POLICY crm_edge_update ON freelance_crm."follow_ups" FOR UPDATE TO crm_edge_api USING (true) WITH CHECK (true);
COMMIT;
