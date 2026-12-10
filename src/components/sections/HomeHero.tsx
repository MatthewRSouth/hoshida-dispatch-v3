import { Button } from '@/components/ui/Button'
import { FactsStrip, type Fact } from '@/components/ui/FactsStrip'
import { Photo } from '@/components/ui/Photo'
import { routes, trialHref } from '@/lib/site'

export const HOME_HERO_TITLE_ID = 'home-hero-title'

interface HomeHeroProps {
  eyebrow: string
  /** The h1 in three parts: plain, highlighted, plain. Joined with no spaces. */
  title: { a: string; b: string; c: string }
  lead: string
  note: string
  ctaTrial: string
  ctaHow: string
  sticker: string
  photo: string
  photoBubble: string
  facts: readonly Fact[]
}

/** Sun-yellow hero: pitch, two CTAs, blob photo with bubble and sticker, facts strip, wave edge. */
export function HomeHero({
  eyebrow,
  title,
  lead,
  note,
  ctaTrial,
  ctaHow,
  sticker,
  photo,
  photoBubble,
  facts,
}: HomeHeroProps) {
  return (
    <section aria-labelledby={HOME_HERO_TITLE_ID} className="relative overflow-hidden bg-sun">
      <svg
        className="absolute top-10 left-[4%] animate-floaty fill-white [--r:-12deg]"
        width="60"
        height="60"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z" />
      </svg>

      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-10 px-5 pt-[60px] pb-9">
        <div className="relative min-w-0 flex-[1_1_480px]">
          <p className="mb-[18px] inline-block rounded-full bg-white px-[18px] py-1.5 text-[14px] font-bold">{eyebrow}</p>
          <h1 id={HOME_HERO_TITLE_ID} className="text-[clamp(30px,4.2vw,56px)] leading-[1.35] font-bold">
            <span className="block">{title.a}</span>
            <span className="my-1 inline-block rotate-[-1.5deg] rounded-[18px] bg-white px-3.5 text-red">{title.b}</span>
            <span>{title.c}</span>
          </h1>
          <p className="mt-[22px] max-w-[34em] text-[18px]">{lead}</p>
          <div className="mt-[26px] flex flex-wrap gap-3.5">
            <Button href={trialHref} size="lg">
              {ctaTrial}
            </Button>
            <Button href={routes.how} variant="secondary" size="lg">
              {ctaHow}
            </Button>
          </div>
          <p className="mt-3.5 text-[14px] font-bold">{note}</p>
        </div>

        <div className="relative flex min-w-0 flex-[1_1_400px] justify-center py-5">
          <Photo
            aspect="1/1"
            radius="blob"
            caption={photo}
            className="w-full max-w-[460px] border-8 border-white p-[60px] text-[15px]"
          />
          {/* Decorative: the blob photo carries the meaning. Hidden at 600px and below. */}
          <div
            aria-hidden="true"
            className="absolute top-0 right-0 hidden animate-floaty [--r:6deg] min-[601px]:block"
          >
            <Photo
              tone="blue"
              radius="full"
              caption={photoBubble}
              className="size-[130px] border-[6px] border-white p-4 text-[12px]"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute top-[8%] left-[3%] animate-floaty-slow rounded-[22px_22px_22px_4px] bg-white px-[18px] py-2.5 text-[19px] font-bold shadow-pop-sm [--r:-6deg]"
          >
            {sticker}
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-[1240px] px-5 pb-[92px]">
        <FactsStrip items={facts} variant="panel" />
      </div>
      <svg
        className="absolute bottom-[-1px] left-0 block h-14 w-full fill-cream"
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 28 C 180 0, 360 56, 540 28 S 900 0, 1080 28 S 1320 56, 1440 28 V56 H0 Z" />
      </svg>
    </section>
  )
}
