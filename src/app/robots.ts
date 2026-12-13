import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/manutencao', '/produtos/'],
      },
    ],
    sitemap: 'https://vydocode.com.br/sitemap.xml',
  }
}
