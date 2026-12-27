import { z } from "zod";
export const createLeadNoteSchema = z.object({
  lead_id: z.uuid(),
  note_type: z.enum([
    "research",
    "conversation",
    "requirement",
    "decision",
    "commitment",
    "handover",
    "correction",
  ]),
  content: z.string().trim().min(1, "A note is required."),
  source_url: z.string().trim().nullable().optional(),
});
