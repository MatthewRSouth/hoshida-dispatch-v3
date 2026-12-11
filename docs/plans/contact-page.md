# Contact page (お問い合わせ), UI only

**Status:** Implemented on the defaults below; Matthew to confirm the open questions in the PR (2026-12-11)
**Slug:** contact-page
**Date:** 2026-12-11

## Goal
Build the real お問い合わせ page (`/contact`, `/en/contact`) from `design/Contact.dc.html`, so a 園長 can pick what they want (trial, pricing, brochure, other), fill in the form, or tap to call, and read how their information is handled. All copy comes from `messages/*.json` → `contact`. Phase 4, page 6 (last page, docs/PLAN.md). **UI only:** sending is Phase 5.

## Non-goals
- **Nothing is sent.** No Server Action, zod schema, Resend, Upstash, Turnstile, honeypot or env changes (Phase 5). The old `app/api/contact/route.ts` is untouched.
- No placeholder replaced: `[2]`営業日, phone hours, the privacy contact line and the side photo stay as in messages. No invented contact details.
- No Open Graph/JSON-LD/sitemap (Phase 6). Title, description, canonical and hreflang only.
- No edits to `design/`, other pages, Header, Footer, MobileCtaBar or the layout shell. No new dependencies.

## Acceptance criteria
Same setup as FAQ: e2e against `next build && next start` with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, Chromium. New tests in `e2e/contact.spec.ts`.

### Route
- [x] **AC1:** `GET /contact` → 200 `lang="ja"`; `/en/contact` → 200 `lang="en"`; `/ja/contact` redirects to `/contact`. Header item お問い合わせ / Contact has `aria-current="page"`.

### Structure and copy
- [x] **AC2 (layout, in order):** `<main id="main">` holds the Hero (`PageHero tint="sun"`, no photo, eyebrow `CONTACT`) as a `section` with `aria-labelledby` → `h1`, then a plain `div` with the form panel and aside (no heading in the design; a second landmark named お問い合わせ would duplicate the hero, see Deviations), then the Privacy policy `section` (`id="privacy-policy"`, `aria-labelledby` → its `h2`).
- [x] **AC3 (headings):** one `<h1>` = `title`. `<h2>`s: `nextTitle`, `privacy`. No level skipped.
- [x] **AC4 (copy, both locales):** every `contact.*` string renders equal to its message value (hero, `inqLabel` as the fieldset `legend`, 4 `inqTypes`, every field label, `req`/`opt`, `fWhenPh` as placeholder, agree sentence + privacy link, the submit label of the selected type, thanks title/body/back, phone card, next steps, side photo caption, policy lead and every `k/v` as `<dt>/<dd>`). Brackets verbatim. No text matches `/\bcontact\.[A-Za-z]/`; 0 `MISSING_MESSAGE`; `#main` contains none of 念法 / Nenpo / Ninpo.
- [x] **AC5 (new keys, both files, parity test passes):** `contact.eyebrow` (`CONTACT`, rendered with `lang="en"`) and `contact.metaDescription`.
- [x] **AC6 (links):** links in `#main`, in order: breadcrumb home, privacy link (`#privacy-policy`), phone card (`tel:07018777490` via `telHref(phoneTel)`; a plain card if the number were a placeholder).

### Behaviour (Phase 4 check: "inquiry radios change fields and the submit label")
- [x] **AC7 (preselect):** `?type=trial|pricing|brochure|other` checks that radio on first render, server-side, so it works without JS. Missing or unknown `type` → trial. Every existing CTA (`trialHref`, `pricingHref`, `brochureHref`, `contactOtherHref`) lands with the right radio checked. Parsing lives in a pure `parseInquiryType()` in `src/lib/contact.ts` with a unit test.
- [x] **AC8 (radios):** 4 native radios (`name="type"`) in a `fieldset` + `legend`; arrow keys move between them (native). The checked pill is white with ink text; the others transparent with white text.
- [x] **AC9 (conditional fields):** trial shows school, name, email, tel, city, classes, preferred dates, message; pricing and other hide preferred dates; brochure also hides city and classes. The submit label changes with the type (`submitLabels[i]`). Values typed into fields that stay visible survive a type change.
- [x] **AC10 (required):** school, name, email (`type="email"`) and the agree checkbox are `required` + `aria-required`; the browser's own validation blocks submit when they're empty. Fields have the design's `autocomplete` values.
- [x] **AC11 (UI-only submit):** a valid submit makes **no network request**, swaps the form for the thanks panel (`role="status"`), puts focus on it, and shows the selected type's `thanksBodies[i]`. "Back to the form" brings back an empty form with the same type and moves focus to its first radio. The form has `method="post"` and no `action`, so a no-JS submit never puts entered data in the URL. A `// TODO(Phase 5)` marks where the Server Action goes.

### Fidelity
- [x] **AC12 (computed styles at 1440):** the spec asserts the Style spec below with `getComputedStyle` (±1px, px sizes only).
- [x] **AC13 (visual):** full-page screenshots at 1440 (ja, en) and 375 (ja) compared section by section with the design; differences listed under Deviations.
- [x] **AC14 (responsive):** no horizontal scroll at 375, 768, 1024, 1440. At 1440 form panel and aside sit side by side; at 375 they stack (form first) and fields are one column.

### Accessibility
- [x] **AC15 (axe):** 0 violations, no `exclude`, both locales at 375 and 1440, on the form and on the thanks panel.
- [x] **AC16 (metadata):** `<title>` = `metaTitle`, description = `metaDescription`, canonical + hreflang via `localeAlternates(routes.contact, locale)`.
- [x] **AC17 (keyboard):** Tab order in `#main`: breadcrumb, checked radio, school, name, email, tel, (city, classes), (preferred), message, agree checkbox, privacy link, submit, phone card; each with the focus ring. Checkmark icon `aria-hidden`; step numbers `aria-hidden`.
- [x] **AC18 (targets):** every link, radio pill, input and button in `#main` ≥ 44px tall at 375 and 1440.

### No regressions
- [x] **AC19:** lint (0 warnings), typecheck, `npm test`, `npm run build` exit 0. Whole e2e suite passes once before the PR. `legacy-tokens.test.ts` passes (no raw hex).

## Style spec (from `design/Contact.dc.html`; source for AC12)
| Part | Spec |
|---|---|
| Hero | `PageHero tint="sun"` (1200 container, pb 56, eyebrow brown, no photo) |
| Body | padding 56/0/72, container 1200 px 20, flex-wrap gap 28 |
| Form panel | `flex-[1.6_1_520px]`, bg ink, text white, radius 36, padding 36 / clamp(20px,4vw,44px). Form: grid `repeat(auto-fit,minmax(min(100%,220px),1fr))` gap 14 |
| Radios | legend 15px 700 mb 8; pills flex-wrap gap 8, padding 8/16/8/12, min-h 44, 14px 700, 2px white border, radio 18px accent coral |
| Fields | label flex-col gap 6, 14px 700; input radius 14, padding 12/16, min-h 48, no border; `req` marker `#FFB4A0`, `opt` marker `#C9CBE0` (new tokens, Open question 4) |
| Agree | 15px 700, gap 10, min-h 44, checkbox 22px; privacy link sun |
| Submit | coral bg, ink text, 18px 700, padding 14/34, min-h 52, pill, `justify-self-start` |
| Thanks | white, ink text, radius 28, padding 34/28, gap 10; 46px green check; title 23px 700; body 16px; back button 3px ink border, padding 10/22, min-h 48, pill |
| Aside | `flex-[1_1_320px]`, flex-col gap 18. Phone card: white, 3px ink border, radius 28, padding 22/24, `shadow-pop`; label 14px 700 ink-soft, number 28px 700, hours 14px. Next card: white, radius 28, padding 22/24; h2 19px 700 mb 12; list gap 10, 32px circles step-sun / step-sky / step-mint, text 15px. Photo: `Photo` tone green, 4/3, radius 28 |
| Privacy | bg white, padding 72/0/88, `rounded-t-section`, scroll-mt 80; container 900 px 20; h2 clamp(24px,2.8vw,34px) 700 mb 8; lead 16px ink-soft mb 20; dl gap 10; rows cream, radius 18, padding 14/18; dt 700; dd mt 4 |

## Approach
- **Page:** `src/app/[locale]/contact/page.tsx`, Server Component like FAQ. Reads `searchParams.type` → `parseInquiryType()` → passes the index to the form. Pages already render per request (CSP nonce), so reading `searchParams` costs nothing.
- **New sections:**
  - `ContactForm.tsx` (`'use client'`, the name CLAUDE.md lists): radios, fields, agree, submit, thanks panel. State: selected type and `sent`. Uncontrolled inputs; the form is keyed so "Back" gives a fresh one.
  - `ContactAside.tsx` (server): phone card, next steps, photo placeholder.
  - `PrivacyPolicy.tsx` (server): the policy `dl`.
- **`src/lib/contact.ts`:** `inquiryTypes = ['trial','pricing','brochure','other'] as const`, `InquiryType`, `parseInquiryType(value: string | string[] | undefined): number`, and `fieldsFor(type)` (which optional fields show). Unit-tested; Phase 5's zod enum reuses `inquiryTypes`.
- **Field names** follow PLAN.md Phase 5 (`type, school, name, email, phone, city, classes, preferred, message, agree`), so the Server Action plugs in without renaming.
- **Reuse:** `PageHero`, `Photo`, `Link`, `cx`, `telHref`.
- **Tests:** `e2e/contact.spec.ts` (pattern: `e2e/faq.spec.ts`) and `src/lib/contact.test.ts`. Unit tests, typecheck and lint on each change; full e2e once before the PR.

## Files to touch
| Path | New/Modified | Why |
|---|---|---|
| `src/app/[locale]/contact/page.tsx` | Modified | Real page + metadata |
| `src/components/sections/ContactForm.tsx`, `ContactAside.tsx`, `PrivacyPolicy.tsx` | New | Form, aside, policy |
| `src/lib/contact.ts`, `contact.test.ts` | New | Inquiry types, `?type=` parsing, field rules |
| `src/app/globals.css` | Modified | 2 colour tokens for the req/opt markers |
| `messages/ja.json`, `messages/en.json` | Modified | `eyebrow`, `metaDescription` |
| `e2e/contact.spec.ts` | New | AC1–AC18 |

## Dependencies
None.

## Risks
- **Security:** no data leaves the browser in this step. `method="post"` keeps entered data out of URLs and logs if JS fails. `?type=` is matched against a fixed list, never echoed. No CSP/header/config change.
- **Misleading thanks panel:** until Phase 5, the form says "thank you" but sends nothing. Acceptable only because `redesign` doesn't reach `main` before Phase 5; a launch-blocker line goes in `docs/RUNBOOK.md`.
- **Content:** the privacy contact line (`[運営会社名]`, `[メールアドレス]`) and the retention question in DECISIONS.md must be settled before launch.

## Open questions (building on the defaults)
1. **Submit before Phase 5:** show the thanks panel as the design does, sending nothing (default), or show "the form isn't connected yet, please call 070-1877-7490"?
2. **`?type=` read on the server** (works without JS; unknown → trial). OK?
3. **Side photo:** keep the striped placeholder (default; listed in CONTENT-TODO), or use one of the existing `public/images` photos now?
4. **Two new colour tokens** for the required/optional markers on the dark panel: `coral-soft` #FFB4A0 and `ink-faint` #C9CBE0 (both from the design). OK?
5. **`metaDescription`:** ja from the design (「無料体験レッスンのお申し込み、料金のご相談、資料請求はこちらから。」); en draft "Book a free trial lesson, ask about pricing or request a brochure." OK?
6. **Form section:** became a plain `div`, as on FAQ (see Deviations). No visible change.
7. **`footer.barLabel` changed** (screen readers only): 「お問い合わせ」/"Contact us" → 「お電話・無料体験レッスン」/"Call or book a free trial". The old name matched this page's hero exactly, which axe flags (`landmark-unique`) on phones. OK?

## Deviations
- **Process:** planned, built and checked in one lean session (no subagents), like Curriculum, How it works and FAQ. The e2e spec was written right after the sections, not seen red first.
- **Form part is a `<div>`, not a labelled `section`:** an `aria-label` of お問い合わせ duplicated the hero's landmark name (axe `landmark-unique`). Same pattern as FAQ's body wrapper.
- **`footer.barLabel` reworded** (Open question 7): the mobile bar's region name equalled the Contact hero title in both locales, so axe failed at 375. Only screen readers hear it; `home.spec.ts` reads it from messages and still passes.
- **`Photo` gained radius `28`** (`rounded-card`) for the side photo; nothing else uses it.
- **Two colour tokens added:** `coral-soft` and `ink-faint` (Open question 4).
- **AC18:** the privacy link inside the agree sentence is ~21px tall: it is inline text (WCAG 2.5.8 inline exception) and its label row is 44px. The spec checks the label instead.
- **Launch item added** to PLAN.md Phase 9: the form must send through Phase 5 before launch.
- **AC13 (visual):** app screenshots at 1440 (ja, en) and 375 (ja) compared with `design/Contact.dc.html` section by section, plus the AC12 computed-style assertions. No differences found beyond the above.
- **Checks:** full e2e suite 328 passed locally; 73 unit tests pass; typecheck, lint and build pass.
