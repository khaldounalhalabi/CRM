import assert from "node:assert/strict";
import test from "node:test";

const original = "ufwbalwhmixefgtdijzp";
const independent = "abcdefghijklmnopqrst";
let revision = 0;

async function getConfig(ref: string, origins?: string, databaseRef = ref) {
  const values: Record<string, string> = {
    SUPABASE_URL: `https://${ref}.supabase.co`,
    SUPABASE_DB_URL: `postgres://postgres:placeholder@db.${databaseRef}.supabase.co:5432/postgres`,
    CRM_OWNER_ID: "synthetic-owner",
  };
  if (origins !== undefined) values.CRM_ALLOWED_ORIGINS = origins;
  Object.defineProperty(globalThis, "Deno", {
    configurable: true,
    value: { env: { get: (name: string) => values[name] } },
  });
  try {
    const { config } = await import(`../../supabase/functions/_shared/config.ts?case=${++revision}`);
    return config;
  } finally {
    Reflect.deleteProperty(globalThis, "Deno");
  }
}

test("preserves original reviewed origins and requires explicit origins for independent targets", async () => {
  assert.deepEqual([...((await getConfig(original)).origins)], [
    "https://crm.khaldoun.site", "https://crm-khaldounalhalabis-projects.vercel.app",
  ]);
  assert.equal((await getConfig(independent)).origins.size, 0);
  assert.deepEqual([...((await getConfig(independent, "https://crm.example.com, https://preview.example.com")).origins)], [
    "https://crm.example.com", "https://preview.example.com",
  ]);
});

test("invalid origins and mismatched hosted API/database fail closed", async () => {
  for (const invalid of ["", "*", "https://*.example.com", "http://crm.example.com", "https://crm.example.com/path"]) {
    assert.equal((await getConfig(independent, invalid)).origins.size, 0);
  }
  assert.equal((await getConfig(independent, "https://crm.example.com", original)).database, null);
});
