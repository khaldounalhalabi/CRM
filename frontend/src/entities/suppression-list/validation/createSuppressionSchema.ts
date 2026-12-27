import { z } from "zod";
import { nullableText } from "@/shared/validation/nullableText";
export const createSuppressionSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."),
  reason: z.string().trim().min(1, "A reason is required."),
  source_message_id: nullableText,
});
