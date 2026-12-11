'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { cx } from '@/lib/cx'
import { fieldsFor, inquiryIndex, inquiryTypes, type InquiryType } from '@/lib/contact'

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
}

interface ContactFormProps {
  copy: ContactFormCopy
  /** From `?type=`, already validated on the server. */
  initialType: InquiryType
  /** Id of the privacy policy section the agree sentence links to. */
  privacyId: string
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
}

function Field({ id, name, label, marker, required = false, type = 'text', autoComplete, placeholder, wide = false }: FieldProps) {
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
        aria-required={required || undefined}
        className={inputClass}
      />
    </label>
  )
}

/**
 * Inquiry form (UI only). The inquiry type switches the optional fields and the submit
 * label; submitting shows the thanks panel. Nothing is sent yet: Phase 5 adds the Server Action.
 */
export function ContactForm({ copy, initialType, privacyId }: ContactFormProps) {
  const [type, setType] = useState<InquiryType>(initialType)
  const [sent, setSent] = useState(false)
  // Bumped on "Back to the form" so the form remounts empty.
  const [formKey, setFormKey] = useState(0)
  const thanksRef = useRef<HTMLDivElement>(null)
  const firstRadioRef = useRef<HTMLInputElement>(null)
  const hasReturnedRef = useRef(false)

  useEffect(() => {
    if (sent) {
      thanksRef.current?.focus()
    } else if (hasReturnedRef.current) {
      firstRadioRef.current?.focus()
    }
  }, [sent])

  const index = inquiryIndex(type)
  const fields = fieldsFor(type)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO(Phase 5): send through the contact Server Action (rate limit → Turnstile →
    // honeypot/min time → zod → Resend) and show its result instead of assuming success.
    setSent(true)
  }

  function handleBack() {
    hasReturnedRef.current = true
    setFormKey((key) => key + 1)
    setSent(false)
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
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3.5"
    >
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

      <Field id="c-school" name="school" label={copy.fSchool} marker={copy.req} required autoComplete="organization" />
      <Field id="c-name" name="name" label={copy.fName} marker={copy.req} required autoComplete="name" />
      <Field id="c-email" name="email" label={copy.fEmail} marker={copy.req} required type="email" autoComplete="email" />
      <Field id="c-tel" name="phone" label={copy.fTel} marker={copy.opt} type="tel" autoComplete="tel" />
      {fields.location && (
        <>
          <Field id="c-city" name="city" label={copy.fCity} marker={copy.opt} autoComplete="address-level2" />
          <Field id="c-kids" name="classes" label={copy.fKids} marker={copy.opt} />
        </>
      )}
      {fields.preferredDates && (
        <Field id="c-when" name="preferred" label={copy.fWhen} marker={copy.opt} placeholder={copy.fWhenPh} wide />
      )}

      <label htmlFor="c-msg" className={cx(labelClass, 'col-span-full')}>
        <span>
          {copy.fMsg} <span className="text-ink-faint">{copy.opt}</span>
        </span>
        <textarea id="c-msg" name="message" rows={4} className={cx(inputClass, 'resize-y')} />
      </label>

      <label htmlFor="c-agree" className="col-span-full flex min-h-11 items-center gap-2.5 text-[15px] font-bold">
        <input
          id="c-agree"
          name="agree"
          type="checkbox"
          required
          aria-required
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

      <button
        type="submit"
        className="col-span-full min-h-[52px] cursor-pointer justify-self-start rounded-full border-0 bg-coral px-[34px] py-3.5 text-[18px] font-bold text-ink"
      >
        {copy.submitLabels[index]}
      </button>
    </form>
  )
}
