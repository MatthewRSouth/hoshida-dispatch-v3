# How it works page (導入の流れ・料金)

**Status:** Implemented (approved by Matthew, 2026-12-11, defaults for open questions)
**Slug:** how-it-works-page
**Date:** 2026-12-11

## Goal
Build the real 導入の流れ・料金 page (`/how-it-works`, `/en/how-it-works`) from `design/HowItWorks.dc.html`, so a 園長 sees the three steps, what a free trial is, a sample day, what the price depends on and the contract basics, then books a trial or asks about pricing. All copy comes from `messages/*.json` → `how`. Phase 4, page 4 (docs/PLAN.md).

## Non-goals
- No real photos (Phase 7): both photo slots stay `<Photo>` placeholders with their captions.
- No placeholder replaced: every `[…]` (stepsLead, steps d/points, trial, teacherDoes, priceList, all contract values, bandLead) stays verbatim. The page shows **no prices**, as in the design.
- No `/schools` → `/how-it-works` redirect (Phase 6), no Open Graph/JSON-LD/sitemap. Title, description, canonical and hreflang only.
- No edits to `design/`, other pages, Header, Footer, MobileCtaBar or the layout shell. No new dependencies, no new colour tokens (all colours already exist).
- No Contact page work: the new pricing link only carries `?type=pricing`; the Contact thread makes the form preselect it.

## Acceptance criteria
Same setup as Curriculum: e2e against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium. New tests in `e2e/how-it-works.spec.ts`.

### Route
- [ ] **AC1:** `GET /how-it-works` → 200 `lang="ja"`; `/en/how-it-works` → 200 `lang="en"`; `/ja/how-it-works` redirects to `/how-it-works`. Header item 導入の流れ・料金 / How it works has `aria-current="page"`. Home's hero link to `/how-it-works` lands here (existing `home.spec.ts`).

### Structure and copy
- [ ] **AC2 (sections, in order):** `<main id="main">` holds 6 sections: Hero (PageHero, pink), Steps, Trial (sun), A day (`id="day"`), Pricing (white, `id="price"`), CTA band. Each `main > section` has `aria-labelledby` → its `h1`/`h2`.
- [ ] **AC3 (headings):** one `<h1>` = `title`. `<h2>`s in order: `stepsTitle`, `trialTitle`, `dayTitle`, `priceTitle`, `bandTitle`. `<h3>`s: the 3 step titles, `roleTeacher`, `roleSchool`, `contractTitle`. No level skipped.
- [ ] **AC4 (copy, both locales):** every visible string under `how.*` renders equal to its message value (hero, steps `t/d/points[]`, trial lead and every `k/v` as `<dt>/<dd>`, day `time/what/note`, both role lists, `dayNote`, price lead, `priceFactorsLabel` + factors, `priceBig`, `priceNote`, `priceBtn`, `includedLabel` + `priceList[]`, every contract `k/v` as `<dt>/<dd>`, `faqLink`, band). Brackets verbatim. No text matches `/\bhow\.[A-Za-z]/`; 0 `MISSING_MESSAGE`; `#main` contains none of 念法 / Nenpo / Ninpo.
- [ ] **AC5 (new keys, both files, parity test passes):** `how.eyebrow` (`HOW IT WORKS`), `dayEyebrow` (`A DAY WITH US`), `priceEyebrow` (`PRICE`), `metaDescription`. English eyebrows carry `lang="en"`.
- [ ] **AC6 (links):** the links in `#main` are, in order: breadcrumb home, steps CTA (`ctaTrial` → `/contact?type=trial`), price button (`priceBtn` → `/contact?type=pricing`), FAQ link (`faqLink` → `/faq`, arrow `aria-hidden`), band dark (`ctaTrial` → trial), band secondary (`ctaDoc` → `/contact?type=brochure`). `/en/…` on en. No `.dc.html` hrefs. New constant `pricingHref` in `src/lib/site.ts` with a unit test.

### Fidelity (Phase 4 Check 1)
- [ ] **AC7 (computed styles at 1440):** the spec asserts the Style spec below with `getComputedStyle` (±1px), including line heights (Tailwind v4 trap: px sizes only).
- [ ] **AC8 (visual):** full-page app screenshots at 1440 (ja, en) and 375 (ja), compared section by section with the design file; differences listed under Deviations. Matthew glances at the Vercel preview.
- [ ] **AC9 (responsive):** no horizontal scroll at 375, 768, 1024, 1440. At 375 everything stacks (step number above text, trial photo above text, timeline above role cards, price box above included list). At 1440: trial photo and text side by side, timeline beside the two role cards (2 columns), price box beside included list.

### Accessibility
- [ ] **AC10 (axe):** 0 violations, no `exclude`, both locales at 375 and 1440.
- [ ] **AC11 (metadata):** `<title>` = `metaTitle`, description = `metaDescription`, canonical + hreflang via `localeAlternates(routes.how, locale)`.
- [ ] **AC12 (keyboard, 1440×900):** Tab order in `#main` = the AC6 link order, each with the 3px focus ring; Enter on the steps CTA goes to the trial URL. Step numbers, factor dots and tick icons are `aria-hidden`.
- [ ] **AC13 (targets):** every link in `#main` ≥ 44px tall at 375 and 1440.

### No regressions
- [ ] **AC14:** lint (0 warnings), typecheck, `npm test`, `npm run build` exit 0. Whole e2e suite passes once before the PR. Other pages' sources unchanged. `legacy-tokens.test.ts` passes (no raw hex).

## Style spec (from `design/HowItWorks.dc.html`; source for AC7)
| Section | Spec |
|---|---|
| Hero | `PageHero tint="pink"` (eyebrow rose), photo tone pink 4:3 |
| Steps | padding 80/0, container 1120. `SectionHeading` md, lead ink-soft, mb 32. `<ol>` flex-col gap 18. Step `<li>`: white, 3px ink border, radius 30, padding 26/28, `shadow-pop`, flex-wrap gap 14/28. Number `01–03` 52px lh 1 700, colour red/blue/green (`i % 3`), `aria-hidden`. Text `flex-[1_1_320px]`: h3 22px mb 6; d 16px mb 10; points `<ul>` disc, pl 20, gap 4, 15px. CTA centred mt 28: coral, 3px ink border, `shadow-pop-md`, 18px, padding 15/28 |
| Trial | bg sun, `rounded-t-section`, padding 80/0, container 1120, flex-wrap gap 28/48, centred. Photo (yellow tone) `flex-[1_1_360px]` 4:3 radius 32, 6px white border, 14px. Text `flex-[1_1_420px]`: h2 md start-aligned, lead 17px **ink** mt 12 mb 18. `<dl>` white radius 24 padding 8 gap 6; rows cream radius 16 padding 10/14 flex-wrap gap 2/16; `dt` 700 `flex-[0_0_110px]`; `dd` `flex-[1_1_220px]` |
| Day | padding 84/0, container 1200. Heading: eyebrow `dayEyebrow` blue-deep, mb 32. Flex-wrap gap 24. Timeline `<ol>` `flex-[1_1_360px]`: white, 3px ink border, radius 32, padding 24, gap 10; row radius 18 padding 12/16 gap 14, bg pink/pink/butter/mint/sky/mist (`i % 6`); time 18px 700 min-w 56; what 16px 700 / note 14px, lh 1.4. Roles `flex-[1.3_1_420px]` grid `minmax(min(100%,240px),1fr)` gap 16: cards sky / butter, radius 28, padding 24; h3 19px mb 12; `<ul>` disc pl 20 gap 6 15px. Note 14px ink-muted centred mt 14 |
| Pricing | bg white, `rounded-t-section`, padding 84/0, container 1200. Heading: eyebrow `priceEyebrow` rose, mb 32. Box pink, radius 40, padding 36 / clamp(20px,5vw,52px), flex-wrap gap 28/52. Card `flex-[1_1_340px]` white, 3px ink border, radius 30, padding 28, gap 12: label 700; factors 700 gap 8 with 10px rose dot; big text clamp(20px,2.2vw,26px) 700 rose lh 1.45 mt 6; note 14px ink-soft; button coral, `shadow-pop-md`, 16px, padding 13/24, start-aligned. Included `flex-[1_1_320px]` gap 10: label 700; rows white radius 18 padding 12/18 gap 12 700 with 22px rose tick SVG. Contract h3 24px centred mt 56 mb 16; `<dl>` max-w 900 centred gap 8; rows cream radius 18 padding 14/18 gap 2/20; `dt` 700 `flex-[0_0_160px]`; `dd` `flex-[1_1_300px]`. FAQ link 15px 700 blue-deep centred mt 16 (`moreLinkClass` pattern for 44px) |
| Band | bg white, padding 24/0/88, container 1200. `CtaBand` md with `Button dark` (trial) + `Button secondary` (brochure), as Home |

## Approach
- **Page:** `src/app/[locale]/how-it-works/page.tsx` as a Server Component, same shape as Curriculum (`getTranslations`, `t.raw()` cast to exported interfaces, `generateMetadata` with `localeAlternates`). No client JS on this page beyond the shared layout.
- **New sections** (one per file, text in as props; names from CLAUDE.md's list where it has one): `HowSteps`, `TrialInfo`, `Timetable` + `RoleSplit` (the day section), `PriceBlock`, `ContractList`. A small shared `InfoList` renders the two `<dl>` key/value lists (trial and contract), which differ only in widths and padding.
- **The two coral links** differ from `Button primary`'s sizes (steps CTA: 3px border, padding 15/28; price button: 16px, padding 13/24, 5px shadow). `Button` stays untouched: each is a locale `Link` with its own class string in its section file (the same base classes: `inline-flex min-h-11 items-center rounded-full bg-coral font-bold text-ink no-underline`).
- **Reuse:** `PageHero`, `SectionHeading`, `Photo`, `CtaBand`, `Button`, `moreLinkClass`/`MoreLinkArrow`.
- **Metadata:** ja `metaDescription` = the design's `<meta name="description">` verbatim; en drafted (Open questions).
- **Tests:** `e2e/how-it-works.spec.ts` (pattern: `e2e/curriculum.spec.ts`) and the `pricingHref` unit test. Unit tests, typecheck and lint on each change; full e2e once before the PR.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/app/[locale]/how-it-works/page.tsx` | Modified | Real page + metadata |
| `src/components/sections/{HowSteps,TrialInfo,DaySample,Timetable,RoleSplit,PriceBlock,ContractList,InfoList}.tsx` | New | One section per file |
| `src/lib/site.ts`, `site.test.ts` | Modified | `pricingHref` |
| `messages/ja.json`, `messages/en.json` | Modified | `eyebrow`, `dayEyebrow`, `priceEyebrow`, `metaDescription` |
| `e2e/how-it-works.spec.ts` | New | AC1–AC13 |

## Dependencies
None.

## Risks
- **Security:** no forms or input; links are route constants; messages render as text; no CSP/header/config change.
- **Content:** the contract rows are all placeholders (term, contract type and licence number, holidays, closures, cancellation). They render as bracketed text until Matthew fills `docs/CONTENT-TODO.md`. The contract type (業務委託 vs 労働者派遣) is a legal fact to confirm before launch.
- **Fidelity:** Zen Maru vs. the design render's fallback fonts wrap differently, so heights are compared with that tolerance.

## Open questions
1. **`metaDescription` (en):** design has ja only (「無料体験レッスンからレッスン開始まで。導入後の1日の流れ、料金とご契約について。」). Draft en: "From a free trial lesson to your first regular lessons: a sample day, pricing and contract basics." OK?
2. **Pricing button → `/contact?type=pricing`** (so the Contact form can preselect 料金 later), not the trial URL. OK?
3. **Step numbers 01–03 hidden from screen readers** (`aria-hidden`), since the `<ol>` already numbers the steps. OK?

## Deviations
- **Process:** planned, built and checked in one lean session (no subagents), like Curriculum. The e2e spec was written right after the sections, not seen red first.
- **AC8 (visual):** checked by full-page app screenshots at 1440 (ja, en) and 375 (ja) against `design/HowItWorks.dc.html` section by section (not a rendered design side by side), plus the AC7 computed-style assertions. Screenshots in `docs/plans/artifacts/how-it-works-page/` (not committed).
- **Extra files:** `DaySample.tsx` wraps `Timetable` + `RoleSplit` with the section heading. `Photo` gained a `'32'` radius (trial photo); existing radii unchanged.
- **AC1:** `/how-it-works/` (trailing slash) not separately tested; same routing as Curriculum.
- **AC7:** box shadows are matched by their last layer (Tailwind v4 prepends transparent ring layers).
- **Full e2e suite:** 235 passed locally.
