import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { AgeCurriculum, type AgeItem } from '@/components/sections/AgeCurriculum'
import { CurriculumApproach, type PillarItem } from '@/components/sections/CurriculumApproach'
import { LessonFlow, type FlowStep } from '@/components/sections/LessonFlow'
import { NewsletterSample, type NewsRow } from '@/components/sections/NewsletterSample'
import { ParentsSection, type ParentItem } from '@/components/sections/ParentsSection'
import { SeasonYear } from '@/components/sections/SeasonYear'
import { Button } from '@/components/ui/Button'
import { CtaBand } from '@/components/ui/CtaBand'
import { PageHero } from '@/components/ui/PageHero'
import { routing } from '@/i18n/routing'
import type { CurriculumMonth } from '@/lib/curriculum'
import { localeAlternates } from '@/lib/metadata'
import { routes, trialHref } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations('curriculum'), getLocale()])
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: hasLocale(routing.locales, locale) ? localeAlternates(routes.curriculum, locale) : undefined,
  }
}

const HERO_TITLE_ID = 'curriculum-hero-title'
const BAND_TITLE_ID = 'curriculum-band-title'

/** カリキュラム: Hero, Approach, Age tabs, Lesson flow, Our year, Parents, CTA band. */
export default async function CurriculumPage() {
  const t = await getTranslations('curriculum')

  return (
    <>
      <PageHero
        tint="sky"
        home={t('home')}
        crumbLabel={t('crumbLabel')}
        crumb={t('crumb')}
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleId={HERO_TITLE_ID}
        lead={t('lead')}
        photo={{ tone: 'blue', caption: t('heroPhoto') }}
      />
      <CurriculumApproach
        title={t('approachTitle')}
        lead={t('approachLead')}
        items={t.raw('pillars') as PillarItem[]}
        note={t('approachNote')}
      />
      <AgeCurriculum
        title={t('ageTitle')}
        lead={t('ageLead')}
        goalLabel={t('goalLabel')}
        phrasesLabel={t('phrasesLabel')}
        note={t('sampleNote')}
        items={t.raw('ages') as AgeItem[]}
      />
      <LessonFlow title={t('flowTitle')} lead={t('flowLead')} items={t.raw('flow') as FlowStep[]} />
      <SeasonYear
        labels={{
          eyebrow: t('yearEyebrow'),
          title: t('yearTitle'),
          lead: t('yearLead'),
          note: t('yearNote'),
          eventLabel: t('eventLabel'),
          actsLabel: t('actsLabel'),
          craftLabel: t('craftLabel'),
          sep: t('sep'),
          actsSep: t('actsSep'),
          eventsSep: t('eventsSep'),
          descSep: t('descSep'),
        }}
        seasons={t.raw('seasons') as string[]}
        seasonMonths={t.raw('seasonMonths') as string[]}
        months={t.raw('months') as CurriculumMonth[]}
      />
      <ParentsSection title={t('parentTitle')} lead={t('parentLead')} items={t.raw('parentItems') as ParentItem[]}>
        <NewsletterSample
          label={t('newsLabel')}
          sample={t('newsSample')}
          title={t('newsTitle')}
          rows={t.raw('news') as NewsRow[]}
        />
      </ParentsSection>
      <section aria-labelledby={BAND_TITLE_ID} className="pt-[72px] pb-[88px]">
        <div className="mx-auto max-w-[1200px] px-5">
          <CtaBand title={t('bandTitle')} titleId={BAND_TITLE_ID} lead={t('bandLead')}>
            <Button href={trialHref} variant="dark">
              {t('ctaTrial')}
            </Button>
          </CtaBand>
        </div>
      </section>
    </>
  )
}
