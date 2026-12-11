import { defineConfig, devices } from '@playwright/test'

const PORT = 3000
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    // Set where Playwright's own Chromium can't be downloaded (e.g. a sandbox with Chrome installed).
    launchOptions: process.env.PLAYWRIGHT_CHROME_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROME_PATH }
      : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // e2e runs against a production build: the nonce CSP and headers differ in dev.
  webServer: {
    // CI already runs `npm run build` as its own step.
    command: process.env.CI ? 'npm run start' : 'npm run build && npm run start',
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 300_000,
    // ENABLE_KITCHEN_SINK turns on the dev-only /kitchen-sink page for the primitives specs.
    // CONTACT_FAKE_PROVIDERS swaps Upstash, Turnstile and Resend for in-process fakes (never on
    // Vercel production); the site key is Cloudflare's public always-pass test key.
    env: {
      NEXT_PUBLIC_SITE_URL: BASE_URL,
      ENABLE_KITCHEN_SINK: '1',
      CONTACT_FAKE_PROVIDERS: '1',
      FORM_SIGNING_SECRET: 'e2e-form-signing-secret-not-for-production',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    },
  },
})
