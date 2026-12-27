import type { LeadNote } from "./LeadNote";
export type LeadNoteListRow = Pick<
  LeadNote,
  "id" | "lead_id" | "note_type" | "content" | "created_at"
>;
