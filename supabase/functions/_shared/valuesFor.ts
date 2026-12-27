import { tables } from "./tables.ts";
import type { Table } from "./Table.ts";
import { statuses } from "./statuses.ts";
import { record } from "./record.ts";
import { reject } from "./reject.ts";
export function valuesFor(table: Table, raw: unknown, id: string | null) {
  const input = record(raw);
  const values: Record<string, string | number | null> = {};
  const allowed: readonly string[] = tables[table].writable;
  if (!allowed.length) reject("This resource is read-only.");
  for (const [k, v] of Object.entries(input)) {
    if (!allowed.includes(k)) reject("Field is not editable: " + k);
    if (v !== null && typeof v !== "string" && typeof v !== "number")
      reject("Invalid field: " + k);
    values[k] = typeof v === "string" ? v.trim() || null : (v as number | null);
  }
  for (const field of ["email", "domain"])
    if (typeof values[field] === "string")
      values[field] = values[field].toLowerCase();
  if (
    typeof values.domain === "string" &&
    !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(values.domain)
  )
    reject("Enter a normalized company domain.");
  if (
    typeof values.email === "string" &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
  )
    reject("Enter a valid email address.");
  if ("fit_score" in values && values.fit_score !== null) {
    const n = Number(values.fit_score);
    if (!Number.isInteger(n) || n < 0 || n > 100)
      reject("Fit score must be an integer from 0 to 100.");
    values.fit_score = n;
  }
  if (!id) {
    const required: Partial<Record<Table, string[]>> = {
      leads: ["company_id", "title", "opportunity_key"],
      companies: ["name", "domain"],
      contacts: ["company_id"],
      lead_notes: ["lead_id", "note_type", "content"],
      suppression_list: ["email", "reason"],
    };
    for (const f of required[table] ?? [])
      if (!values[f]) reject("Required field: " + f);
    if (table === "contacts" && !values.email && !values.apollo_id)
      reject("A contact requires an email or an Apollo ID.");
    if (table === "leads") values.status = "discovered";
  }
  if (
    table === "leads" &&
    values.status &&
    !statuses.includes(String(values.status))
  )
    reject("Invalid lead status.");
  if (
    table === "follow_ups" &&
    (!id || !["paused", "cancelled"].includes(String(values.state)))
  )
    reject(
      "You can pause or cancel an existing follow-up. Review eligibility in the acquisition workflow before proposing or approving a send.",
    );
  if (id && ["lead_notes", "suppression_list"].includes(table))
    reject("This history is append-only.");
  if (!Object.keys(values).length) reject("No editable values supplied.");
  return values;
}
