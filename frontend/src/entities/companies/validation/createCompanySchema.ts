import { z } from "zod";
import { nullableText } from "@/shared/validation/nullableText";
export const createCompanySchema = z.object({
  name: z.string().trim().min(1, "Company name is required."),
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, "Enter a normalized company domain."),
  website: nullableText,
  market: nullableText,
});
