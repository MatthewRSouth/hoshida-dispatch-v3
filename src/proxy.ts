import { NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'
import { CSP_MODE, buildCsp } from '@/lib/security-headers'

const handleI18nRouting = createMiddleware(routing)

/** 128-bit random nonce, base64-encoded. */
function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return btoa(String.fromCharCode(...bytes))
}

export function proxy(request: NextRequest) {
  const nonce = generateNonce()
  const csp = buildCsp({
    nonce,
    isDev: process.env.NODE_ENV === 'development',
    mode: CSP_MODE,
  })

  // Next reads the nonce from the *request* Content-Security-Policy header and
  // adds it to its own scripts. next-intl copies request headers when it rewrites.
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('Content-Security-Policy', csp.value)
  requestHeaders.set('x-nonce', nonce)
  const nonceRequest = new NextRequest(request, { headers: requestHeaders })

  const response = handleI18nRouting(nonceRequest)
  response.headers.set(csp.name, csp.value)
  return response
}

export const config = {
  // next-intl's matcher, without the "skip prefetch" clause: with `as-needed`
  // prefixes, prefetches need the locale rewrite too.
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)'],
}
