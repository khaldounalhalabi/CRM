import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const migration = await readFile(
  new URL(
    "../../supabase/migrations/20261227152644_crm_authenticated_data_api.sql",
    import.meta.url,
  ),
  "utf8",
);
const tables = [
  "activities",
  "automation_runs",
  "companies",
  "contacts",
  "follow_ups",
  "lead_notes",
  "leads",
  "messages",
  "settings",
  "suppression_list",
];
const id = "00000000-0000-0000-0000-000000000001";
const actor = "00000000-0000-0000-0000-000000000099";
const fixtures = `
  insert into freelance_crm.companies(id,name,domain) values ('${id}','Synthetic','synthetic.example');
  insert into freelance_crm.contacts(id,company_id,email) values ('${id}','${id}','test@synthetic.example');
  insert into freelance_crm.leads(id,company_id,title,opportunity_key) values ('${id}','${id}','Synthetic','test');
  insert into freelance_crm.messages(id,lead_id,contact_id,gmail_message_id,gmail_thread_id,direction,sender,recipient,occurred_at) values ('${id}','${id}','${id}','synthetic','synthetic','outbound','owner@example.test','test@synthetic.example',now());
  insert into freelance_crm.follow_ups(id,lead_id,step,due_at) values ('${id}','${id}',1,now());
  insert into freelance_crm.lead_notes(id,lead_id,note_type,content) values ('${id}','${id}','conversation','Synthetic');
  insert into freelance_crm.activities(id,lead_id,event_type) values ('${id}','${id}','synthetic');
  insert into freelance_crm.automation_runs(id,task_name) values ('${id}','Synthetic');
  insert into freelance_crm.settings(key,value) values ('timezone','"Europe/Paris"');
  insert into freelance_crm.suppression_list(email,reason) values ('blocked@example.test','Synthetic');
`;

async function fingerprints(db: PGlite) {
  const result = await Promise.all(
    tables.map((table) =>
      db.query(
        `select md5(coalesce(string_agg(to_jsonb(t)::text, ',' order by to_jsonb(t)::text), '')) as fingerprint from freelance_crm.${table} t`,
      ),
    ),
  );
  return result.map((item) => item.rows[0]);
}

for (const baseline of [
  "../../supabase/proposals/001_crm_baseline.sql",
  "../../supabase/migrations/20261226184934_hosted_crm_baseline.sql",
]) {
  test(`Data API migration preserves the ${baseline.includes("001_crm_baseline") ? "local" : "hosted"} baseline`, async () => {
    const db = await PGlite.create();
    try {
      await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
        create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
        create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
        grant usage on schema auth to authenticated;`);
      await db.exec(await readFile(new URL(baseline, import.meta.url), "utf8"));
      await db.exec(fixtures);
      const before = await fingerprints(db);
      const contracts = await db.query(
        `select conname, pg_get_constraintdef(oid) as definition from pg_constraint where connamespace='freelance_crm'::regnamespace order by conname`,
      );
      const indexes = await db.query(
        `select indexdef from pg_indexes where schemaname='freelance_crm' order by indexname`,
      );
      await db.exec(migration);
      assert.deepEqual(await fingerprints(db), before);
      assert.deepEqual(
        await db.query(
          `select conname, pg_get_constraintdef(oid) as definition from pg_constraint where connamespace='freelance_crm'::regnamespace order by conname`,
        ),
        contracts,
      );
      assert.deepEqual(
        await db.query(
          `select indexdef from pg_indexes where schemaname='freelance_crm' order by indexname`,
        ),
        indexes,
      );
      await db.exec("set role anon");
      await assert.rejects(
        db.query("select * from freelance_crm.companies"),
        /permission denied/,
      );
      await db.exec("reset role");
      await db.exec(
        `set role authenticated; select set_config('request.jwt.claims', '{"sub":"${actor}","is_anonymous":false}', false)`,
      );
      assert.equal(
        (await db.query("select * from freelance_crm.companies")).rows.length,
        1,
      );
      await db.exec(
        "update freelance_crm.companies set name=' Updated ' where id='00000000-0000-0000-0000-000000000001'",
      );
      await assert.rejects(
        db.query("update freelance_crm.leads set status='won'"),
        /permission denied/,
      );
      await assert.rejects(
        db.query("delete from freelance_crm.activities"),
        /permission denied/,
      );
      const { rows } = await db.query<{ details: { owner_id: string } }>(
        "select details from freelance_crm.activities where event_type='crm_owner_edit'",
      );
      assert.equal(rows.length, 1);
      assert.equal(rows[0].details.owner_id, actor);
      await db.exec(
        `select set_config('request.jwt.claims', '{"sub":"${actor}","is_anonymous":true}', false)`,
      );
      assert.equal(
        (await db.query("select * from freelance_crm.companies")).rows.length,
        0,
      );
      await db.exec("reset role; set role crm_edge_api");
      assert.equal(
        (await db.query("select * from freelance_crm.companies")).rows.length,
        1,
      );
      await db.exec("reset role");
      if (baseline.includes("001_crm_baseline")) {
        await db.exec("set role portfolio_acquisition_reader");
        assert.equal(
          (await db.query("select name from freelance_crm.companies")).rows
            .length,
          1,
        );
        await assert.rejects(
          db.query("select body_text from freelance_crm.messages"),
          /permission denied/,
        );
      }
    } finally {
      await db.close();
    }
  });
}
