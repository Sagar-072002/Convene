import { z } from "zod";

const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your organization name").max(100),
    email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
    phone: z
      .string()
      .trim()
      .transform((value) => value.replace(/[\s-]/g, ""))
      .pipe(z.string().regex(PHONE_PATTERN, "Enter a valid phone number (10-15 digits)")),
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(72, "Use at most 72 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
    description: z.string().trim().max(500, "Keep it under 500 characters").optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password").max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
