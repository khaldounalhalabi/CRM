const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const dbUrl = Deno.env.get("SUPABASE_DB_URL") ?? "";
const ownerId = Deno.env.get("CRM_OWNER_ID") ?? "";
const authKey =
  Deno.env.get("SUPABASE_ANON_KEY") ??
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
  "";
const configuredDatabase = (() => {
  try {
    const api = new URL(supabaseUrl);
    const database = new URL(dbUrl);
    if (database.pathname !== "/postgres") return null;
    if (api.protocol === "https:") {
      const match = /^([a-z0-9]+)\.supabase\.co$/.exec(api.hostname);
      if (!match) return null;
      const projectRef = match[1];
      const direct =
        database.hostname === `db.${projectRef}.supabase.co` &&
        (!database.port || database.port === "5432");
      const pooler =
        database.hostname.endsWith(".pooler.supabase.com") &&
        decodeURIComponent(database.username) === `postgres.${projectRef}` &&
        ["5432", "6543"].includes(database.port);
      return direct || pooler ? { url: dbUrl, hosted: true } : null;
    }
    const localApi =
      api.protocol === "http:" &&
      [
        "kong",
        "api",
        "localhost",
        "127.0.0.1",
        "host.docker.internal",
      ].includes(api.hostname);
    const localHost =
      Deno.env.get("CRM_LOCAL_DB_HOST") ?? "supabase_db_freelance-crm-local";
    const localPort = Deno.env.get("CRM_LOCAL_DB_PORT") ?? "55422";
    const localDatabase =
      [localHost, "db"].includes(database.hostname) ||
      (["localhost", "127.0.0.1", "host.docker.internal"].includes(
        database.hostname,
      ) &&
        database.port === localPort);
    return localApi && localDatabase ? { url: dbUrl, hosted: false } : null;
  } catch {
    return null;
  }
})();
// The original hosted installation retains its reviewed origins when no override is set.
const originalHostedOrigins = [
  "https://crm.khaldoun.site",
  "https://crm-khaldounalhalabis-projects.vercel.app",
];
const origins = new Set((() => {
  if (!configuredDatabase?.hosted) {
    return ["http://127.0.0.1:5173", "http://localhost:5173"];
  }
  const approvedOrigins = Deno.env.get("CRM_ALLOWED_ORIGINS");
  if (approvedOrigins === undefined) {
    return new URL(supabaseUrl).hostname === "ufwbalwhmixefgtdijzp.supabase.co"
      ? originalHostedOrigins
      : [];
  }
  const values = approvedOrigins.split(",").map((value) => value.trim());
  const valid = values.every((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.origin === value && !url.hostname.includes("*");
    } catch {
      return false;
    }
  });
  return valid ? values : [];
})());

export const config = {
  supabaseUrl,
  ownerId,
  authKey,
  origins,
  database: configuredDatabase,
};
