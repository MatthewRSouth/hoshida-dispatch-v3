import type { ContactLogger, ContactMailer, ContactVerifier } from '@/lib/contact-pipeline'

/** Turnstile token the fake verifier refuses. Any other non-empty token passes. */
export const FAKE_TURNSTILE_FAIL = 'fake-fail'
/** School name that makes the fake mailer fail, to test the "send failed" path. */
export const FAKE_SEND_FAIL_SCHOOL = 'FAKE_SEND_FAIL'

export const fakeVerifier: ContactVerifier = {
  verify: async (token) => (token === FAKE_TURNSTILE_FAIL ? 'failed' : 'ok'),
}

export function createFakeMailer(logger: ContactLogger): ContactMailer {
  return {
    async send(submission, { requestId }) {
      if (submission.school === FAKE_SEND_FAIL_SCHOOL) return 'failed'
      logger.info('contact.fake_sent', { requestId, type: submission.type })
      return 'sent'
    },
  }
}
