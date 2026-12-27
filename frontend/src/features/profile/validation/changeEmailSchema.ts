import { z } from "zod";
export const changeEmailSchema = z.object({
  email: z.email(),
  currentPassword: z.string().min(1, "Enter your current password."),
});
