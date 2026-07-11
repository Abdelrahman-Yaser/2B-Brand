import Head from 'next/head';
import {
  SITE_CONFIG, SeoProps,
  buildTitle, buildDescription, buildCanonical,
} from '../../lib/seo';

interface Props extends SeoProps {
  schemaJson?: object | object[];
}

export default function SeoHead({
  title,
  description,
  image,
  url,
  type = 'website',
  product,
  noindex = false,
  schemaJson,
}: Props) {
  const metaTitle       = buildTitle(title);
  const metaDescription = buildDescription(description);
  const metaImage       = image || `${SITE_CONFIG.url}/og-image.jpg`;
  const canonical       = url ? buildCanonical(url) : SITE_CONFIG.url;

  const schemas = Array.isArray(schemaJson) ? schemaJson : schemaJson ? [schemaJson] : [];

  return (
    <Head>
      {/* ── Basic ── */}
      <title>{metaTitle}</title>
      <meta name="description"        content={metaDescription} />
      <meta name="robots"             content={noindex ? 'noindex,nofollow' : 'index,follow'} />
      <meta name="googlebot"          content={noindex ? 'noindex,nofollow' : 'index,follow'} />
      <link rel="canonical"           href={canonical} />

      {/* ── Open Graph (Facebook / WhatsApp) ── */}
      <meta property="og:type"        content={type === 'product' ? 'product' : 'website'} />
      <meta property="og:title"       content={metaTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image"       content={metaImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height"content="630" />
      <meta property="og:url"         content={canonical} />
      <meta property="og:site_name"   content={SITE_CONFIG.name} />
      <meta property="og:locale"      content={SITE_CONFIG.locale} />
      <meta property="og:locale:alternate" content={SITE_CONFIG.altLocale} />

      {/* ── Twitter Card ── */}
      <meta name="twitter:card"       content="summary_large_image" />
      <meta name="twitter:title"      content={metaTitle} />
      <meta name="twitter:description"content={metaDescription} />
      <meta name="twitter:image"      content={metaImage} />
      {SITE_CONFIG.twitterHandle && (
        <meta name="twitter:site"     content={SITE_CONFIG.twitterHandle} />
      )}

      {/* ── Product-specific OG tags ── */}
      {product && (
        <>
          <meta property="product:price:amount"   content={String(product.price)} />
          <meta property="product:price:currency" content={product.currency} />
          <meta property="product:availability"   content={product.availability} />
          <meta property="product:condition"      content={product.condition} />
        </>
      )}

      {/* ── Structured Data (JSON-LD) ── */}
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </Head>
  );
}
