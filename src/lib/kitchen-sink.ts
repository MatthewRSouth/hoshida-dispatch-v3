/**
 * Gate for the dev-only /kitchen-sink page. Pure so it can be unit-tested.
 *
 * Never on for Vercel production; otherwise on in development or when
 * ENABLE_KITCHEN_SINK is exactly "1".
 */
export function isKitchenSinkEnabled(env: Readonly<Record<string, string | undefined>>): boolean {
  if (env.VERCEL_ENV === 'production') return false
  return env.NODE_ENV === 'development' || env.ENABLE_KITCHEN_SINK === '1'
}
