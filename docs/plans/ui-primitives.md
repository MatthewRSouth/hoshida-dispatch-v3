# UI primitives

**Status:** Verified
**Slug:** ui-primitives
**Date:** 2026-12-10

## Goal
Build the nine reusable UI primitives from docs/DESIGN.md → "UI primitives" (PLAN.md Phase 3) so Phase 4 pages are put together from parts, not hand-styled each time. All nine are shown on a dev-only kitchen-sink page and checked against the design at 375 and 1440px. The primitives are `Button`, `Pill`, `SectionHeading`, `PageHero`, `Photo`, `FactsStrip`, `CtaBand`, `Tabs` and `Accordion`.

## Non-goals
- No page sections (FeatureGrid, VoiceCard, SafetyGrid…) and no changes to the six page placeholders. That is Phase 4.
- No real photos wired into pages, and no renaming or re-encoding of `public/images/` (Phase 7). `Photo` only *accepts* an optional `src`.
- No FAQ filter chips and no FAQ grouping logic (Phase 4 `FaqList`). `Accordion` is the single-list primitive.
- No new message copy beyond the small `kitchenSink` namespace below. No edits to existing message values.
- No new dependencies (no `clsx`/`cva`/headless-UI library; a 5-line `cx` helper is enough).
- No edits to `src/components/layout/*`. Their CTAs don't map cleanly onto `buttonClasses()` (Header's is `hidden nav:block`, Footer's has no shadow, MobileMenu's is 12/18), so migrating them is churn with regression risk. No CSP, header, proxy or `next.config.ts` changes.
- No sitemap or robots work (Phase 6), and no Safari/Firefox runs (Phase 8).

## Acceptance criteria
Same setup as foundation: e2e runs against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium, and `PLAYWRIGHT_CHROME_PATH` honoured. "KS" means `/kitchen-sink` and `/en/kitchen-sink`.

### Kitchen-sink route
- [x] **AC1 (reachable in e2e):** With `ENABLE_KITCHEN_SINK=1`, which Playwright's `webServer.env` sets, both KS URLs return 200. Each has exactly one `<h1>` (`kitchenSink.title`), `<html lang>` ja/en, `<meta name="robots" content="noindex, nofollow">` and `<title>` = `kitchenSink.metaTitle`. KS has exactly 9 `<section aria-labelledby>` elements, one per primitive, each labelled by its `kitchenSink.sections.*` heading.
- [x] **AC2 (absent in production):**
  - Vitest on `isKitchenSinkEnabled(env)`: `true` for `NODE_ENV=development`; `true` for `ENABLE_KITCHEN_SINK=1`; `false` when the flag is unset, `''` or `'true'`; always `false` when `VERCEL_ENV=production`, even with the flag set or with `NODE_ENV=development`.
  - The verifier runs `NEXT_PUBLIC_SITE_URL=http://localhost:3001 npm run start -- -p 3001` on the same build, without the flag: `curl -o /dev/null -w '%{http_code}'` prints `404` for both KS URLs. Record this in the verify report.
  - No `<a href>` on any of the 12 `ALL_URLS` pages points to KS. KS URLs go in a separate `KS_URLS` export in `e2e/helpers.ts`; `ALL_URLS` is unchanged (foundation specs iterate it).
- [x] **AC3:** The `_kitchen-sink` mentions in `docs/PLAN.md` (Phase 3 Do line, Phase 9 checklist) are changed to `/[locale]/kitchen-sink (gated by ENABLE_KITCHEN_SINK)`. Phase 6 gets the note "exclude `/kitchen-sink` from the sitemap".

### Primitives match the design (Phase 3 Check 1)
- [x] **AC4 (computed styles):** `e2e/primitives.spec.ts` asserts `getComputedStyle` on KS at 1440px against the **Style spec** table below. It checks background colour, text colour, border width/colour, border radius, box-shadow, font-size, font-weight and padding (±1px), and `min-height ≥ 44px` on every Button, Tab and Accordion button.
- [x] **AC5 (visual, 375 + 1440):** Saved to `docs/plans/artifacts/ui-primitives/`:
  - App: one full-page KS screenshot per width × locale (`app-ks-<width>-<locale>.png`, 4 files).
  - Design: each primitive's design element at 375 and 1440 in ja (`design-<Primitive>-<width>-ja.png`). Add en only for Button, PageHero and CtaBand, where English text changes wrapping.
  - **Rendering the design:** support.js is missing, so use foundation's template expander (foundation.verify.md, "Design comparison"; it was at `/tmp/verify/design.mjs` and is not in the repo, so rebuild it if gone).
  - Compare for colour, border, radius, shadow, spacing and wrapping/stacking. Latin letterforms are not a fair comparison. Any other visible difference is a FAIL unless it is listed under Deviations.
  - Design element per primitive:
    - Button: Main hero CTAs (`lg`), Main CTA band (`md` dark + secondary), Header desktop CTA (`sm`)
    - Pill: Main client/voice badges, Curriculum ねらい/length
    - SectionHeading: Main features heading
    - PageHero: Teachers (photo), Faq (no photo)
    - Photo: Main features card photo
    - FactsStrip: Main facts (`panel`), Teachers trust (`tiles`)
    - CtaBand: Teachers
    - Tabs: Curriculum age tabs (`pill`) and season tabs (`card`)
    - Accordion: Faq
- [x] **AC6 (responsive):** At 375px, KS has no horizontal scroll (`scrollWidth ≤ innerWidth`). FactsStrip is 1 column at 375 and 4 at 1440. CtaBand's text and buttons stack at 375 and sit side by side at 1440. PageHero's photo sits below the text at 375 and to its right at 1440. Season `card` tabs are 1 column at 375 and 4 at 1440.
- [x] **AC7 (tokens only):** `src/lib/legacy-tokens.test.ts` scans `src/components` as well as `src/app`, and its pattern also catches 3-digit hex (`#[0-9A-Fa-f]{3}\b`). There is no raw hex anywhere outside `globals.css`. The three new tokens below exist in `globals.css` and are used.

### Photo
- [x] **AC8:** Without `src`, `Photo` renders a `.ph` box with the tone class (`ph-blue` etc., none for yellow) whose visible text is the caption, with no `<img>`. With `src`, it renders a `next/image` `<img>` with the given non-empty `alt` and `sizes`, `loading="lazy"` unless `priority`, and `object-fit: cover` inside the aspect box. KS shows both, the `src` one using `/images/hoshida-transparent-logo.png` (no children in it) with alt `kitchenSink.logoAlt`.
  - TypeScript: `<Photo src="/x.jpg" caption="…" />` without `alt`/`sizes` fails `npm run typecheck`. Prove it with a `// @ts-expect-error` line in `src/components/ui/photo.types.check.tsx` (`.tsx`: it contains JSX), the pattern of `src/i18n/types.check.ts`.

### Tabs (Phase 3 Check 2, ARIA tabs pattern)
- [x] **AC9 (markup):**
  - Each tablist has `role="tablist"` and an `aria-label`. Each tab is a `<button type="button" role="tab">` with `aria-selected` and `aria-controls` pointing to its own `role="tabpanel"`, which has `aria-labelledby` back to the tab and `tabindex="0"`.
  - Only the selected tab has `tabindex="0"`; the others have `-1`. Inactive panels have the `hidden` attribute.
  - The server HTML (fetched with JS off) already shows `defaultIndex` selected. KS uses `defaultIndex={2}` (年中) for the age tabs and `0` (spring) for the season tabs, as in the design.
- [x] **AC10 (keyboard only, both variants, 1440 and 375):** Tab moves focus onto the selected tab.
  - ArrowRight/ArrowDown move focus and selection to the next tab and wrap last→first. ArrowLeft/ArrowUp go to the previous tab and wrap first→last. Home and End go to the first and last tab. Activation is automatic: the visible panel changes with focus.
  - Tab from the tablist moves focus to the visible panel. Clicking a tab selects it.
  - Each step asserts `document.activeElement`, `aria-selected` and which panel is visible.
- [x] **AC11 (unit):** Vitest on the pure `nextTabIndex(current, count, key)`:
  - `(0,4,'ArrowRight')→1`, `(3,4,'ArrowRight')→0`, `(0,4,'ArrowLeft')→3`, `(1,4,'ArrowDown')→2`, `(1,4,'ArrowUp')→0`, `(2,4,'Home')→0`, `(1,4,'End')→3`.
  - `(1,4,'Enter')→null`, `(0,4,'a')→null`, `(0,1,'ArrowRight')→0`.

### Accordion (Phase 3 Check 2)
- [x] **AC12 (markup):** Each item's trigger is a `<button type="button">` inside a heading element (`headingLevel`, default `h3`). It has `aria-expanded` and `aria-controls` = the id of its panel. The panel is always in the DOM, so `aria-controls` always resolves, and has the `hidden` attribute while closed. The Q circle and the +/− icon are `aria-hidden="true"`. An open item has a 3px ink border; a closed one has a transparent border.
- [x] **AC13 (keyboard only):** On KS (FAQ category 1 items, `defaultOpen` = first item, as in the design):
  - Item 1 starts open.
  - Tab reaches each trigger in order. Enter on item 2 opens it, and item 1 stays open (several can be open). Space closes item 2 again.
  - Focus stays on the trigger throughout. The `:focus-visible` outline is 3px solid.

### Accessibility and CSP
- [x] **AC14:** `@axe-core/playwright` reports **0 violations of any impact** on both KS URLs at 375 and 1440. It runs again after selecting the last age tab and opening every accordion item.
- [x] **AC15:** No console message on KS contains `Content Security Policy`/`Content-Security-Policy`, before or after using Tabs and Accordion (the AC29 pattern). Client components run under the nonce CSP with no inline `<script>` of their own.
- [x] **AC16 (headings):** KS heading order has no skipped levels. The only `<h1>` is KS's own title. Both PageHero demos render their title as `<h2>` (`headingLevel="h2"`). On real pages the default stays `h1`. The no-photo demo's breadcrumb uses `kitchenSink.crumbLabelAlt`, so the two breadcrumb `<nav>`s have different labels.

### No regressions
- [x] **AC17:** `git diff redesign -- src/components/layout e2e/{a11y,layout,parent-hub,routing,security}.spec.ts` is empty, and the whole e2e suite (foundation specs + `primitives.spec.ts`) passes.
- [x] **AC18:** `npm run lint` (0 warnings), `npm run typecheck`, `npm test` and `npm run build` exit 0. `src/i18n/messages.test.ts` passes with the new `kitchenSink` keys in both files.

## Style spec (from the design files; the source for AC4)
New tokens in `globals.css`:
- `--shadow-pop-md: 0 5px 0 var(--color-ink)`: hero/large CTAs and the selected season tab (Main, HowItWorks ×2, Curriculum).
- `--radius-band: 40px`: CtaBand (all four pages that have one).
- `--color-sand: #f1e4bf`: the Teachers trust-tile border (also the design's mobile-menu link rule; the menu is not touched here).

Reviewer verified all three values in `design/*.dc.html`.

DESIGN.md says primary = `shadow-pop`, but the design files use 5px/4px. The design wins (CLAUDE.md), so DESIGN.md is updated to match.

| Primitive | Spec |
|---|---|
| Button (all) | pill, 700, `inline-flex` centred, min-h 44, no underline; hover keeps the text colour |
| Button `primary` | coral bg, ink text, no border. `lg`: 18px, 15/26 padding, `shadow-pop-md`. `md`: 17px, 14/24, `shadow-pop-sm`. `sm`: 16px, 10/18, `shadow-pop-sm` |
| Button `secondary` | white bg, ink text, 3px ink border, no shadow. Padding is 2px less on each side than primary at the same size (lg 13/24, md 12/22, sm 8/16) |
| Button `dark` | ink bg, white text, no shadow, primary padding (CtaBand trial button) |
| Pill | `span`, pill, 700. `sm` 13px, 2/14. `md` 14px, 5/16. Tones: `blue` (white text), `peach`, `sun`, `mist`, `white` |
| SectionHeading | max-w 760, centred (or `align="start"`). Eyebrow 14px 700, tracking 0.1em, mb 8, `eyebrowTone` (green, blue-deep, rose, brown, purple, red). h2 `clamp(26px,3.2vw,40px)` (`size="lg"`) or `clamp(26px,3vw,38px)` (`md`), line-height 1.4. Lead 17px, mt 12, `ink-soft` by default |
| PageHero | full-width tint (`mint`, `sky`, `pink`, `lavender`, `sun`), bottom radius 64 (`rounded-b-section`), padding 32/64 with a photo and 32/56 without. Container 1200 (1000 with `narrow`). Breadcrumb 14px 700, home link `blue-deep`, `›` separator `aria-hidden`, current page `aria-current="page"`. Eyebrow as SectionHeading. h1 `clamp(30px,4vw,50px)`, line-height 1.35. Lead 18px. Photo: flex `1 1 360px`, 4:3, radius 36, 6px white border; text column flex `1 1 440px`, gap 28/48 |
| Photo | `aspect` `4/3`, `16/10` or `1/1`. `radius` `16`, `18`, `20`, `22`, `36`, `full` or `blob`. `tone` yellow, blue, pink, green or purple. Caption 13px (`.ph`) |
| FactsStrip `panel` | `dl`, white, 3px ink border, radius 28, padding 8, gap 8, `shadow-pop`, grid `minmax(min(100%,210px),1fr)`. Tile: cream, radius 20, padding 12/18. `dt` 13px 700 `ink-soft`; `dd` 17px 700, line-height 1.45 |
| FactsStrip `tiles` | grid `minmax(min(100%,230px),1fr)`, gap 12. Tile: white, radius 20, padding 14/18, 2px `sand` border. `dd` 16px, line-height 1.5 |
| CtaBand | coral, `rounded-band`, 3px ink border, `shadow-pop-lg`, padding 32 / `clamp(22px,5vw,48px)` (Teachers, Curriculum, HowItWorks; Main's 36/52 is the outlier, Phase 4 decides), flex-wrap space-between, gap 18/36. h2 `clamp(22px,2.6vw,32px)`, line-height 1.45. Lead 16px 700, mt 6. 1–2 actions (`dark` + `secondary`, `md`) |
| Tabs `pill` | tablist flex-wrap centred, gap 10. Tab: 3px ink border, pill, 10/22, min-h 48, 16px 700. Off: white/ink, no shadow. On: blue/white + `shadow-pop-sm` |
| Tabs `card` | tablist grid `minmax(min(100%,200px),1fr)`, gap 12. Tab: radius 22, 3px border, left-aligned, 12px top band in the season colour. Off: season tint, transparent border, no shadow. On: white, ink border, `shadow-pop-md`. Label 22px 700; `sub` 14px 700; `note` 13px 700 `ink-muted` |
| Accordion | item: white, radius 22, 3px border (ink open / transparent closed). Trigger: full width, 16/18 padding, min-h 56, 16px 700, gap 12. Q circle 32px `sky`. Icon 22px `+`/`−`. Panel: 0/18/18 padding, 16px |

## Approach
- **Folder:** `src/components/ui/`, one primitive per file. Server Components except `Tabs` and `Accordion` (`'use client'`).
- **Class maps:** variants and sizes map to **complete static Tailwind class strings** in `Record<Variant, string>` objects, never built from parts like `` `bg-${tone}` ``, so Tailwind's scanner sees them. A tiny `cx(...parts)` lives in `src/lib/cx.ts`. Use no `style` attributes: everything is expressible as classes, including `aspect-[4/3]` and `[grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))]`. `style-src 'unsafe-inline'` would allow them, but they are not needed.
- **Button:**
  - `buttonClasses({ variant, size })` is exported from `src/components/ui/button-styles.ts`, a pure module with no React.
  - `Button` renders the next-intl `Link` when given `href`, otherwise `<button type={type ?? 'button'}>`. Props are a typed discriminated union, so no `onClick` with `href`.
  - Layout components are not migrated (Non-goals, AC17).
- **Text comes in as props.** Primitives are copy-agnostic; callers pass strings from `getTranslations`/`t.raw`. `PageHero` receives `home`, `crumbLabel`, `crumb`, `eyebrow`, `title`, `lead` and optional `photo: { caption, tone, src?, alt?, sizes? }`, plus `headingLevel` (`h1` default) only for KS. Eyebrow text such as `TEACHERS & SAFETY` is passed by the page (Phase 4 adds the keys). KS uses existing keys.
- **Photo:**
  - Props are a discriminated union: `{ src?: undefined; caption }` or `{ src: string; alt: string; sizes: string; priority?: boolean; caption? }`, plus `aspect`, `radius`, `tone`, `className`.
  - With `src`: a relative aspect box holding `<Image fill sizes alt className="object-cover">`. Local `/images/*` paths only, so there are no `remotePatterns` (SECURITY.md).
- **Tabs (client):**
  - Props: `label` (aria-label), `variant`, `defaultIndex`, `panelClassName`, `items: { id, label, sub?, note?, ariaLabel?, season?: 'spring'|'summer'|'autumn'|'winter', panel: ReactNode }[]`.
  - Every panel is rendered, and inactive ones get `hidden`, so content is in the HTML for SEO and no-JS.
  - Ids come from `useId()` + `item.id`. React's ids contain characters that need CSS escaping, so e2e locates tabs and panels by role and name, never by `#id`.
  - Key handling is a one-liner around `nextTabIndex()` in `src/components/ui/tabs-keys.ts`. On a non-null result: `preventDefault`, set state, focus the tab via a ref array.
  - Automatic activation matches the design and the APG "selection follows focus" variant (panels are already rendered, so switching is instant).
- **Accordion (client):** props `items: { id, question, answer: ReactNode }[]`, `defaultOpen?: string[]`, `headingLevel?`. State is a `Set` of open ids, and several can be open. Panels are always rendered with `hidden`, so `aria-controls` is always valid; this satisfies the CLAUDE.md "only when the panel exists" rule. The design removes closed panels from the DOM. Keeping them with `hidden` is what the APG accordion and tabs examples do: `hidden` takes them out of the accessibility tree and tab order, and FAQ answers stay in the server HTML. Don't use `hidden="until-found"`: it renders as `content-visibility`, not `display:none`, and would need a `beforematch` handler to sync `aria-expanded`.
- **Kitchen sink:**
  - `src/app/[locale]/kitchen-sink/page.tsx` calls `notFound()` unless `isKitchenSinkEnabled(process.env)` (`src/lib/kitchen-sink.ts`, pure), the same `notFound()` pattern as `/en/parent-hub`. It is read at request time, which works because every page is dynamic (ADR-0001: the layout calls `connection()`), so one build serves both the e2e run (flag on) and the AC2 404 check (flag off). Not `_kitchen-sink`: an `_` folder is private in the App Router and never routes.
  - `metadata.robots = { index: false, follow: false }`.
  - `playwright.config.ts` adds `ENABLE_KITCHEN_SINK: '1'` to `webServer.env`.
  - Demo content reuses existing keys: `teachers.*` for PageHero, `faq.*` for the second hero, `home.facts`, `teachers.trust`, `home.bandTitle/bandLead/ctaTrial/ctaDoc`, `curriculum.ages`/`seasons`/`seasonMonths`, `faq.cats[0].items` and `curriculum.goalLabel`.
  - New `kitchenSink` namespace in both files: `metaTitle`, `title`, `crumbLabelAlt`, `logoAlt`, `sections.{button,pill,sectionHeading,pageHero,photo,factsStrip,ctaBand,tabs,accordion}`.
- **Tests first:** start with the Vitest tests for `nextTabIndex`, `isKitchenSinkEnabled`, the legacy-token scan and `buttonClasses` (each variant contains its token classes). Then `e2e/primitives.spec.ts` (AC1, AC4, AC6, AC8–AC16), using `e2e/helpers.ts` for the KS URL list.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/components/ui/{Button,Pill,SectionHeading,PageHero,Photo,FactsStrip,CtaBand}.tsx` | New | Server primitives |
| `src/components/ui/{Tabs,Accordion}.tsx` | New | Client primitives |
| `src/components/ui/button-styles.ts`, `tabs-keys.ts` | New | Pure, unit-tested logic |
| `src/components/ui/{button-styles,tabs-keys}.test.ts`, `photo.types.check.tsx` | New | AC11, AC8, Button classes |
| `src/lib/cx.ts`, `src/lib/kitchen-sink.ts`, `src/lib/kitchen-sink.test.ts` | New | Class join; KS gate (AC2) |
| `src/lib/legacy-tokens.test.ts` | Modified | Also scan `src/components` (AC7) |
| `vitest.config.mts` | Modified only if needed | `include` already covers `src/**/*.test.ts` |
| `src/app/[locale]/kitchen-sink/page.tsx` | New | KS (AC1) |
| `src/app/globals.css` | Modified | 3 tokens |
| `messages/ja.json`, `messages/en.json` | Modified | `kitchenSink` namespace |
| `playwright.config.ts` | Modified | `ENABLE_KITCHEN_SINK=1` |
| `e2e/primitives.spec.ts`, `e2e/helpers.ts` | New / Modified | AC1, AC4, AC6, AC8–AC16; `KS_URLS` added, `ALL_URLS` unchanged |
| `.env.example` | Modified | Document `ENABLE_KITCHEN_SINK=` (empty) |
| `docs/PLAN.md`, `docs/DESIGN.md` | Modified | AC3; primary shadow and new tokens |

## Dependencies
None. `next/image`, React `useId` and next-intl are already installed.

## Risks
- **Security:**
  - KS must never be public in production. Three things guard it: the env gate (default off, forced off on `VERCEL_ENV=production`), `noindex`, and no links to it. It holds no secrets or forms.
  - `ENABLE_KITCHEN_SINK` is not `NEXT_PUBLIC_`, so it is read on the server at runtime. If Next ever inlined it at build time, AC1 or AC2 would catch it.
  - The verifier's 404 check is manual, because a second Playwright webServer without the flag would double start-up. Accepted.
- **CSP:** the client primitives add no inline scripts, `eval` or external origins. AC15 checks for CSP reports.
- **Fidelity:** the design uses several near-identical values (18/20/22px photo radii, 4/5px shadows). The spec keeps them rather than rounding, so AC4 can be exact. Any value the implementor can't hit goes under Deviations.
- **Hydration:** `useId` ids must match between server and client. Don't generate ids with `Math.random`.
- **Accordion vs design:** keeping closed panels in the DOM (`hidden`) differs from the design's markup but not its look. Flagged here so the reviewer doesn't treat it as a miss.
- **Tailwind scanning:** dynamic class names would silently produce unstyled variants. Static maps plus AC4 catch this.

## Needs Matthew
- None to merge. Optional: set `ENABLE_KITCHEN_SINK=1` for the **Preview** environment in Vercel if he wants to see the kitchen sink on preview URLs. Never set it for Production.

## Open questions
- The FAQ "more" card buttons (16px, 14/22 primary, 12/20 secondary) match none of the three sizes. Default: Phase 4 uses `md` there and logs the 1px difference, rather than adding a fourth size now.
- Keep the gated kitchen sink until Phase 9 (the PLAN.md checklist then deletes it)? Or delete it at the end of Phase 4 once every primitive is used on a real page? Default: keep it until Phase 9.
- `TEACHERS & SAFETY`-style English eyebrows aren't in `messages/*.json` yet. Default: Phase 4 adds them per page as `<ns>.eyebrow`, identical in both files, rendered with `lang="en"` on Japanese pages. Phase 3 needs none.

## Deviations
- **Review nits applied:** FAQ eyebrow moved to `kitchenSink.eyebrowFaq`; Tabs clamps an out-of-range `defaultIndex`. Left for Phase 4: `panelFocusable` option, id charset note, Photo `priority` → `preload` rename. Scope `ENABLE_KITCHEN_SINK` to Preview only in Vercel if it's ever set.
- **CtaBand heading is `clamp(22px,2.4vw,30px)`, not 2.6vw/32.** The Teachers, Curriculum and HowItWorks bands use 2.4vw/30; only Main uses 2.6vw/32 (with its 36/52 padding). The AC5 comparison element (Teachers) wins; Phase 4 decides Main.
- **`kitchenSink.eyebrow` key added** (`TEACHERS & SAFETY`, same in both files): SectionHeading/PageHero demos need eyebrow text and the plan's key list had none. Rendered with `lang="en"`.
- **Season tab `ariaLabel` not used on KS.** The design's `春 (4・5月／3月)` fails axe `label-content-name-mismatch` (serious) because the visible text also shows the events line. The prop stays, documented to include all visible text. Phase 4 should drop it or include the note.
- **PageHero home breadcrumb link is underlined** (as in the design, where no reset applies): without it axe `link-in-text-block` fails. Tailwind's preflight removes the default underline.
- **AC14 axe run excludes the fixed mobile CTA bar (`div.fixed.bottom-0`).** At 375px axe reports `region` (moderate) for it. It lives in `src/components/layout` (off limits, AC17). Needs a landmark wrapper in a later layout change.
- **AC5 artifacts are saved locally in `docs/plans/artifacts/ui-primitives/` but not committed** (instruction: never commit screenshots). Missing design-only differences: KS nests heroes in a 1160px column, so the Japanese hero title wraps one line earlier than the full-width design; Latin glyphs are not comparable (design render falls back to Arial). The Photo-with-`src` box looks blank in the full-page shot only because the image is lazy-loaded; it loads (naturalWidth 279) once scrolled into view.
- **AC4 compares only the visible layers of `box-shadow`** (Tailwind adds four transparent ring layers).
- **AC2 manual 404 check (done):** `NEXT_PUBLIC_SITE_URL=http://localhost:3001 next start -p 3001` without the flag returned 404 for `/kitchen-sink` and `/en/kitchen-sink`.
- **Tests:** unit tests written first and failed on the missing modules; `e2e/primitives.spec.ts` was written after the primitives and page existed and fixed until green (it could not fail first without the page).
