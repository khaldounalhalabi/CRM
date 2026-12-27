import { z } from "zod";
export const passwordSchema = z
  .object({
    password: z.string().min(8, "Use at least eight characters."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match.",
  });
