# Hoshida Dispatch — marketing site

Marketing site for **Hoshida Dispatch (星田ディスパッチ)**, an English-teacher dispatch service run by Hoshida International School (Osaka). Teachers who teach early-years classes at Hoshida visit kindergartens, nurseries and こども園 to teach English.

- **Buyer:** the 園長 / 主任 of a Japanese kindergarten or nursery. Parents are a secondary audience.
- **Primary goal of every page:** get a school to book a **free trial lesson** (無料体験レッスン). Secondary: brochure request, pricing inquiry.
- **Language:** Japanese first (default, no URL prefix). English at `/en`. Every visible string exists in both.
- **Live domain:** hoshidadispatch.com (Vercel).
- **Current client:** 念法幼稚園 (English: Nenpo Kindergarten; the design called it "Ninpo School"). Parent school: Hoshida International. Never invent other clients or quotes.

## This branch replaces the current site
This repo (`hoshida-dispatch-v3`) is the live site on **Next.js 14** (`app/`, `components/`, `tailwind.config.ts`, DM Serif/DM Sans, indigo/terra tokens). The `redesign` branch rebuilds it on the stack below. `main` auto-deploys to production: **all work goes through branches + PRs into `redesign`, never straight to `main`.**
- **Base branch: `redesign`.** Every redesign PR targets `redesign` and its title starts with `→ redesign:`. Only the launch PR (Phase 9) targets `main`, and it must first revert the 2026-12-10 revert commit (`d7efc2d` on main) or the redesign commits won't come back.
- **Remove** as the new structure replaces it: root `app/`, `components/`, `tailwind.config.ts`, `postcss.config.mjs`, `next.config.mjs`, root `*.html` prototypes, `memory/`. Old `plans/` stay as history.
- **Keep:** `public/images/` (real photos, already EXIF-stripped), `data/teachers.ts` (real teacher names/bios to feed teacher cards later), and the **Parent Hub** (`/parent-hub`, noindex, for parents at the partner 園). Port it unchanged in content; it is out of scope for the redesign.
- **Port the existing protections** from `app/api/contact/route.ts` (validation, HTML escaping, honeypot) into the new Server Action; Upstash replaces its in-memory limiter.
- Existing routes `/`, `/teachers`, `/schools`, `/parent-hub` must keep working or 301-redirect (`/schools` → `/how-it-works`).

### Rules carried over from the current site
- Photos show real children: no names in alt text or file names. New photos: fix EXIF rotation, ≤1600px, strip GPS, < ~300 KB, lowercase-hyphen names, check the crop.
- Don't add or change real email addresses or phone numbers unless Matthew says so.
- The partner 園 is **念法幼稚園** / **Nenpo Kindergarten** (confirmed by Matthew). Phone 070-1877-7490 (confirmed).

## Source of truth

| What | Where |
|---|---|
| Visual design (layout, colours, spacing, interactions) | `design/*.dc.html` — read-only reference. See `design/README.md` for how to read them. |
| All copy, both languages | `messages/ja.json`, `messages/en.json` — already extracted from the design. |
| Design tokens | `src/app/globals.css` (`@theme`) |
| Design spec (components, sections, breakpoints) | `docs/DESIGN.md` |
| Build order and acceptance checks | `docs/PLAN.md` |
| Facts and photos still missing | `docs/CONTENT-TODO.md` |
| Why we chose things | `docs/DECISIONS.md` |
| Security plan and required controls | `docs/SECURITY.md` |

When the design file and this doc disagree on visuals, the design file wins. When they disagree on copy, `messages/*.json` wins.

## Stack

- Next.js 16 (App Router, `src/` dir, TypeScript strict, Turbopack). Keep on the latest 16.x patch (16.5.2 of 2026-12-15 was a security release; never go below it).
- React 19, Tailwind CSS v4 (CSS-first config in `globals.css`, no `tailwind.config.js`).
- `next-intl` for i18n routing and messages (`localePrefix: 'as-needed'`, `defaultLocale: 'ja'`).
- `zod` for form validation, `resend` for sending inquiry emails (Server Action).
- `@upstash/ratelimit` + `@upstash/redis` for rate limiting, Cloudflare Turnstile for bot checks, Vercel Firewall rule on the contact POST.
- Font: Zen Maru Gothic 500/700 via `next/font/google`, exposed as `--font-zen-maru`.
- Hosting: Vercel. Node ≥ 22.12 (Vitest 5 requires it).

## Commands

```bash
npm run dev        # local dev (Turbopack)
npm run build      # production build — must pass before every PR
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest unit tests (src/lib logic: schemas, rate limit, Turnstile, env)
npm run test:e2e   # Playwright smoke + axe accessibility checks
```
Keep these in sync with `.claude/hooks/config.sh` (the hooks run typecheck + lint after every edit and `npm test` before Claude stops).

## Project structure

```
src/
  app/
    [locale]/
      layout.tsx          # <html lang>, fonts, NextIntlClientProvider, Header, Footer, MobileCtaBar
      page.tsx            # トップ (Home)
      teachers/page.tsx   # 講師と安心
      curriculum/page.tsx # カリキュラム
      how-it-works/page.tsx # 導入の流れ・料金
      faq/page.tsx        # よくある質問
      contact/page.tsx    # お問い合わせ (+ privacy policy section)
    actions/contact.ts    # Server Action: rate limit → Turnstile → honeypot → zod → Resend
    sitemap.ts, robots.ts, [locale]/og-image/route.tsx (share image)
    globals.css
  components/
    layout/   Header, Footer, MobileCtaBar, LanguageSwitcher, SkipLink
    ui/       Button, SectionHeading, PageHero, Photo, Tabs, Accordion, CtaBand, FactsStrip, Pill
    sections/ one component per design section (FeatureGrid, ClientCard, VoiceCard, SafetyGrid, HireSteps, AgeCurriculum, LessonFlow, SeasonYear, NewsletterSample, Timetable, RoleSplit, PriceBlock, ContractList, FaqList, ContactForm …)
  i18n/       routing.ts, request.ts, navigation.ts
  lib/        env.ts (zod env, server-only), contact-schema.ts (zod), rate-limit.ts, turnstile.ts, site.ts
  proxy.ts    # next-intl locale routing + security headers + CSP nonce (Next 16 file convention)
messages/ ja.json en.json
design/   *.dc.html (reference only — never import, never ship)
docs/
public/images/   real photos (WebP/AVIF), og image, brochure PDF
```

## Rules

### Copy and i18n
- **Never hardcode user-facing text in components.** Every string comes from `messages/*.json` via `useTranslations` / `getTranslations`. Arrays and objects (features, FAQs, months…) use `t.raw('key')` and are typed.
- Add a key to **both** `ja.json` and `en.json` in the same change. Japanese is written first; English mirrors it.
- **Do not invent facts.** Text in `[square brackets]` is a placeholder for a real fact (price, area, phone, policy, names). Keep the brackets until the real value is supplied in `docs/CONTENT-TODO.md`. Never replace a placeholder with a made-up number or name.
- Japanese register: polite B2B keigo for the 園長 (貴園, 承ります, ご覧いただけます, いたします). Never use お/ご on our own staff's actions (担当講師が欠勤する場合も…代講いたします). Use 園児の皆さん, not お子さま, when addressing schools. Use 製作, not こうさく.
- Testimonials are real quotes — never edit their wording. Hoshida quotes are always labelled as coming from the parent school (母体校).
- Prices are intentionally not published. Pricing CTAs say 「料金を問い合わせる」.

### Design fidelity
- Use the tokens in `globals.css` (`bg-cream`, `text-ink`, `bg-coral`, `shadow-pop`, `rounded-card` …). **No raw hex values in components.** If a colour is missing, add a token first.
- Match the design's spacing, radius, borders and hard offset shadows. The look is: cream ground, bright pastel sections with 64px rounded tops, chunky navy (ink) borders, `0 6px 0` hard shadows, pill buttons, rounded Zen Maru Gothic.
- Photos: use `<Photo>` everywhere. Until a real image exists it renders the striped placeholder with its caption (from messages), exactly like the design. Real images go through `next/image` with `alt` text, `sizes`, lazy loading below the fold.
- Responsive: mobile first. Check every page at 375, 768, 1024 and 1440px. Nav collapses to the menu button below 1120px; the fixed bottom CTA bar shows below 1120px; floating hero bubbles hide below 600px.
- Motion: only the gentle `floaty` animation on decorative stickers. Respect `prefers-reduced-motion`.

### Accessibility (non-negotiable)
- One `<h1>` per page, logical heading order, `<main id="main">` + skip link.
- Real `<button>` / `<a href>` / `<input>` + `<label>` — never click handlers on divs.
- Tabs follow the ARIA tabs pattern (roving tabindex, arrow/Home/End keys). Accordions use `aria-expanded` + `aria-controls` (only when the panel exists).
- The language switcher sets `<html lang>` via the route; English inline phrases on Japanese pages get `lang="en"`.
- Text contrast ≥ 4.5:1 (navy on coral is fine; white on coral is **not**). Touch targets ≥ 44px. Visible focus ring (`:focus-visible`).

### Code style
- Clean, modular, readable over clever. Small components, one section per file.
- TypeScript strict. Type all props and message shapes (augment `next-intl`'s `AppConfig` with `typeof ja`).
- Server Components by default; `'use client'` only for interactive pieces (Tabs, Accordion, FAQ filter, ContactForm, LanguageSwitcher, mobile menu).
- Always handle errors: the Server Action returns a typed `{ ok: true } | { ok: false, error }` result, and the form shows inline errors and a retry state. No silent `catch`.
- Secrets only in env vars (`.env.local`, Vercel). Never commit `.env*` except `.env.example`.

### Security (full plan: `docs/SECURITY.md`)
- The contact Server Action runs its checks in this order and none may be skipped: **rate limit → Turnstile (server-side) → honeypot/min time → zod → send**.
- Never trust the client: validate everything on the server with zod, including `?type=`. Max lengths on all fields; no line breaks in single-line fields.
- Email: `from`/`to` come from env only. The visitor's address goes only in `replyTo` or as the auto-reply recipient. Never put raw user input into HTML.
- Secrets: only in env vars, read through `lib/env.ts` (`import 'server-only'`). Never `NEXT_PUBLIC_` a secret. Never log secrets, message bodies, emails or phone numbers.
- Errors to the browser are generic codes; details stay in server logs with a request ID.
- Don't loosen the CSP, add `allowedOrigins`, add `images.remotePatterns`, or add a dependency without checking `docs/SECURITY.md` and saying why.
- No user-controlled redirects.

## How I work
- I'm an experienced React / Next.js / web developer. Skip introductory explanations.
- Prefer clean, maintainable, modular code over clever one-liners.
- Always include error handling and type definitions. TypeScript strict, no `any` (use `unknown` and narrow).
- Before recommending or adding a library, check that it is actively maintained (recent release, open issues triaged). Say what you checked. Prefer platform/Next.js built-ins.
- When I report an error, ask for the full error trace before proposing a fix, unless you can reproduce it yourself.
- Match existing patterns in the codebase before inventing new ones.
- Don't touch `design/` files — they are the reference.

## Workflow
`docs/PLAN.md` is the **roadmap** (phases 0–9). Each phase (or each page in Phase 4) is one feature cycle:
`/plan <phase>` → planner writes `docs/plans/<slug>.md` → plan-reviewer tightens it → **I approve** → `/ship <slug>` → implementor → verifier → code-reviewer → PR.
- The plan's acceptance criteria must include the phase's **Checks** from `docs/PLAN.md` and any `docs/SECURITY.md` controls the phase touches.
- **Tiny** changes (copy fix, one-line bug): just do it; hooks still run typecheck, lint and tests.
- After each cycle: `npm run build` passes, both locales checked at 375px and 1440px.
- Record lasting architecture choices as ADRs in `docs/decisions/` (`docs/DECISIONS.md` holds the original stack choices).

## Agents
<!-- The `model:` line in each .claude/agents/*.md file is the source of truth. Update this table if you change one. -->
| Agent | Does | Runs | Model |
|---|---|---|---|
| planner | Writes `docs/plans/<slug>.md`: goal, non-goals, testable ACs, files, risks. Read-only + web. | `/plan`, first | opus |
| plan-reviewer | Tightens the plan, gives 5-line summary + open questions. Approval gate. | `/plan`, second | opus |
| implementor | Tests first per AC, implements in its own worktree/branch, opens PR. | `/ship`, after I approve | sonnet |
| verifier | Runs the app, walks each AC in Playwright with screenshots at 375/1440px in ja + en. | `/ship`, after implementor | sonnet |
| code-reviewer | Reviews diff vs plan + verify report: correctness, security (`docs/SECURITY.md`), missing ACs. | `/ship`, last | opus |

Other commands: `/build-page <route>` (Phase 4 shortcut), `/content-audit`, `/security-review`.
