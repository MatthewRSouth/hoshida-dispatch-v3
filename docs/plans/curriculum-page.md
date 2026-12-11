# Curriculum page (カリキュラム)

**Status:** Implemented (approved by Matthew, 2026-12-11, defaults for open questions)
**Slug:** curriculum-page
**Date:** 2026-12-11

## Goal
Build the real カリキュラム page (`/curriculum`, `/en/curriculum`) from `design/Curriculum.dc.html`, so a 園長 can see how lessons work (approach, by age, one lesson, the year, what parents see) and then book a free trial. All copy comes from `messages/*.json` → `curriculum`. Phase 4, page 3 (docs/PLAN.md).

## Non-goals
- No real photos: every photo slot stays a `<Photo>` placeholder with its caption (Phase 7).
- No placeholder replaced: every `[…]` (approachNote, parentItems[0–1], news[1], bandLead) stays verbatim.
- No Open Graph, JSON-LD or sitemap (Phase 6). Title, description, canonical and hreflang only.
- No edits to `design/`, other pages, Header, Footer, MobileCtaBar or the layout shell.
- No new dependencies. No floating decorations (the design has none on this page).
- No `panelFocusable` option on Tabs: both panels here hold no focusable content, so the current `tabIndex={0}` on panels is what the ARIA tabs pattern wants.

## Acceptance criteria
Same setup as Teachers: e2e against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium. New tests in `e2e/curriculum.spec.ts`.

### Route
- [ ] **AC1:** `GET /curriculum` → 200, `lang="ja"`; `GET /en/curriculum` → 200, `lang="en"`. `/ja/curriculum` redirects to `/curriculum`; `/curriculum/` resolves. Header item カリキュラム / Curriculum has `aria-current="page"`. Home's links to `/curriculum` (feature 4, page card 2) land here (existing `home.spec.ts`).

### Structure and copy
- [ ] **AC2 (sections, in order):** `<main id="main">` holds 7 sections: Hero (PageHero, sky), Approach, Age curriculum, Lesson flow, Our year, Parents, CTA band. Each `main > section` has `aria-labelledby` → an `h1`/`h2` inside it.
- [ ] **AC3 (headings):** One `<h1>` = `title`. `<h2>`s in order: `approachTitle`, `ageTitle`, `flowTitle`, `yearTitle`, `parentTitle`, `bandTitle`. `<h3>`s: 4 pillar titles, 6 flow step titles (each = `t` + `d`), the month themes of the selected season (3), 3 parent item titles. No level skipped.
- [ ] **AC4 (copy, both locales):** e2e iterates the JSON: every visible string under `curriculum.*` renders with text equal to its message value (hero, pillars `t/d/p`, `approachNote`, age `goalLabel`, `phrasesLabel`, every age's `tab/len/goal/about`, `themes[].s/t/d/p`, `phrases[]` after selecting that tab, `sampleNote`, flow `t/d/why`, `yearEyebrow`, `seasons[]`, `seasonMonths[]`, each season's events line, every month's `m/theme/ev/evd/evp/craft/words[]` and acts joined with `actsSep` after selecting its season, `eventLabel`/`actsLabel`/`craftLabel` + `sep`, `yearNote`, `parentTitle/Lead`, `parentItems[]`, `newsSample`, `newsTitle`, `news[].k/v`, band). Brackets verbatim. No text matches `/\bcurriculum\.[A-Za-z]/`; 0 `MISSING_MESSAGE` in the server log. `#main` contains none of 念法 / Nenpo / Ninpo.
- [ ] **AC5 (new keys):** both files get `curriculum.eyebrow` (`CURRICULUM`), `yearEyebrow` (`OUR YEAR`), `metaDescription`, and three joiners so no punctuation is hardcoded: `actsSep` (ja `／`, en ` · `), `eventsSep` (` / ` both), `descSep` (` — ` both). Parity test passes. English eyebrows, theme titles, phrases, flow titles and word chips carry `lang="en"`.
- [ ] **AC6 (links):** the only links in `#main` are the breadcrumb home link and the band's dark trial button (→ `/contact?type=trial`, `/en/…` on en). No `.dc.html` hrefs.

### Tabs (Phase 4 Check 3)
- [ ] **AC7 (age tabs):** a `tablist` named `ageTitle` with 4 tabs (`ages[].tab`); **年中 / Age 4 selected on load**. Each panel shows the ねらい pill, goal, length pill, about, 4 theme cards, phrases label and 3 phrase bubbles of its age. Click and ArrowLeft/Right/Home/End change the panel (selection follows focus, wraps).
- [ ] **AC8 (season tabs):** a `tablist` named `yearTitle` with 4 card tabs (season, months, events joined by `eventsSep`); **spring selected on load**; the panel holds that season's 3 month rows in calendar order from the data (spring = 4月, 5月, 3月). Same keyboard behaviour. Tab accessible name = its visible text (no `aria-label`; the design's label omits the events line and would fail axe `label-content-name-mismatch`).

### Fidelity (Phase 4 Check 1)
- [ ] **AC9 (computed styles at 1440):** `e2e/curriculum.spec.ts` asserts the Style spec below with `getComputedStyle` (±1px), including line heights (the Tailwind v4 trap).
- [ ] **AC10 (visual, 375 + 1440):** side-by-side screenshots of the app and the design render (foundation template expander), ja and en, saved under `docs/plans/artifacts/curriculum-page/` (not committed). Same sections, order, colours, borders, radii, shadows, spacing; heights within the text-wrapping tolerance seen on Home/Teachers. Other differences FAIL unless listed under Deviations.
- [ ] **AC11 (responsive):** no horizontal scroll at 375, 768, 1024, 1440. At 375 everything is 1 column (age tabs wrap); at 1440: pillars 4, theme cards 4, flow 3 per row, season tabs 4, parents text and newsletter side by side.

### Accessibility
- [ ] **AC12 (axe):** 0 violations, no `exclude`, on both locales at 375 and 1440, also after selecting the last age tab and the winter season.
- [ ] **AC13 (metadata):** `<title>` = `metaTitle`, description = `metaDescription`, canonical and hreflang via `localeAlternates(routes.curriculum, locale)` (ja, en, x-default → `/curriculum`).
- [ ] **AC14 (keyboard, 1440×900):** Tab order in `#main`: breadcrumb link, selected age tab, age panel, selected season tab, season panel, band button. Each shows the 3px focus ring. Enter on the band button goes to the trial contact URL. Flow number dots and the newsletter's rotation are decorative (`aria-hidden` on dots).
- [ ] **AC15 (targets):** every link and tab in `#main` is ≥ 44px tall at 375 and 1440.

### No regressions
- [ ] **AC16:** lint (0 warnings), typecheck, `npm test`, `npm run build` exit 0. Whole e2e suite passes (routing, layout, a11y, primitives, home, teachers). Home and Teachers sources unchanged. `legacy-tokens.test.ts` passes (no raw hex in components).

## Style spec (from `design/Curriculum.dc.html`; source for AC9)
Body text inherits lh 1.75: use px sizes (`text-[17px]`), never `text-sm/base/lg`.

| Section | Spec |
|---|---|
| Hero | `PageHero tint="sky"`, eyebrow `eyebrow` blue-deep, photo tone blue 4:3. Same as Teachers otherwise |
| Approach | padding 80/0/64, container 1200. `SectionHeading` centred `md`, lead 17px ink-soft, mb 36. Grid `minmax(min(100%,250px),1fr)` gap 20. Card `<article>` bg peach/mint/sky/lavender (`i % 4`), radius 28, padding 14/14/24, gap 10; Photo 4:3 radius 20 tone pink/green/blue/purple; h3 20px px-2; text 15px px-2. Note: white, radius 20, padding 14/20, 16px, centred, max-w 760, mt 24 |
| Age | bg sky, `rounded-t-section`, padding 80/0, container 1200. Heading mb 28, lead 17px **ink**. `Tabs variant="pill" defaultIndex={2}`. Panel: white, radius 36, padding 36 / clamp(18px,4vw,44px), gap 24. Row: ねらい pill (sun, 14px, 5/16), goal 21px 700 `flex-[1_1_300px]`, length pill (mist, 14px, 4/14). About 16px. Themes grid `minmax(min(100%,210px),1fr)` gap 16; card bg pink/butter/**apricot**/sky, radius 24, padding 12/12/20, gap 6; Photo 4:3 radius 16 tone pink/yellow/yellow/blue, 13px; season pill white 13px; title 22px lh 1.3 `lang="en"`; desc 15px. Phrases label 16px 700 mb 12; bubbles ink bg, white, 18px 700, padding 10/20, radius 22/22/22/4, `lang="en"`. `sampleNote` 14px ink-muted centred mt 14 |
| Flow | padding 84/0, container 1120. Heading mb 32, lead ink-soft. `<ol>` grid `minmax(min(100%,320px),1fr)` gap 14. Row white, radius 24, padding 20/22, gap 16. Dot 44px circle 19px 700, bg sun/step-peach/step-sky/step-mint/step-lilac/**step-pink** (`i % 6`), `aria-hidden`. h3 18px: `<span lang="en">t</span> <span 14px ink-soft>d</span>`; why 15px |
| Year | bg white, `rounded-t-section`, padding 84/0, container 1200. Heading with eyebrow `yearEyebrow` rose, mb 28, lead ink-soft. `Tabs variant="card"` with `season` spring…winter, `sub` = `seasonMonths[s]`, `note` = events. Panel: cream, 3px ink border, radius 36, padding 22 / clamp(14px,3vw,30px), gap 14. Month `<article>`: bg `<season>-tint`, radius 26, padding 14, flex-wrap gap 16/24. Photo `flex-[0_1_260px]` 4:3 radius 18 tone pink/blue/yellow/purple by season. Text `flex-[1_1_320px]` gap 6, padding 4/6: month pill bg `<season>` 16px; h3 20px; event line 15px `<strong>eventLabel+sep+ev</strong>` + descSep + evd; acts 15px; craft row 15px gap 8 with word chips (ink bg, white, 13px 700, radius 12/12/12/3, padding 2/10, `lang="en"`). `yearNote` as sampleNote |
| Parents | bg pink, padding 84/0, container 1120, flex-wrap gap 32/48, centred. Text `flex-[1_1_420px]`: h2 `md` lh 1.4 start-aligned, lead 17px mt 12 mb 20; items white radius 20 padding 16/18, gap 12, h3 18px mb 4, text 15px. `<aside aria-label={newsLabel}>` `flex-[1_1_340px]`: white, 3px ink border, radius 28, `shadow-pop-lg`, padding 26, `rotate-1`; `newsSample` 13px rose; `newsTitle` 24px 700; `<dl>` gap 10, 15px; rows cream radius 14 padding 10/14; `dt` 13px ink-soft, `dd` 700 mt 2 |
| Band | own section, padding 72/0/88, container 1200. `CtaBand` md + one `Button variant="dark"` → `trialHref` |

## Approach
- **Page:** `src/app/[locale]/curriculum/page.tsx` stays a Server Component, same shape as Teachers (`getTranslations`, `t.raw()` cast to exported interfaces, `generateMetadata` with `localeAlternates`).
- **New sections** (one per file, text in as props): `CurriculumApproach`, `AgeCurriculum`, `LessonFlow`, `SeasonYear`, `ParentsSection` (with `NewsletterSample` in its own file). `AgeCurriculum` and `SeasonYear` are Server Components that build panel content and hand it to the existing client `Tabs` as `ReactNode`s, so only `Tabs` ships JS. All panels are in the HTML (inactive ones `hidden`), which also keeps every month in the page for search.
- **Season grouping** is a small pure helper `groupMonthsBySeason(months)` in `src/lib/curriculum.ts` with a Vitest test (4 groups, 3 months each, order kept, spring = 4月/5月/3月, out-of-range season ignored with a typed result, no throw).
- **Reuse:** `PageHero`, `SectionHeading` (existing `size`, `leading`, `leadTone` props), `Tabs`, `Photo`, `CtaBand`, `Button`.
- **Tabs fix (shared primitive, kitchen sink only uses it today):** the pill tab uses `text-base` and the card tab's months line `text-sm`; both set their own line height in Tailwind v4, so the pill tab is 48px tall instead of the design's 54px and the months line is 20px instead of 18.9px. Change to `text-[16px]` / `text-[14px]`. Existing primitives assertions (font size, min-height 48) still pass; add line-height checks there.
- **Tokens:** add `--color-apricot #ffe0c7` (theme card 3) and `--color-step-pink #ffd1e0` (flow dot 6). DESIGN.md table updated.
- **Metadata:** ja `metaDescription` = the design's `<meta name="description">` verbatim; en drafted (Open questions).
- **Tests first:** `e2e/curriculum.spec.ts` and the helper test written before the sections.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/app/[locale]/curriculum/page.tsx` | Modified | Real page + `generateMetadata` |
| `src/components/sections/{CurriculumApproach,AgeCurriculum,LessonFlow,SeasonYear,ParentsSection,NewsletterSample}.tsx` | New | One section per file |
| `src/lib/curriculum.ts` + `.test.ts` | New | Month grouping helper + unit test |
| `src/components/ui/Tabs.tsx` | Modified | px font sizes (line-height trap) |
| `src/app/globals.css` | Modified | `apricot`, `step-pink` tokens |
| `messages/ja.json`, `messages/en.json` | Modified | `eyebrow`, `yearEyebrow`, `metaDescription`, `actsSep`, `eventsSep`, `descSep` |
| `e2e/curriculum.spec.ts` | New | AC1–AC15 |
| `e2e/primitives.spec.ts` | Modified | Tabs line heights (no existing assertion edited) |
| `docs/DESIGN.md` | Modified | New tokens |

## Dependencies
None.

## Risks
- **Security:** no forms or input; links are route constants; messages render as text (no `dangerouslySetInnerHTML`); no CSP/header/config change. Tabs already passes the CSP console check.
- **Shared Tabs change:** changes the kitchen-sink tab heights (a fix towards the design). Covered by the primitives spec.
- **Rotated newsletter card** (`rotate(1deg)` + 8px shadow) can cause horizontal overflow at 375; AC11 checks it (`overflow-x: clip` is already on the layout wrapper).
- **Page length:** the age and season panels render all content (4 + 4 panels). Fine for a static page; HTML grows by roughly 15 KB.
- **Fidelity:** Zen Maru vs. the design render's fallback fonts wrap differently, so heights are compared with that tolerance.

## Open questions
1. **`metaDescription` (en):** design has ja only (「星田ディスパッチのレッスンの考え方、年齢別カリキュラム、1回のレッスンの流れ、1年の流れ。」). Draft en: "How Hoshida Dispatch teaches: our approach, the curriculum by age, a typical lesson and a year of activities." OK?
2. **Flow step titles as `<h3>`** (the design uses spans), like the Teachers hire steps: one heading per step for screen readers, no visual change. OK?
3. **Season tab names without the design's `aria-label`:** the visible text (season, months, events) becomes the name, so axe passes. OK?
4. **DECISIONS.md open item "Will you really send monthly reports and a parent newsletter?"** This page promises a monthly 「今月の英語」 newsletter (`parentItems[0]`, with [毎月] still bracketed). Default: build it as written and leave the item open for you.

## Deviations
- **Process:** planned, built and checked in one lean session (no separate planner/implementor/verifier/code-reviewer subagents), to save usage. Tests were written alongside the sections, not seen red first.
- **AC10 (visual):** not compared against a design render this time (the foundation template expander was not available in this session). Checked instead by full-page app screenshots at 1440 (ja, en) and 375 (ja), looked at section by section against `design/Curriculum.dc.html`, plus the AC9 computed-style assertions. Matthew should glance at the Vercel preview.
- **Markup beyond the design:** pillar cards are `<li><article>` in a `<ul>`; the age themes and phrases are `<ul>`s, parent items a `<ul>` (design: divs/spans). No visual change.
- **SectionHeading:** gained `width="none"` (`max-w-none`) so the Parents heading can fill its flex column; existing call sites are unchanged.
- **AC4:** the craft value is checked as `craftLabel + sep + craft` (one span in the design and the app).
- **Full e2e suite:** 199 passed locally; primitives Tabs test gained the two line-height checks.
