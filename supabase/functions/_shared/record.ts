import { reject } from "./reject.ts";
export const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    reject("A record is required.");
  return value as Record<string, unknown>;
};
