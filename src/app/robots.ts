import type { MetadataRoute } from 'next'
import { env } from '@/lib/env'
import { buildRobots } from '@/lib/seo-files'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(env.NEXT_PUBLIC_SITE_URL)
}
