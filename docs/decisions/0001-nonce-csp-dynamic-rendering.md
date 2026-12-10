# ADR-0001: Nonce CSP, dynamic rendering, no locale detection

**Status:** Accepted
**Date:** 2026-12-10

## Context
`docs/SECURITY.md` §5 asks for a strict, nonce-based Content-Security-Policy. A nonce must be unique per request, so Next.js can only add it to pages that render per request. The live site (`main`) enforces a looser policy (`'unsafe-inline'`) today, and the redesign must not enforce less than that. The visitor-facing default must also stay predictable: `/` is Japanese.

## Decision
- **Dynamic rendering for every page.** `src/proxy.ts` generates a 128-bit nonce per request and forwards it in the *request* `Content-Security-Policy` header, where Next reads it. `src/app/[locale]/layout.tsx` calls `connection()` so no page is prerendered without it. Cache Components and partial prefetching stay off (incompatible with nonces). `setRequestLocale` is not used: nothing is static.
- **Report-Only first, baseline enforced.** The strict policy is sent as `Content-Security-Policy-Report-Only`. An enforcing baseline equal to the old site's policy is set statically in `next.config.ts`, so nothing enforced today is lost. `CSP_MODE` in `src/lib/security-headers.ts` is the one switch Phase 9 flips: the strict policy then becomes the enforcing header (with `upgrade-insecure-requests`) and the baseline is dropped.
- **No locale detection.** `localeDetection: false` and `localeCookie: false`: `/` is always Japanese, `/en` is English, and a switch is a plain link. No `Accept-Language` redirects, no cookie.
- **Language switcher** is built with `getPathname` + `next/link`. next-intl's `<Link locale>` forces a `/ja` prefix for the default locale, which would redirect.
- **Typed messages:** `Messages` in `src/global.d.ts` is `typeof ja` with arrays collapsed to `never`. next-intl's key type recurses into array members and widens every key to `string`, so `t('header.doesNotExist')` would compile. Arrays are read with `t.raw(key)` and cast to a local interface.
- **Parent Hub** (`/parent-hub`) is ja-only (`notFound()` for `/en`). Its English text stays inline in `page.tsx`: a documented exception to the "no hardcoded text" rule, because the content is out of the redesign's scope.

## Options considered
| Option | Pros | Cons |
|---|---|---|
| Nonce CSP + dynamic pages + baseline (chosen) | Strict policy without `'unsafe-inline'` scripts; no regression from today | No CDN HTML cache; a second policy to maintain until Phase 9 |
| CSP without nonces + Next's experimental SRI | Pages stay static | Experimental; weaker (allowlist-based) |
| Report-Only only | One policy | Enforces less than the live site |

## Consequences
- Every HTML response is rendered per request (`Cache-Control: private, no-cache`). Accepted for a small site (SECURITY.md §5).
- Phase 5 must add `https://challenges.cloudflare.com` to the baseline (`script-src`, `connect-src`, `frame-src`) or Turnstile is blocked before Phase 9.
- Phase 9 flips `CSP_MODE` to `'enforce'`; the Vitest suite already covers that branch.
- Adding a language later means a new locale in `routing.ts` and a new message file; the switcher renders every locale.
