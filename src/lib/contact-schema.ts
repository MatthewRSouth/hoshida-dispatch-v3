import { z } from 'zod'
import {
  contactFields,
  contactLimits,
  inquiryTypes,
  type ContactField,
  type FieldErrorCode,
  type FieldErrors,
} from '@/lib/contact'
import { routing } from '@/i18n/routing'

/** C0 control characters except tab and line breaks, plus DEL. */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const LINE_BREAK = /[\r\n\u2028\u2029]/

const stripControls = (value: string): string => value.replace(CONTROL_CHARS, '')

/** Empty or whitespace-only input counts as "not given". */
const blankToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value

/**
 * A single-line field. A line break is refused rather than stripped (it is the email header
 * injection vector, and no person types one into these inputs). Other controls are removed.
 */
function singleLine(max: number) {
  return z
    .string()
    .refine((value) => !LINE_BREAK.test(value), { message: 'invalid' })
    .transform((value) => stripControls(value).trim())
    .pipe(z.string().min(1).max(max))
}

const optionalSingleLine = (max: number) => z.preprocess(blankToUndefined, singleLine(max).optional())

export const contactSchema = z.object({
  type: z.enum(inquiryTypes),
  locale: z.enum(routing.locales),
  school: singleLine(contactLimits.school),
  name: singleLine(contactLimits.name),
  email: singleLine(contactLimits.email).pipe(z.email()),
  phone: optionalSingleLine(contactLimits.phone),
  city: optionalSingleLine(contactLimits.city),
  classes: optionalSingleLine(contactLimits.classes),
  preferred: optionalSingleLine(contactLimits.preferred),
  message: z.preprocess(
    blankToUndefined,
    z
      .string()
      .transform((value) => stripControls(value.replace(/\r\n?/g, '\n')).trim())
      .pipe(z.string().max(contactLimits.message))
      .optional(),
  ),
  // An HTML checkbox posts "on" when ticked and nothing otherwise.
  agree: z.literal('on'),
})

export type ContactSubmission = z.output<typeof contactSchema>

export type ContactParse =
  | { ok: true; data: ContactSubmission }
  | { ok: false; fieldErrors: FieldErrors }

const isContactField = (key: unknown): key is ContactField =>
  typeof key === 'string' && (contactFields as readonly string[]).includes(key)

function toFieldError(issue: z.core.$ZodIssue): FieldErrorCode {
  if (issue.code === 'too_big') return 'tooLong'
  if (issue.code === 'too_small' || (issue.code === 'invalid_type' && issue.input === undefined)) {
    return 'required'
  }
  return 'invalid'
}

/** Validates raw form values. Errors name fields and codes only, never the input. */
export function parseContact(input: Record<string, unknown>): ContactParse {
  const result = contactSchema.safeParse(input)
  if (result.success) return { ok: true, data: result.data }

  const fieldErrors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0]
    if (!isContactField(field) || fieldErrors[field]) continue
    fieldErrors[field] = field === 'agree' ? 'required' : toFieldError(issue)
  }
  // `type` and `locale` come from radios and a hidden input: a bad value means a forged post.
  return { ok: false, fieldErrors }
}

/** Lower-cased, trimmed email: the key for the per-address rate limit. */
export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase()
}
