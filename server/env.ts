import { z } from "zod";

/**
 * Every setting the server reads, validated once. Never import this from browser code: it holds
 * secrets. Values come from the process environment (.env in development).
 */
const bool = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");
const optional = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : undefined));

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url().default("http://localhost:8080"),
  DATABASE_URL: z
    .string()
    .min(1)
    .default("postgres://abanaziri:abanaziri@localhost:5432/abanaziri"),
  BETTER_AUTH_SECRET: optional,
  ADMIN_EMAIL: optional,
  ADMIN_PASSWORD: optional,
  ADMIN_NAME: z.string().default("Site administrator"),
  SMTP_HOST: z.string().default("localhost"),
  SMTP_PORT: z.coerce.number().int().default(1025),
  SMTP_SECURE: bool,
  SMTP_USER: optional,
  SMTP_PASS: optional,
  SMTP_FROM: z.string().default("Abanaziri Ministry <hello@example.org>"),
  MINISTRY_INBOX: z.string().default("hello@example.org"),
  STRIPE_SECRET_KEY: optional,
  STRIPE_PUBLISHABLE_KEY: optional,
  STRIPE_WEBHOOK_SECRET: optional,
  STRIPE_PRICE_MEMBER_MONTHLY: optional,
  STRIPE_PRICE_GIFT_MONTHLY: optional,
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  STORAGE_LOCAL_DIR: z.string().default("./uploads"),
  STORAGE_MAX_IMAGE_MB: z.coerce.number().positive().default(12),
  STORAGE_MAX_AUDIO_MB: z.coerce.number().positive().default(40),
  STORAGE_MAX_VIDEO_MB: z.coerce.number().positive().default(150),
  STORAGE_MAX_DOC_MB: z.coerce.number().positive().default(15),
  STORAGE_S3_ENDPOINT: optional,
  STORAGE_S3_REGION: z.string().default("auto"),
  STORAGE_S3_BUCKET: optional,
  STORAGE_S3_ACCESS_KEY_ID: optional,
  STORAGE_S3_SECRET_ACCESS_KEY: optional,
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** In development the dev server does not put .env into process.env, so read it once here. */
function loadDotEnv() {
  if (process.env["NODE_ENV"] === "production" || process.env["ABANAZIRI_ENV_LOADED"]) return;
  process.env["ABANAZIRI_ENV_LOADED"] = "1";
  try {
    process.loadEnvFile(".env");
  } catch {
    // No .env file: defaults and the real environment apply.
  }
}

export function env(): Env {
  if (!cached) {
    loadDotEnv();
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(`Invalid server environment: ${parsed.error.message}`);
    }
    cached = parsed.data;
    if (cached.NODE_ENV === "production" && !cached.BETTER_AUTH_SECRET) {
      throw new Error("BETTER_AUTH_SECRET must be set in production.");
    }
  }
  return cached;
}

/** For tests: forget the cached values after changing process.env. */
export function resetEnv() {
  cached = undefined;
}

export const isProd = () => env().NODE_ENV === "production";
export const stripeEnabled = () => Boolean(env().STRIPE_SECRET_KEY);
