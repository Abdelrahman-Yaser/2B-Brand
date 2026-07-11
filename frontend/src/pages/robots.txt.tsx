import { GetServerSideProps } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://luxe-store.com';

function RobotsPage() { return null; }

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const robots = `# LUXE Fashion Store — robots.txt
User-agent: *
Allow: /

# Block admin pages from indexing
Disallow: /admin
Disallow: /admin/*
Disallow: /account
Disallow: /account/*
Disallow: /checkout
Disallow: /checkout/*
Disallow: /wishlist
Disallow: /api/
Disallow: /_next/

# Allow important static files
Allow: /_next/static/

Sitemap: ${SITE_URL}/sitemap.xml
`;

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Cache-Control', 'public, s-maxage=86400');
  res.write(robots);
  res.end();

  return { props: {} };
};

export default RobotsPage;
