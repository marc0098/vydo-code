import type { MetadataRoute } from 'next'
import { brand, browserTools, projectPath } from '@/data/catalog'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    brand.prompts,
    '/vydoflow',
    '/planilhas',
    '/criador-de-sites',
    ...browserTools.map(projectPath),
  ].map((path) => ({
    url: brand.site + path,
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.8,
  }))
}
