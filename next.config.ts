import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { parseEnv } from './src/lib/env.schema'
import { CSP_MODE, buildStaticSecurityHeaders } from './src/lib/security-headers'

// Fail the build early, naming the bad variables (never their values).
const env = parseEnv(process.env)

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The contact form is a few short text fields (docs/SECURITY.md §4). No allowedOrigins:
  // Next's own Origin/Host check stays as strict as it is.
  experimental: {
    serverActions: { bodySizeLimit: '100kb' },
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: buildStaticSecurityHeaders({
          mode: CSP_MODE,
          isDev: process.env.NODE_ENV === 'development',
          https: new URL(env.NEXT_PUBLIC_SITE_URL).protocol === 'https:',
        }),
      },
    ]
  },
  async redirects() {
    // statusCode 301 (permanent: true would send 308). Config redirects run before proxy.ts.
    return [{ source: '/schools', destination: '/how-it-works', statusCode: 301 }]
  },
}

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

export default withNextIntl(nextConfig)
