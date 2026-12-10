export const SUB_ROUTES = ['/teachers', '/curriculum', '/how-it-works', '/faq', '/contact'] as const

/** The 12 URLs: six routes in Japanese (no prefix) and in English (/en). */
export const ALL_URLS: string[] = [
  '/',
  ...SUB_ROUTES,
  '/en',
  ...SUB_ROUTES.map((route) => `/en${route}`),
]

/** The dev-only UI kitchen sink (ENABLE_KITCHEN_SINK=1). Kept out of ALL_URLS: it is not a real page. */
export const KS_URLS = ['/kitchen-sink', '/en/kitchen-sink'] as const
