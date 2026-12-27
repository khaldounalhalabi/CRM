import { z } from "zod";
import { nullableText } from "@/shared/validation/nullableText";
import { verificationStatuses } from "./verificationStatuses";
export const createContactSchema = z
  .object({
    company_id: z.uuid("Select a company."),
    name: nullableText,
    email: z
      .string()
      .trim()
      .toLowerCase()
      .refine(
        (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        "Enter a valid email address.",
      )
      .transform((value) => value || null),
    job_title: nullableText,
    apollo_id: nullableText,
    source_url: nullableText,
    verification_status: z.enum(verificationStatuses),
  })
  .refine((values) => values.email || values.apollo_id, {
    path: ["email"],
    message: "A contact requires an email or an Apollo ID.",
  });
