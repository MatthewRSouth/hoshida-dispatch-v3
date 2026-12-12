import type { MetadataRoute } from 'next'
import { env } from '@/lib/env'
import { buildSitemap } from '@/lib/seo-files'

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(env.NEXT_PUBLIC_SITE_URL)
}
