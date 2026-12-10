import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { AboutIntro } from '@/components/sections/AboutIntro'
import { ClientCard } from '@/components/sections/ClientCard'
import { FeatureGrid, type FeatureItem } from '@/components/sections/FeatureGrid'
import { HomeHero } from '@/components/sections/HomeHero'
import { PageCards, type PageCardItem } from '@/components/sections/PageCards'
import { VoiceCard } from '@/components/sections/VoiceCard'
import { Button } from '@/components/ui/Button'
import { CtaBand } from '@/components/ui/CtaBand'
import type { Fact } from '@/components/ui/FactsStrip'
import { routing } from '@/i18n/routing'
import { localeAlternates } from '@/lib/metadata'
import { brochureHref, routes, trialHref } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getTranslations('home'), getLocale()])
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: hasLocale(routing.locales, locale) ? localeAlternates(routes.home, locale) : undefined,
  }
}

const BAND_TITLE_ID = 'home-band-title'

/** トップ: Hero, About, Features, Proof (client + voice), page cards, CTA band. */
export default async function HomePage() {
  const t = await getTranslations('home')

  return (
    <>
      <HomeHero
        eyebrow={t('heroEyebrow')}
        title={{ a: t('h1a'), b: t('h1b'), c: t('h1c') }}
        lead={t('heroLead')}
        note={t('heroNote')}
        ctaTrial={t('ctaTrial')}
        ctaHow={t('ctaHow')}
        sticker={t('sticker')}
        photo={t('photoHero')}
        photoBubble={t('photoHero2')}
        facts={t.raw('facts') as Fact[]}
      />
      <AboutIntro
        eyebrow={t('introEyebrow')}
        title={t('introTitle')}
        body1={t('introBody1')}
        body2={t('introBody2')}
        photo={t('introPhoto')}
      />
      <FeatureGrid title={t('featTitle')} lead={t('featLead')} items={t.raw('features') as FeatureItem[]} />

      {/* Proof has no heading, as in the design. */}
      <section className="rounded-t-section bg-sun py-[84px]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-6 px-5">
          <ClientCard
            badge={t('clientBadge')}
            name={t('clientName')}
            description={t('clientDesc')}
            photo={t('clientPhoto')}
          />
          <VoiceCard
            badge={t('voiceBadge')}
            quote={t('voiceQ')}
            cite={t('voiceR')}
            more={{ label: t('voiceMore'), href: routes.teachers }}
          />
        </div>
      </section>

      <PageCards title={t('pagesTitle')} lead={t('pagesLead')} items={t.raw('pageCards') as PageCardItem[]} />

      <section aria-labelledby={BAND_TITLE_ID} className="pt-10 pb-[88px]">
        <div className="mx-auto max-w-[1200px] px-5">
          <CtaBand size="lg" title={t('bandTitle')} titleId={BAND_TITLE_ID} lead={t('bandLead')}>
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
