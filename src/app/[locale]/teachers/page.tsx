import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { HireSteps, type HireStepItem } from '@/components/sections/HireSteps'
import { ParentVoices, type ParentVoiceItem } from '@/components/sections/ParentVoices'
import { SafetyGrid, type SafetyItem } from '@/components/sections/SafetyGrid'
import { TeacherCards, type TeacherItem } from '@/components/sections/TeacherCards'
import { TeachersWho } from '@/components/sections/TeachersWho'
import { Button } from '@/components/ui/Button'
import { CtaBand } from '@/components/ui/CtaBand'
import type { Fact } from '@/components/ui/FactsStrip'
import { PageHero } from '@/components/ui/PageHero'
import { routing } from '@/i18n/routing'
import { localeAlternates } from '@/lib/metadata'
import { routes, trialHref } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations('teachers'), getLocale()])
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: hasLocale(routing.locales, locale) ? localeAlternates(routes.teachers, locale) : undefined,
  }
}

const HERO_TITLE_ID = 'teachers-hero-title'
const BAND_TITLE_ID = 'teachers-band-title'

/** 講師と安心: Hero, Who, Meet, Hire, Safety, Voices (with the CTA band). */
export default async function TeachersPage() {
  const t = await getTranslations('teachers')

  return (
    <>
      <PageHero
        tint="mint"
        home={t('home')}
        crumbLabel={t('crumbLabel')}
        crumb={t('crumb')}
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleId={HERO_TITLE_ID}
        lead={t('lead')}
        photo={{ tone: 'green', caption: t('heroPhoto') }}
      />
      <TeachersWho title={t('whoTitle')} body1={t('who1')} body2={t('who2')} trust={t.raw('trust') as Fact[]} />
      <TeacherCards title={t('meetTitle')} photo={t('teacherPhoto')} items={t.raw('teachers') as TeacherItem[]} />
      <HireSteps title={t('hireTitle')} lead={t('hireLead')} items={t.raw('hire') as HireStepItem[]} />
      <SafetyGrid title={t('safetyTitle')} lead={t('safetyLead')} items={t.raw('safety') as SafetyItem[]} />
      <ParentVoices
        eyebrow={t('voicesEyebrow')}
        title={t('voicesTitle')}
        lead={t('voicesLead')}
        items={t.raw('voices') as ParentVoiceItem[]}
      >
        <CtaBand title={t('bandTitle')} titleId={BAND_TITLE_ID} lead={t('bandLead')}>
          <Button href={trialHref} variant="dark">
            {t('ctaTrial')}
          </Button>
        </CtaBand>
      </ParentVoices>
    </>
  )
}
