# Verify: foundation (branch feat/foundation, 865960c)

Production build (`NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build && npm run start`), Google Chrome via Playwright scripts in /tmp/verify (not in repo), curl for headers. Screenshots in `docs/plans/artifacts/foundation/`.
Repo suites: `npm test` 26 passed (6 files); `npm run test:e2e` 54 passed; lint (0 warnings), typecheck, build exit 0; `npm audit --audit-level=high` 0 vulnerabilities.

| AC | Result | Evidence |
|---|---|---|
| AC1 | PASS | `git ls-files` for app/components/memory/old configs/root html: empty. `git diff --stat main -- public data plans`: empty (no `origin/main` diff run; local main used, remote-tracking origin/main also exists). |
| AC2 | PASS | All kit paths tracked; `.env.local` and `.claude/settings.local.json` ignored (exit 0); `.env.example` not ignored. |
| AC3 | PASS (partial method) | lint, typecheck, test, build exit 0. I did not re-run `npm ci` (would wipe node_modules), so the "no peer errors" part is unchecked; implementor reports ERESOLVE warnings only. |
| AC4 | PASS | Build with var unset and with `notaurl`: exit 1, output names NEXT_PUBLIC_SITE_URL, value `notaurl` not printed. Vitest env tests pass. |
| AC5 | PASS | `npm audit --audit-level=high` exit 0. |
| AC6 | PASS (file only) | ci.yml has pull_request + push main/redesign, steps in the required order, read-only permissions, 3 `uses:` all 40-char SHAs, node 22 (engines >=22.12). Has NOT run on GitHub. |
| AC7 | PASS | body bg rgb(255,248,231), color rgb(35,38,74), font-family starts "Zen Maru Gothic"; CTA bg rgb(255,122,89), shadow includes `0px 4px 0px`; no fonts.googleapis/gstatic requests. AC7.png |
| AC8 | PASS | No X-Powered-By on /, /en, /parent-hub. |
| AC9 | PASS | lang=ja + 講師と安心; lang=en + "Teachers & safety". |
| AC10 | PASS | /ja -> / and /ja/teachers -> /teachers (307). |
| AC11 | PASS | 12 URLs: 200, 1 h1, 1 `<main id="main">`, titles in locale; both unknown paths 404. |
| AC12 | PASS | Accept-Language en-US on /: 200, lang=ja, no redirect, no Set-Cookie. |
| AC13 | PASS | /teachers -> /en/teachers lang=en; /en/faq -> /faq; /contact?type=trial -> /en/contact?type=trial. `<a hreflang>`, active aria-current=true, bg rgb(31,107,209). AC13-a/b.png |
| AC14 | PASS | /curriculum: only カリキュラム aria-current=page, bg rgb(255,226,122); / none; /en hrefs prefixed. AC14.png |
| AC15 | PASS | 4 links offsetTop all 17; CTA visible; menu button and mobile bar hidden. AC15.png |
| AC16 | PASS | 1100 and 375, ja and en: nav/CTA/brand-sub hidden; menu button 46x46; bar visible, position fixed, bottom gap 0. AC16-*.png |
| AC17 | PASS | Tab x5 reaches button; outline 3px solid; Enter -> expanded true, #mobile-menu with トップ + 4 links + CTA (335px wide of 375); Esc -> false, aria-controls removed, focus on button; link click navigates and closes; resize to 1200 closes. AC17-focus/open.png |
| AC18 | PASS | Header, menu, footer, bar CTAs all `/contact?type=trial` (`/en/...` in en). |
| AC19 | PASS | about text, 6 locale-aware sitemap links, dl with 5 rows (brackets verbatim; phone row shows real number), © line. AC19.png |
| AC20 | PASS | Mobile bar call link `tel:07018777490` (current expectation). Placeholder fallback is unit-tested (site.test.ts), not browser-checked. |
| AC21 | PASS | First Tab focuses visible skip link "本文へ移動" at (12,8); Enter -> focus on `main#main`. AC21.png |
| AC22 | PASS | Messages parity vitest passes (in the 26). |
| AC23 | PASS | types.check.ts has `@ts-expect-error`; typecheck exit 0. |
| AC24 | PASS | 200, robots noindex,nofollow, title correct, one h1; text matches old page source (strings compared with `git show main:app/parent-hub/page.tsx`); wrapper `<div lang="en">`; grid 1 col at 375, 2 at 1440; /en/parent-hub 404; axe 0 serious/critical at both widths; legacy-token grep empty. AC24-*.png |
| AC25 | PASS | /schools 301 -> /how-it-works; robots.txt 200 with Disallow: /parent-hub. |
| AC26 | PASS | Six headers exact on /, /en/faq, /parent-hub and a static CSS chunk. |
| AC27 | PASS | Enforcing header equals old baseline (no upgrade-insecure-requests since site URL is http); Report-Only has SECURITY.md strict policy; nonces differ per request, 16 bytes base64. Builder unit tests pass. |
| AC28 | PASS | /, /en/teachers, /parent-hub: every script (10/10/11) has the Report-Only nonce. |
| AC29 | PASS | 13 URLs + menu + language switch: no CSP console messages. |
| AC30 | PASS | axe: no serious/critical on / and /en at 1440, and 375 with menu open (only moderate `region` on the open-menu state). |

**Overall: PASS** (AC3 `npm ci` re-run and AC6 on-GitHub execution not performed here).

## Console / network
- One console error on first load of `/`: "Failed to load resource 404". Did not reproduce in a second pass; most likely `/favicon.ico` (404 confirmed by curl; no favicon in the app or on main apart from a PNG in public/images). Not covered by an AC.
- `_rsc` prefetch requests show ERR_ABORTED when navigating quickly (normal Next behaviour). No other failures, no font-host requests.

## Design comparison (design/Header.dc.html, Footer.dc.html vs app, 1440 and 375, ja and en)
design/support.js is missing, so the .dc.html files render as raw `{{holes}}`. I rendered them with a small template expander (/tmp/verify/design.mjs) using each file's own script data and Main.dc.html's shared CSS, with the app's Zen Maru font-face rules injected for CJK. Latin glyphs in the design renders fell back to Arial, so letterforms and text widths are not a fair comparison; colours, borders, shadows and layout are.
Matches: colours, dashed 3px sun border, coral logo disc, lang pill (blue active), coral CTA with hard navy shadow, nav pill sizing, footer navy ground, column layout, border-top rule and © line, 375 header (logo, lang pill, 46px menu button, brand-sub hidden).
Differences:
1. Header inner width: the design uses content-box (max-width 1240 + 40px padding), so brand starts at x=100 at 1440; app uses border-box so it starts at x=120. Same at right edge (CTA ends 1340 vs 1320 effective). Likely app is closer to intent.
2. Footer links: underlined in the design (no reset), not underlined in the app.
3. Footer phone row shows 070-1877-7490 in the app vs `[06-XXXX-XXXX]` in the design (intentional, confirmed number).
4. Header 375 is ~1px taller in the app (73 vs 72); element screenshots clip the dashed border differently. Negligible.
5. Mobile menu overlays content in the app (documented deviation); the design pushes content down.
6. Design's responsive CSS lives only in Main.dc.html's helmet, not in Header/Footer, so those files alone do not collapse at 375.

## Not covered by an AC
- No favicon (see above). Switching language from the open mobile menu was exercised for CSP only.
