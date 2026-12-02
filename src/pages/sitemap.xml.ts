import { TOOLS, PUBLISHED_BLOG_POSTS } from '../data/tools';

export async function GET() {
  const baseUrl = 'https://sizevera.com';

  const staticPages = [
    '',
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/security',
    '/cookies',
    '/editorial-policy',
    '/calibration-standards',
  ];


  // Only include ready/available tools in the production sitemap to protect SEO quality
  const toolPages = TOOLS.filter(t => t.status === 'available').map(t => t.path);
  const blogPages = PUBLISHED_BLOG_POSTS.map(b => b.path);

  const allUrls = [...staticPages, ...toolPages, ...blogPages];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    url => `  <url>
    <loc>${baseUrl}${url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${url === '' ? 'daily' : 'weekly'}</changefreq>
    <priority>${url === '' ? '1.0' : url.startsWith('/tools/') ? '0.8' : '0.6'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(sitemapXml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
