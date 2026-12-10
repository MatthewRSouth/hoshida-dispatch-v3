# Security plan — Hoshida Dispatch site

Checked December 2026. The site is a mostly static marketing site with **one write path: the contact form** (a Server Action that sends email). Almost all risk sits there, in the accounts that control the site (GitHub, Vercel, DNS, Resend), and in dependencies. The plan protects those three in layers.

```
Visitor ─▶ Vercel edge (DDoS, WAF rule: rate limit POSTs to /contact)
        ─▶ proxy.ts (security headers + CSP nonce + locale routing)
        ─▶ Page (static content, no secrets)
        ─▶ Contact Server Action
              1. origin check (Next.js built-in) + body size limit
              2. rate limit (Upstash: per IP, per email, global daily cap)
              3. Turnstile token verified server-side
              4. honeypot + minimum fill time
              5. zod validation + sanitising
              6. Resend send (fixed from/to, user email only in reply-to)
              7. generic result to client; details only in server logs
```

---

## 1. Accounts and access (do first — Phase 0)

| Item | Action |
|---|---|
| 2FA everywhere | GitHub, Vercel, Resend, Upstash, Cloudflare (Turnstile), domain registrar, the inquiry inbox. Use a passkey or authenticator app, not SMS. Store recovery codes offline. |
| Least privilege | Only people who need it get access. Remove ex-staff the same day. Use separate Vercel/GitHub accounts per person, never shared logins. |
| GitHub repo | Private. Protect `main`: PR required, status checks (build, lint, typecheck, e2e, audit) must pass, no force-push. Turn on **secret scanning + push protection** and **Dependabot alerts + security updates**. |
| Vercel plan | Vercel's Hobby plan is for non-commercial use; a business site should be on **Pro**. Pro also raises firewall limits. |
| Domain registrar | Registrar lock on, auto-renew on, contact email is a shared company inbox (not a personal one). |

## 2. Secrets and configuration

- All secrets live in Vercel Environment Variables (encrypted, "Sensitive" type) and local `.env.local` (git-ignored). Only `.env.example` is committed, with empty values.
- **Separate keys for Preview and Production.** Preview uses a Resend key that can only send to your own test address, and a separate Upstash database.
- Never prefix a secret with `NEXT_PUBLIC_` (that ships it to the browser). Only `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` are public.
- Any module that reads secrets starts with `import 'server-only'` so it can never be bundled for the client.
- Validate env vars at startup with zod (`lib/env.ts`) and fail the build if a required one is missing.
- Rotate keys immediately if one is ever pasted somewhere public, committed, or a person with access leaves.

## 3. Rate limiting and abuse protection (contact form)

Two independent layers, so one misconfiguration doesn't leave the form open.

### Layer A — Vercel Firewall (edge, before any code runs)
- Vercel WAF rate limiting is available on all plans, but Hobby gets only **one** rate-limit rule (within 3 custom rules); Pro raises both limits. Hobby and Pro count requests in fixed 60-second windows.
- Rule: `Method = POST` **and** `Path` matches `/contact` or `/en/contact` → limit **10 requests / 60 s per IP** → action **Deny (429)** (or Challenge). Start in **Log** mode for a week, then switch to Deny.
- Keep **Attack Challenge Mode** in mind as the emergency switch if the site is ever flooded.

### Layer B — Application (inside the Server Action), `@upstash/ratelimit` + `@upstash/redis`
- Upstash Ratelimit is HTTP-based, so it works in serverless functions; latest is 2.0.x and maintained by Upstash.
- Limits (sliding window), checked **before** any other work:

| Key | Limit | Why |
|---|---|---|
| IP (`x-forwarded-for` first hop, from Vercel) | 5 / 10 min, 20 / day | Stops one source hammering the form |
| Normalised email (lower-cased, trimmed) | 3 / hour | Stops someone using the form to spam a victim's inbox via the auto-reply |
| Global | 200 / day | Caps total emails so an attack can't burn the Resend quota or get the domain flagged |

- When limited: return a generic "please try again later or call [phone]" message (no counts, no retry timers that help attackers), log the event.
- **Fail closed for the global cap, fail open for IP/email** if Upstash is unreachable: log loudly and still apply Turnstile + honeypot, so an Upstash outage doesn't break real inquiries.

### Bot protection
- **Cloudflare Turnstile** (free, privacy-friendly, mostly invisible). Server-side validation through the Siteverify API is mandatory; the widget alone does not protect the form.
  - Verify in the Server Action with the secret key, the visitor IP, and an idempotency key; reject if `success` is false, `hostname` isn't ours, or `action` isn't `contact`.
  - Tokens are single-use and expire after 300 s — reset the widget after each submit.
  - Use Cloudflare's test keys in development and Preview.
- **Honeypot**: a visually hidden `website` field (`aria-hidden`, `tabIndex=-1`, `autocomplete="off"`). Any value → pretend success, send nothing, log.
- **Minimum fill time**: a signed timestamp issued at render; submissions under ~3 s are treated like the honeypot.

## 4. Contact Server Action hardening

- **Origin check**: Next.js Server Actions compare `Origin` with `Host` and reject cross-site posts. Don't widen this with `serverActions.allowedOrigins` unless a real proxy needs it.
- **Body size**: set `experimental.serverActions.bodySizeLimit` to `'100kb'` (default 1 MB is far more than a text form needs).
- **Validation (zod, server-side always)**: max lengths on every field (e.g. school 100, name 60, email 254, phone 20, city 60, classes 60, dates 100, message 2000), `type` is an enum, `agree` must be `true`. Strip control characters and reject `\r` / `\n` in single-line fields (stops email header injection).
- **Email sending (Resend)**:
  - `from` and `to` are fixed from env vars — never from user input.
  - The visitor's address goes **only** in `replyTo` on the staff email, and as `to` on the auto-reply after it passed validation and the per-email rate limit.
  - Build emails with React Email components or escaped plain text — never concatenate raw user input into HTML.
  - Subject lines use fixed text plus the validated school name, truncated.
  - Pass an idempotency key derived from the submission so a double-click can't send twice.
- **Results and errors**: return `{ ok: true } | { ok: false, code }` only. No stack traces, no provider messages to the browser. Log server-side with a request ID; **don't log message bodies, emails or phone numbers** (log a hash if you need correlation).
- **No open redirects**: the form never redirects to a URL taken from input or query string. `?type=` is validated against the enum and ignored otherwise.

## 5. HTTP security headers and CSP

Set in `src/proxy.ts` alongside next-intl's locale routing (one proxy file: run next-intl, then add headers to its response), plus static headers in `next.config.ts`.

| Header | Value |
|---|---|
| `Content-Security-Policy` | Nonce-based strict policy (below) |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` (add `preload` only after confirming every subdomain is HTTPS) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| `X-Frame-Options` | `DENY` (backup for `frame-ancestors`) |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `poweredByHeader` | `false` in `next.config.ts` |

**CSP** — Next.js documents a nonce-based CSP generated in `proxy.ts`. The nonce must be unique per request, so **pages using it must render dynamically**. That's acceptable for this small site on Vercel. If you'd rather keep pages fully static, the alternative is a CSP without nonces plus Next's experimental SRI — decide in Phase 2.

```
default-src 'self';
script-src 'self' 'nonce-{NONCE}' 'strict-dynamic' https://challenges.cloudflare.com;
style-src 'self' 'unsafe-inline';
img-src 'self' blob: data:;
font-src 'self';
connect-src 'self' https://challenges.cloudflare.com;
frame-src https://challenges.cloudflare.com;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
upgrade-insecure-requests;
```
- In development only, add `'unsafe-eval'` to `script-src` (React needs it for debugging).
- `next/font` self-hosts Zen Maru Gothic, so no Google Fonts domains are needed.
- If Vercel Analytics or Speed Insights is added, add its domain to `script-src` / `connect-src`.
- Roll out as `Content-Security-Policy-Report-Only` on Preview first; check the browser console on every page (forms, tabs, Turnstile, language switch), then enforce.

## 6. Dependencies and supply chain

- Lockfile committed; CI and Vercel install with `npm ci`.
- **Dependabot** security updates on; review and merge weekly. Run `npm audit --audit-level=high` in CI and fail on high/critical.
- Keep Next.js on the latest 16.x patch. A scheduled security release lands **15 Dec 2026** (8 high, 1 medium, 1 low severity issues) — upgrade as soon as it's out, before launch.
- Before adding any package: check it's maintained, widely used, has no install scripts you don't need, and is actually necessary. Prefer built-ins. Watch for npm worm incidents (e.g. "Shai-Hulud") — don't update everything blindly on the day of a big advisory; read it first.
- Pin GitHub Actions to commit SHAs.

## 7. Email domain and DNS

- Send from a subdomain (e.g. `mail.hoshidadispatch.com`) verified in Resend, with **SPF**, **DKIM** and a **DMARC** record (start `p=none` with reporting, move to `p=quarantine` once reports are clean). This stops spoofing of your domain and keeps auto-replies out of spam.
- Add a **CAA** record limiting certificate issuance to the CA Vercel uses.
- Remove DNS records for anything no longer used (dangling records can be taken over).

## 8. Privacy (Japan's 個人情報保護法 / APPI)

- The privacy policy on `/contact` states purpose of use, no third-party provision without consent, security measures, and a contact for disclosure/correction/deletion requests. Have it checked by someone qualified before launch.
- The form only collects what's needed. Consent checkbox is required and recorded (timestamp in the staff email).
- **Retention**: decide how long inquiry emails are kept (e.g. delete after 2 years if no contract). Set Resend's log retention to the minimum you need.
- Photos of children: only with written parental consent and the school's permission; strip EXIF/GPS data from every image before upload.
- If you later add analytics with cookies, add a short cookie notice. Vercel Analytics is cookieless.

## 9. Vercel and deployment

- **Deployment Protection** on Preview deployments (Vercel Authentication), so unfinished pages and test forms aren't public.
- Production deploys only from `main` via PR.
- `images.remotePatterns` left empty (all images are local) so the image optimiser can't be abused as a proxy.
- Add `/.well-known/security.txt` with a contact address and expiry date.
- Turn on Vercel log drains or at least check Firewall and function logs weekly; set a usage alert so a sudden spike in function invocations or email sends emails you.

## 10. Monitoring and incident response

- **Watch**: Vercel Firewall dashboard (blocked/limited requests), function errors, Resend bounce/complaint rate, Upstash rate-limit hits, Dependabot alerts.
- **Uptime**: a free uptime monitor on `/` and `/en`.
- **If the form is being abused**:
  1. Turn on Vercel Attack Challenge Mode or tighten the WAF rule.
  2. Lower the Upstash global cap.
  3. If emails already went out, check Resend for affected recipients.
  4. Rotate any key you suspect.
- **If a secret leaks**: revoke and rotate it in the provider, update Vercel env vars, redeploy, check the provider's logs for misuse.
- Keep a one-page runbook (who to call, where the switches are) in the repo: `docs/RUNBOOK.md`.

---

## Security checklist by phase

**Phase 0** — [ ] 2FA on every account · [ ] repo private + branch protection + secret scanning + Dependabot · [ ] Vercel Pro · [ ] registrar lock · [ ] Turnstile site created · [ ] Upstash Redis created (Tokyo region) · [ ] Resend domain with SPF/DKIM/DMARC

**Phase 1** — [ ] `.env.local` git-ignored · [ ] `lib/env.ts` zod env validation · [ ] `poweredByHeader: false` · [ ] `npm audit` clean

**Phase 2** — [ ] proxy.ts: next-intl + nonce CSP + security headers · [ ] CSP in Report-Only on Preview, no violations · [ ] HSTS etc. verified with securityheaders.com

**Phase 5** — [ ] Upstash IP/email/global limits · [ ] Turnstile server-side verify (hostname + action) · [ ] honeypot + min fill time · [ ] zod limits + header-injection guard · [ ] body size limit · [ ] fixed from/to, replyTo only · [ ] generic errors, PII-free logs · [ ] e2e tests for rate-limited, bot and invalid paths

**Phase 6** — [ ] `security.txt` · [ ] robots/sitemap don't expose anything private · [ ] `remotePatterns` empty

**Phase 8 (QA)** — [ ] run `/security-review` in Claude Code · [ ] securityheaders.com grade A · [ ] Mozilla Observatory ≥ B+ · [ ] try the form from 2 IPs past the limits · [ ] confirm no secrets in the client bundle (search `.next/static` for key prefixes) · [ ] privacy policy checked

**Phase 9 (launch)** — [ ] upgrade to the latest Next.js security release · [ ] switch WAF rule from Log to Deny · [ ] CSP enforced · [ ] Preview protection on · [ ] usage alerts set · [ ] RUNBOOK.md written
