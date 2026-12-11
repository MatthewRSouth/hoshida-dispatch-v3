'use server'

import { headers } from 'next/headers'
import { contactFields, formTokenField, honeypotField, turnstileField, type ContactResult } from '@/lib/contact'
import { getContactDeps, contactLogger } from '@/lib/contact-deps'
import { submitContact } from '@/lib/contact-pipeline'

/** Vercel sets x-real-ip and overwrites x-forwarded-for, so neither can be forged there. */
function clientIp(requestHeaders: Headers): string {
  const realIp = requestHeaders.get('x-real-ip')?.trim()
  if (realIp) return realIp
  const firstHop = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim()
  return firstHop || 'unknown'
}

/** A string form value, or undefined (missing, or a file posted by a forged request). */
function text(formData: FormData, name: string): string | undefined {
  const value = formData.get(name)
  return typeof value === 'string' ? value : undefined
}

/**
 * Contact form Server Action. All checks live in `submitContact` (rate limit → Turnstile →
 * honeypot / min time → zod → send). The browser only ever sees a `ContactResult`.
 */
export async function sendContact(_previous: ContactResult | null, formData: FormData): Promise<ContactResult> {
  const requestId = crypto.randomUUID()
  try {
    const deps = getContactDeps()
    if (!deps) return { ok: false, code: 'unavailable' }

    const fields: Record<string, unknown> = {
      type: text(formData, 'type'),
      locale: text(formData, 'locale'),
    }
    for (const name of contactFields) fields[name] = text(formData, name)

    return await submitContact(
      {
        fields,
        honeypot: text(formData, honeypotField),
        formToken: text(formData, formTokenField),
        turnstileToken: text(formData, turnstileField),
        ip: clientIp(await headers()),
        requestId,
      },
      deps,
    )
  } catch (error) {
    // Name only: a message could carry input or provider details.
    contactLogger.error('contact.unexpected', { requestId, name: error instanceof Error ? error.name : 'unknown' })
    return { ok: false, code: 'unavailable' }
  }
}
