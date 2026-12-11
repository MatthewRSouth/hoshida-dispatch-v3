import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { FaqList, type FaqTopic } from '@/components/sections/FaqList'
import { FaqMore } from '@/components/sections/FaqMore'
import { PageHero } from '@/components/ui/PageHero'
import { publicPageMetadata } from '@/lib/page-metadata'
import { contactOtherHref } from '@/lib/site'

export function generateMetadata(): Promise<Metadata> {
  return publicPageMetadata('faq')
}

const HERO_TITLE_ID = 'faq-hero-title'
const MORE_TITLE_ID = 'faq-more-title'

/** よくあるご質問: Hero, topic filter + accordions, "still have a question" box. */
export default async function FaqPage() {
  const t = await getTranslations('faq')

  return (
    <>
      <PageHero
        tint="lavender"
        narrow
        home={t('home')}
        crumbLabel={t('crumbLabel')}
        crumb={t('crumb')}
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleId={HERO_TITLE_ID}
        lead={t('lead')}
      />
      <div className="pt-14 pb-[72px]">
        <div className="mx-auto max-w-[1000px] px-5">
          <FaqList topics={t.raw('cats') as FaqTopic[]} filterLabel={t('filterLabel')} allLabel={t('all')} />
          <FaqMore
            title={t('moreTitle')}
            titleId={MORE_TITLE_ID}
            lead={t('moreLead')}
            phoneLabel={t('phone')}
            phoneTel={t('phoneTel')}
            contactLabel={t('contact')}
            contactHref={contactOtherHref}
          />
        </div>
      </div>
    </>
  )
}
