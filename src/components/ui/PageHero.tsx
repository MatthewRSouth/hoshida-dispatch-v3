import { Link } from '@/i18n/navigation'
import { cx } from '@/lib/cx'
import { Photo, type PhotoProps } from './Photo'
import { eyebrowTones, type EyebrowTone } from './SectionHeading'

export type HeroTint = 'mint' | 'sky' | 'pink' | 'lavender' | 'sun'

// Background tint, and the eyebrow colour the design pairs with it.
const tints: Record<HeroTint, { bg: string; eyebrow: EyebrowTone }> = {
  mint: { bg: 'bg-mint', eyebrow: 'green' },
  sky: { bg: 'bg-sky', eyebrow: 'blue-deep' },
  pink: { bg: 'bg-pink', eyebrow: 'rose' },
  lavender: { bg: 'bg-lavender', eyebrow: 'purple' },
  sun: { bg: 'bg-sun', eyebrow: 'brown' },
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

/** Hero photo: aspect, radius and className are fixed by the hero, so they are not props here. */
export type PageHeroPhoto = DistributiveOmit<PhotoProps, 'aspect' | 'radius' | 'className'>

interface PageHeroProps {
  tint: HeroTint
  /** Breadcrumb: the home link text, the nav's aria-label, and the current page. */
  home: string
  crumbLabel: string
  crumb: string
  /** Short English label above the title, e.g. `TEACHERS & SAFETY`. */
  eyebrow: string
  title: string
  lead: string
  photo?: PageHeroPhoto
  /** 1000px container instead of 1200px, for text-only heroes. */
  narrow?: boolean
  /** Pages keep the default `h1`; the kitchen sink uses `h2` under its own `h1`. */
  headingLevel?: 'h1' | 'h2'
}

export function PageHero({
  tint,
  home,
  crumbLabel,
  crumb,
  eyebrow,
  title,
  lead,
  photo,
  narrow = false,
  headingLevel: Heading = 'h1',
}: PageHeroProps) {
  const { bg, eyebrow: eyebrowTone } = tints[tint]

  const text = (
    <div className={cx('min-w-0', photo && 'flex-[1_1_440px]')}>
      <p lang="en" className={cx('mb-2 text-sm font-bold tracking-[0.1em]', eyebrowTones[eyebrowTone], !photo && 'mt-[22px]')}>
        {eyebrow}
      </p>
      <Heading className="text-[clamp(30px,4vw,50px)] font-bold leading-[1.35]">{title}</Heading>
      <p className={cx('text-lg', photo ? 'mt-4' : 'mt-3.5')}>{lead}</p>
    </div>
  )

  return (
    <section className={cx('rounded-b-section pt-8', bg, photo ? 'pb-16' : 'pb-14')}>
      <div className={cx('mx-auto px-5', narrow ? 'max-w-[1000px]' : 'max-w-[1200px]')}>
        <nav aria-label={crumbLabel} className="text-sm font-bold">
          <Link href="/" className="text-blue-deep underline">
            {home}
          </Link>{' '}
          <span aria-hidden="true">›</span>{' '}
          <span aria-current="page">{crumb}</span>
        </nav>
        {photo ? (
          <div className="mt-[18px] flex flex-wrap items-center gap-x-12 gap-y-7">
            {text}
            <Photo
              {...photo}
              aspect="4/3"
              radius="36"
              className="min-w-0 flex-[1_1_360px] border-[6px] border-white text-sm"
            />
          </div>
        ) : (
          text
        )}
      </div>
    </section>
  )
}
