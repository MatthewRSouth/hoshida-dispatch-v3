# Build plan — Hoshida Dispatch site (Sunny Pop design)

Ten phases. Security steps are built into each phase — the full security plan is `docs/SECURITY.md`. Each phase has: what to do, a prompt you can paste into Claude Code, and checks that must pass before moving on. Commit at the end of every phase (`feat: phase N – …`) and push so Vercel builds a preview.

Rough effort for one person with Claude Code, part-time: **phases 1–6 ≈ 2–3 weekends**, phases 7–9 depend on how fast real photos and facts arrive.

---

## Phase 0 — Before any code (you, not Claude)

These block launch, not the build. Start them now so they're ready by Phase 7.

- [ ] **Decide where the code lives.** Recommended: a `redesign` branch in the existing site repo, so Vercel gives a preview URL per push and the domain stays put. (A fresh repo also works — then re-point the Vercel project at launch.)
- [ ] **List the current site's URLs** (e.g. `/schools`, `/teachers`) so we can 301-redirect them (Phase 6). If the old `/teachers` page is a *teacher-recruitment* page, tell Claude — the new 講師と安心 page would then use a different slug (e.g. `/our-teachers`).
- [ ] **Ask 念法幼稚園 (Nenpo Kindergarten)** for (a) permission to name them and show lesson photos, (b) a 2–3 sentence quote from the 園長 or a teacher. All five reviewers said this is the single biggest trust boost.
- [ ] **Fill the facts** in `docs/CONTENT-TODO.md` (area, phone, reply time, class-size cap, contract type, background checks, teacher profiles…).
- [ ] **Photos:** go through the shot list in `docs/CONTENT-TODO.md`. Only photos with written parental consent. Landscape 4:3 or 16:10, at least 1600px wide.
- [ ] **Brochure PDF** for the 資料請求 option (can come later — the form can email "we'll send it shortly" until then).
- [ ] **Resend:** verify the sending domain (e.g. `mail.hoshidadispatch.com`) and create an API key. Decide the staff inbox that receives inquiries.
- [ ] **Contract type:** confirm 業務委託 vs 労働者派遣 (needs a licence number on the site). Check with whoever handles Hoshida's contracts.
- [ ] **Security accounts** (see `docs/SECURITY.md` §1, §7): 2FA on GitHub, Vercel, Resend, Upstash, Cloudflare and the registrar; repo private with branch protection, secret scanning and Dependabot; Vercel **Pro** (Hobby is non-commercial); create a Cloudflare **Turnstile** site and an **Upstash Redis** database (Tokyo region); SPF/DKIM/DMARC on the Resend sending domain; registrar lock.

---

## Phase 1 — Scaffold

**Do**
1. `npx create-next-app@latest` → TypeScript, ESLint, Tailwind, App Router, `src/` directory, Turbopack, import alias `@/*`.
2. Copy this kit's files into the project root: `CLAUDE.md`, `docs/`, `design/`, `messages/`, `src/app/globals.css` (replace the generated one), `.env.example`, `.claude/`.
3. Install: `npm i next-intl zod resend @upstash/ratelimit @upstash/redis server-only` and dev deps `npm i -D @playwright/test @axe-core/playwright`.
4. Add scripts: `typecheck` (`tsc --noEmit`), `test:e2e` (`playwright test`).
5. Load Zen Maru Gothic (500, 700, `subsets: ['latin']`, `display: 'swap'`, `variable: '--font-zen-maru'`) with `next/font/google`.
6. Security basics: `src/lib/env.ts` validates env vars with zod (server-only), `poweredByHeader: false`, `.env*` git-ignored except `.env.example`, CI workflow running build, lint, typecheck and `npm audit --audit-level=high`.

**Prompt**
> Read CLAUDE.md and docs/PLAN.md. Do Phase 1 only. Set up fonts and make sure the tokens in src/app/globals.css work by rendering a temporary test page with a few token classes (bg-cream, text-ink, bg-coral, shadow-pop, rounded-card, the .ph placeholder). Don't build any real pages yet.

**Checks**
- [ ] `npm run build`, `lint`, `typecheck` pass.
- [ ] Token classes render with the right colours and the Zen Maru font.
- [ ] Vercel preview deploys from the branch, with Deployment Protection on.
- [ ] `npm audit` reports no high/critical issues; build fails if a required env var is missing.

---

## Phase 2 — i18n routing and the layout shell

**Do**
1. `next-intl` setup per its current App Router docs: `src/i18n/routing.ts` (`locales: ['ja','en']`, `defaultLocale: 'ja'`, `localePrefix: 'as-needed'`), `src/i18n/request.ts`, `src/i18n/navigation.ts`, and `src/proxy.ts` (Next 16's name for middleware).
2. `app/[locale]/layout.tsx`: `<html lang={locale}>`, font variable, `NextIntlClientProvider`, `generateStaticParams` for both locales, `setRequestLocale`.
3. Type the messages: `global.d.ts` augmenting `next-intl`'s `AppConfig` with `typeof import('../messages/ja.json')`.
4. Build `Header`, `Footer`, `MobileCtaBar`, `LanguageSwitcher`, `SkipLink` from `design/Header.dc.html` and `design/Footer.dc.html`.
   - Nav items from `header.nav`; current page highlighted with `aria-current="page"`.
   - LanguageSwitcher swaps locale **on the same path** (`/teachers` ⇄ `/en/teachers`), not via localStorage.
   - Below 1120px: hide nav + header CTA, show the menu button (accessible disclosure) and the fixed bottom bar (tap-to-call + trial).
   - Trial buttons link to `/contact?type=trial` (pricing → `type=pricing`, brochure → `type=brochure`).
5. **Security headers + CSP** in the same `proxy.ts`: run next-intl, then add a per-request nonce CSP and the headers in `docs/SECURITY.md` §5. Ship the CSP as **Report-Only** on Preview first.

**Prompt**
> Do Phase 2, including the proxy.ts security headers and nonce CSP from docs/SECURITY.md §5 (Report-Only for now). Follow the current next-intl docs for Next.js 16 App Router (check them — don't rely on memory). Build the header, footer, mobile menu, bottom CTA bar and language switcher to match design/Header.dc.html and design/Footer.dc.html, using messages from header.* and footer.*. Add empty placeholder pages for all six routes so the nav works.

**Checks**
- [ ] `/` shows Japanese, `/en` shows English, `<html lang>` matches.
- [ ] Switching language keeps you on the same page.
- [ ] The English nav stays on one line at 1440px; at 1100px it collapses to the menu button.
- [ ] Menu button is keyboard-operable; Esc/close works; focus is visible.
- [ ] Response headers match `docs/SECURITY.md` §5; no CSP violations in the console on any page (check with securityheaders.com on the preview).

---

## Phase 3 — UI primitives

**Do** — build and visually check in a throwaway `/[locale]/kitchen-sink` page (gated by `ENABLE_KITCHEN_SINK`; delete before launch):
`Button` (primary coral / secondary outline / dark), `Pill`, `SectionHeading` (eyebrow + h2 + lead), `PageHero` (breadcrumb + eyebrow + h1 + lead + photo), `Photo` (placeholder ↔ next/image), `FactsStrip`, `CtaBand`, `Tabs` (ARIA tabs, keyboard), `Accordion`.

**Prompt**
> Do Phase 3. Build the UI primitives listed in docs/DESIGN.md → "Components". Match the design files exactly (radius, border, hard shadow, font sizes). Tabs must implement the ARIA tabs pattern with arrow/Home/End keys. Show them all on a temporary kitchen-sink page.

**Checks**
- [ ] Every primitive matches the design at 375 and 1440px.
- [ ] Tabs and Accordion pass keyboard-only use; axe reports no violations on the kitchen sink.

---

## Phase 4 — Pages (one per session)

Order: **Home → Teachers → Curriculum → How it works → FAQ → Contact (UI only)**.
For each page, the design file and its messages namespace:

| Route | Design file | Messages |
|---|---|---|
| `/` | `design/Main.dc.html` | `home` |
| `/teachers` | `design/Teachers.dc.html` | `teachers` |
| `/curriculum` | `design/Curriculum.dc.html` | `curriculum` (incl. `months`) |
| `/how-it-works` | `design/HowItWorks.dc.html` | `how` |
| `/faq` | `design/Faq.dc.html` | `faq` |
| `/contact` | `design/Contact.dc.html` | `contact` |

**Prompt (repeat per page)** — or use the `/build-page` command in `.claude/commands/`:
> Build the {route} page. Recreate design/{File}.dc.html section by section using messages namespace `{ns}`. Reuse the primitives; put each new section in components/sections/. Keep every [bracketed] placeholder as-is. Add generateMetadata with the page's metaTitle and hreflang alternates. When done, list anything in the design you couldn't match.

**Checks (per page)**
- [ ] Side by side with the design at 1440px and 375px: same sections, order, colours, spacing.
- [ ] Both locales render with no missing-key warnings.
- [ ] Interactive parts work by keyboard (Curriculum: age tabs + season tabs; FAQ: filter chips + accordions; Contact: inquiry radios change fields and the submit label).
- [ ] `npm run build` passes.

---

## Phase 5 — Contact form backend (with security)

**Do** — follow `docs/SECURITY.md` §3–4 exactly. Order of checks inside the Server Action:
1. **Rate limit** with `@upstash/ratelimit`: per IP (5 / 10 min, 20 / day), per normalised email (3 / hour), global (200 / day). Global cap fails closed; IP/email fail open with a loud log if Upstash is down.
2. **Turnstile**: add the widget (managed/invisible, `action="contact"`); verify the token server-side via Siteverify with the secret, visitor IP and idempotency key; reject on `success: false`, wrong `hostname` or wrong `action`. Reset the widget after each submit.
3. **Honeypot** field + **minimum fill time** (signed render timestamp, < ~3 s = bot). Bots get a fake success.
4. **zod** schema (`lib/contact-schema.ts`): `type` enum; school, name, email required; phone, city, classes, preferred dates, message optional; max length on every field; no `\r`/`\n` in single-line fields; `agree` must be `true`. Same schema for client hints and server truth.
5. **Send with Resend**: staff notification + locale-matched auto-reply. `from`/`to` fixed from env; visitor email only in `replyTo` (staff mail) and as the auto-reply recipient; emails built with escaped templates; idempotency key so double-clicks don't double-send.
6. Return `{ ok: true } | { ok: false, code }` only. Log with a request ID, never log message bodies, emails or phone numbers.
7. `next.config.ts`: `experimental.serverActions.bodySizeLimit = '100kb'`. Don't add `allowedOrigins`.
8. **Vercel Firewall**: add the WAF rate-limit rule for `POST /contact` and `POST /en/contact` (10 / 60 s per IP), in **Log** mode until launch.
9. ContactForm UI: `useActionState`, inline field errors, loading/disabled submit, success panel (focus moves to it), a friendly error with the phone number for rate-limited or failed sends. Preselect `type` from `?type=` (validated against the enum).

**Prompt**
> Do Phase 5. Read docs/SECURITY.md sections 3 and 4 first and implement every control listed, in that order, inside the contact Server Action: Upstash rate limits, Turnstile server-side verification, honeypot + minimum fill time, zod validation with length limits and header-injection guard, Resend with fixed from/to and replyTo only, typed generic results and PII-free logging. Then write Playwright tests for: success, invalid input, honeypot filled, Turnstile failure (mocked), and rate limit exceeded (mocked). Use Turnstile test keys and a mocked Resend in tests.

**Checks**
- [ ] Each inquiry type sends the right staff email and auto-reply (test with Resend's test address first).
- [ ] Invalid input shows inline errors in the right language; nothing is sent.
- [ ] Submitting 6 times quickly from one IP gets the friendly "try again later / call us" message; the 7th never reaches Resend.
- [ ] A filled honeypot or failed Turnstile sends nothing but looks normal to the bot.
- [ ] A Resend failure shows a friendly error with the phone number, not a crash.
- [ ] Searching `.next/static` for `re_`, `UPSTASH`, and the Turnstile secret finds nothing.

---

## Phase 6 — SEO, metadata, redirects

**Do**
- `generateMetadata` on every page: title, description, `alternates.languages` (ja, en, x-default), Open Graph.
- `app/sitemap.ts` (both locales; exclude `/kitchen-sink`), `app/robots.ts`, `opengraph-image.tsx` in the Sunny Pop style.
- JSON-LD `Organization` / `EducationalOrganization` on Home.
- `public/.well-known/security.txt`; keep `images.remotePatterns` empty.
- `next.config.ts` redirects (301) from old URLs, e.g. `/schools` → `/how-it-works`.
- Vercel Analytics (optional).

**Checks**
- [x] View source shows correct `<title>`, `hreflang` links and OG tags in both locales.
- [x] Old URLs redirect.

---

## Phase 7 — Real content and photos

**Do**
- Replace every `[placeholder]` in `messages/*.json` using `docs/CONTENT-TODO.md`. Search for `[` in both files when done — zero matches before launch (except genuine brackets).
- Add photos to `public/images/…` (WebP/AVIF, ≤ 300 KB each), wire them into `Photo` with Japanese + English `alt`.
- Replace the Hoshida-only voices block on Home with the **念法幼稚園 quote** once you have it (keep Hoshida voices as supporting proof on /teachers).
- Add the brochure PDF and link it from the auto-reply.

**Checks**
- [ ] No `[` placeholders left; no striped placeholder boxes left.
- [ ] A native Japanese speaker proofreads every page (keigo, natural phrasing).

---

## Phase 8 — QA

- [ ] Responsive pass at 320, 375, 768, 1024, 1280, 1440px on every page, both locales.
- [ ] Safari (iOS + macOS), Chrome, Firefox. Check the sticky header and the fixed bottom bar on iPhone.
- [ ] Playwright: nav works, language switch keeps path, tabs/accordions by keyboard, form happy path + error path. `@axe-core/playwright` reports no serious violations.
- [ ] Lighthouse (mobile) ≥ 90 for Performance, Accessibility, Best Practices, SEO.
- [ ] **Security review**: run `/security-review` in Claude Code and fix findings; securityheaders.com grade A; Mozilla Observatory ≥ B+; submit the form past the limits from two networks; confirm no secrets in the client bundle; privacy policy checked by someone qualified.
- [ ] Optional: re-run the five AI reviewers on the live preview for a last outside view.

---

## Phase 9 — Launch

- [ ] Upgrade to the latest Next.js 16.x patch again (on 16.5.3 since 2026-12-29, which includes the 2026-12-15 security release).
- [ ] Switch the Vercel WAF rule from **Log** to **Deny**, and the CSP from Report-Only to **enforced**.
- [ ] Production and Preview use **different** Resend, Upstash and Turnstile keys; Preview protection is on.
- [ ] Usage alerts set (function invocations, email volume); `docs/RUNBOOK.md` filled in.
- [ ] Env vars set in Vercel (Production + Preview).
- [ ] Merge to `main`, confirm production deploy on hoshidadispatch.com.
- [ ] Submit the sitemap in Google Search Console; check both locales are indexed.
- [ ] Send a real test inquiry from your phone.
- [ ] Delete the `/[locale]/kitchen-sink` page (gated by `ENABLE_KITCHEN_SINK`).
- [ ] The contact form sends through the Phase 5 Server Action: no `TODO(Phase 5)` left in `ContactForm.tsx` (until then it shows the thank-you panel without sending anything).
