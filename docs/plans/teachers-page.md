# Teachers page (講師と安心)

**Status:** Implemented (approved by Matthew, 2026-12-10, defaults for open questions)
**Slug:** teachers-page
**Date:** 2026-12-10

## Goal
Build the real 講師と安心 page (`/teachers`, `/en/teachers`) from `design/Teachers.dc.html`, so a 園長 can see who visits, how teachers are hired and trained, and what keeps children safe, then book a free trial. All copy comes from `messages/*.json` → `teachers`. This is Phase 4, page 2 (docs/PLAN.md).

## Non-goals
- **No real teacher data yet.** Teacher cards keep the design's `[講師名A]`… placeholders from messages. `data/teachers.ts` is not imported or changed (reasons under Approach → Teacher cards).
- **No real photos.** Every photo slot stays a `<Photo>` placeholder with its caption (Phase 7). `public/images/` is not touched.
- No change to testimonial wording, and no 念法幼稚園 quote on this page (Phase 7).
- No Open Graph, JSON-LD or sitemap (Phase 6). Only title, description, canonical and hreflang.
- No edits to `design/`, other pages, Header, Footer, MobileCtaBar or the layout shell.
- No placeholder replaced: every `[…]` stays exactly as in `messages/*.json`.
- No new dependencies. No motion: the Teachers design has no floating decorations.

## Acceptance criteria
Same setup as home-page: e2e runs against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium. "Teachers" = `/teachers` and `/en/teachers`. New tests go in `e2e/teachers.spec.ts`.

### Route (the old `/teachers` keeps working)
- [x] **AC1:** `GET /teachers` → 200, `<html lang="ja">`; `GET /en/teachers` → 200, `lang="en"`. `/ja/teachers` still redirects to `/teachers` and `/teachers/` resolves to `/teachers` (no 404). The header nav item 講師と安心 / Teachers & safety has `aria-current="page"` on both. The language switcher swaps `/teachers` ⇄ `/en/teachers` (existing `layout.spec.ts`). Home's links to `/teachers` (features, voice, page card) land on this page with 200 (existing `home.spec.ts`). The live site's `/teachers` is a "meet the teachers" page, not recruitment (checked `main:app/teachers/page.tsx`), so the slug stays and no redirect is needed.

### Structure and copy
- [x] **AC2 (sections, in order):** `<main id="main">` holds, in order: Hero (PageHero, mint), Who (`whoTitle` + 2 paragraphs + trust tiles), Meet (3 teacher cards), Hire (5 steps), Safety (6 cards), Voices (2 quotes + CtaBand inside the same section, as in the design). Every `main > section` has `aria-labelledby` pointing at an existing `h1`/`h2` (Hero → the h1 via the new PageHero `titleId`).
- [x] **AC3 (headings):** Exactly one `<h1>` = `teachers.title`. `<h2>`s in order: `whoTitle`, `meetTitle`, `hireTitle`, `safetyTitle`, `voicesTitle`, `bandTitle`. `<h3>`s: the 3 teacher names, the 5 hire step titles, the 6 safety titles. No level skipped.
- [x] **AC4 (copy, both locales):** e2e iterates the JSON: every visible string under `teachers.*` renders with text equal to its message value: `home`, `crumb`, `eyebrow`, `title`, `lead`, `heroPhoto`, `whoTitle`, `who1`, `who2`, all `trust[].k/v`, `meetTitle`, `teacherPhoto` (×3), all `teachers[].name/from/jp/exp/qual/msg`, `hireTitle`, `hireLead`, all `hire[].t/d`, `safetyTitle`, `safetyLead`, all `safety[].t/d`, `voicesEyebrow`, `voicesTitle`, `voicesLead`, all `voices[].q/r/p`, `bandTitle`, `bandLead`, `ctaTrial`; the breadcrumb `nav`'s `aria-label` equals `crumbLabel`. Every `[bracketed]` value (who2, trust, teacher cards, hire[1–4], safety[1], safety[4]) shows verbatim with its brackets. No text matches `/\bteachers\.[A-Za-z]/` (missing-key fallback). The verifier greps the `next start` log for `MISSING_MESSAGE` (0 hits).
- [x] **AC5 (voices, verbatim and labelled 母体校):** Exactly 2 `<figure>`s and 2 `<blockquote>`s in `#main`. Each blockquote's text equals `teachers.voices[i].q` exactly. Each `<figcaption>` is the figure's **first element child** (valid HTML) and holds the `aria-hidden="true"` avatar wrapper plus a `<span>` whose text equals `voices[i].r`. `page.getByRole('figure', { name: voices[i].r, exact: true })` finds exactly 1 element (the avatar caption `voices[i].p` is not in the accessible name). The section's h2 is `voicesTitle` (ja contains 「母体校」, en contains "parent school"). `#main` text contains none of 「念法」, "Nenpo", "Ninpo" (no client on this page).
- [x] **AC6 (new keys):** Both files get `teachers.eyebrow` (`TEACHERS & SAFETY`), `teachers.voicesEyebrow` (`VOICES`), `teachers.metaDescription`. The parity test passes. English eyebrows render with `lang="en"` on `/teachers`.
- [x] **AC7 (links):** The only links in `#main` are the breadcrumb home link (→ `/`, `/en` on en) and the band's dark button (→ `/contact?type=trial`, `/en/contact?type=trial` on en, text `ctaTrial`). No link ends in `.dc.html`.

### Fidelity (Phase 4 Check 1)
- [x] **AC8 (computed styles at 1440):** `e2e/teachers.spec.ts` asserts the **Style spec** values with `getComputedStyle` (±1px): hero bg `mint`, bottom radii 64px, h1 50px; trust tiles 2px `sand` border, radius 20; teacher card bgs butter/pink/sky, radius 30; hire section bg white, top radii 64; hire dots 46px, bgs sun/step-peach/step-sky/step-mint/step-lilac; safety section bg `mint`, cards white radius 26, tick stroke `green`; voices section bg `sun`, top radii 64, figures radius 34 padding 28, blockquote 18px / lh 33.3px; CtaBand default `md` (padding 32px, h2 30px, `shadow-pop-lg`). **Line heights match the design** (the Tailwind v4 trap): breadcrumb nav 14px/24.5px; hero eyebrow 14px/24.5px; hero lead 18px/31.5px; who/hire/safety h2 38px/66.5px; meet h2 34px/59.5px; voices h2 38px/53.2px; who paragraphs 17px/29.75px; trust `dt` 13px/22.75px, `dd` 16px/24px; teacher h3 22px/38.5px, card lines 15px/26.25px; hire h3 19px/33.25px, hire text 16px/28px; safety h3 19px/33.25px, safety text 16px/28px; hire/safety/voices leads 17px/29.75px with colours `ink-soft` / `ink` / `ink`; voices heading wrapper max-width 820px, the others 760px.
- [x] **AC9 (visual, 375 + 1440):** Side-by-side screenshots of the app and `design/Teachers.dc.html` at 1440 and 375, ja and en, saved to `docs/plans/artifacts/teachers-page/` (not committed), rendered with foundation's template expander. Same sections, order, colours, borders, radii, shadows, spacing and stacking. Section heights within the text-wrapping tolerance seen on Home; any other visible difference is a FAIL unless listed under Deviations.
- [x] **AC10 (responsive):** No horizontal scroll at 375, 768, 1024, 1440. At 375: hero text above photo; who paragraphs, trust tiles, teacher cards, safety cards and voices are 1 column; hire rows full width. At 1440: hero side by side; who paragraphs 2 columns; trust tiles 4; teacher cards 3; safety 3; voices 2.

### Accessibility (Phase 4 Checks 2–3)
- [x] **AC11 (axe):** `@axe-core/playwright` reports **0 violations of any impact, no `exclude`**, on `/teachers` and `/en/teachers` at 375 and 1440.
- [x] **AC12 (metadata):** `<title>` = `teachers.metaTitle`; `<meta name="description">` = `teachers.metaDescription`; canonical `http://localhost:3000/teachers` on ja and `http://localhost:3000/en/teachers` on en; hreflang `ja` → `/teachers`, `en` → `/en/teachers`, `x-default` → `/teachers` on both (via `localeAlternates(routes.teachers, locale)`).
- [x] **AC13 (keyboard, 1440×900):** Tab from load: skip link, header, then in `#main`: breadcrumb home link, band trial button. Each shows a 3px `:focus-visible` outline. Enter on the trial button navigates to `/contact?type=trial` (en-prefixed on en). Ticks, number dots, `›` and the voice avatars are `aria-hidden="true"`.
- [x] **AC14 (targets):** Every link and button inside `#main` has a bounding box ≥ 44px tall at 375 and 1440, **including the breadcrumb link** (PageHero change: `-my-[9.75px] inline-flex min-h-11 items-center`, i.e. (44 − 24.5) / 2, same idea as `moreLinkClass`). The breadcrumb `nav` box is 24.5px ±1 tall on `/teachers`, `/en/teachers` and both kitchen-sink heroes, and the hero `h1`'s top offset from the section top matches the design render ±1px at 1440.

### No regressions (Phase 4 Check 4)
- [x] **AC15:** `npm run lint` (0 warnings), `npm run typecheck`, `npm test`, `npm run build` exit 0. The whole e2e suite passes, incl. `routing`, `layout`, `a11y`, `primitives` (PageHero, SectionHeading, FactsStrip) and `home`. **Home is unchanged:** `git diff redesign -- 'src/app/[locale]/page.tsx' src/components/sections/{HomeHero,AboutIntro,FeatureGrid,ClientCard,VoiceCard,PageCards,more-link}.tsx src/components/ui/{CtaBand,FactsStrip,Photo,Button}.tsx design/ data/` is empty, and the existing `primitives.spec.ts` SectionHeading test (max-width 760, h2 40px/56px, lead `ink-soft`) passes without edits. `legacy-tokens.test.ts` passes (no raw hex in `src/app` or `src/components`).

## Style spec (from `design/Teachers.dc.html`; the source for AC8)
All body text inherits line-height 1.75: use arbitrary px sizes (`text-[17px]`), never `text-sm/base/lg`.

| Section | Spec |
|---|---|
| Hero | `PageHero tint="mint"` with photo (tone green, 4:3, radius 36, 6px white border, 14px). Eyebrow `teachers.eyebrow` green. h1 `clamp(30px,4vw,50px)`, lh 1.35. Lead 18px, mt 16. Section padding 32/0/64, bottom radii 64 |
| Who | Section padding 80/0/40, container 1120. `SectionHeading` start, `md`, **leading body (1.75)**, no lead. Paragraph grid `minmax(min(100%,420px),1fr)`, gap 12/40, mt 16, 17px. `FactsStrip variant="tiles"` mt 32 |
| Meet | Section padding 40/0/80, container 1200. h2 centred `clamp(24px,2.8vw,34px)` (new `SectionHeading size="sm"`), leading body, mb 24. `<ul>` grid `minmax(min(100%,300px),1fr)`, gap 20. Card `<li><article>`: bg butter/pink/sky (`i % 3`), radius 30, padding 14/14/24, flex column gap 12. `Photo` 1:1 radius 22 tone yellow/pink/blue, caption `teacherPhoto`. Body px 10, flex column gap 4, 15px: h3 22px; `from`, `jp`, `exp`, `qual` as a `<ul>` that is itself `flex flex-col gap-1` (so the 4px rhythm between all lines matches the design's sibling spans); `msg` bubble white, radius 16/16/16/4, padding 12/14, 700, mt 8 |
| Hire | `<section>` bg white, `rounded-t-section`, padding 84/0, container 1120. `SectionHeading` centred `md`, leading body, lead 17px `ink-soft`, mb 36. `<ol>` list-none, flex column, gap 12. Row: bg cream, radius 24, padding 18/22, gap 18, items start. Dot 46px circle, 19px 700, `aria-hidden`, bg sun/step-peach/step-sky/step-mint/step-lilac (`i % 5`). h3 19px 700; text 16px |
| Safety | `<section>` bg mint, padding 84/0, container 1200. `SectionHeading` centred `md`, leading body, lead 17px **ink**, mb 36. `<ul>` grid `minmax(min(100%,340px),1fr)`, gap 18. Card white, radius 26, padding 24/24/26, gap 8. Row gap 10: tick SVG 26px `stroke-green` width 3 (`aria-hidden`), h3 19px. Text 16px |
| Voices | `<section>` bg sun, `rounded-t-section`, padding 84/0, container 1200. `SectionHeading` centred `md`, lh 1.4, eyebrow `voicesEyebrow` brown, lead 17px ink, **max-w 820**, mb 36. Grid `minmax(min(100%,420px),1fr)`, gap 24. `<figure>` white, radius 34, padding 28, gap 16: `<figcaption>` first (flex, centre, gap 16, 17px 700) holding an `aria-hidden` `Photo` 92×92 radius full, 11px, padding 12, tone pink/green; then `<blockquote>` 18px, lh 1.85 |
| Band | Inside Voices, mt 48. `CtaBand` default `md` with `bandTitle`, `bandLead`, one `Button variant="dark"` `md` → `trialHref` |

## Approach
- **Page:** `src/app/[locale]/teachers/page.tsx` stays a Server Component, same shape as Home: `getTranslations('teachers')`, arrays via `t.raw()` cast to exported interfaces, `generateMetadata` with title, description and `localeAlternates(routes.teachers, locale)`. No `'use client'`: nothing on the page is interactive besides links.
- **New sections** (one per file, Server Components, text in as props, heading ids from constants): `TeachersWho`, `TeacherCards`, `HireSteps`, `SafetyGrid`, `ParentVoices`. Per-item colours via static class tuples indexed `i % n`, like FeatureGrid.
- **Reuse:** `PageHero`, `SectionHeading`, `FactsStrip variant="tiles"` (already matches the trust tiles), `Photo`, `CtaBand` (md), `Button`.
- **Not reusing `VoiceCard`:** the Teachers quote has a round photo and caption above the quote, no badge pill and no quote mark. Bending VoiceCard into both would need several flags. `ParentVoices` is its own file. The 母体校 label comes from the section heading, as in the design.
- **Teacher cards: keep the design placeholders, don't use `data/teachers.ts` yet.** (1) It is English only; CLAUDE.md needs every visible string in both languages, Japanese first. (2) Its fields don't match the card: no 出身, 日本語レベル, 資格 or ひとこと, so the cards would stay half placeholder anyway. (3) Its bios hold unverified claims ("helped thousands of learners") and specialties that differ from the card's 幼児指導歴 line; the card must not invent or reword facts. (4) Its photos need the Phase 7 photo rules (e.g. `brandon.PNG` is not lowercase-hyphen). (5) `docs/CONTENT-TODO.md` still lists the profiles as missing. When Matthew fills the CONTENT-TODO row, the values go into `messages/*.json` (`teachers.teachers[]`) in both languages; the component needs no change.
- **Small shared-primitive changes** (defaults unchanged, so Home and the kitchen sink keep their look):
  - `PageHero` (Home does not use it; only the kitchen sink does): optional `titleId?: string` on the heading (for `aria-labelledby`); eyebrow/lead/nav `text-sm`/`text-lg` → `text-[14px]`/`text-[18px]` (line-height trap, same one-class fix Home applied to SectionHeading's eyebrow); breadcrumb link class from AC14. Nothing else.
  - `SectionHeading`: four optional props, each a static class map whose default entry is today's class, so every existing call site renders byte-identical classes:
    - `size`: add `sm: 'text-[clamp(24px,2.8vw,34px)]'` to `titleSizes` (also used by Contact's design, so it is not a one-off).
    - `leading?: 'snug' | 'body'` → `leading-[1.4]` (default) / `leading-[1.75]`. Needed because Who/Meet/Hire/Safety h2s inherit 1.75 in the design while Home and Voices set 1.4.
    - `leadTone?: 'soft' | 'ink'` → `text-ink-soft` (default) / `text-ink` (Safety, Voices).
    - `width?: 'md' | 'lg'` → `max-w-[760px]` (default) / `max-w-[820px]` (Voices: the ja title wraps differently at 760). `cx` does not merge classes, so this cannot be a `className` override.
    - Considered and rejected: plain `<h2>`s in the section files for Who/Meet (would duplicate SectionHeading's heading markup and drift), or a free-form `titleClassName` (no typing of design values, and conflicting classes without a merge helper).
- **Tokens:** add `--color-step-peach #ffd3c4`, `--color-step-sky #c9e8ff`, `--color-step-mint #c8f1dd`, `--color-step-lilac #e2daff` (hire dots; Curriculum's flow reuses them). No raw hex in components.
- **Metadata:** `teachers.metaDescription` ja = the design's `<meta name="description">` verbatim; en drafted (Open questions).
- **Tests first:** `e2e/teachers.spec.ts` (AC1–AC14) written before the sections and seen red against the placeholder page.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/app/[locale]/teachers/page.tsx` | Modified | Real page + `generateMetadata` |
| `src/components/sections/{TeachersWho,TeacherCards,HireSteps,SafetyGrid,ParentVoices}.tsx` | New | One section per file |
| `src/components/ui/PageHero.tsx` | Modified | `titleId`, px font sizes, 44px breadcrumb link |
| `src/components/ui/SectionHeading.tsx` | Modified | `size="sm"`, `leading`, `leadTone`, `width` |
| `src/app/globals.css` | Modified | Four `step-*` colour tokens |
| `messages/ja.json`, `messages/en.json` | Modified | `teachers.eyebrow`, `voicesEyebrow`, `metaDescription` |
| `e2e/teachers.spec.ts` | New | AC1–AC14 |
| `e2e/primitives.spec.ts` | Modified | PageHero: add breadcrumb link ≥ 44px, nav 24.5px tall, eyebrow/lead line heights 24.5/31.5. Existing SectionHeading assertions stay untouched (proves defaults) |
| `docs/DESIGN.md` | Modified | Note the new SectionHeading props and step tokens |
| `docs/DECISIONS.md` | Modified | Tick "Is the current `/teachers` URL a recruitment page?" → No, slug stays |

## Dependencies
None.

## Risks
- **Security:** No forms or user input. Links are route constants (`routes.home`, `trialHref`). Messages render as text; no `dangerouslySetInnerHTML`. No CSP, header or `images` config change.
- **Shared primitives:** SectionHeading is used by Home (AboutIntro, FeatureGrid, PageCards) and the kitchen sink; PageHero only by the kitchen sink. New props are optional with today's defaults; the PageHero px-size change *increases* line heights to the design's 1.75 (a fix, but it changes the kitchen-sink hero height). The full e2e suite (AC15) and AC14's nav-height check cover it.
- **Breadcrumb 44px link:** an inline-flex link with negative margin inside a text line can shift the line box; AC14 pins the nav height.
- **figcaption placement:** the design puts the caption inside a nested div, which is invalid HTML. Moving it to the figure's first child (wrapping the avatar) keeps the look; check in AC9.
- **Fidelity:** text wrapping differs between Zen Maru and the design render's fallback fonts (as on Home), so heights are compared with that tolerance; spacing must still match.
- **Content:** the page shows many placeholders (teacher profiles, insurer, checks). That is expected until `docs/CONTENT-TODO.md` is filled; `/content-audit` blocks launch on them.

## Open questions
- **「お子さま」 in `teachers.safety[2].d` and `safety[5].d` (ja):** CLAUDE.md says to use 園児の皆さん, not お子さま, when addressing schools, but `messages/*.json` wins on copy. Default: render as-is in this PR (no copy change) and fix in a separate tiny copy PR if you confirm, e.g. 「アレルギーのある園児には」/「園児の皆さんの情報は」. Which do you want?
- **Teacher profiles:** Brandon, Remon and Satoko are in `data/teachers.ts` (English only) and on the live site. May we put their names on the new cards now, and can you give each one's 出身, 日本語レベル, 幼児指導歴 (years), 資格 and a one-line message in Japanese and English? Default: keep the design placeholders until you fill the CONTENT-TODO row.
- **`teachers.metaDescription` (en):** design has only ja (「星田ディスパッチの講師紹介と、採用・研修、安全への取り組み。」). Draft en: "Meet Hoshida Dispatch's teachers, and see how we hire, train and keep children safe." OK?
- **Voice avatars decorative (`aria-hidden`)**, like the Home bubble: the caption text carries the meaning; Phase 7 images get `alt=""`. OK?
- **Hire step titles as `<h3>`** (the design uses plain spans): gives screen-reader users a heading per step, no visual change. OK?

## Deviations
- **AC9 (visual):** rendered with the foundation template expander (`/tmp/verify/shots-t.cjs`; the design loads the app's CSS and fonts, so Latin letterforms are not an independent check). Section count, order and heights are identical to the design render at 1440 and 375, ja and en, and the h1 top offset matches (162/107px ja, 177/107px en). A pixel diff differs on 0.04-0.7% of pixels. Visible differences: (1) the breadcrumb link is underlined in the app (existing PageHero behaviour; the design render shows none only because the app's CSS reset removes the browser default underline in the harness); (2) the stripe phase of the placeholder pattern in the hero photo and voice avatars is shifted by a few pixels; (3) at 375 the app screenshot includes the fixed mobile CTA bar, which the design file has no counterpart for in `main`. Not otherwise verified by eye beyond the crops I looked at (hero nav, hero photo corner, voice avatars, 375 top).
- **Order:** the spec was written before the components, but it was only seen failing on the missing message keys (type error), not run red against the placeholder page. The AC8 `h2 + p` locator needed `.first()` in Voices because the band's lead also follows an h2.
- **English `metaDescription`:** uses a typographic apostrophe (Hoshida Dispatch’s) to match the rest of `en.json`; wording is the approved draft.
- **Markup choices beyond the plan text:** teacher cards and safety cards are `<li class="flex"><article class="w-full ...">` so cards in a row keep equal height as in the design's grid; the teacher detail lines are a nested `<ul>`; the voice avatar wrapper is a `div` inside the `figcaption`.
- **Tests:** `e2e/primitives.spec.ts` PageHero test gained the breadcrumb/line-height assertions listed in the plan; no existing assertion was edited. AC1's language-switcher and Home-link checks are covered by existing `layout.spec.ts` and `home.spec.ts`; `MISSING_MESSAGE` count in the `next start` log after visiting both pages was 0.
- **AC14 h1 offset:** automated only at 375 (107px, both locales). At 1440 the hero text is vertically centred against the photo, so the offset depends on font wrapping (on CI the en value was 15.5px off the local 177); checked by the verifier by eye instead.
