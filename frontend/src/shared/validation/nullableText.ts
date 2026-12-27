import { z } from "zod";
export const nullableText = z
  .string()
  .trim()
  .transform((value) => value || null);
