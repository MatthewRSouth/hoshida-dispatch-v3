import { inquiryIndex } from '@/lib/contact'
import type { ContactSubmission } from '@/lib/contact-schema'
import type ja from '../../messages/ja.json'

/** The `contactEmail` messages of one locale. */
export type ContactEmailCopy = (typeof ja)['contactEmail']

/** The bits of the `contact` messages the emails reuse. */
export interface ContactPageCopy {
  inqTypes: readonly string[]
  thanksBodies: readonly string[]
  phone: string
}

export interface LocaleCopy {
  email: ContactEmailCopy
  page: ContactPageCopy
}

export interface PlainEmail {
  subject: string
  text: string
}

const SUBJECT_SCHOOL_MAX = 40

/** Fills `{name}`-style slots. Values are plain text and are inserted once, never re-scanned. */
function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (slot, key: string) => values[key] ?? slot)
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

/** A subject line can never carry a line break (the schema refuses them; this is belt and braces). */
const oneLine = (value: string): string => value.replace(/[\r\n\u2028\u2029]+/g, ' ')

type Labelled = keyof ContactEmailCopy['labels']
const STAFF_ROWS: readonly Exclude<Labelled, 'type' | 'locale' | 'message'>[] = [
  'school',
  'name',
  'email',
  'phone',
  'city',
  'classes',
  'preferred',
]

/**
 * Staff notification: plain text (no HTML, so nothing to inject), bilingual labels so either
 * member of staff can read it. The visitor's address appears only as text and in `replyTo`.
 */
export function buildStaffEmail(submission: ContactSubmission, copy: { ja: LocaleCopy; en: LocaleCopy }): PlainEmail {
  const index = inquiryIndex(submission.type)
  const label = (key: Labelled): string => `${copy.ja.email.labels[key]} / ${copy.en.email.labels[key]}`
  const value = (text: string | undefined): string => text ?? copy.ja.email.empty

  const rows = [
    `${label('type')}: ${copy.ja.page.inqTypes[index]} / ${copy.en.page.inqTypes[index]}`,
    `${label('locale')}: ${submission.locale}`,
    ...STAFF_ROWS.map((key) => `${label(key)}: ${value(submission[key])}`),
  ]

  const subject = oneLine(
    `${copy.ja.email.staffSubject} ${copy.ja.page.inqTypes[index]}: ${truncate(submission.school, SUBJECT_SCHOOL_MAX)}`,
  )
  const text = [
    copy.ja.email.staffIntro,
    copy.en.email.staffIntro,
    '',
    ...rows,
    '',
    `${label('message')}:`,
    value(submission.message),
  ].join('\n')

  return { subject, text }
}

/**
 * Auto-reply to the visitor, in their language. It deliberately does not repeat what they typed
 * (only their name and the inquiry type), so the form can't be used to mail chosen text to a stranger.
 */
export function buildAutoReply(
  submission: ContactSubmission,
  copy: LocaleCopy,
  brochureUrl: string | undefined,
): PlainEmail {
  const index = inquiryIndex(submission.type)
  const lines = [
    fill(copy.email.replyGreeting, { name: submission.name }),
    '',
    fill(copy.email.replyIntro, { type: copy.page.inqTypes[index] }),
    copy.page.thanksBodies[index],
  ]
  if (submission.type === 'brochure' && brochureUrl) {
    lines.push('', fill(copy.email.replyBrochure, { url: brochureUrl }))
  }
  lines.push(
    '',
    fill(copy.email.replyContact, { phone: copy.page.phone }),
    '',
    copy.email.replyNotice,
    '',
    '--',
    copy.email.replySignature,
  )

  return { subject: oneLine(copy.email.replySubject), text: lines.join('\n') }
}
