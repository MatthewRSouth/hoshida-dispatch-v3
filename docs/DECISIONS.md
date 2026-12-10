# Decisions

Checked December 2026. Re-check versions when you scaffold.

## Stack

| Choice | Why | Status checked |
|---|---|---|
| **Next.js 16** (App Router, Turbopack) | Your default stack; Vercel-native; static rendering for both locales. | 16.5 released 2 Dec 2026; a scheduled security release is due **15 Dec 2026** — upgrade to it before launch. |
| **next-intl** | The standard i18n library for the App Router: locale routing, Server Component support, typed messages. Its docs and course are updated for Next.js 16. | Actively maintained. |
| **Tailwind CSS v4** | Your default. CSS-first `@theme` keeps the design tokens in one file. | Current major. |
| **Resend** (+ Server Action) | Your default for email. Sends the staff notification and the auto-reply. | 6.x, frequent releases, healthy maintenance. |
| **zod** | Shared validation for the form on server and client. | Current major. |
| **@upstash/ratelimit + @upstash/redis** | HTTP-based rate limiting that works in serverless Server Actions; per-IP, per-email and global limits. | 2.0.x, GA, maintained by Upstash. |
| **Cloudflare Turnstile** | Free, mostly invisible bot check; verified server-side. | Current. |
| **Vercel Firewall rate-limit rule** | Edge layer in front of the app; available on all plans (one rule on Hobby). | Current. |
| **Nonce-based CSP in proxy.ts** | Strongest XSS protection Next.js supports; costs static rendering (pages render per request). | Documented for Next.js 16. |
| **Playwright + @axe-core/playwright** | Smoke tests and automated accessibility checks. | Maintained. |
| No CMS (for now) | Content changes rarely and lives in `messages/*.json`. Revisit if non-developers need to edit monthly content (e.g. the year calendar). | — |
| No database (for now) | Inquiries go by email. Add Supabase later if you want an inquiry log or CRM view. | — |

## URLs and language

- Japanese is the default with no prefix (`/teachers`), English is prefixed (`/en/teachers`) — `localePrefix: 'as-needed'`. Good for Japanese SEO and gives each language its own indexable URL with `hreflang`.
- Slugs are English for both languages: `/`, `/teachers`, `/curriculum`, `/how-it-works`, `/faq`, `/contact`.
- If the current site already uses `/teachers` for teacher *recruitment*, rename the new page `/our-teachers` and keep recruitment where it is.
- Old URLs (e.g. `/schools`) get permanent redirects.

## Content decisions already made (from the design reviews)

- Prices are not published — "contact for a quote" everywhere.
- The main call to action is the **free trial lesson**; brochure and pricing are secondary.
- Hoshida testimonials are labelled as coming from the parent school (母体校), never presented as client reviews. The child's testimonial was dropped.
- 念法幼稚園 (Nenpo Kindergarten) is shown as the current client (permission + quote still needed).
- December's event is 「発表会・季節の会」, June's card is a 「ありがとうカード」 (no 父の日), and Halloween is a mask parade with no candy.
- 0〜2歳 lessons are 10–15 minutes per room, before meals and naps.

## Open questions

- [ ] 業務委託 or 労働者派遣? (Affects wording and the footer.)
- [x] Is the current `/teachers` URL a recruitment page? No: the live `/teachers` is a "meet the teachers" page (checked `main:app/teachers/page.tsx`), so the slug stays and no redirect is needed.
- [ ] Will you really send monthly reports and a parent newsletter? (Promised on Curriculum and How it works.)
- [ ] Do you want a LINE contact option? (Two reviewers asked.)
- [ ] Does the brochure PDF exist yet?
- [ ] Nonce CSP (dynamic rendering) or static pages with a weaker CSP? Default in the plan: nonce CSP.
- [ ] How long should inquiry emails be kept? (Retention for the privacy policy.)
