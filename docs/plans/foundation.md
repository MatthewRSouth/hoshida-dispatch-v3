# Foundation: in-place upgrade, i18n routing, layout shell, security headers

**Status:** Verified
**Slug:** foundation
**Date:** 2026-12-10

## Goal
Replace the live Next.js 14 site's code on the `redesign` branch with the Next.js 16 kit stack (PLAN.md Phases 1 and 2, one PR into `redesign`). Every later page then has working `ja`/`en` routing, the shared Header, Footer, mobile menu and bottom CTA bar, validated env vars, CI, and the SECURITY.md §5 headers with a per-request nonce CSP in **Report-Only**. The Parent Hub and the old URLs keep working, and the old site's security headers are not weakened.

## Non-goals
- No real page content. The six routes are placeholders: one `<h1>` from messages and nothing else. The old Home/Teachers/Schools content is not ported (Phase 4 rebuilds it; `data/teachers.ts` is kept for that).
- **No contact form.** The old `app/api/contact/route.ts` and `ContactForm` disappear with the old `app/`. Fine, because `redesign` is not production. Phase 5 rebuilds the form as a Server Action and must port the old route's protections (max lengths, HTML escaping, `website` honeypot with fake success, IP from `x-real-ip`). Its in-memory limiter is replaced by Upstash.
- No UI primitives (Phase 3), no `Photo`/`.ph` usage, no kitchen-sink page.
- No `generateMetadata` beyond a plain `title` from `<ns>.metaTitle`. No hreflang, OG, sitemap or `app/robots.ts` (Phase 6). The existing `public/robots.txt` stays as-is until then.
- No `resend`/`@upstash/*` installs (Phase 5). No enforced strict CSP and no CSP report endpoint (Phase 9). No HSTS `preload`.
- No Parent Hub redesign, no Parent Hub copy changes, no i18n of its text.
- No styled 404 page. No cross-browser e2e matrix (Chromium only; Phase 8 covers Safari and Firefox).
- No change to `main` or to the Vercel dashboard (see "Needs Matthew").

## Acceptance criteria
Run e2e against a production build (`next build && next start`) with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. "The 12 URLs" means `/`, `/teachers`, `/curriculum`, `/how-it-works`, `/faq`, `/contact` and the same six under `/en`.

### Phase 1: Replace the old site, scaffold
- [x] **AC1 (old code out, assets kept):** `git ls-files` lists nothing under `app/`, `components/`, `memory/`, and none of `tailwind.config.ts`, `postcss.config.mjs`, `next.config.mjs` or the four root `*.html` prototypes. `git diff --stat origin/main -- public/ data/ plans/` is empty (`public/images/**`, `public/robots.txt`, `data/teachers.ts`, `plans/*` unchanged).
- [x] **AC2 (kit committed, secrets ignored):** `.claude/`, `design/`, `docs/`, `messages/`, `src/app/globals.css`, `.env.example`, `.mcp.json` and `CLAUDE.md` are tracked. `git check-ignore -q .env.local` and `git check-ignore -q .claude/settings.local.json` exit 0; `git check-ignore -v .env.example` prints nothing.
- [x] **AC3:** On a clean checkout with `NEXT_PUBLIC_SITE_URL` set, `npm ci`, `npm run lint` (0 warnings), `npm run typecheck`, `npm test` and `npm run build` all exit 0. `npm ci` prints no peer-dependency errors.
- [x] **AC4 (error):** With `NEXT_PUBLIC_SITE_URL` unset or not a URL, `npm run build` exits non-zero, its output names `NEXT_PUBLIC_SITE_URL` and prints no env values. Vitest: valid env passes; missing var throws with its name; invalid URL throws; a secret's value never appears in the error message.
- [x] **AC5:** `npm audit --audit-level=high` exits 0.
- [x] **AC6 (CI):** `.github/workflows/ci.yml` runs on `pull_request` and on `push` to `main` and `redesign`. Steps: `npm ci` → `npm audit --audit-level=high` → lint → typecheck → test → build → Playwright (Chromium, with the browser installed in the job). Every `uses:` is pinned to a 40-character commit SHA, `permissions: contents: read`, and the Node version satisfies `engines`.
- [x] **AC7 (tokens, font):** On `/` at 1440px, `body` has computed `background-color` `rgb(255, 248, 231)`, `color` `rgb(35, 38, 74)`, and a `font-family` that starts with the next/font Zen Maru Gothic family. The header CTA has background `rgb(255, 122, 89)` and a `box-shadow` containing `0px 4px 0px`. No request goes to `fonts.googleapis.com` or `fonts.gstatic.com`.
- [x] **AC8:** Responses for `/`, `/en` and `/parent-hub` have no `X-Powered-By` header.

### Phase 2: i18n routing and layout shell
- [x] **AC9:** `GET /` returns 200 with `<html lang="ja">` and the nav label 講師と安心. `GET /en` returns 200 with `<html lang="en">` and "Teachers & safety".
- [x] **AC10:** `/ja` redirects to `/`, and `/ja/teachers` to `/teachers`. No `/ja` prefix ever shows.
- [x] **AC11:** Each of the 12 URLs returns 200, has exactly one `<h1>` (sub-pages: `<ns>.title`; home: `home.h1a`+`h1b`+`h1c` as plain text), exactly one `<main id="main">` (rendered by the layout, not by pages), and `<title>` = `<ns>.metaTitle` in that locale. `/does-not-exist` and `/en/does-not-exist` return 404.
- [x] **AC12:** `/` requested with `Accept-Language: en-US` and no cookies returns 200 Japanese, with no redirect and no `Set-Cookie: NEXT_LOCALE`.
- [x] **AC13 (switcher):** On `/teachers`, activating EN goes to `/en/teachers` with `lang="en"`. On `/en/faq`, 日本語 goes to `/faq`. On `/contact?type=trial`, EN goes to `/en/contact?type=trial`. Switcher items are `<a href>` with `hreflang`. The active language has `aria-current="true"` and the blue active style.
- [x] **AC14:** On `/curriculum`, the desktop nav link カリキュラム has `aria-current="page"` and the `sun` background, and no other nav link has `aria-current`. On `/`, none has. Nav hrefs are `/teachers`, `/curriculum`, `/how-it-works`, `/faq` (with `/en` in English).
- [x] **AC15:** At 1440×900 on `/en`: all 4 nav links share one `offsetTop`, and the header CTA is visible. The menu button and the mobile CTA bar are hidden.
- [x] **AC16:** At 1100×800 and 375×800 in both locales: the nav, the header CTA and the brand sub-line are hidden. The menu button (≥44×44px) is visible. The mobile CTA bar is visible and fixed to the viewport bottom.
- [x] **AC17 (menu, keyboard only, 375px):**
  - Tab reaches the menu button; its `:focus-visible` outline is 3px solid.
  - Enter opens it: `aria-expanded="true"`, and `aria-controls="mobile-menu"` points to an existing element holding トップ, the 4 nav links and a full-width CTA.
  - Esc closes it: `aria-expanded="false"`, `aria-controls` removed, focus back on the button.
  - Activating a menu link navigates and closes the menu. Resizing to ≥1120px closes it.
- [x] **AC18:** Every trial CTA (header, mobile menu, footer, mobile bar) points to `/contact?type=trial` (`/en/contact?type=trial` in en).
- [x] **AC19:** The footer contains `footer.about`, 6 locale-aware site-map links to the six routes, the company `<dl>` with 5 rows (`[bracketed]` placeholders verbatim), and the © line.
- [x] **AC20:** The mobile-bar call link uses `telHref(footer.phoneTel)`. While `phoneTel` is a `[placeholder]`, it links to the locale's `/contact`, never to a broken `tel:` link. Vitest: `telHref('06-1234-5678')` → `'tel:0612345678'`, `telHref('[06XXXXXXXX]')` → `null`.
- [x] **AC21:** On `/`, the first Tab focuses a visible skip link (`home.skip`); Enter moves focus to `#main`.
- [x] **AC22:** Vitest asserts `messages/ja.json` and `messages/en.json` have identical key paths and array lengths.
- [x] **AC23:** `src/global.d.ts` augments next-intl's `AppConfig` with `Locale` and `Messages` (`typeof ja`). A file with `// @ts-expect-error` on `t('header.doesNotExist')` passes `npm run typecheck`.

### Carried over from the live site
- [x] **AC24 (Parent Hub):** `GET /parent-hub` returns 200 inside the new shell, with `<meta name="robots" content="noindex, nofollow">`, `<title>` "Parent Hub — Hoshida Dispatch", and exactly one `<h1>` ("Parent Hub").
  - Its visible text matches the old page exactly: header and "Term 1 · April 2026"; the 4 module headings; the 4 news items with dates; "Wednesday", 念法幼稚園, "Mr. Brandon"; the term text; `contact@hoshidadispatch.com` and `070-1877-7490`.
  - Its content wrapper has `lang="en"`. Modules are 1 column at 375px and 2 columns at 1440px.
  - `/en/parent-hub` returns 404. axe reports no serious/critical violations on it at 375px and 1440px.
  - `grep -rE "indigo|terra|cream-dark|cream-deeper|text-muted|font-serif|max-w-site|#[0-9A-Fa-f]{6}" src/app` finds nothing outside `globals.css`.
- [x] **AC25 (old URLs):** `GET /schools` returns **301** with `Location: /how-it-works`. `/teachers` returns 200 (AC11). `GET /robots.txt` returns 200 and contains `Disallow: /parent-hub`.

### Security headers
- [x] **AC26:** `/`, `/en/faq`, `/parent-hub` and one `/_next/static/**.css` asset carry exactly:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
  - `X-Frame-Options: DENY`
  - `Cross-Origin-Opener-Policy: same-origin`
- [x] **AC27 (CSP):** HTML responses carry two policies:
  - `Content-Security-Policy-Report-Only`: SECURITY.md §5 with `{NONCE}` filled in and `upgrade-insecure-requests` left out (browsers ignore it in Report-Only).
  - An enforcing `Content-Security-Policy` equal to the **old site's policy** (the baseline, so nothing enforced today is lost): `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`, plus `; upgrade-insecure-requests` only when `NEXT_PUBLIC_SITE_URL` is `https:`.
  - Two requests get different nonces, each ≥128 bits, base64.
  - Vitest for the builder: exact production strings for both policies; `isDev: true` adds `'unsafe-eval'` to `script-src` only; `mode: 'enforce'` makes the strict policy the enforcing header, adds `upgrade-insecure-requests` and drops the baseline.
- [x] **AC28:** In the raw HTML of `/`, `/en/teachers` and `/parent-hub`, every `<script>` tag has a `nonce` equal to the nonce in that response's Report-Only header.
- [x] **AC29:** Over the 12 URLs and `/parent-hub`, no browser console message contains `Content Security Policy`/`Content-Security-Policy`. This still holds after opening the mobile menu and after switching language.
- [x] **AC30:** `@axe-core/playwright` reports no serious/critical violations on `/` and `/en` at 1440px, and at 375px with the menu open.

## Needs Matthew (not ACs: needs his accounts)
- **Vercel:** the existing project builds a Preview for every push to `redesign`. Previews derive `NEXT_PUBLIC_SITE_URL` from `VERCEL_BRANCH_URL`; set it for **Production** before launch (the build fails without it, by design: AC4). Turn on Deployment Protection for Previews. Production env is untouched until launch.
- **Node:** the branch's `package.json` sets `engines.node: ">=22.12"`, which Vercel honours per deployment. Don't change the project-wide Node setting (it would also apply to `main`).
- Run securityheaders.com on the Preview URL. Expect a warning about the `unsafe-inline` baseline until Phase 9.
- Watch the first CI run. Turn on branch protection requiring CI on `redesign` and `main` (SECURITY.md §1). Turn on Dependabot security updates and secret scanning in repo settings.
- **Separate from this plan:** `main` (production) runs `next@14.2.5`, which has published security advisories fixed in later 14.2.x releases. A one-line bump PR to `main` is recommended now, not at launch.

## Approach
The PR is large but mostly mechanical. Make it reviewable commit by commit, in this order. The edit hook runs typecheck after every edit and will fail until step 1 is done.

1. **Remove the old site and commit the kit (one commit).** `git rm -r app components memory tailwind.config.ts postcss.config.mjs next.config.mjs` plus the four root prototypes **by exact name** (`"hoshida-homepage (1).html"`, `"hoshida-schools (1).html"`, `"hoshida-teachers (1).html"`, `"parent-hub-v2 (1).html"`). Do not use a `"*.html"` pathspec: git matches it recursively and would delete `design/*.dc.html`. This must happen first: Next ignores `src/app` while a root `app/` exists. Then `git add` the untracked kit (`.claude/ design/ docs/ messages/ src/ .env.example .mcp.json CLAUDE.md`). Keep `public/`, `data/`, `plans/` and `README.md`.
2. **Upgrade in place (no create-next-app into the repo).**
   - Run `npx create-next-app@16.5.1 /tmp/hd-scaffold --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes` **only as a reference**. Copy `eslint.config.mjs`, `tsconfig.json` (alias `@/*` → `./src/*`), `next.config.ts` and `AGENTS.md` from it. Commit `AGENTS.md`: `next dev` regenerates it and never touches `CLAUDE.md`.
   - Rewrite `package.json` (keep the name `hoshida-dispatch`) with the deps below and `engines.node: ">=22.12"`. Drop `resend`, `autoprefixer`, `postcss` and Tailwind 3. Keep `lucide-react`, for the Parent Hub's 4 icons only.
   - Delete `package-lock.json` and `node_modules`, then `npm install` for a clean lockfile.
   - **`.gitignore`:** merge the old file with the scaffold's. Add `!.env.example`, `/test-results`, `/playwright-report`, `*.tsbuildinfo`, `.vercel`, `.claude/settings.local.json`.
3. **`next.config.ts`:**
   - Remove the generated `cacheComponents` and `partialPrefetching`: PPR is incompatible with nonces.
   - Keep the generated `turbopack.rules` for `@tailwindcss/turbopack`.
   - Add `poweredByHeader: false`.
   - `headers()` on `/(.*)`: the static security headers and the baseline enforcing CSP, both from `src/lib/security-headers.ts`.
   - `redirects()`: `{ source: '/schools', destination: '/how-it-works', statusCode: 301 }`. Next's `permanent: true` would give 308. Next runs config redirects before `proxy.ts`. This takes the `/schools` redirect out of Phase 6. PLAN.md Phase 6's "e.g. `/schools` → `/`" is outdated.
   - Call `parseEnv(process.env)` at load. Wrap the config in `createNextIntlPlugin('./src/i18n/request.ts')`.
4. **Env.**
   - `src/lib/env.schema.ts` is pure: a zod schema plus `parseEnv`, which throws listing only the failing var names.
   - `src/lib/env.ts` does `import 'server-only'` and exports `env`.
   - Only `NEXT_PUBLIC_SITE_URL` is required. The Phase 5 vars from `.env.example` are `optional()` for now.
5. **i18n (next-intl 4.17; check its current docs).**
   - `routing.ts`: `locales ['ja','en']`, `defaultLocale 'ja'`, `localePrefix 'as-needed'`, `localeDetection: false`, `localeCookie: false`.
   - `navigation.ts`: `createNavigation`.
   - `request.ts`: locale via `next/root-params`, checked with `hasLocale`; loads `messages/${locale}.json`.
   - `src/app/[locale]/layout.tsx` is the root layout. No `src/app/layout.tsx`. It renders `<html lang>`, the font variable, `NextIntlClientProvider`, SkipLink, Header, `<main id="main">{children}</main>`, Footer and MobileCtaBar, and exports `generateStaticParams`. `setRequestLocale` is omitted because every page is dynamic under the nonce CSP. This deviates from PLAN.md step 2.2.
6. **`src/proxy.ts`:**
   1. Generate the nonce (16 bytes, base64).
   2. Build the strict policy with `buildCsp({ nonce, isDev, mode })`.
   3. Set it as the **request** header `Content-Security-Policy` (Next takes the nonce only from there) and set `x-nonce`.
   4. Run `handleI18nRouting(request)`.
   5. Set `Content-Security-Policy-Report-Only` on the response. `CSP_MODE = 'report-only'` is one constant that Phase 9 flips. In enforce mode the proxy sets the enforcing header and `next.config.ts` drops the baseline.
   - Matcher: next-intl's `'/((?!api|trpc|_next|_vercel|.*\\..*).*)'`, without the "skip prefetch" `missing` clause (with `as-needed`, prefetches need the rewrite).
   - Record "nonce CSP ⇒ dynamic pages; baseline CSP kept until Phase 9; no locale detection" in ADR `docs/decisions/0001-…`.
7. **Layout components.** Server Components unless noted. Styles come from `design/Header.dc.html`, `design/Footer.dc.html` and `design/Main.dc.html` lines 25–29. Use tokens only, with the `nav:` variant.
   - `Header` uses `MobileMenu` (`'use client'`).
   - `LanguageSwitcher` (`'use client'`) uses `usePathname` + `useSearchParams` + next-intl `Link` with `locale`.
   - Also `Footer`, `MobileCtaBar`, `SkipLink`.
   - `src/lib/site.ts` holds `routes`, `trialHref` and `telHref`.
   - In both message files, drop `header.nav[].href` and turn `footer.links[].href` into a `key`. No copy changes.
8. **Parent Hub:** `src/app/[locale]/parent-hub/page.tsx`. It is ja-only: `notFound()` when `locale !== 'ja'`.
   - Port the old JSX and `metadata` (including `robots: { index: false, follow: false }`) unchanged in text and structure, with only these changes:
     - Drop the old `Nav`/`Footer`: the shell provides them.
     - Make its `<main>` a `<div lang="en">`.
     - Drop `animate-fade-up` and its inline `animationDelay`.
     - Map old classes to tokens: `indigo`→`blue`, `terra`→`coral`, `bg-[#5CBF7A]`→`bg-green`, `cream-deeper`→`sun-deep`, `border-cream-dark`→`border-ink/15`, `text-muted`→`text-ink-soft`, `rounded-pill`→`rounded-full`, `max-w-site`→`max-w-[1400px]`, `font-serif`→ removed (Zen Maru).
   - Its English strings stay inline in this one file, a documented exception to the "no hardcoded text" rule: the content is out of the redesign's scope and ja-only. Note it in the ADR.
   - No nav or footer link to it in this PR (see Open questions).
9. **Tests.**
   - Vitest (`node` env, `@/` alias): `env.schema`, `security-headers`, `site.telHref`, messages parity.
   - Playwright (`webServer: npm run build && npm run start`, Chromium): `routing.spec.ts` (incl. `/schools`, `/parent-hub`, `/robots.txt`), `layout.spec.ts`, `security.spec.ts`, `a11y.spec.ts`.
   - Scripts: `"typecheck": "next typegen && tsc --noEmit"`, `"test": "vitest run"`, `"test:e2e": "playwright test"`.
   - Playwright runs locally and in CI on every PR into `redesign`. Being on a branch doesn't change that. The verifier agent also drives a local `next start`, so Vercel Preview protection doesn't block it.

## Files to touch
| Path | New/Modified/Removed | Why |
|---|---|---|
| `app/**`, `components/**`, `memory/**`, `tailwind.config.ts`, `postcss.config.mjs`, `next.config.mjs`, root `*.html` | Removed | Replaced by the new structure (CLAUDE.md) |
| `.claude/`, `design/`, `docs/`, `messages/`, `src/app/globals.css`, `.env.example`, `.mcp.json`, `CLAUDE.md` | New (tracked) / Modified | The kit; first commit |
| `package.json`, `package-lock.json`, `tsconfig.json` | Modified | New stack, clean lockfile, `@/*` → `./src/*` |
| `eslint.config.mjs`, `next.config.ts`, `AGENTS.md` | New | From the reference scaffold, edited as in Approach §3 |
| `.gitignore` | Modified | Merge (Approach §2) |
| `.github/workflows/ci.yml` | New | AC6 |
| `vitest.config.ts`, `playwright.config.ts` | New | Test runners |
| `src/global.d.ts`, `src/proxy.ts` | New | Typed messages; i18n + nonce CSP |
| `src/i18n/{routing,request,navigation}.ts` | New | next-intl |
| `src/lib/{env.schema,env,security-headers,site}.ts` | New | Env, headers + both CSPs, routes |
| `src/app/[locale]/layout.tsx` | New | Root layout + shell |
| `src/app/[locale]/{page,teachers/page,curriculum/page,how-it-works/page,faq/page,contact/page}.tsx` | New | Placeholders |
| `src/app/[locale]/parent-hub/page.tsx` | New | Port of `app/parent-hub/page.tsx` (AC24) |
| `src/components/layout/{Header,MobileMenu,LanguageSwitcher,Footer,MobileCtaBar,SkipLink}.tsx` | New | Shell |
| `src/lib/*.test.ts`, `src/i18n/messages.test.ts`, `src/i18n/types.check.ts` | New | Unit tests, AC22, AC23 |
| `e2e/{routing,layout,security,a11y}.spec.ts` | New | e2e |
| `messages/ja.json`, `messages/en.json` | Modified | Drop `.dc.html` hrefs; `footer.links[].key` |
| `docs/decisions/0001-nonce-csp-dynamic-rendering.md` | New | ADR |
| `public/**`, `data/teachers.ts`, `plans/**`, `src/app/globals.css` | Unchanged | Kept (AC1) |

## Dependencies
Checked on npm by the planner, 2026-12-10. Implementor: re-check for newer patches at install time.
| Package | Version | Last release | Why |
|---|---|---|---|
| next / eslint-config-next | 16.5.1 | 2026-12-07 | Stack. Bump to the 2026-12-15 security release when it ships |
| react / react-dom | 19.3.1 | 2026-10-14 | Stack |
| next-intl | 4.17.1 | 2026-12-08 | i18n (DECISIONS.md); peer `next ^16` |
| tailwindcss / @tailwindcss/turbopack | 4.3.5 | 2026-11-06 / 2026-12-09 | Stack (replaces Tailwind 3 + PostCSS) |
| zod | 4.6.7 | 2026-10-12 | Env now, form in Phase 5 |
| server-only | 0.0.1 | 2022 (stable marker pkg by React team) | Guards `env.ts` |
| lucide-react | existing (^1.14) | — | **Already in the repo.** Kept only for the Parent Hub's 4 icons. Check its React 19 peer range (AC3) |
| vitest | 5.1.2 | 2026-11-25 | `npm test`; needs Node ≥22.12 (CLAUDE.md now says so) |
| @playwright/test | 1.65.2 | 2026-12-01 | e2e |
| @axe-core/playwright | 4.14.1 | 2026-11-24 | a11y |
| typescript | ^5 | — | Scaffold default; keep 5.x |

Removed: `resend` (back in Phase 5), `autoprefixer`, `postcss`, `tailwindcss@3`, `@types/*@18/20` (replaced by the scaffold's versions).

## Risks
- **Security:**
  - If the nonce isn't forwarded through next-intl's response, scripts render without it. Report-Only would hide that, so AC28 checks it.
  - Report-Only alone would weaken today's enforced CSP. The baseline enforcing policy (AC27) keeps parity with `main`. Comparison with the old `next.config.mjs`:
    - Kept: every directive.
    - Stronger: HSTS 2y instead of 1y, `usb=()`, COOP, no `X-Powered-By`.
    - Narrower: the baseline isn't set on files that match the proxy's dot-exclusion, which only applies to the Report-Only policy. `next.config` headers still cover all paths.
  - **Phase 5** must add `https://challenges.cloudflare.com` to the baseline as well (`script-src`, `connect-src`, `frame-src`), or Turnstile will be blocked before Phase 9.
  - The env error must never echo values (AC4). CI gets read-only permissions and SHA-pinned actions.
- **Data:** no storage. Merge risk: the kit files, `public/images/` and `data/teachers.ts` must survive. AC1 and AC2 check this with git.
- **Other:**
  - **Live site:** nothing here touches `main`. Merging `redesign` to `main` before Phase 5 would take the contact form off production. That merge happens only at Phase 9.
  - Vercel Production env still has the old var names (`CONTACT_EMAIL`, `RESEND_FROM`); `.env.example` uses `CONTACT_TO_EMAIL`/`CONTACT_FROM_EMAIL`. Phase 5/9 must reconcile them.
  - Every page renders dynamically, so there is no CDN HTML cache. This is accepted in SECURITY.md §5.
  - Parent Hub inherits the new shell, so parents see the school-facing trial CTAs and mobile bar. That's acceptable for a minimal port; the old page also used the marketing nav.
  - Breakpoint off-by-one: the design collapses at `max-width:1120px`, while `nav:` means ≥1120 expanded. The ACs test 1100 and 1440.
  - Tailwind v4 auto-scans every non-ignored file, including `design/*.dc.html`, `docs/` and `plans/`. If the built CSS picks up stray utilities, add `@source not` lines for those folders to `globals.css`.
  - `next typegen` must run before `tsc` on a clean checkout (the `typecheck` script does this).

## Open questions
- **Resolved (planner's questions):**
  - The code lives in `hoshida-dispatch-v3`, on branches with PRs into `redesign`.
  - The old `/teachers` is a teacher showcase, not recruitment, so the slug stays `/teachers`.
  - CLAUDE.md already says Node ≥22.12.
  - Vercel Pro is under "Needs Matthew"; it doesn't block this PR.
- **Confirm the defaults:**
  - Nonce CSP with all pages dynamic, plus the old CSP kept as an enforced baseline until Phase 9.
  - No Accept-Language or cookie locale detection: `/` is always Japanese (AC12).
- **How do parents reach the Parent Hub?** The old nav and footer linked to it; the new design has no slot. Default for this PR: no link, direct URL only. Say if you want a footer link (a new message key in both languages).
- ~~**Phone number**~~ Resolved: Matthew confirmed 070-1877-7490.

## Deviations
- **Vercel Preview URL fallback:** the first preview build failed because `NEXT_PUBLIC_SITE_URL` wasn't set for Preview (AC4 working as designed). `parseEnv` now falls back to `https://$VERCEL_BRANCH_URL` when `VERCEL_ENV=preview` and the var is unset. Production and local builds still fail without it.
- **After approval (865960c):** Matthew confirmed 070-1877-7490 and 念法幼稚園 / Nenpo Kindergarten. AC20's e2e now asserts `tel:07018777490`; the placeholder fallback is covered only by `src/lib/site.test.ts`.
- **Review follow-ups:** the language switcher sends `/parent-hub` to `/en` (ja-only route) instead of a 404; Playwright's webServer skips the second build in CI; `.github/dependabot.yml` added (npm + actions, weekly, into `redesign`); a test checks every nav/footer key maps to a route; the 3 action SHAs were confirmed against their tags with `git ls-remote`.
- **`NavLinks.tsx` added** (`'use client'`). The desktop nav needs the current pathname for `aria-current` (AC14), which a Server Component cannot read. Header stays a Server Component.
- **`Messages` type is `typeof ja` with arrays collapsed to `never`** (`src/global.d.ts`, AC23). With plain `typeof ja`, next-intl's key type widens to `string` (it recurses into array members), so `t('header.doesNotExist')` compiled and the `@ts-expect-error` was unused. Arrays are read with `t.raw()` and cast to `LinkItem[]` (`src/lib/site.ts`), as CLAUDE.md already says.
- **Language switcher uses `getPathname` + `next/link`, not `<Link locale>`.** next-intl forces a `/ja` prefix when `locale` is passed, which then redirects (AC13/AC10: no `/ja` ever shows).
- **`connection()` in the root layout** to make every page dynamic (the plan said "every page is dynamic" without naming the mechanism).
- **`preload: false` on the Zen Maru Gothic font.** With the default, Next emitted ~90 `<link rel=preload>` tags and a huge `Link` header for the Japanese slices.
- **Mobile menu panel is absolutely positioned under the header** (overlays the page) instead of pushing content down as in the design, so the Server Component Header can hold the button and the client MobileMenu can own button and panel together.
- **Parent Hub `<em>Hub</em>` uses `text-red`, not `text-coral`.** Coral on cream is about 2.2:1 and fails axe (AC24 requires no serious violations). The decorative bars still map `terra` to `coral`.
- **Extra tests beyond the plan's list:** `src/lib/ci-workflow.test.ts` (AC6), `src/lib/legacy-tokens.test.ts` (the AC24 grep), `e2e/parent-hub.spec.ts`, `e2e/helpers.ts`. Unit tests were written red-first. The e2e specs were written after the shell worked (they could not fail first for lack of the page), then run green.
- **`vitest.config.mts`** instead of `.ts` (a `.ts` config in a CommonJS package makes Vite warn).
- **Playwright config honours `PLAYWRIGHT_CHROME_PATH`.** `cdn.playwright.dev` is blocked in the implementor sandbox, so the suite was run against the installed Google Chrome 158. CI installs Playwright's Chromium as AC6 says.
- **`.env.local` (git-ignored) with `NEXT_PUBLIC_SITE_URL=http://localhost:3000`** is needed locally: `next typegen` and `next build` load `next.config.ts`, which validates env (AC4), so `npm run typecheck` fails without it.
- **AC1's `git diff --stat origin/main` was run against local `main`** (no `origin` remote in the sandbox); empty.
- **AC3 "no peer-dependency errors":** `npm ci` prints `ERESOLVE overriding peer dependency` *warnings* (eslint 10 vs `eslint-plugin-react@7.37`'s peer `^9.7`, pulled in by `eslint-config-next@16.5.1`). Exit code 0, no errors; the reference scaffold has the same warnings. Not fixable without leaving the scaffold's `eslint@^10`.
- **AC6 was verified by test and review only**: the workflow has not run on GitHub yet (no push from the sandbox).
