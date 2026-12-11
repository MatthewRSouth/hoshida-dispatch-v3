# FAQ page (よくあるご質問)

**Status:** Implemented (approved by Matthew, 2026-12-11, defaults for open questions)
**Slug:** faq-page
**Date:** 2026-12-11

## Goal
Build the real よくあるご質問 page (`/faq`, `/en/faq`) from `design/Faq.dc.html`, so a 園長 can filter the questions by topic, open the ones they care about, and call or write when their question isn't there. All copy comes from `messages/*.json` → `faq` (already in both files). Phase 4, page 5 (docs/PLAN.md).

## Non-goals
- No placeholder replaced: every `[…]` in the answers stays verbatim.
- No FAQPage JSON-LD, Open Graph or sitemap (Phase 6; the bracketed answers aren't fit for rich results yet). Title, description, canonical and hreflang only.
- No search box, no deep links to single questions, no URL state for the filter.
- No edits to `design/`, other pages, Header, Footer, MobileCtaBar or the layout shell. `Accordion` stays as it is. No new dependencies, no new colour tokens (all colours exist).
- No Contact page work: the contact link only carries `?type=other`; the Contact thread makes the form preselect it.

## Acceptance criteria
Same setup as How it works: e2e against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium. New tests in `e2e/faq.spec.ts`.

### Route
- [ ] **AC1:** `GET /faq` → 200 `lang="ja"`; `/en/faq` → 200 `lang="en"`; `/ja/faq` redirects to `/faq`. Header item よくある質問 / FAQ has `aria-current="page"`. The How it works FAQ link lands here.

### Structure and copy
- [ ] **AC2 (layout):** `<main id="main">` holds the Hero (`PageHero tint="lavender" narrow`, no photo, eyebrow `FAQ`) as a `section` with `aria-labelledby` → `h1`, then the body: the filter chips, 4 topic `section`s (each `aria-labelledby` → its `h2`), and the "still have a question" box.
- [ ] **AC3 (headings):** one `<h1>` = `title`. `<h2>`s in order: the 4 `cats[].title`, then `moreTitle`. `<h3>`s: every question (inside its accordion button). No level skipped.
- [ ] **AC4 (copy, both locales):** every `faq.*` string renders equal to its message value: hero, `filterLabel` (as the chip group's `aria-label`), `all` + the 4 topic titles as chips, every `q` and `a` (answers once opened), `moreTitle`, `moreLead`, `phone`, `contact`. Brackets verbatim. No text matches `/\bfaq\.[A-Za-z]/`; 0 `MISSING_MESSAGE`; `#main` contains none of 念法 / Nenpo / Ninpo.
- [ ] **AC5 (new keys, both files, parity test passes):** `faq.eyebrow` (`FAQ`) and `faq.metaDescription`. The eyebrow carries `lang="en"`.
- [ ] **AC6 (links):** the links in `#main` are, in order: breadcrumb home, phone (`tel:07018777490`, via `telHref(phoneTel)`; plain text if the number were a placeholder), contact (`contact` → `/contact?type=other`). `/en/…` on en. New constant `contactOtherHref` in `src/lib/site.ts` with a unit test.

### Behaviour
- [ ] **AC7 (filter chips):** 5 `<button type="button">` chips in a `role="group"`. On load `all` is pressed (`aria-pressed="true"`) and all 4 topics show. Pressing a topic chip shows only that topic (the others get `hidden`, staying in the DOM) and moves `aria-pressed` to it; `all` shows every topic again. Without JS every topic shows.
- [ ] **AC8 (accordions):** the first question of the first topic is open on load, every other one closed (answer `hidden`). Each question button has `aria-expanded` and `aria-controls` pointing at its answer; clicking toggles it; several can be open; open state survives switching filters. Open card gets the 3px ink border, closed cards a transparent one.

### Fidelity (Phase 4 Check 1)
- [ ] **AC9 (computed styles at 1440):** the spec asserts the Style spec below with `getComputedStyle` (±1px), line heights included (px sizes only).
- [ ] **AC10 (visual):** full-page screenshots at 1440 (ja, en) and 375 (ja) compared section by section with the design file; differences listed under Deviations.
- [ ] **AC11 (responsive):** no horizontal scroll at 375, 768, 1024, 1440. At 375 the chips wrap and the "more" box stacks text above the two links; at 1440 text and links sit side by side.

### Accessibility
- [ ] **AC12 (axe):** 0 violations, no `exclude`, both locales at 375 and 1440, with one question open.
- [ ] **AC13 (metadata):** `<title>` = `metaTitle`, description = `metaDescription`, canonical + hreflang via `localeAlternates(routes.faq, locale)`.
- [ ] **AC14 (keyboard, 1440×900):** Tab order in `#main`: breadcrumb, 5 chips, every question button of the visible topics, phone, contact; each with the 3px focus ring. Enter/Space on a chip filters; Enter/Space on a question toggles it. Topic dots, `Q` badges and `+/−` are `aria-hidden`.
- [ ] **AC15 (targets):** every link and button in `#main` ≥ 44px tall at 375 and 1440.

### No regressions
- [ ] **AC16:** lint (0 warnings), typecheck, `npm test`, `npm run build` exit 0. Whole e2e suite passes once before the PR. Other pages' sources unchanged. `legacy-tokens.test.ts` passes (no raw hex).

## Style spec (from `design/Faq.dc.html`; source for AC9)
| Part | Spec |
|---|---|
| Hero | `PageHero tint="lavender" narrow` (eyebrow purple, 1000px container, pb 56, no photo) |
| Body | padding 56/0/72, container 1000 px 20 |
| Chips | flex-wrap gap 10, mb 28. Chip 15px 700, padding 8/18, min-h 44, pill, 3px ink border; pressed: bg blue, text white; else bg white, text ink |
| Topics | flex-col gap 36. h2 22px 700 mb 14, flex gap 10 with a 14px dot: summer / dot-mint / spring / autumn (`i % 4`). Questions = existing `Accordion` (`headingLevel="h3"`): cards white radius 22 gap 10, button 16px 700 padding 16/18 min-h 56, 32px sky `Q` badge, 22px `+/−`; answer 16px padding 0/18/18 |
| More box | mt 48, white, 3px ink border, radius 32, `shadow-pop`, padding 28 / clamp(20px,4vw,40px), flex-wrap gap 16/32, centred, space-between. Text `flex-[1_1_340px]`: h2 22px 700, lead 16px mt 6. Links flex-wrap gap 12: phone white, 3px ink border, padding 12/20, 700; contact coral, `shadow-pop-sm`, padding 14/22, 700; both pill, min-h 44, no underline |

## Approach
- **Page:** `src/app/[locale]/faq/page.tsx` as a Server Component (same shape as How it works: `getTranslations`, `t.raw('cats')` cast to an exported `FaqTopic[]`, `generateMetadata` with `localeAlternates`).
- **New sections:**
  - `FaqList.tsx` (`'use client'`, the name CLAUDE.md lists): chips + topic sections. Holds only the selected filter (`number | null`). All topics are always rendered (non-matching ones get `hidden`), so each topic's `Accordion` keeps its open state across filters and the server HTML shows everything without JS. First topic passes `defaultOpen={['0']}`.
  - `FaqMore.tsx` (server): the "still have a question" box. Phone link uses `telHref()` (falls back to plain text, like `MobileCtaBar`).
- **Reuse:** `PageHero`, `Accordion`, `Link`, `cx`, `telHref`. Chip classes live in `FaqList` (the Curriculum tabs are a tablist, a different pattern, so they're not reused).
- **Metadata:** ja `metaDescription` = the design's `<meta name="description">` verbatim; en drafted (Open questions).
- **Tests:** `e2e/faq.spec.ts` (pattern: `e2e/how-it-works.spec.ts`) and the `contactOtherHref` unit test. Unit tests, typecheck and lint on each change; full e2e once before the PR.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/app/[locale]/faq/page.tsx` | Modified | Real page + metadata |
| `src/components/sections/FaqList.tsx`, `FaqMore.tsx` | New | Filter + accordions; contact box |
| `src/lib/site.ts`, `site.test.ts` | Modified | `contactOtherHref` |
| `messages/ja.json`, `messages/en.json` | Modified | `eyebrow`, `metaDescription` |
| `e2e/faq.spec.ts` | New | AC1–AC15 |

## Dependencies
None.

## Risks
- **Security:** no forms or input; the filter is local state; messages render as text; the `tel:` link is built by the tested `telHref`; no CSP/header/config change.
- **Content:** many answers are placeholders (cover teacher, schedule, background checks, every contract answer, area, class size). They render as bracketed text until Matthew fills `docs/CONTENT-TODO.md`. The contract type (業務委託 vs 労働者派遣) is a legal fact to confirm before launch.
- **Client JS:** first client component on this page beyond the layout; small (state + existing Accordion).

## Open questions
1. **`metaDescription` (en):** design has ja only (「レッスン、講師と安全、料金・契約、体験レッスンについてのよくあるご質問。」). Draft en: "Common questions about lessons, teachers and safety, pricing and contracts, and trial lessons." OK?
2. **Contact link → `/contact?type=other`** (the design's "contact form" button preselects その他), not the trial URL. OK?
3. **The background-check answer says "see the 講師と安心 / Teachers & safety page".** Keep it plain text as in the design (recommended, no message change), or turn it into a link to `/teachers`?

## Deviations
- **Process:** planned, built and checked in one lean session (no subagents), like Curriculum and How it works. The e2e spec was written right after the sections, not seen red first.
- **`Accordion` changed (one line):** question and answer used `text-base`, which in Tailwind v4 also sets a 24px line height; the design inherits 1.75 (28px). Both now use `text-[16px]`. Only the kitchen sink and this page use `Accordion`; `primitives.spec.ts` still passes.
- **Body wrapper is a `<div>`**, not a `section`, so every `main > section` keeps its own heading (the hero); the 4 topics are the labelled sections inside it.
- **AC10 (visual):** full-page app screenshots at 1440 (ja, en) and 375 (ja) compared with `design/Faq.dc.html` section by section, plus the AC9 computed-style assertions. Screenshots in `docs/plans/artifacts/faq-page/` (not committed).
- **Full e2e suite:** 274 passed locally; 66 unit tests pass; typecheck, lint and build pass.
