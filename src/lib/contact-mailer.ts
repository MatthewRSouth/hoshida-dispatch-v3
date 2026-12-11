import type { ContactLogger, ContactMailer } from '@/lib/contact-pipeline'
import { buildAutoReply, buildStaffEmail, type LocaleCopy } from '@/lib/contact-email'
import en from '../../messages/en.json'
import ja from '../../messages/ja.json'

export interface OutgoingEmail {
  from: string
  to: string
  replyTo: string
  subject: string
  text: string
}

/** Sends one email. Resolves `true` when the provider accepted it; never throws. */
export type SendEmail = (email: OutgoingEmail, idempotencyKey: string) => Promise<boolean>

export interface MailerOptions {
  send: SendEmail
  /** CONTACT_FROM_EMAIL: our verified sender. Never from input. */
  from: string
  /** CONTACT_TO_EMAIL: the staff inbox. Never from input. */
  to: string
  brochureUrl?: string
  logger: ContactLogger
}

export const emailCopy: Record<'ja' | 'en', LocaleCopy> = {
  ja: { email: ja.contactEmail, page: ja.contact },
  en: { email: en.contactEmail, page: en.contact },
}

/**
 * Staff notification first (reply goes to the visitor), then the auto-reply to the visitor
 * (reply goes to staff). Only a failed staff mail fails the submission: the inquiry is what matters.
 */
export function createContactMailer({ send, from, to, brochureUrl, logger }: MailerOptions): ContactMailer {
  return {
    async send(submission, { requestId, idempotencyKey }) {
      const staff = buildStaffEmail(submission, emailCopy)
      const staffSent = await send(
        { from, to, replyTo: submission.email, subject: staff.subject, text: staff.text },
        `contact-staff/${idempotencyKey}`,
      )
      if (!staffSent) return 'failed'

      const reply = buildAutoReply(submission, emailCopy[submission.locale], brochureUrl)
      const replySent = await send(
        { from, to: submission.email, replyTo: to, subject: reply.subject, text: reply.text },
        `contact-reply/${idempotencyKey}`,
      )
      if (!replySent) logger.error('contact.auto_reply_failed', { requestId })
      return 'sent'
    },
  }
}
