import 'server-only'
import { env } from '@/lib/env'
import { issueFormToken } from '@/lib/form-token'

/** The signed render timestamp for the contact form, or '' when FORM_SIGNING_SECRET is not set. */
export function newContactFormToken(): string {
  return env.FORM_SIGNING_SECRET ? issueFormToken(env.FORM_SIGNING_SECRET) : ''
}

/** The public Turnstile site key, read at runtime so one build works in every environment. */
export function turnstileSiteKey(): string | undefined {
  return env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
}
