# SEO, metadata, redirects (Phase 6)

**Status:** Implemented on the defaults (decision card pending Matthew's answer)
**Slug:** seo
**Date:** 2026-12-11

## Goal
Make every public page share well and get indexed correctly in both languages: Open Graph and Twitter tags, a branded share image, a sitemap with hreflang, `robots.ts`, JSON-LD on Home, `security.txt`, and the old-URL redirects (docs/PLAN.md Phase 6, docs/SECURITY.md Phase 6 checks).

## Already done (earlier phases)
- Title, description, canonical and `alternates.languages` (ja, en, x-default) on the six pages (`localeAlternates()` in `src/lib/metadata.ts`); `metadataBase` in the `[locale]` layout.
- `/schools` → `/how-it-works` (301) in `next.config.ts`.
- `noindex` on Parent Hub and Kitchen sink.

## Defaults (decision card; change any)
1. **Share image:** one generated image per locale (`src/app/[locale]/og-image/route.tsx`, `next/og`, 1200×630) in Sunny Pop colours: cream background, sun and coral shapes, the wordmark and the Home tagline. Zen Maru Gothic is fetched from Google Fonts at build time, subset to the text drawn. Same image on every page (no per-page images).
2. **JSON-LD on Home:** `EducationalOrganization` with confirmed facts only: name (Hoshida Dispatch / 星田ディスパッチ), url, telephone 070-1877-7490, email, address locality 交野市, 大阪府, JP (CLAUDE.md: "based in Katano, Osaka"), `parentOrganization` Hoshida International School, description. **Left out until real facts exist:** street address, postal code, opening hours, service area, founding date, reviews/ratings, logo (no logo file yet), `sameAs` social links. No FAQPage JSON-LD (FAQ answers still have `[placeholders]`).
3. **Redirects:** keep `/schools` → `/how-it-works`. The old site's other URLs (`/`, `/teachers`, `/parent-hub`) exist on the new site, so nothing else redirects. Old `/teachers` was about Hoshida's teachers for schools, not recruitment, so the slug stays.
4. **Vercel Analytics:** not added (new dependency + CSP change). Easy to add later.
5. **security.txt:** `Contact: mailto:contact@hoshidadispatch.com`, `Expires` one year out, `Preferred-Languages: ja, en`, `Canonical` on the production domain.
6. **robots:** `public/robots.txt` replaced by `src/app/robots.ts`: allow all, disallow `/parent-hub`, `/kitchen-sink`, `/en/kitchen-sink`, `/api/`, and point at the sitemap. Preview deployments are already `noindex` (Vercel adds `X-Robots-Tag` on non-production domains, and they sit behind Deployment Protection).

## Acceptance criteria
- [x] **AC1:** every page in `routes` (both locales) has `og:title`, `og:description`, `og:url` (= canonical), `og:site_name`, `og:locale` (`ja_JP` / `en_US`) with `og:locale:alternate`, `og:type=website`, `og:image` (absolute, 1200×630) and `twitter:card=summary_large_image`. One helper `pageMetadata()` in `src/lib/metadata.ts`, unit-tested; pages call it.
- [x] **AC2:** `GET /og-image` (ja) and `/en/og-image` → 200 `image/png`.
- [x] **AC3:** `GET /sitemap.xml` lists 12 URLs (6 routes × 2 locales), absolute on `NEXT_PUBLIC_SITE_URL`, each with `xhtml:link` alternates ja, en, x-default; no `kitchen-sink`, no `parent-hub`. Built from `routes`, unit-tested.
- [x] **AC4:** `GET /robots.txt` has the rules in default 6 and `Sitemap: <site>/sitemap.xml`.
- [x] **AC5:** Home (both locales) has exactly one `application/ld+json` script that parses, `@type` EducationalOrganization, with only the fields in default 2; `<` is escaped. Built by a pure, tested function.
- [x] **AC6:** `GET /.well-known/security.txt` → 200 text with Contact, Expires (future), Preferred-Languages, Canonical.
- [x] **AC7:** `GET /schools` → 301 to `/how-it-works` (existing; e2e added).
- [x] **AC8:** typecheck, lint, unit tests, build pass; e2e `e2e/seo.spec.ts` passes with the existing suites.

## Files
- `src/lib/metadata.ts` (+ test): `pageMetadata()`; `src/lib/structured-data.ts` (+ test); `src/lib/sitemap.ts` logic in `src/app/sitemap.ts` via a tested helper.
- `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/[locale]/og-image/route.tsx`, `src/lib/og-theme.ts` (+ test).
- Six pages' `generateMetadata` call `pageMetadata()`; Home renders the JSON-LD.
- `messages/*.json`: `meta.siteName`, `meta.ogAlt` (parity test).
- `public/.well-known/security.txt`; delete `public/robots.txt`.
- `e2e/seo.spec.ts`.

## Placeholders for Matthew (not invented)
Street address and postal code, opening hours, service area, founding year, logo file, social profile URLs, and a real review/quote. Each can be added to the JSON-LD once it is in `docs/CONTENT-TODO.md`.

## Risks
- Google Fonts fetch at build: the build already needs it for `next/font`; if the fetch fails the image falls back to Latin text only.
- `og-image` path under `[locale]`: proxy.ts rewrites `/og-image` to `/ja/og-image` (no dot in the path), which is what we want.

## Deviations
- **Share image is a route handler (`[locale]/og-image/route.tsx`), not `opengraph-image.tsx`.** The file convention only reached Home: each sub-page's own `openGraph` replaced the inherited image, and its URL was `/ja/opengraph-image/...` (a redirecting path). `pageMetadata()` now names the image explicitly (`/og-image`, `/en/og-image`, 1200×630, alt from `meta.ogAlt`). Built statically per locale (`force-static`), so the Google Fonts fetch happens at build time.
- The image reads `messages/*.json` directly: next-intl's request config needs root params, which aren't available while a route's static params are collected.
- Colours for the image live in `src/lib/og-theme.ts` (next/og can't read CSS variables), with a test that they equal the `globals.css` tokens.
- The JSON-LD `<script>` carries the CSP nonce (read from `x-nonce`), so `security.spec` AC28 ("every script tag carries the nonce") still holds.
- `telephone` in the JSON-LD is left out automatically if the number is ever a `[placeholder]`.
- `/schools` redirect was already tested in `e2e/routing.spec.ts` (AC25), so `seo.spec.ts` doesn't repeat it. `routing.spec` AC25 robots check still passes with `robots.ts`.
- New messages: `meta.{siteName, orgName, orgAlternateName, parentOrgName, addressLocality, addressRegion, ogAlt, ogTagline, ogSub}` (both files). `publicEmail` constant in `src/lib/site.ts` (the address was public on the old site's footer).
