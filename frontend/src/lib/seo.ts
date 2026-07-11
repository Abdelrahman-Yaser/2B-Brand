// Centralized SEO config for LUXE Fashion Store

export const SITE_CONFIG = {
  name:        'LUXE Fashion Store',
  nameAr:      'لوكس للملابس',
  url:         process.env.NEXT_PUBLIC_SITE_URL || 'https://luxe-store.com',
  description: 'متجر LUXE للملابس — كوتشي، تيشرتات، وبناطيل رجالي وحريمي. أفضل الماركات بأسعار تناسبك مع توصيل سريع لكل مصر.',
  descriptionEn: 'LUXE Fashion Store — Sneakers, T-Shirts, and Pants for Men & Women. Premium quality at unbeatable prices with fast delivery across Egypt.',
  logo:        '/logo.png',
  twitterHandle: '@luxe_store',
  locale:      'ar_EG',
  altLocale:   'en_US',
};

export interface SeoProps {
  title?:       string;
  description?: string;
  image?:       string;
  url?:         string;
  type?:        'website' | 'product' | 'article';
  product?: {
    price:    number;
    currency: string;
    availability: 'in stock' | 'out of stock';
    condition: 'new';
  };
  noindex?: boolean;
}

export function buildTitle(title?: string): string {
  if (!title) return `${SITE_CONFIG.name} | كوتشي وملابس رجالي وحريمي`;
  return `${title} | ${SITE_CONFIG.name}`;
}

export function buildDescription(desc?: string): string {
  return desc || SITE_CONFIG.description;
}

export function buildCanonical(path: string = '/'): string {
  return `${SITE_CONFIG.url}${path}`;
}

// Structured data helpers
export function buildProductSchema(product: any, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type':    'Product',
    name:        product.nameEn || product.nameAr,
    description: product.descriptionEn || product.descriptionAr || '',
    image:       product.images || [],
    sku:         product.id,
    brand: {
      '@type': 'Brand',
      name:    'LUXE',
    },
    offers: {
      '@type':         'Offer',
      url,
      priceCurrency:   'EGP',
      price:           product.salePrice || product.price,
      availability:    product.stock > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition:   'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name:    'LUXE Fashion Store',
      },
    },
    ...(product.reviewCount > 0 ? {
      aggregateRating: {
        '@type':       'AggregateRating',
        ratingValue:   product.avgRating,
        reviewCount:   product.reviewCount,
        bestRating:    5,
        worstRating:   1,
      },
    } : {}),
  };
}

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context':        'https://schema.org',
    '@type':           'BreadcrumbList',
    itemListElement:   items.map((item, i) => ({
      '@type':   'ListItem',
      position:  i + 1,
      name:      item.name,
      item:      item.url,
    })),
  };
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type':    'Organization',
    name:       'LUXE Fashion Store',
    url:        SITE_CONFIG.url,
    logo:       `${SITE_CONFIG.url}/logo.png`,
    sameAs: [],
    contactPoint: {
      '@type':           'ContactPoint',
      contactType:       'customer service',
      availableLanguage: ['Arabic', 'English'],
    },
  };
}

export function buildWebsiteSchema() {
  return {
    '@context':     'https://schema.org',
    '@type':        'WebSite',
    name:           SITE_CONFIG.name,
    url:            SITE_CONFIG.url,
    potentialAction: {
      '@type':       'SearchAction',
      target:        `${SITE_CONFIG.url}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
