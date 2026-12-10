---
description: Review the site against docs/SECURITY.md and report gaps
---

Do a security review of this project against `docs/SECURITY.md`. Report — don't change code unless I confirm.

Check and report pass / fail / not applicable for each:

1. **Contact Server Action** (`src/app/actions/contact.ts` and its helpers):
   - Order of checks is rate limit → Turnstile → honeypot/min time → zod → send. Nothing reaches Resend before all pass.
   - Upstash limits exist for IP, normalised email and global, with the values in SECURITY.md §3; global fails closed.
   - Turnstile is verified server-side with secret, IP, idempotency key; `hostname` and `action` are checked.
   - zod: every field has a max length; single-line fields reject `\r`/`\n`; `type` is an enum; `agree` must be true.
   - Resend: `from`/`to` from env; user email only in `replyTo` / auto-reply `to`; no raw user input in HTML; idempotency key set.
   - Errors returned to the client are generic codes; logs contain no message bodies, emails or phone numbers.
   - `bodySizeLimit` set; no `allowedOrigins`.
2. **Secrets**: all read via `lib/env.ts` with `server-only`; no secret has a `NEXT_PUBLIC_` prefix; `.env*` ignored except `.env.example`. Build the app and search `.next/static` for `re_`, `UPSTASH`, `TURNSTILE_SECRET`, `FORM_SIGNING`.
3. **Headers / CSP** (`src/proxy.ts`, `next.config.ts`): every header in SECURITY.md §5 present; CSP is nonce-based, no `unsafe-eval` in production, `frame-ancestors 'none'`, `object-src 'none'`; `poweredByHeader: false`.
4. **Other**: no user-controlled redirects; `images.remotePatterns` empty; `security.txt` present; no `dangerouslySetInnerHTML` with user data.
5. **Dependencies**: run `npm audit --audit-level=high`; list any package that is unmaintained or has install scripts.
6. **Tests**: e2e tests cover success, invalid input, honeypot, Turnstile failure and rate-limited paths.

Finish with a prioritised list of fixes (critical → low) and anything that must be done in a dashboard (Vercel WAF rule, Deployment Protection, DNS records, 2FA) rather than in code.
