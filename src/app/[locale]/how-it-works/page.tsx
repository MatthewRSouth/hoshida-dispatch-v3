import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { ContractList } from '@/components/sections/ContractList'
import { DaySample } from '@/components/sections/DaySample'
import { HowSteps, type HowStep } from '@/components/sections/HowSteps'
import type { InfoRow } from '@/components/sections/InfoList'
import { PriceBlock } from '@/components/sections/PriceBlock'
import type { TimetableRow } from '@/components/sections/Timetable'
import { TrialInfo } from '@/components/sections/TrialInfo'
import { Button } from '@/components/ui/Button'
import { CtaBand } from '@/components/ui/CtaBand'
import { PageHero } from '@/components/ui/PageHero'
import { routing } from '@/i18n/routing'
import { localeAlternates } from '@/lib/metadata'
import { brochureHref, pricingHref, routes, trialHref } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations('how'), getLocale()])
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: hasLocale(routing.locales, locale) ? localeAlternates(routes.how, locale) : undefined,
  }
}

const HERO_TITLE_ID = 'how-hero-title'
const BAND_TITLE_ID = 'how-band-title'

/** 導入の流れ・料金: Hero, Three steps, Free trial, A day with us, Pricing + contract, CTA band. */
export default async function HowItWorksPage() {
  const t = await getTranslations('how')

  return (
    <>
      <PageHero
        tint="pink"
        home={t('home')}
        crumbLabel={t('crumbLabel')}
        crumb={t('crumb')}
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleId={HERO_TITLE_ID}
        lead={t('lead')}
        photo={{ tone: 'pink', caption: t('heroPhoto') }}
      />
      <HowSteps
        title={t('stepsTitle')}
        lead={t('stepsLead')}
        items={t.raw('steps') as HowStep[]}
        ctaLabel={t('ctaTrial')}
        ctaHref={trialHref}
      />
      <TrialInfo
        title={t('trialTitle')}
        lead={t('trialLead')}
        photoCaption={t('trialPhoto')}
        rows={t.raw('trial') as InfoRow[]}
      />
      <DaySample
        eyebrow={t('dayEyebrow')}
        title={t('dayTitle')}
        lead={t('dayLead')}
        rows={t.raw('day') as TimetableRow[]}
        teacher={{ title: t('roleTeacher'), items: t.raw('teacherDoes') as string[] }}
        school={{ title: t('roleSchool'), items: t.raw('schoolDoes') as string[] }}
        note={t('dayNote')}
      />
      <PriceBlock
        eyebrow={t('priceEyebrow')}
        title={t('priceTitle')}
        lead={t('priceLead')}
        factorsLabel={t('priceFactorsLabel')}
        factors={t.raw('priceFactors') as string[]}
        big={t('priceBig')}
        note={t('priceNote')}
        buttonLabel={t('priceBtn')}
        buttonHref={pricingHref}
        includedLabel={t('includedLabel')}
        included={t.raw('priceList') as string[]}
      >
        <ContractList
          title={t('contractTitle')}
          rows={t.raw('contract') as InfoRow[]}
          faqLabel={t('faqLink')}
          faqHref={routes.faq}
        />
      </PriceBlock>
      <section aria-labelledby={BAND_TITLE_ID} className="bg-white pt-6 pb-[88px]">
        <div className="mx-auto max-w-[1200px] px-5">
          <CtaBand title={t('bandTitle')} titleId={BAND_TITLE_ID} lead={t('bandLead')}>
            <Button href={trialHref} variant="dark">
              {t('ctaTrial')}
            </Button>
            <Button href={brochureHref} variant="secondary">
              {t('ctaDoc')}
            </Button>
          </CtaBand>
        </div>
      </section>
    </>
  )
}
