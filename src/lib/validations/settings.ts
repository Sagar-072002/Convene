import { z } from "zod";

import { normalizePhone, PHONE_ERROR_MESSAGE, PHONE_PATTERN } from "./common";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your organization name").max(100),
  phone: z.string().trim().transform(normalizePhone).pipe(z.string().regex(PHONE_PATTERN, PHONE_ERROR_MESSAGE)),
  description: z.string().trim().max(500, "Keep it under 500 characters").optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(72),
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(72, "Use at most 72 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" })
  .refine((data) => data.newPassword !== data.currentPassword, { path: ["newPassword"], message: "Choose a password you have not used here before" });
