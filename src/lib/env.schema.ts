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
  // e2e only: in-memory limiter, fake Turnstile and a logging mailer. Refused on Vercel production.
  CONTACT_FAKE_PROVIDERS: z.preprocess(emptyToUndefined, z.literal('1').optional()),
})

export type Env = z.infer<typeof envSchema>

/**
 * On Vercel Preview deployments, when NEXT_PUBLIC_SITE_URL isn't set, use the
 * branch's stable preview URL (VERCEL_BRANCH_URL, a hostname set by Vercel).
 * Production and local builds still have to set it explicitly.
 */
export function withPreviewSiteUrl(
  source: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const isUnset = !source.NEXT_PUBLIC_SITE_URL
  const branchHost = source.VERCEL_BRANCH_URL
  if (!isUnset || source.VERCEL_ENV !== 'preview' || !branchHost) return source
  return { ...source, NEXT_PUBLIC_SITE_URL: `https://${branchHost}` }
}

/**
 * Validates an environment object. On failure it throws an Error that lists
 * only the names of the failing variables, never their values, so a secret
 * cannot leak through build or runtime logs.
 */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(withPreviewSiteUrl(source))
  if (result.success) return result.data

  const names = [
    ...new Set(result.error.issues.map((issue) => String(issue.path[0] ?? 'unknown'))),
  ]
  throw new Error(`Invalid or missing environment variables: ${names.join(', ')}`)
}
