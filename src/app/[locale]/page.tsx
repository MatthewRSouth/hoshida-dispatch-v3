import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('home')
  return { title: t('metaTitle') }
}

// Placeholder until the home page is built (docs/PLAN.md Phase 4).
export default async function HomePage() {
  const t = await getTranslations('home')
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-16">
      <h1 className="text-4xl leading-[1.35] font-bold">
        <span className="block">{t('h1a')}</span>
        <span className="inline-block">{t('h1b')}</span>
        <span>{t('h1c')}</span>
      </h1>
    </div>
  )
}
