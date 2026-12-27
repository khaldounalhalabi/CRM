import { z } from "zod";
export const updateFollowUpSchema = z.object({
  state: z.enum(["paused", "cancelled"]),
});
