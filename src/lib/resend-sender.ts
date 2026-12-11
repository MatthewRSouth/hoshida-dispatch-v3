import { Resend } from 'resend'
import type { SendEmail } from '@/lib/contact-mailer'
import type { ContactLogger } from '@/lib/contact-pipeline'

/** Resend adapter. Logs the provider's error name only, never the message (it can echo addresses). */
export function createResendSender(apiKey: string, logger: ContactLogger): SendEmail {
  const resend = new Resend(apiKey)
  return async (email, idempotencyKey) => {
    try {
      const { error } = await resend.emails.send(
        { from: email.from, to: email.to, replyTo: email.replyTo, subject: email.subject, text: email.text },
        { idempotencyKey },
      )
      if (error) {
        logger.error('contact.resend_error', { name: error.name })
        return false
      }
      return true
    } catch {
      logger.error('contact.resend_error', { name: 'exception' })
      return false
    }
  }
}
