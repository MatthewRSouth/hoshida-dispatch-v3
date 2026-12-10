# Home page

**Status:** Implemented (approved by Matthew, 2026-12-10, defaults for open questions)
**Slug:** home-page
**Date:** 2026-12-10

## Goal
Build the real トップ page (`/` and `/en`) from `design/Main.dc.html`, so a 園長 lands on the Sunny Pop home and can book a free trial in one tap. Sections come from the Phase 3 primitives plus five new section components, all copy from `messages/*.json` → `home`. This is the first Phase 4 page (docs/PLAN.md).

## Non-goals
- **No real photos.** Every photo slot stays a `<Photo>` placeholder with its caption (Phase 7). `public/images/` is not touched.
- **No Photo `priority` → `preload` rename.** The hero photo is above the fold but has no `src` yet, so nothing is preloaded. Phase 7 renames the prop when the hero gets a real image.
- No Open Graph, JSON-LD, sitemap or robots (Phase 6). This plan adds only title, description, canonical and hreflang alternates.
- No change to the voice block's content. Replacing it with a 念法幼稚園 quote is Phase 7.
- No `?type=` handling on `/contact` (Contact page / Phase 5). Home only links to it.
- No edits to `design/`, other pages, Header, Footer, MobileMenu or the layout shell, except the MobileCtaBar landmark (AC10) and adding `metadataBase` (AC11).
- No placeholder replaced: every `[…]` stays exactly as in `messages/*.json`.
- No new dependencies.

## Acceptance criteria
Same setup as ui-primitives: e2e runs against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium. "Home" = `/` and `/en`. New tests go in `e2e/home.spec.ts`.

### Structure and copy
- [x] **AC1 (sections, in order):** `<main id="main">` holds, in order: Hero (with the FactsStrip and wave), About, Features (`id="features"`), Proof (client card + voice), Page cards, CtaBand. Each section with a heading has `aria-labelledby` pointing at that heading's `id` (Hero → the h1; CtaBand → its h2 via the new `CtaBand` `titleId` prop). Proof has no heading (as in the design) and no `aria-labelledby`. Test: each `main > section` (except Proof) has an `aria-labelledby` whose target exists and is an `h1`/`h2`.
- [x] **AC2 (headings):** Exactly one `<h1>`. Its `textContent` is exactly `h1a + h1b + h1c` (no added spaces; `routing.spec.ts` already asserts this). `<h2>`s, in order: `introTitle`, `featTitle`, `pagesTitle`, `bandTitle`. The four feature titles are `<h3>`. No level is skipped.
- [x] **AC3 (copy, both locales):** Every visible string comes from `home.*` (or the existing `header`/`footer` keys). Home renders, with text equal to the message value: `heroEyebrow`, `heroLead`, `ctaTrial` (×2), `ctaHow`, `ctaDoc`, `heroNote`, `sticker`, `photoHero`, `photoHero2`, all `facts[].k/v`, `introEyebrow`, `introTitle`, `introBody1`, `introBody2`, `introPhoto`, `featTitle`, `featLead`, all `features[].t/d/p/more`, `clientBadge`, `clientName`, `clientDesc`, `clientPhoto`, `voiceBadge`, `voiceQ`, `voiceR`, `voiceMore`, `pagesTitle`, `pagesLead`, all `pageCards[].title/desc/p`, `bandTitle`, `bandLead` (e2e iterates the JSON, so a missing one fails). `home.skip` stays owned by `SkipLink`. No text on Home matches `/\b(home|footer)\.[A-Za-z]/` (next-intl's missing-key fallback). The verifier also greps the `next start` output of its run for `MISSING_MESSAGE` (0 hits; not an e2e assertion). Every `[bracketed]` value in `home.facts`, `heroNote`, `features[2].d`, `clientDesc` and `bandLead` shows verbatim with its brackets.
- [x] **AC4 (client and voice):** The client card shows `clientBadge` as a `Pill` (blue), `clientName` = `念法幼稚園（大阪）` / `Nenpo Kindergarten (Osaka)` and `clientDesc`. The voice is a `<figure>` with a `<blockquote>` whose text equals `home.voiceQ` exactly, a `<figcaption>` = `voiceR`, and the `voiceBadge` pill (母体校 label) inside the same figure. Home has exactly one `<blockquote>` and one `<figure>`, and no client name other than `clientName`.
- [x] **AC5 (links):** On `/` (and with the `/en` prefix on `/en`):
  - Hero primary and CtaBand dark button → `/contact?type=trial` (`trialHref`).
  - Hero secondary → `/how-it-works`.
  - CtaBand secondary (`ctaDoc`) → `/contact?type=brochure` (new `brochureHref` in `src/lib/site.ts`).
  - Feature "more" links → `/how-it-works`, `/teachers`, `/teachers`, `/curriculum`. Voice link → `/teachers`.
  - Page cards → `/teachers`, `/curriculum`, `/how-it-works`, `/faq`.
  - No link on Home ends in `.dc.html`. Each card/feature link's accessible name starts with its title/`more` text (the placeholder caption inside a page card is `aria-hidden`, and the `→` glyph is `aria-hidden`).
- [x] **AC6 (message shape):** In both files, `home.features[].href` and `home.pageCards[].href` are replaced by `key: RouteKey` (`how`, `teachers`, `teachers`, `curriculum` / `teachers`, `curriculum`, `how`, `faq`). `src/i18n/messages.test.ts` "link keys" also checks these two arrays. New keys exist in both files (AC22 parity test passes): `home.introEyebrow` (`ABOUT` in both, rendered with `lang="en"` on `/`), `home.metaDescription`, `footer.barLabel`.

### Fidelity (Phase 4 Check 1)
- [x] **AC7 (computed styles at 1440):** `e2e/home.spec.ts` asserts the **Style spec** values below with `getComputedStyle` (±1px): h1 font-size 56px; highlight span bg white, colour `red`, computed `rotate` = `-1.5deg` (Tailwind v4 `-rotate-[1.5deg]` sets the `rotate` property, not `transform`); hero bg `sun`; FactsStrip `panel` styles; feature card bgs peach/sky/mint/lavender and number dots coral/dot-sky/dot-mint/dot-lilac; Proof section bg `sun` with 64px top radii; page cards mint/sky/pink/lavender, 3px ink border, `shadow-pop`; CtaBand padding 36px/52px and h2 32px. Hero CTAs keep the Phase 3 `lg` button styles (primary 18px, padding 15/26, `shadow-pop-md`; secondary 18px, padding 13/24, 3px border). Sticker `shadow-pop-sm`, radius 22/22/22/4.
- [x] **AC8 (visual, 375 + 1440):** Side-by-side screenshots of the app and `design/Main.dc.html` at 1440 and 375, ja and en (8 app + 8 design), saved to `docs/plans/artifacts/home-page/` (not committed). Render the design with foundation's template expander (see foundation.verify.md; rebuild it if gone). Same sections, order, colours, borders, radii, shadows, spacing and stacking. Any visible difference other than Latin letterforms is a FAIL unless listed under Deviations.
- [x] **AC9 (responsive):** At 375: no horizontal scroll (`document.documentElement.scrollWidth ≤ innerWidth`); single-column stacks in DOM order: Hero text above the hero photo, About photo above About text, ClientCard above VoiceCard; features and page cards are 1 column; FactsStrip 1 column; the hero bubble is `display:none` at 375 and 600 and visible at 601 (design rule is `max-width: 600px`, inclusive). At 1440: hero text and blob photo side by side; About side by side; features 4 columns; page cards 4 columns; client card and voice side by side; FactsStrip 4 columns. Also checked at 768 and 1024: no horizontal scroll.

### Accessibility (Phase 4 Checks 2–3)
- [x] **AC10 (axe, mobile bar landmark):** `@axe-core/playwright` reports **0 violations of any impact**, with no `exclude`, on `/` and `/en` at 375 and 1440. This needs the Phase 3 follow-up: `MobileCtaBar`'s outer `div` gets `role="region"` and `aria-label={t('barLabel')}` (it stays a `div`, so the `div.fixed.bottom-0` locators in `layout.spec.ts` keep working). The `MOBILE_CTA_BAR` exclusion in `e2e/primitives.spec.ts` is removed and that spec still passes.
- [x] **AC11 (metadata, both locales):** `<title>` = `home.metaTitle`; `<meta name="description">` = `home.metaDescription`; `<link rel="canonical">` = `http://localhost:3000/` on `/` and `http://localhost:3000/en` on `/en`; `<link rel="alternate" hreflang>` for `ja` → `…/`, `en` → `…/en`, `x-default` → `…/`, on both pages. Vitest on the pure `localeAlternates(path, locale)` helper: `('/', 'ja')` → canonical `/`, languages `{ ja: '/', en: '/en', 'x-default': '/' }`; `('/teachers', 'en')` → canonical `/en/teachers`, `ja: '/teachers'`, `en: '/en/teachers'`.
- [x] **AC12 (keyboard, 1440×900):** From page load, Tab reaches the skip link, the header, then on Home in DOM order: hero primary CTA, hero secondary CTA, 4 feature links, voice link, 4 page cards, CtaBand dark, CtaBand secondary. Each shows a 3px `:focus-visible` outline. Enter on the first page card navigates to `/teachers` (`/en/teachers` on `/en`). The star, sticker, bubble and wave are not focusable and are `aria-hidden="true"`.
- [x] **AC13 (motion):** With `reducedMotion: 'reduce'`, the star, sticker and bubble have `animation-name: none`; without it they use `floaty` / `floaty-slow`.
- [x] **AC14 (contrast/targets):** Contrast is covered by AC10's axe run (`color-contrast`). Every link and button inside `#main` on Home has a bounding box ≥ 44px tall at 375 and 1440 (CLAUDE.md: non-negotiable), **including** the feature and voice "more" links. Those keep the design's visual spacing: `inline-flex min-h-11 items-center self-start` plus a compensating negative vertical margin, so card heights and text positions match the design within 1px (checked in AC8).

### No regressions (Phase 4 Check 4)
- [x] **AC15:** `npm run lint` (0 warnings), `npm run typecheck`, `npm test` and `npm run build` exit 0. The whole e2e suite passes, including `routing.spec.ts`, `layout.spec.ts`, `a11y.spec.ts` and `primitives.spec.ts` (KS still uses the default CtaBand size). `git diff redesign -- design/` is empty. `legacy-tokens.test.ts` passes (no raw hex in `src/components/sections`).

## Style spec (from `design/Main.dc.html`; the source for AC7)
| Section | Spec |
|---|---|
| Hero | `<section>` bg `sun`, relative, overflow hidden. Container max-w 1240, padding 60/20/36, flex-wrap, gap 40. Text column `flex 1 1 480px`; photo column `flex 1 1 400px`, centred, padding 20/0. Star: 60px white SVG, absolute top 40 left 4%, `--r:-12deg`, `animate-floaty` |
| Hero text | Eyebrow `<p>` white pill, 14px 700, 6/18, mb 18. h1 `clamp(30px,4.2vw,56px)`, lh 1.35: `h1a` block; `h1b` inline-block white bg, px 14, radius 18, rotate −1.5deg, text `red`, my 4; `h1c` inline. Lead 18px, mt 22, max-w 34em. CTAs: `Button` primary `lg` + secondary `lg`, gap 14, mt 26. Note 14px 700, mt 14 |
| Hero photo | `Photo` radius `blob`, aspect 1/1, max-w 460, 8px white border, padding 60, caption 15px. Bubble: `Photo` tone blue, radius full, 130×130, 6px white border, 12px, padding 16, absolute top 0 right 0, `--r:6deg`, `animate-floaty`, hidden ≤600px. Sticker: white, 19px 700, 10/18, radius `22 22 22 4`, `shadow-pop-sm`, absolute top 8% left 3%, `--r:-6deg`, `animate-floaty-slow` |
| Facts + wave | Container max-w 1240, padding 0/20/92. `FactsStrip variant="panel"` with `home.facts`. Wave SVG (path from the design) absolute bottom −1px, full width, h 56, `fill-cream` |
| About | Section padding 80/0/40. Container 1120, flex-wrap, centred, gap 32/56. `Photo` tone green, 4:3, radius 36, 14px, `flex 1 1 380px`. Text `flex 1 1 420px`: `SectionHeading` start-aligned, `size="md"`, eyebrow `introEyebrow` green; body 17px, mt 16 / 12 |
| Features | Section padding 48/0/80, container 1200. `SectionHeading` (`lg`, no eyebrow) mb 40. Grid `minmax(min(100%,250px),1fr)`, gap 22. Card: radius 28, padding 14/14/24, flex column, bg peach/sky/mint/lavender. `Photo` 4:3 radius 20, tone pink/blue/green/purple. Dot 42px circle coral/dot-sky/dot-mint/dot-lilac, 18px 700, mt 14. h3 20px, lh 1.45, mt 8 mb 6. Text 15px, grows. Link `blue-deep` 700 |
| Proof | `<section>` bg `sun`, padding 84/0, `rounded-t-section`. Container 1200, flex-wrap, gap 24. ClientCard `flex 1 1 360px`: white, radius 32, padding 14, 3px ink border, gap 14; `Photo` tone blue 16:10 radius 22; `Pill tone="blue"`; name 24px 700, mt 8 mb 4; desc 16px. VoiceCard `<figure>` `flex 1.4 1 440px`: white, radius 32, padding 32, gap 16; `Pill tone="peach"`; quote SVG 46×36 `fill-coral`; blockquote `clamp(18px,1.8vw,22px)` 700, lh 1.8; figcaption 700; link `blue-deep` |
| Page cards | Section padding 88/0/48, container 1200, `SectionHeading` mb 36. Grid `minmax(min(100%,260px),1fr)`, gap 20. Card = `<a>`: flex column, gap 12, radius 28, padding 12/12/22, 3px ink border, `shadow-pop`, ink text, no underline, bg mint/sky/pink/lavender; `Photo` 16:10 radius 18 tone green/blue/pink/purple; title 21px 700; desc 15px |
| CtaBand | Section padding 40/0/88, container 1200. `CtaBand size="lg"` (new): padding 36 / `clamp(22px,5vw,52px)`, text column `flex 1 1 400px`, h2 `clamp(22px,2.6vw,32px)`. Default size unchanged. Buttons: `dark md` (trial) + `secondary md` (brochure) |

## Approach
- **Page:** `src/app/[locale]/page.tsx` stays a Server Component. It reads `getTranslations('home')`, takes arrays with `t.raw()` cast to typed interfaces, and renders the sections. No `'use client'` anywhere on Home: there is no interactive part besides links.
- **Sections** (one per file in `src/components/sections/`, all Server Components, text passed in as props like the primitives): `HomeHero`, `AboutIntro`, `FeatureGrid`, `ClientCard`, `VoiceCard`, `PageCards`. Proof is a plain `<section>` in the page holding `ClientCard` + `VoiceCard`. `VoiceCard` takes `badge`, `quote`, `cite`, optional `more: { label, href }`, so Teachers can reuse it.
- **Per-item colours** use static `Record`/tuple maps of full class strings (`['bg-peach','bg-sky','bg-mint','bg-lavender'] as const`), indexed `i % 4`, like the primitives. No `style` attributes; `--r` uses arbitrary properties (`[--r:6deg]`).
- **Links:** `RouteKey` → `routes[key]` through next-intl `Link`, so `/en` is prefixed. Add `brochureHref = '/contact?type=brochure'` beside `trialHref` in `src/lib/site.ts`.
- **CtaBand:** add `size?: 'md' | 'lg'` (default `md` = today's values). `lg` holds Main's padding, heading size and 400px text basis. This settles the Phase 3 "Main decides" note.
- **MobileCtaBar:** `role="region"` + `aria-label` from the new `footer.barLabel` (ja 「お問い合わせ」, en "Contact us"; see Open questions).
- **Metadata:**
  - `src/lib/metadata.ts`: a pure `localeAlternates(path, locale)` that returns `{ canonical, languages: { ja, en, 'x-default' } }` from `routing` (default locale unprefixed, `en` prefixed, `/en` not `/en/`). Unit-tested. Later pages reuse it.
  - The `[locale]` layout gets `generateMetadata` returning only `metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL)` (server-only `env`), so relative alternates become absolute.
  - Home's `generateMetadata({ params })` returns `title`, `description` (`home.metaDescription`) and `alternates: localeAlternates('/', locale)`.
  - `home.metaDescription` ja is the design's `<meta name="description">` verbatim. en mirrors it (draft below, Open questions).
- **Decorative parts** (star, sticker, bubble, wave, quote mark, `→`): `aria-hidden="true"`. The page-card photo placeholder is `aria-hidden`, so each card's link name is its title and description. `Photo` has no `aria-hidden` prop and is not changed: wrap the bubble and the page-card photo in an `aria-hidden="true"` element that also carries positioning/animation classes.
- **Bubble breakpoint:** Tailwind v4 `max-[600px]:` compiles to `width < 600px` (exclusive), which would show the bubble at exactly 600. Use `hidden min-[601px]:flex` (`.ph` is `display:flex`) on the wrapper.
- **Section labels:** `HomeHero` gives the h1 an `id`; `CtaBand` gets an optional `titleId` applied to its h2 (no visual change), so the CtaBand `<section>` can use `aria-labelledby`.
- **Tests first:** Vitest for `localeAlternates` and the extended link-keys test, then `e2e/home.spec.ts` (AC1–AC5, AC7, AC9–AC14). They run red against the current placeholder page.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/app/[locale]/page.tsx` | Modified | Real Home page + `generateMetadata` |
| `src/components/sections/{HomeHero,AboutIntro,FeatureGrid,ClientCard,VoiceCard,PageCards}.tsx` | New | One section per file |
| `src/components/ui/CtaBand.tsx` | Modified | `size="lg"` for Main; optional `titleId` for `aria-labelledby` |
| `src/components/layout/MobileCtaBar.tsx` | Modified | Region landmark (AC10) |
| `src/app/[locale]/layout.tsx` | Modified | `generateMetadata` with `metadataBase` only |
| `src/lib/metadata.ts`, `src/lib/metadata.test.ts` | New | `localeAlternates` (AC11) |
| `src/lib/site.ts` | Modified | `brochureHref` |
| `src/i18n/messages.test.ts` | Modified | Link-keys test covers `home.features` / `home.pageCards` |
| `messages/ja.json`, `messages/en.json` | Modified | `href` → `key`; `home.introEyebrow`, `home.metaDescription`, `footer.barLabel` |
| `e2e/home.spec.ts` | New | AC1–AC5, AC7, AC9–AC14 |
| `e2e/primitives.spec.ts` | Modified | Drop the `MOBILE_CTA_BAR` axe exclusion |
| `docs/DESIGN.md` | Modified | Note CtaBand `lg` (Main) |

## Dependencies
None.

## Risks
- **Security:** Home has no forms or user input. All links are internal route constants. `?type=brochure` is only a link here; Phase 5 validates `type` with zod on the server. `metadataBase` uses `NEXT_PUBLIC_SITE_URL` (public, already validated in `env.schema.ts`). No `dangerouslySetInnerHTML`; messages render as text. No CSP, header or `images` config change.
- **Layout-wide change:** the layout `generateMetadata` and the MobileCtaBar landmark affect every page. Both are additive; the full e2e suite (AC15) covers them.
- **h1 text:** JSX line breaks between the three spans must not add whitespace, or `routing.spec.ts` fails.
- **Layout `env` import:** `src/lib/env.ts` is not imported anywhere yet; importing it in the root layout makes every request depend on `parseEnv`. `next.config.ts` already fails the build without `NEXT_PUBLIC_SITE_URL`, and on Vercel Preview `withPreviewSiteUrl` supplies the branch URL, so canonicals on Preview point at the preview host (acceptable; Phase 6 handles preview noindex). Do not read `process.env` directly.
- **Tailwind v4 gotchas:** `rotate-*` uses the `rotate` property (AC7 asserts that), and `max-[…]` breakpoints are exclusive (bubble, see Approach).
- **Fidelity:** the blob photo, bubble and sticker positions are percentage-based and can overlap differently at 1024px. Check them at 1024 too, and list any difference under Deviations.
- **Copy:** `home.metaDescription` (en) and `footer.barLabel` are new strings not in the design. They're short and drafted from existing copy, but Matthew should OK them.

## Open questions
- **`home.metaDescription` (en):** the design has only the Japanese. Draft: "Early-years teachers from Hoshida International School visit kindergartens, nurseries and early-childhood centres. Teachers bring all materials and lesson plans. Free trial lessons available." OK?
- **`footer.barLabel`:** default ja 「お問い合わせ」 / en "Contact us". It is read only by screen readers. OK?
- **Hero bubble and sticker as decorative (`aria-hidden`).** The bubble is a photo slot. Default: decorative now, and `alt=""` when Phase 7 adds the image, since the hero photo carries the meaning. OK?

## Deviations
- **Line-height fix outside the plan's file list:** Tailwind's named `text-sm/base/lg` set a line-height that the design inherits as 1.75, which made sections 4-19px shorter than the design. The new sections use arbitrary px sizes, and two shared primitives got the same one-class fix: `SectionHeading` eyebrow (`text-sm` to `text-[14px]`) and `CtaBand` lead (`text-base` to `text-[16px]`). Spacing now matches the design; the remaining 5-31px height differences come from text wrapping (Zen Maru vs fallback fonts in the design render), per the verify report.
- **New shared file outside the plan list:** `src/components/sections/more-link.tsx` (the 44px inline "more" link used by FeatureGrid and VoiceCard).
- **AC13:** `animate-floaty-slow` also computes to `animation-name: floaty` (its keyframes are shared), so the test asserts `floaty` for all three, `none` under reduced motion.
- **AC11:** Next prints the site root canonical as `http://localhost:3000` (no trailing slash); the test compares normalised URLs.
- **Feature/page-card grids** are `<ul>/<li>` (semantic lists), the card styles sit on the `li` / inner `a`.
- **Order:** the Vitest helper and its tests were written together, so they were not seen failing first; the e2e spec was written before the components.
