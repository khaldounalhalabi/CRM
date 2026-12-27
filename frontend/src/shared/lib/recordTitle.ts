import { display } from "./display";
export function recordTitle(row: object, fallback: string) {
  for (const key of [
    "title",
    "name",
    "subject",
    "email",
    "task_name",
    "note_type",
    "state",
    "key",
    "event_type",
  ]) {
    const value: unknown = Reflect.get(row, key);
    if (typeof value === "string" && value) return display(value);
  }
  return fallback;
}
