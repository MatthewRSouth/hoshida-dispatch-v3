'use client'

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from 'react'
import { sendContact } from '@/app/actions/contact'
import { Turnstile } from '@/components/sections/Turnstile'
import { cx } from '@/lib/cx'
import {
  contactFields,
  contactLimits,
  fieldsFor,
  formTokenField,
  honeypotField,
  inquiryIndex,
  inquiryTypes,
  turnstileField,
  type ContactField,
  type ContactResult,
  type FieldErrorCode,
  type InquiryType,
} from '@/lib/contact'

/** The `contact.*` strings the form shows. Arrays follow the order of `inquiryTypes`. */
export interface ContactFormCopy {
  inqLabel: string
  inqTypes: readonly string[]
  submitLabels: readonly string[]
  thanksBodies: readonly string[]
  req: string
  opt: string
  fSchool: string
  fName: string
  fEmail: string
  fTel: string
  fCity: string
  fKids: string
  fWhen: string
  fWhenPh: string
  fMsg: string
  agree1: string
  privacy: string
  agree2: string
  thanksTitle: string
  thanksBack: string
  sending: string
  errRequired: string
  errTooLong: string
  errInvalid: string
  errAgree: string
  errSummary: string
  errVerify: string
  /** Already includes the phone number. */
  errUnavailable: string
}

interface ContactFormProps {
  copy: ContactFormCopy
  /** From `?type=`, already validated on the server. */
  initialType: InquiryType
  /** Id of the privacy policy section the agree sentence links to. */
  privacyId: string
  locale: string
  /** Signed render timestamp (minimum fill time). */
  formToken: string
  /** Public Turnstile site key; without it no widget renders and the server refuses the post. */
  turnstileSiteKey?: string
}

const labelClass = 'flex flex-col gap-1.5 text-[14px] font-bold'
const inputClass = 'min-h-12 rounded-[14px] border-0 bg-white px-4 py-3 font-medium text-ink'

interface FieldProps {
  id: string
  name: string
  label: string
  /** `(required)` or `(optional)` marker text. */
  marker: string
  required?: boolean
  type?: 'text' | 'email' | 'tel'
  autoComplete?: string
  placeholder?: string
  wide?: boolean
  maxLength?: number
  /** Inline error text from the server, if this field was refused. */
  error?: string
}

const errorClass = 'text-[14px] font-bold text-coral-soft'
const errorId = (id: string): string => `${id}-error`

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return (
    <span id={errorId(id)} className={errorClass}>
      {error}
    </span>
  )
}

function Field({
  id,
  name,
  label,
  marker,
  required = false,
  type = 'text',
  autoComplete,
  placeholder,
  wide = false,
  maxLength,
  error,
}: FieldProps) {
  return (
    <label htmlFor={id} className={cx(labelClass, wide && 'col-span-full')}>
      <span>
        {label} <span className={required ? 'text-coral-soft' : 'text-ink-faint'}>{marker}</span>
      </span>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId(id) : undefined}
        className={inputClass}
      />
      <FieldError id={id} error={error} />
    </label>
  )
}

/** Input ids, so the first refused field can take focus. */
const fieldIds: Record<ContactField, string> = {
  school: 'c-school',
  name: 'c-name',
  email: 'c-email',
  phone: 'c-tel',
  city: 'c-city',
  classes: 'c-kids',
  preferred: 'c-when',
  message: 'c-msg',
  agree: 'c-agree',
}

/**
 * Inquiry form. The inquiry type switches the optional fields and the submit label. Submitting
 * runs the `sendContact` Server Action; its result shows the thanks panel, inline field errors,
 * or a friendly error with the phone number.
 */
export function ContactForm({ copy, initialType, privacyId, locale, formToken, turnstileSiteKey }: ContactFormProps) {
  const [type, setType] = useState<InquiryType>(initialType)
  const [result, submit, isPending] = useActionState<ContactResult | null, FormData>(sendContact, null)
  // The result the visitor left with "Back to the form": hides the thanks panel for it.
  const [dismissed, setDismissed] = useState<ContactResult | null>(null)
  // Bumped on "Back to the form" so the form remounts empty.
  const [formKey, setFormKey] = useState(0)
  const thanksRef = useRef<HTMLDivElement>(null)
  const alertRef = useRef<HTMLParagraphElement>(null)
  const firstRadioRef = useRef<HTMLInputElement>(null)
  const hasReturnedRef = useRef(false)

  const sent = result?.ok === true && result !== dismissed
  const failure = result && !result.ok && result !== dismissed ? result : null
  const fieldErrors = failure?.fieldErrors ?? {}

  useEffect(() => {
    if (sent) {
      thanksRef.current?.focus()
    } else if (hasReturnedRef.current) {
      firstRadioRef.current?.focus()
    }
  }, [sent])

  useEffect(() => {
    if (!failure) return
    const firstInvalid = contactFields.find((field) => failure.fieldErrors?.[field])
    const target = firstInvalid ? document.getElementById(fieldIds[firstInvalid]) : alertRef.current
    target?.focus()
  }, [failure])

  const index = inquiryIndex(type)
  const fields = fieldsFor(type)

  function errorText(field: ContactField): string | undefined {
    const code: FieldErrorCode | undefined = fieldErrors[field]
    if (!code) return undefined
    if (field === 'agree') return copy.errAgree
    return { required: copy.errRequired, tooLong: copy.errTooLong, invalid: copy.errInvalid }[code]
  }

  const alertText =
    failure?.code === 'invalid'
      ? copy.errSummary
      : failure?.code === 'verification_failed'
        ? copy.errVerify
        : failure
          ? copy.errUnavailable
          : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return
    const formData = new FormData(event.currentTarget)
    // Called directly (not as <form action>) so React doesn't clear the fields on an error.
    startTransition(() => submit(formData))
  }

  function handleBack() {
    hasReturnedRef.current = true
    setDismissed(result)
    setFormKey((key) => key + 1)
  }

  if (sent) {
    return (
      <div
        ref={thanksRef}
        role="status"
        tabIndex={-1}
        className="flex flex-col items-start gap-2.5 rounded-card bg-white px-7 py-[34px] text-ink outline-none"
      >
        <svg
          width="46"
          height="46"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-green"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M7 12l3.5 3.5L17 9" />
        </svg>
        <p className="text-[23px] font-bold">{copy.thanksTitle}</p>
        <p className="text-[16px]">{copy.thanksBodies[index]}</p>
        <button
          type="button"
          onClick={handleBack}
          className="mt-1.5 min-h-12 cursor-pointer rounded-full border-[3px] border-ink bg-white px-[22px] py-2.5 font-bold text-ink"
        >
          {copy.thanksBack}
        </button>
      </div>
    )
  }

  return (
    // method="post" keeps entered data out of the URL if the page is used without JS.
    <form
      key={formKey}
      method="post"
      onSubmit={handleSubmit}
      aria-busy={isPending || undefined}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3.5"
    >
      {alertText && (
        <p
          ref={alertRef}
          role="alert"
          tabIndex={-1}
          className="col-span-full m-0 rounded-[14px] bg-white px-4 py-3 text-[15px] font-bold text-ink outline-none"
        >
          {alertText}
        </p>
      )}

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name={formTokenField} value={formToken} />
      {/* Honeypot: hidden from people and assistive tech; bots that fill it get a fake success. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <input type="text" name={honeypotField} tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <fieldset className="col-span-full m-0 border-0 p-0">
        <legend className="mb-2 text-[15px] font-bold">{copy.inqLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {inquiryTypes.map((value, i) => {
            const isChecked = value === type
            return (
              <label
                key={value}
                htmlFor={`inq-${value}`}
                className={cx(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-white py-2 pr-4 pl-3 text-[14px] font-bold',
                  isChecked ? 'bg-white text-ink' : 'bg-transparent text-white',
                )}
              >
                <input
                  ref={i === 0 ? firstRadioRef : undefined}
                  id={`inq-${value}`}
                  type="radio"
                  name="type"
                  value={value}
                  checked={isChecked}
                  onChange={() => setType(value)}
                  className="m-0 size-[18px] accent-coral"
                />
                {copy.inqTypes[i]}
              </label>
            )
          })}
        </div>
      </fieldset>

      <Field id={fieldIds.school} name="school" label={copy.fSchool} marker={copy.req} required autoComplete="organization" maxLength={contactLimits.school} error={errorText('school')} />
      <Field id={fieldIds.name} name="name" label={copy.fName} marker={copy.req} required autoComplete="name" maxLength={contactLimits.name} error={errorText('name')} />
      <Field id={fieldIds.email} name="email" label={copy.fEmail} marker={copy.req} required type="email" autoComplete="email" maxLength={contactLimits.email} error={errorText('email')} />
      <Field id={fieldIds.phone} name="phone" label={copy.fTel} marker={copy.opt} type="tel" autoComplete="tel" maxLength={contactLimits.phone} error={errorText('phone')} />
      {fields.location && (
        <>
          <Field id={fieldIds.city} name="city" label={copy.fCity} marker={copy.opt} autoComplete="address-level2" maxLength={contactLimits.city} error={errorText('city')} />
          <Field id={fieldIds.classes} name="classes" label={copy.fKids} marker={copy.opt} maxLength={contactLimits.classes} error={errorText('classes')} />
        </>
      )}
      {fields.preferredDates && (
        <Field id={fieldIds.preferred} name="preferred" label={copy.fWhen} marker={copy.opt} placeholder={copy.fWhenPh} wide maxLength={contactLimits.preferred} error={errorText('preferred')} />
      )}

      <label htmlFor={fieldIds.message} className={cx(labelClass, 'col-span-full')}>
        <span>
          {copy.fMsg} <span className="text-ink-faint">{copy.opt}</span>
        </span>
        <textarea
          id={fieldIds.message}
          name="message"
          rows={4}
          maxLength={contactLimits.message}
          aria-invalid={errorText('message') ? true : undefined}
          aria-describedby={errorText('message') ? errorId(fieldIds.message) : undefined}
          className={cx(inputClass, 'resize-y')}
        />
        <FieldError id={fieldIds.message} error={errorText('message')} />
      </label>

      <div className="col-span-full flex flex-col gap-1">
        <label htmlFor={fieldIds.agree} className="flex min-h-11 items-center gap-2.5 text-[15px] font-bold">
          <input
            id={fieldIds.agree}
            name="agree"
            type="checkbox"
            required
            aria-required
            aria-invalid={errorText('agree') ? true : undefined}
            aria-describedby={errorText('agree') ? errorId(fieldIds.agree) : undefined}
            className="size-[22px] flex-none"
          />
          <span>
            {copy.agree1}
            <a href={`#${privacyId}`} className="text-sun hover:text-sun">
              {copy.privacy}
            </a>
            {copy.agree2}
          </span>
        </label>
        <FieldError id={fieldIds.agree} error={errorText('agree')} />
      </div>

      {turnstileSiteKey && (
        <Turnstile
          siteKey={turnstileSiteKey}
          action="contact"
          language={locale}
          fieldName={turnstileField}
          resetSignal={result}
        />
      )}

      <button
        type="submit"
        disabled={isPending}
        className="col-span-full min-h-[52px] cursor-pointer justify-self-start rounded-full border-0 bg-coral px-[34px] py-3.5 text-[18px] font-bold text-ink disabled:cursor-wait disabled:opacity-70"
      >
        {isPending ? copy.sending : copy.submitLabels[index]}
      </button>
    </form>
  )
}
