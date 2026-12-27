import { z } from "zod";
import { createLeadSchema } from "./createLeadSchema";
import { leadStatuses } from "./leadStatuses";
export const updateLeadSchema = createLeadSchema.extend({
  status: z.enum(leadStatuses).optional(),
});
