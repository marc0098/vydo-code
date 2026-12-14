import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/manutencao', '/produtos/'],
        crawlDelay: 2,
      },
    ],
    sitemap: 'https://vydocode.com.br/sitemap.xml',
  }
}
