import 'server-only'
import { parseEnv, type Env } from '@/lib/env.schema'

/** Validated server environment. Import only from server code. */
export const env: Env = parseEnv(process.env)
