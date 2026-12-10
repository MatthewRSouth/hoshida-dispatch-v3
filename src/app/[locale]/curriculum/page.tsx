import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('curriculum')
  return { title: t('metaTitle') }
}

// Placeholder until the page is built (docs/PLAN.md Phase 4).
export default async function Page() {
  const t = await getTranslations('curriculum')
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-16">
      <h1 className="text-4xl font-bold">{t('title')}</h1>
    </div>
  )
}
