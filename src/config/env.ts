import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validated, typed environment variables. Server-side use only:
 * importing this from a client component would expose nothing secret,
 * but validation fails there because server variables are not bundled.
 */
export const env: Env = envSchema.parse(process.env);
