import { reject } from "./reject.ts";
export function recordId(value: unknown): string {
  if (typeof value !== "string" || !value)
    return reject("Record identifier required.");
  return value;
}
