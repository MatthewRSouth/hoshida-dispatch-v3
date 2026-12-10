# Runbook — when something goes wrong

Fill in the blanks before launch. Keep this short and current.

## Who and where

| | |
|---|---|
| Site owner / decision maker | [name, phone] |
| Developer | [name, phone] |
| Vercel project | [team / project name] |
| Resend account | [login email] |
| Upstash database | [name, region] |
| Cloudflare (Turnstile) | [login email] |
| Domain registrar | [company, login email] |
| Inquiry inbox | [address] |

## The contact form is being spammed or flooded

1. **Vercel → Project → Firewall**: check the rate-limit rule is in **Deny** mode. If traffic is heavy, turn on **Attack Challenge Mode**.
2. Lower the global daily cap in `src/lib/rate-limit.ts` (or its env var) and redeploy.
3. **Resend → Emails**: check whether auto-replies went to addresses that didn't ask (abuse of the auto-reply). If yes, temporarily disable the auto-reply.
4. Check Turnstile analytics for a spike in failed challenges.
5. When it's over, note what happened and whether limits need changing.

## A secret leaked (committed, pasted, or a person with access left)

1. **Revoke** the key in the provider (Resend / Upstash / Cloudflare / Vercel token).
2. Create a new one, update it in **Vercel → Settings → Environment Variables** (Production and Preview separately).
3. Redeploy.
4. Check the provider's logs for use of the old key since the leak.
5. If it was committed to git: rotating is what matters; rewriting history is optional.

## The site is down or broken after a deploy

1. **Vercel → Deployments** → find the last good deployment → **Promote to Production** (instant rollback).
2. Then investigate the broken deploy on a branch.

## A security update for Next.js (or another dependency) is announced

1. Read the advisory: which versions are affected, and is this site exposed?
2. Update on a branch, check the Preview, merge.
3. For critical issues, do it the same day.

## Someone asks to see, correct or delete their data (個人情報)

1. Reply within [X] business days from the inquiry inbox.
2. Find their emails in the inbox (and in Resend logs). Delete them if asked, and confirm in writing.
