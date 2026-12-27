import { createClient } from "@supabase/supabase-js";
export type Row = Record<string, unknown>;
export type Resource =
  | "leads"
  | "companies"
  | "contacts"
  | "messages"
  | "follow_ups"
  | "lead_notes"
  | "activities"
  | "automation_runs"
  | "suppression_list"
  | "settings";
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const local = (() => {
  try {
    const u = new URL(url ?? "");
    return (
      ["localhost", "127.0.0.1"].includes(u.hostname) &&
      u.port === "55421" &&
      u.protocol === "http:"
    );
  } catch {
    return false;
  }
})();
const hosted = url === "https://ufwbalwhmixefgtdijzp.supabase.co";
export const crmTarget = hosted ? "Hosted CRM" : "Local Supabase";
export const supabase =
  (local || hosted) && key ? createClient(url!, key) : null;
export async function crm<T>(body: Record<string, unknown>): Promise<T> {
  if (!supabase)
    throw new Error(
      "CRM Supabase configuration is missing or the target is unrecognized.",
    );
  const { data, error } = await supabase.functions.invoke<T>("crm", { body });
  if (error) {
    if ("context" in error && error.context instanceof Response) {
      const response = await error.context.json().catch(() => null);
      if (response?.error) throw new Error(response.error);
    }
    throw new Error(error.message);
  }
  if (!data) throw new Error("No response from the configured CRM.");
  return data;
}
export function label(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
export function display(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value))
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  return String(value);
}
