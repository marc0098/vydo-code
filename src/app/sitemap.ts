import type { MetadataRoute } from 'next'
import { brand, storyLab, projectPath } from '@/data/catalog'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    brand.prompts,
    projectPath(storyLab),
    '/devs',
    '/ugc-studio',
    '/vydoflow',
    '/planilhas',
    '/criador-de-sites',
  ].map((path) => ({
    url: brand.site + path,
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.8,
  }))
}
