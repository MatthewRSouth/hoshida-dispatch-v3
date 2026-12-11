import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { ContactAside } from '@/components/sections/ContactAside'
import { ContactForm, type ContactFormCopy } from '@/components/sections/ContactForm'
import { PrivacyPolicy, type PolicyItem } from '@/components/sections/PrivacyPolicy'
import { PageHero } from '@/components/ui/PageHero'
import { routing } from '@/i18n/routing'
import { parseInquiryType } from '@/lib/contact'
import { newContactFormToken, turnstileSiteKey } from '@/lib/contact-form-token'
import { localeAlternates } from '@/lib/metadata'
import { routes } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations('contact'), getLocale()])
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: hasLocale(routing.locales, locale) ? localeAlternates(routes.contact, locale) : undefined,
  }
}

const HERO_TITLE_ID = 'contact-hero-title'
const NEXT_TITLE_ID = 'contact-next-title'
const PRIVACY_ID = 'privacy-policy'
const PRIVACY_TITLE_ID = 'privacy-policy-title'

interface ContactPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** お問い合わせ: Hero, inquiry form + call/next-steps aside, privacy policy. */
export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [t, params, locale] = await Promise.all([getTranslations('contact'), searchParams, getLocale()])
  const initialType = parseInquiryType(params.type)

  const copy: ContactFormCopy = {
    inqLabel: t('inqLabel'),
    inqTypes: t.raw('inqTypes') as string[],
    submitLabels: t.raw('submitLabels') as string[],
    thanksBodies: t.raw('thanksBodies') as string[],
    req: t('req'),
    opt: t('opt'),
    fSchool: t('fSchool'),
    fName: t('fName'),
    fEmail: t('fEmail'),
    fTel: t('fTel'),
    fCity: t('fCity'),
    fKids: t('fKids'),
    fWhen: t('fWhen'),
    fWhenPh: t('fWhenPh'),
    fMsg: t('fMsg'),
    agree1: t('agree1'),
    privacy: t('privacy'),
    agree2: t('agree2'),
    thanksTitle: t('thanksTitle'),
    thanksBack: t('thanksBack'),
    sending: t('sending'),
    errRequired: t('errRequired'),
    errTooLong: t('errTooLong'),
    errInvalid: t('errInvalid'),
    errAgree: t('errAgree'),
    errSummary: t('errSummary'),
    errVerify: t('errVerify'),
    errUnavailable: t('errUnavailable', { phone: t('phone') }),
  }

  return (
    <>
      <PageHero
        tint="sun"
        home={t('home')}
        crumbLabel={t('crumbLabel')}
        crumb={t('crumb')}
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleId={HERO_TITLE_ID}
        lead={t('lead')}
      />
      {/* A plain wrapper, as on FAQ: the design gives this part no heading, and a second
          landmark named お問い合わせ would duplicate the hero's. */}
      <div className="pt-14 pb-[72px]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-7 px-5">
          <div className="min-w-0 flex-[1.6_1_520px] rounded-panel bg-ink px-[clamp(20px,4vw,44px)] py-9 text-white">
            {/* key: a new ?type= (e.g. from the header CTA while on this page) resets the form */}
            <ContactForm
              key={initialType}
              copy={copy}
              initialType={initialType}
              privacyId={PRIVACY_ID}
              locale={locale}
              formToken={newContactFormToken()}
              turnstileSiteKey={turnstileSiteKey()}
            />
          </div>
          <ContactAside
            phoneLabel={t('phoneLabel')}
            phone={t('phone')}
            phoneTel={t('phoneTel')}
            phoneHours={t('phoneHours')}
            nextTitle={t('nextTitle')}
            nextTitleId={NEXT_TITLE_ID}
            next={t.raw('next') as string[]}
            sidePhoto={t('sidePhoto')}
          />
        </div>
      </div>
      <PrivacyPolicy
        id={PRIVACY_ID}
        title={t('privacy')}
        titleId={PRIVACY_TITLE_ID}
        lead={t('policyLead')}
        items={t.raw('policy') as PolicyItem[]}
      />
    </>
  )
}
