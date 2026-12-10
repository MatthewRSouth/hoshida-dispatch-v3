import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { Accordion } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { CtaBand } from '@/components/ui/CtaBand'
import { FactsStrip, type Fact } from '@/components/ui/FactsStrip'
import { PageHero } from '@/components/ui/PageHero'
import { Photo } from '@/components/ui/Photo'
import { Pill } from '@/components/ui/Pill'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Tabs, type Season } from '@/components/ui/Tabs'
import { isKitchenSinkEnabled } from '@/lib/kitchen-sink'
import { trialHref } from '@/lib/site'

interface AgeItem {
  tab: string
  len: string
  goal: string
  about: string
}
interface MonthItem {
  season: number
  m: string
  theme: string
  ev: string
}
interface FaqItem {
  q: string
  a: string
}
interface FaqCategory {
  items: FaqItem[]
}

const seasons: readonly Season[] = ['spring', 'summer', 'autumn', 'winter']

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('kitchenSink')
  return { title: t('metaTitle'), robots: { index: false, follow: false } }
}

function Demo({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="py-10">
      <h2 id={id} className="mb-6 border-b-[3px] border-dashed border-sun-deep pb-2 text-2xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}

/**
 * Dev-only showcase of the UI primitives (docs/plans/ui-primitives.md). Gated by
 * ENABLE_KITCHEN_SINK, forced off on Vercel production, noindex, not linked.
 * Delete before launch (docs/PLAN.md Phase 9).
 */
export default async function KitchenSinkPage() {
  if (!isKitchenSinkEnabled(process.env)) notFound()

  const t = await getTranslations()
  const ages = t.raw('curriculum.ages') as AgeItem[]
  const months = t.raw('curriculum.months') as MonthItem[]
  const seasonNames = t.raw('curriculum.seasons') as string[]
  const seasonMonths = t.raw('curriculum.seasonMonths') as string[]
  const homeFacts = t.raw('home.facts') as Fact[]
  const trustFacts = t.raw('teachers.trust') as Fact[]
  const faqItems = (t.raw('faq.cats') as FaqCategory[])[0].items

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-12">
      <h1 className="text-4xl font-bold">{t('kitchenSink.title')}</h1>

      <Demo id="ks-button" title={t('kitchenSink.sections.button')}>
        <div className="flex flex-wrap items-center gap-4">
          <Button href={trialHref} variant="primary" size="lg">
            {t('home.ctaTrial')}
          </Button>
          <Button href="/how-it-works" variant="secondary" size="lg">
            {t('home.ctaHow')}
          </Button>
          <Button href={trialHref} variant="primary" size="md">
            {t('home.ctaTrial')}
          </Button>
          <Button href="/contact" variant="secondary" size="md">
            {t('home.ctaDoc')}
          </Button>
          <Button href={trialHref} variant="primary" size="sm">
            {t('header.cta')}
          </Button>
          <Button type="button" variant="secondary" size="sm">
            {t('faq.all')}
          </Button>
          <div className="rounded-panel bg-coral p-4">
            <Button href={trialHref} variant="dark" size="md">
              {t('home.ctaTrial')}
            </Button>
          </div>
        </div>
      </Demo>

      <Demo id="ks-pill" title={t('kitchenSink.sections.pill')}>
        <div className="flex flex-wrap items-center gap-3">
          <Pill tone="blue">{t('home.clientBadge')}</Pill>
          <Pill tone="peach">{t('home.voiceBadge')}</Pill>
          <Pill tone="sun" size="md">
            {t('curriculum.goalLabel')}
          </Pill>
          <Pill tone="mist" size="md">
            {ages[2].len}
          </Pill>
          <Pill tone="white" size="md">
            {t('faq.all')}
          </Pill>
        </div>
      </Demo>

      <Demo id="ks-section-heading" title={t('kitchenSink.sections.sectionHeading')}>
        <SectionHeading
          eyebrow={t('kitchenSink.eyebrow')}
          eyebrowLang="en"
          title={t('home.featTitle')}
          lead={t('home.featLead')}
        />
      </Demo>

      <Demo id="ks-page-hero" title={t('kitchenSink.sections.pageHero')}>
        <div className="flex flex-col gap-10">
          <PageHero
            tint="mint"
            headingLevel="h2"
            home={t('teachers.home')}
            crumbLabel={t('teachers.crumbLabel')}
            crumb={t('teachers.crumb')}
            eyebrow={t('kitchenSink.eyebrow')}
            title={t('teachers.title')}
            lead={t('teachers.lead')}
            photo={{ caption: t('teachers.heroPhoto'), tone: 'green' }}
          />
          <PageHero
            tint="lavender"
            narrow
            headingLevel="h2"
            home={t('faq.home')}
            crumbLabel={t('kitchenSink.crumbLabelAlt')}
            crumb={t('faq.crumb')}
            eyebrow={t('kitchenSink.eyebrowFaq')}
            title={t('faq.title')}
            lead={t('faq.lead')}
          />
        </div>
      </Demo>

      <Demo id="ks-photo" title={t('kitchenSink.sections.photo')}>
        <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
          <Photo caption={t('home.photoHero')} tone="yellow" aspect="4/3" radius="20" />
          <Photo caption={t('home.clientPhoto')} tone="blue" aspect="16/10" radius="22" />
          <Photo caption={t('home.photoHero2')} tone="pink" aspect="1/1" radius="full" />
          <Photo caption={t('home.introPhoto')} tone="green" aspect="4/3" radius="36" />
          <Photo
            src="/images/hoshida-transparent-logo.png"
            alt={t('kitchenSink.logoAlt')}
            sizes="(min-width: 1200px) 280px, 90vw"
            aspect="4/3"
            radius="20"
            className="bg-white"
          />
        </div>
      </Demo>

      <Demo id="ks-facts-strip" title={t('kitchenSink.sections.factsStrip')}>
        <div className="flex flex-col gap-8">
          <FactsStrip items={homeFacts} variant="panel" />
          <FactsStrip items={trustFacts} variant="tiles" />
        </div>
      </Demo>

      <Demo id="ks-cta-band" title={t('kitchenSink.sections.ctaBand')}>
        <CtaBand title={t('home.bandTitle')} lead={t('home.bandLead')}>
          <Button href={trialHref} variant="dark" size="md">
            {t('home.ctaTrial')}
          </Button>
          <Button href="/contact" variant="secondary" size="md">
            {t('home.ctaDoc')}
          </Button>
        </CtaBand>
      </Demo>

      <Demo id="ks-tabs" title={t('kitchenSink.sections.tabs')}>
        <div className="flex flex-col gap-12">
          <Tabs
            label={t('curriculum.ageTitle')}
            variant="pill"
            defaultIndex={2}
            panelClassName="flex flex-col gap-6 rounded-panel bg-white px-[clamp(18px,4vw,44px)] py-9"
            items={ages.map((age, index) => ({
              id: `age-${index}`,
              label: age.tab,
              panel: (
                <>
                  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
                    <Pill tone="sun" size="md">
                      {t('curriculum.goalLabel')}
                    </Pill>
                    <p className="flex-[1_1_300px] text-[21px] font-bold">{age.goal}</p>
                    <Pill tone="mist" size="md">
                      {age.len}
                    </Pill>
                  </div>
                  <p className="text-base">{age.about}</p>
                </>
              ),
            }))}
          />
          <Tabs
            label={t('curriculum.yearTitle')}
            variant="card"
            defaultIndex={0}
            panelClassName="rounded-panel border-[3px] border-ink bg-cream px-[clamp(14px,3vw,30px)] py-[22px]"
            items={seasons.map((season, index) => {
              const inSeason = months.filter((month) => month.season === index)
              return {
                id: season,
                label: seasonNames[index],
                sub: seasonMonths[index],
                note: inSeason.map((month) => month.ev).join(' / '),
                season,
                panel: (
                  <ul className="flex flex-col gap-2 text-base">
                    {inSeason.map((month) => (
                      <li key={month.m}>
                        <strong>{month.m}</strong> {month.theme}
                      </li>
                    ))}
                  </ul>
                ),
              }
            })}
          />
        </div>
      </Demo>

      <Demo id="ks-accordion" title={t('kitchenSink.sections.accordion')}>
        <div className="mx-auto max-w-[1000px]">
          <Accordion
            defaultOpen={['q0']}
            items={faqItems.map((item, index) => ({
              id: `q${index}`,
              question: item.q,
              answer: item.a,
            }))}
          />
        </div>
      </Demo>
    </div>
  )
}
