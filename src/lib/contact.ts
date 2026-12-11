/** Inquiry types, in the order of `contact.inqTypes`, `submitLabels` and `thanksBodies`. */
export const inquiryTypes = ['trial', 'pricing', 'brochure', 'other'] as const

export type InquiryType = (typeof inquiryTypes)[number]

/** The design preselects the free trial when no (valid) type is given. */
export const defaultInquiryType: InquiryType = 'trial'

export function isInquiryType(value: unknown): value is InquiryType {
  return typeof value === 'string' && (inquiryTypes as readonly string[]).includes(value)
}

/**
 * Reads `?type=` from the page's search params. Anything that isn't exactly one known
 * type (missing, unknown, repeated) falls back to the default. Never echoed back as text.
 */
export function parseInquiryType(value: string | string[] | undefined): InquiryType {
  return isInquiryType(value) ? value : defaultInquiryType
}

/** Index of a type in the message arrays (`inqTypes`, `submitLabels`, `thanksBodies`). */
export function inquiryIndex(type: InquiryType): number {
  return inquiryTypes.indexOf(type)
}

/** Optional fields that only some inquiry types ask for. */
export interface ConditionalFields {
  /** City and class count: not needed to send a brochure. */
  location: boolean
  /** Preferred trial dates: only for a trial. */
  preferredDates: boolean
}

export function fieldsFor(type: InquiryType): ConditionalFields {
  return {
    location: type !== 'brochure',
    preferredDates: type === 'trial',
  }
}

/** Form field names the Server Action reads. Shared by the form, the schema and the tests. */
export const contactFields = [
  'school',
  'name',
  'email',
  'phone',
  'city',
  'classes',
  'preferred',
  'message',
  'agree',
] as const

export type ContactField = (typeof contactFields)[number]

/** Max lengths (docs/SECURITY.md §4). The form uses them as `maxLength` hints; zod enforces them. */
export const contactLimits = {
  school: 100,
  name: 60,
  email: 254,
  phone: 20,
  city: 60,
  classes: 60,
  preferred: 100,
  message: 2000,
} as const satisfies Record<Exclude<ContactField, 'agree'>, number>

/** Names of the anti-bot fields. The honeypot is called `website`, as SECURITY.md §3 says. */
export const honeypotField = 'website'
export const formTokenField = 'formToken'
export const turnstileField = 'cf-turnstile-response'

/** Why a field was refused. The form maps each code to an EN/JA message. */
export type FieldErrorCode = 'required' | 'tooLong' | 'invalid'

export type FieldErrors = Partial<Record<ContactField, FieldErrorCode>>

/**
 * Error codes the browser may see. Deliberately generic: no counts, timers or provider text.
 *  - invalid: inline field errors follow
 *  - verification_failed: Turnstile said no (the widget is reset; trying again usually works)
 *  - unavailable: rate limited, not configured or the send failed; the form shows the phone number
 */
export type ContactErrorCode = 'invalid' | 'verification_failed' | 'unavailable'

export type ContactResult =
  | { ok: true }
  | { ok: false; code: ContactErrorCode; fieldErrors?: FieldErrors }
