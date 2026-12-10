import { useTranslations } from 'next-intl'

export function SkipLink() {
  const t = useTranslations('home')
  return (
    <a
      href="#main"
      className="absolute top-2 left-[-9999px] z-[100] rounded-xl bg-ink px-4 py-2.5 text-white focus:left-3"
    >
      {t('skip')}
    </a>
  )
}
