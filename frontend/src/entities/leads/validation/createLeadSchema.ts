import { z } from "zod";
import { nullableText } from "@/shared/validation/nullableText";
import { demandTypes } from "./demandTypes";
export const createLeadSchema = z.object({
  company_id: z.uuid("Select a company."),
  title: z.string().trim().min(1, "Title is required."),
  opportunity_key: z.string().trim().min(1, "Opportunity key is required."),
  fit_score: z
    .string()
    .trim()
    .refine(
      (value) =>
        !value ||
        (Number.isInteger(Number(value)) &&
          Number(value) >= 0 &&
          Number(value) <= 100),
      "Fit score must be an integer from 0 to 100.",
    )
    .transform((value) => (value ? Number(value) : null)),
  demand_type: z.enum(demandTypes),
  recommended_service: nullableText,
  evidence_url: nullableText,
  evidence_date: z
    .union([z.literal(""), z.iso.date()])
    .transform((value) => value || null),
  fit_reason: nullableText,
  eligibility_notes: nullableText,
  next_action: nullableText,
  handover_summary: nullableText,
  first_contact_draft: nullableText,
});
