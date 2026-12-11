import { describe, expect, it, vi } from 'vitest'
import { buildAutoReply, buildStaffEmail } from '@/lib/contact-email'
import { createContactMailer, emailCopy, type OutgoingEmail } from '@/lib/contact-mailer'
import type { ContactSubmission } from '@/lib/contact-schema'

const submission: ContactSubmission = {
  type: 'brochure',
  locale: 'en',
  school: '<b>Sunny</b> School with a very long name that goes on and on and on',
  name: 'Hana <script>',
  email: 'hana@example.com',
  phone: undefined,
  city: 'Katano',
  classes: undefined,
  preferred: undefined,
  message: 'Line one\nBuy cheap pills at http://spam.example',
  agree: 'on',
}

describe('buildStaffEmail', () => {
  it('lists every field as plain text with bilingual labels', () => {
    const email = buildStaffEmail(submission, emailCopy)
    expect(email.text).toContain('園名 / School: <b>Sunny</b> School')
    expect(email.text).toContain('電話番号 / Phone: （未入力）')
    expect(email.text).toContain('Buy cheap pills')
  })

  it('has a fixed subject plus a truncated school name on one line', () => {
    const email = buildStaffEmail(submission, emailCopy)
    expect(email.subject.startsWith('【お問い合わせ】 資料請求: ')).toBe(true)
    expect(email.subject).toMatch(/…$/)
    expect(email.subject).not.toMatch(/[\r\n]/)
  })
})

describe('buildAutoReply', () => {
  it('is in the visitor’s language and links the brochure when one exists', () => {
    const reply = buildAutoReply(submission, emailCopy.en, 'https://hoshidadispatch.com/brochure.pdf')
    expect(reply.subject).toBe('Thank you for contacting Hoshida Dispatch')
    expect(reply.text).toContain('https://hoshidadispatch.com/brochure.pdf')
    expect(reply.text).toContain('070-1877-7490')
    const ja = buildAutoReply({ ...submission, locale: 'ja' }, emailCopy.ja, undefined)
    expect(ja.text).toContain('Hana <script> 様')
    expect(ja.text).not.toContain('{url}')
  })

  it('never repeats the visitor’s message or school (no free-text relay to a stranger)', () => {
    const reply = buildAutoReply(submission, emailCopy.en, undefined)
    expect(reply.text).not.toContain('spam.example')
    expect(reply.text).not.toContain('Sunny')
  })
})

describe('createContactMailer', () => {
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  const base = { from: 'Hoshida <info@mail.example>', to: 'staff@example.com', logger }

  it('sends staff mail from/to env with the visitor only in replyTo, then the auto-reply', async () => {
    const send = vi.fn<(email: OutgoingEmail, key: string) => Promise<boolean>>(async () => true)
    const mailer = createContactMailer({ ...base, send })
    expect(await mailer.send(submission, { requestId: 'r', idempotencyKey: 'k' })).toBe('sent')
    const [[staff, staffKey], [reply, replyKey]] = send.mock.calls
    expect(staff).toMatchObject({ from: base.from, to: 'staff@example.com', replyTo: 'hana@example.com' })
    expect(reply).toMatchObject({ from: base.from, to: 'hana@example.com', replyTo: 'staff@example.com' })
    expect(staffKey).toBe('contact-staff/k')
    expect(replyKey).toBe('contact-reply/k')
  })

  it('fails when the staff mail fails, and skips the auto-reply', async () => {
    const send = vi.fn(async () => false)
    expect(await createContactMailer({ ...base, send }).send(submission, { requestId: 'r', idempotencyKey: 'k' })).toBe('failed')
    expect(send).toHaveBeenCalledOnce()
  })

  it('still succeeds when only the auto-reply fails, and logs it', async () => {
    const send = vi.fn(async (email: OutgoingEmail) => email.to === 'staff@example.com')
    expect(await createContactMailer({ ...base, send }).send(submission, { requestId: 'r', idempotencyKey: 'k' })).toBe('sent')
    expect(logger.error).toHaveBeenCalledWith('contact.auto_reply_failed', { requestId: 'r' })
  })
})
