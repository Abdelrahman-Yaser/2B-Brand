import { GetServerSideProps } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://luxe-store.com';
const API_URL  = process.env.NEXT_PUBLIC_API_URL  || 'http://localhost:3001/api';

function buildSitemap(urls: { loc: string; lastmod?: string; changefreq?: string; priority?: number }[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(({ loc, lastmod, changefreq = 'weekly', priority = 0.7 }) => `  <url>
    <loc>${loc}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="ar" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="en" href="${loc}" />
  </url>`).join('\n')}
</urlset>`;
}

function SitemapPage() { return null; }

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const today = new Date().toISOString().split('T')[0];

  // Static pages
  const staticUrls = [
    { loc: SITE_URL,                    changefreq: 'daily',   priority: 1.0,  lastmod: today },
    { loc: `${SITE_URL}/products`,      changefreq: 'daily',   priority: 0.9,  lastmod: today },
    { loc: `${SITE_URL}/products?gender=men`,   changefreq: 'daily',  priority: 0.85, lastmod: today },
    { loc: `${SITE_URL}/products?gender=women`, changefreq: 'daily',  priority: 0.85, lastmod: today },
    { loc: `${SITE_URL}/products?type=sneakers`,changefreq: 'daily',  priority: 0.8,  lastmod: today },
    { loc: `${SITE_URL}/products?type=tshirt`,  changefreq: 'daily',  priority: 0.8,  lastmod: today },
    { loc: `${SITE_URL}/products?type=pants`,   changefreq: 'daily',  priority: 0.8,  lastmod: today },
    { loc: `${SITE_URL}/auth/login`,    changefreq: 'yearly',  priority: 0.3,  lastmod: today },
    { loc: `${SITE_URL}/auth/register`, changefreq: 'yearly',  priority: 0.3,  lastmod: today },
  ];

  // Dynamic product pages
  let productUrls: any[] = [];
  try {
    const res2 = await fetch(`${API_URL}/products?limit=500&page=1`);
    const data = await res2.json();
    productUrls = (data.products || []).map((p: any) => ({
      loc:        `${SITE_URL}/products/${p.id}`,
      lastmod:    new Date(p.updatedAt).toISOString().split('T')[0],
      changefreq: 'weekly',
      priority:   0.75,
    }));
  } catch {}

  const sitemap = buildSitemap([...staticUrls, ...productUrls]);

  res.setHeader('Content-Type', 'text/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=7200');
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default SitemapPage;
