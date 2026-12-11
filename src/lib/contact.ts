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
