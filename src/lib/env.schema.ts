import { z } from 'zod'

/** Treats an empty string (as in `.env.example`) as "not set". */
const emptyToUndefined = (value: unknown): unknown => (value === '' ? undefined : value)

const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional())
const optionalHttpUrl = z.preprocess(
  emptyToUndefined,
  z.url({ protocol: /^https?$/ }).optional(),
)

/**
 * Environment contract. Only NEXT_PUBLIC_SITE_URL is required today; the
 * Phase 5 variables are optional until the contact form lands.
 */
const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url({ protocol: /^https?$/ }),

  // Phase 5: contact form
  RESEND_API_KEY: optionalString,
  CONTACT_FROM_EMAIL: optionalString,
  CONTACT_TO_EMAIL: optionalString,
  BROCHURE_URL: optionalHttpUrl,
  UPSTASH_REDIS_REST_URL: optionalHttpUrl,
  UPSTASH_REDIS_REST_TOKEN: optionalString,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalString,
  TURNSTILE_SECRET_KEY: optionalString,
  FORM_SIGNING_SECRET: optionalString,
})

export type Env = z.infer<typeof envSchema>

/**
 * Validates an environment object. On failure it throws an Error that lists
 * only the names of the failing variables, never their values, so a secret
 * cannot leak through build or runtime logs.
 */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source)
  if (result.success) return result.data

  const names = [
    ...new Set(result.error.issues.map((issue) => String(issue.path[0] ?? 'unknown'))),
  ]
  throw new Error(`Invalid or missing environment variables: ${names.join(', ')}`)
}
