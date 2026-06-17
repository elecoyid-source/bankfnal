import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api/cron/'] },
    ],
    sitemap: 'https://ethiobanks.com/sitemap.xml',
  };
}
