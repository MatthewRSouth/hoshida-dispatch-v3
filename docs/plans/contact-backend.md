# Phase 5: Contact form backend

Status: built on the recommended defaults (decision card posted 2026-12-11). Base: PR 14 branch (Contact UI), rebased onto `redesign` once 14 merges.

## Goal
The Contact form really sends: staff get an email, the visitor gets an auto-reply in their language,
behind every control in docs/SECURITY.md §3–4, in the PLAN.md order.

## Non-goals
Brochure PDF itself (Phase 7, auto-reply links `BROCHURE_URL` only when set). Real copy for the
`[2] business days` placeholders (Phase 7). Vercel Firewall rule (Matthew sets it in the dashboard, steps in the PR).

## Design
- `src/lib/contact-schema.ts`: one zod schema (type enum, lengths from SECURITY §4, no CR/LF in single-line
  fields, control characters stripped, `agree` must be true). Client uses it for hints, server for truth.
- `src/lib/contact-pipeline.ts`: pure `submitContact(input, deps)` running the checks in order:
  rate limit → Turnstile → honeypot + min fill time (signed HMAC timestamp, < 3 s) → zod → send.
  Returns `{ ok: true } | { ok: false, code, fieldErrors? }`. Deps (limiter, verifier, mailer, clock, logger)
  are injected, so every branch is unit-tested without network.
- `src/lib/contact-providers.ts` (server-only): real deps. Upstash sliding windows (IP 5/10 min + 20/day,
  email 3/h, global 200/day; global fails closed, IP/email fail open with a loud log). Turnstile Siteverify
  via `fetch` (secret, IP, idempotency key; checks success, hostname, action=`contact`). Resend: staff mail
  (`replyTo` = visitor) + locale-matched auto-reply, fixed from/to from env, idempotency keys.
- Emails: **plain text** built from escaped templates (no HTML, no React Email dependency). Subject = fixed
  text + truncated school name. Auto-reply wording drafted EN/JA in `messages/*.json`, marked for proofreading.
- `src/app/[locale]/contact/actions.ts`: the Server Action; reads IP from `x-forwarded-for` first hop,
  makes a request ID, logs without bodies/emails/phones (email hash only).
- Turnstile widget: a small hand-written client component that loads Cloudflare's script (CSP already allows
  it), `action="contact"`, resets after each submit. **No npm wrapper.**
- ContactForm: `useActionState`, inline field errors (EN/JA), disabled + loading submit, focus to the thanks
  panel, friendly error with the phone number for rate-limited/failed sends. Bots (honeypot / too fast) get a
  fake success. `TODO(Phase 5)` removed.
- `next.config.ts`: `experimental.serverActions.bodySizeLimit = '100kb'`, no `allowedOrigins`.
- Missing config: if Resend/Upstash/Turnstile env vars are not set, the action returns `not_configured`
  (friendly "please call us" error), never a fake success.
- Test seam: `CONTACT_FAKE_PROVIDERS=1` swaps in an in-memory limiter, a fake verifier (token `pass`/`fail`)
  and a logging mailer. Refused (throws) when `VERCEL_ENV=production`. Used only by e2e.

## New dependencies (checked 2026-12-11)
`resend` 6.43.2, `@upstash/ratelimit` 2.2.4, `@upstash/redis` 1.41.1, all published this week.

## Tests
- Unit (vitest): schema limits and header-injection, signed timestamp, each pipeline branch (rate limited,
  global fail-closed, IP fail-open, Turnstile fail, honeypot, too fast, invalid, send fail, success), email
  templates escape input and never put the visitor in from/to of the staff mail.
- e2e (fake providers): success, inline errors in both languages, honeypot, Turnstile failure, rate limit
  on the 6th quick submit, no secrets in `.next/static`.

## What Matthew sets up (never pasted into chat)
Vercel env vars: `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`, `UPSTASH_REDIS_REST_URL/TOKEN`,
`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `FORM_SIGNING_SECRET` (Preview: Turnstile test keys,
separate Upstash DB). Resend: verify the sending domain. Vercel Firewall: the POST /contact rule in Log mode.

## Deviations (found while building)
- **Limit order:** the per-IP limit runs first, before any other work. The per-address and global limits
  run after zod, right before sending: they need a valid address, and counting junk posts against the
  global cap (which fails closed) would let a bot lock the form for everyone.
- **Error codes:** the browser sees `invalid`, `verification_failed` or `unavailable` only. Rate limited,
  not configured and send failed all show the same "try again later or call" message (no hints for bots).
- **Auto-reply** repeats only the visitor's name and the inquiry type, never their message, so the form
  can't mail chosen text to a stranger. Its reply-to is the staff inbox.
- **Rate-limit keys** in Upstash are HMACs of the IP / address (FORM_SIGNING_SECRET), never raw values.
- **Turnstile test secrets** skip the hostname/action checks (Cloudflare answers them with fixed values)
  and are refused on Vercel production.
- **Baseline CSP** (the enforced one until Phase 9) now allows challenges.cloudflare.com for script,
  connect and frame, like the strict policy already did; otherwise the widget could not load.
- Client-side hints are HTML `required` / `maxLength` from the shared limits, not zod in the browser
  (keeps zod out of the client bundle); the server's zod check is the truth and its errors show inline.
