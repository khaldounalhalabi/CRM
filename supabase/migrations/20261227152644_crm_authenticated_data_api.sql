-- Authenticated dashboard access. Existing acquisition SQL and Edge roles retain their grants.
BEGIN;
GRANT USAGE ON SCHEMA freelance_crm TO authenticated;
GRANT SELECT ON freelance_crm.activities, freelance_crm.automation_runs, freelance_crm.companies,
  freelance_crm.contacts, freelance_crm.follow_ups, freelance_crm.lead_notes, freelance_crm.leads,
  freelance_crm.messages, freelance_crm.settings, freelance_crm.suppression_list TO authenticated;

DO $$
DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['activities','automation_runs','companies','contacts','follow_ups','lead_notes','leads','messages','settings','suppression_list'] LOOP
    EXECUTE format('CREATE POLICY crm_dashboard_read ON freelance_crm.%I FOR SELECT TO authenticated USING ((SELECT auth.uid()) IS NOT NULL AND NOT coalesce((SELECT (auth.jwt()->>''is_anonymous'')::boolean), false))', relation);
  END LOOP;
END $$;

GRANT INSERT (name, domain, website, market), UPDATE (name, domain, website, market)
  ON freelance_crm.companies TO authenticated;
GRANT INSERT (company_id, name, email, job_title, apollo_id, source_url, verification_status),
  UPDATE (company_id, name, email, job_title, apollo_id, source_url, verification_status)
  ON freelance_crm.contacts TO authenticated;
GRANT INSERT (company_id, title, opportunity_key, fit_score, fit_reason, recommended_service, demand_type,
  evidence_url, evidence_date, eligibility_notes, first_contact_draft, handover_summary, next_action)
  ON freelance_crm.leads TO authenticated;
GRANT INSERT (lead_id, note_type, content, source_url) ON freelance_crm.lead_notes TO authenticated;

DO $$
DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['companies','contacts','leads','lead_notes'] LOOP
    EXECUTE format('CREATE POLICY crm_dashboard_insert ON freelance_crm.%I FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) IS NOT NULL AND NOT coalesce((SELECT (auth.jwt()->>''is_anonymous'')::boolean), false))', relation);
  END LOOP;
  FOREACH relation IN ARRAY ARRAY['companies','contacts'] LOOP
    EXECUTE format('CREATE POLICY crm_dashboard_update ON freelance_crm.%I FOR UPDATE TO authenticated USING ((SELECT auth.uid()) IS NOT NULL AND NOT coalesce((SELECT (auth.jwt()->>''is_anonymous'')::boolean), false)) WITH CHECK ((SELECT auth.uid()) IS NOT NULL AND NOT coalesce((SELECT (auth.jwt()->>''is_anonymous'')::boolean), false))', relation);
  END LOOP;
END $$;

CREATE SCHEMA crm_internal;
REVOKE ALL ON SCHEMA crm_internal FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION crm_internal.normalize_dashboard_record() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  payload jsonb := to_jsonb(NEW);
  previous jsonb;
  field text;
  value text;
BEGIN
  IF TG_OP = 'UPDATE' THEN previous := to_jsonb(OLD); END IF;
  FOREACH field IN ARRAY TG_ARGV LOOP
    IF TG_OP = 'INSERT' OR payload->field IS DISTINCT FROM previous->field THEN
      value := nullif(btrim(payload->>field), '');
      IF field IN ('email', 'domain') THEN value := lower(value); END IF;
      payload := jsonb_set(payload, ARRAY[field], coalesce(to_jsonb(value), 'null'::jsonb));
    END IF;
  END LOOP;
  IF TG_TABLE_NAME = 'companies' THEN
    IF payload->>'domain' IS NULL OR payload->>'domain' !~* '^[a-z0-9.-]+\.[a-z]{2,}$' THEN
      RAISE EXCEPTION 'Enter a normalized company domain.' USING ERRCODE = '23514';
    END IF;
  ELSIF TG_TABLE_NAME = 'contacts' THEN
    IF payload->>'email' IS NOT NULL AND payload->>'email' !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' THEN
      RAISE EXCEPTION 'Enter a valid email address.' USING ERRCODE = '23514';
    END IF;
  END IF;
  NEW := jsonb_populate_record(NEW, payload);
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION crm_internal.normalize_dashboard_record() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER crm_dashboard_normalize BEFORE INSERT OR UPDATE ON freelance_crm.companies
  FOR EACH ROW WHEN (current_user = 'authenticated')
  EXECUTE FUNCTION crm_internal.normalize_dashboard_record('name','domain','website','market');
CREATE TRIGGER crm_dashboard_normalize BEFORE INSERT OR UPDATE ON freelance_crm.contacts
  FOR EACH ROW WHEN (current_user = 'authenticated')
  EXECUTE FUNCTION crm_internal.normalize_dashboard_record('name','email','job_title','apollo_id','source_url','verification_status');
CREATE TRIGGER crm_dashboard_normalize BEFORE INSERT ON freelance_crm.leads
  FOR EACH ROW WHEN (current_user = 'authenticated')
  EXECUTE FUNCTION crm_internal.normalize_dashboard_record('title','opportunity_key','fit_reason','recommended_service','demand_type','evidence_url','eligibility_notes','first_contact_draft','handover_summary','next_action');
CREATE TRIGGER crm_dashboard_normalize BEFORE INSERT ON freelance_crm.lead_notes
  FOR EACH ROW WHEN (current_user = 'authenticated')
  EXECUTE FUNCTION crm_internal.normalize_dashboard_record('note_type','content','source_url');

CREATE ROLE crm_audit_writer NOLOGIN;
GRANT crm_audit_writer TO postgres;
GRANT USAGE ON SCHEMA freelance_crm TO crm_audit_writer;
GRANT INSERT (lead_id, event_type, details) ON freelance_crm.activities TO crm_audit_writer;
CREATE POLICY crm_dashboard_audit_insert ON freelance_crm.activities FOR INSERT TO crm_audit_writer
  WITH CHECK (event_type = 'crm_owner_edit');
GRANT USAGE, CREATE ON SCHEMA crm_internal TO crm_audit_writer;

CREATE FUNCTION crm_internal.audit_dashboard_record() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  payload jsonb := to_jsonb(NEW);
  previous jsonb;
  actor uuid;
  fields jsonb;
  lead uuid;
BEGIN
  actor := coalesce(nullif(current_setting('crm.audit_actor', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'sub')::uuid;
  IF actor IS NULL THEN RAISE EXCEPTION 'Dashboard audit actor is required'; END IF;
  IF TG_OP = 'UPDATE' THEN previous := to_jsonb(OLD); END IF;
  SELECT coalesce(jsonb_agg(key ORDER BY key), '[]'::jsonb) INTO fields
    FROM jsonb_object_keys(payload) AS key
    WHERE key <> ALL (ARRAY['id','created_at','updated_at','context_updated_at'])
      AND (TG_OP = 'INSERT' OR payload->key IS DISTINCT FROM previous->key);
  IF TG_TABLE_NAME = 'leads' THEN lead := NEW.id;
  ELSIF TG_TABLE_NAME IN ('lead_notes','follow_ups') THEN lead := NEW.lead_id;
  END IF;
  INSERT INTO freelance_crm.activities (lead_id,event_type,details)
    VALUES (lead, 'crm_owner_edit', jsonb_build_object(
      'resource', TG_TABLE_NAME, 'record_id', coalesce(payload->>'id',payload->>'email'),
      'operation', CASE WHEN TG_OP = 'INSERT' THEN 'created' ELSE 'updated' END,
      'fields', fields, 'owner_id', actor));
  RETURN NEW;
END $$;
ALTER FUNCTION crm_internal.audit_dashboard_record() OWNER TO crm_audit_writer;
REVOKE CREATE ON SCHEMA crm_internal FROM crm_audit_writer;
REVOKE ALL ON FUNCTION crm_internal.audit_dashboard_record() FROM PUBLIC, anon, authenticated, service_role;

-- Legacy Edge calls retain their explicit audit until they move to the new scoped endpoints.
DO $$
DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['companies','contacts','leads','lead_notes','follow_ups','suppression_list'] LOOP
    EXECUTE format('CREATE TRIGGER crm_dashboard_audit AFTER INSERT OR UPDATE ON freelance_crm.%I FOR EACH ROW WHEN (current_user = ''authenticated'' OR (current_user = ''crm_edge_api'' AND current_setting(''crm.audit_table'', true) = %L)) EXECUTE FUNCTION crm_internal.audit_dashboard_record()', relation, relation);
  END LOOP;
END $$;
COMMIT;
