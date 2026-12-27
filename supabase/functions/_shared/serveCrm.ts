import postgres, { type Sql } from "npm:postgres@3.4.8";
import { config } from "./config.ts";
import { RequestError } from "./RequestError.ts";
import { record } from "./record.ts";

const sql = config.database
  ? postgres(config.database.url, {
      max: 3,
      prepare: false,
      idle_timeout: 15,
      ...(config.database.hosted ? { ssl: "require" as const } : {}),
    })
  : null;

type Operation = (
  tx: Sql,
  body: Record<string, unknown>,
  actor: string,
) => Promise<unknown>;

export function serveCrm(operation: Operation) {
  Deno.serve(async (req) => {
    const origin = req.headers.get("origin") ?? "";
    const headers = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": config.origins.has(origin) ? origin : "",
      "Access-Control-Allow-Headers":
        "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
    };
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers });
    if (origin && !config.origins.has(origin))
      return json({ error: "Origin is not allowed." }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return json({ error: "Method not allowed." }, 405);
    if (!sql || !config.ownerId || !config.authKey || !config.origins.size)
      return json({ error: "CRM configuration is incomplete." }, 503);
    const authorization = req.headers.get("authorization");
    if (!authorization?.startsWith("Bearer "))
      return json({ error: "Authentication required." }, 401);
    try {
      const auth = await fetch(config.supabaseUrl + "/auth/v1/user", {
        headers: { authorization, apikey: config.authKey },
      });
      if (!auth.ok) return json({ error: "Invalid session." }, 401);
      const user = await auth.json();
      if (user.id !== config.ownerId || user.is_anonymous)
        return json({ error: "CRM owner access required." }, 403);
      let body: Record<string, unknown>;
      try {
        body = record(await req.json());
      } catch {
        return json({ error: "Invalid request body." }, 400);
      }
      const result = await sql.begin(async (transaction) => {
        // Postgres.js 3.4.8 omits the transaction call signatures from its types.
        const tx = transaction as unknown as Sql;
        await tx`SET LOCAL ROLE crm_edge_api`;
        return operation(tx, body, user.id);
      });
      return json(result);
    } catch (error) {
      if (error instanceof RequestError)
        return json({ error: error.message }, error.status);
      const code = (error as { code?: string }).code;
      if (code === "23505")
        return json(
          { error: "A record with the same unique key already exists." },
          409,
        );
      if (["23503", "23514", "23502", "22P02"].includes(code ?? ""))
        return json(
          { error: "The record violates the existing CRM data contract." },
          400,
        );
      return json(
        {
          error:
            "CRM operation failed. Confirm the configured database and migration are ready.",
        },
        500,
      );
    }
  });
}
