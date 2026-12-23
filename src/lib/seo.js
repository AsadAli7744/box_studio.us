import { site } from '../data/site';
import ogImageMap from '../data/ogImageMap.json';

const CANONICAL_ORIGIN = 'https://www.boxstudio.us';

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_TYPE = 'image/webp';
export const INDEXABLE_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const NOINDEX_FOLLOW_ROBOTS = 'noindex, follow';
export const NOINDEX_NOFOLLOW_ROBOTS = 'noindex, nofollow';

export function siteOrigin() {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || site.url || '').replace(/\/$/, '');
  const fallback = configured || CANONICAL_ORIGIN;
  try {
    const url = new URL(fallback);
    const bare = url.hostname.replace(/^www\./, '').toLowerCase();
    // Always emit www for the production domain (canonicals, sitemap, og, schema).
    if (bare === 'boxstudio.us') return CANONICAL_ORIGIN;
    return url.origin;
  } catch {
    return CANONICAL_ORIGIN;
  }
}

export function absoluteSeoUrl(path = '/') {
  const origin = siteOrigin();
  if (!path || path === '/') return `${origin}/`;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export function isFinalDomain(origin = siteOrigin()) {
  try {
    const host = new URL(origin).hostname.replace(/^www\./, '');
    return host === 'boxstudio.us';
  } catch {
    return false;
  }
}

export function indexingAllowed(host) {
  // Explicit opt-in always wins (useful for preview hosts during launch checks).
  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true') return true;

  const normalized = String(host || '')
    .replace(/^www\./, '')
    .toLowerCase();

  // Final production domain is indexable by host check alone.
  // A stale NEXT_PUBLIC_ALLOW_INDEXING=false must not block boxstudio.us.
  if (normalized === 'boxstudio.us') return true;

  if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'false') return false;

  if (
    normalized.includes('railway.app') ||
    normalized.includes('localhost') ||
    normalized.includes('127.0.0.1') ||
    normalized.endsWith('.local')
  ) {
    return false;
  }

  return isFinalDomain();
}

export function robotsDirective(host) {
  return indexingAllowed(host) ? INDEXABLE_ROBOTS : NOINDEX_NOFOLLOW_ROBOTS;
}

export function toIsoDateTime(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T09:00:00Z`;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function imagePathname(image) {
  const raw = String(image || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) {
    try {
      return new URL(raw).pathname;
    } catch {
      return '';
    }
  }
  return raw.startsWith('/') ? raw : `/${raw}`;
}

export function resolveOgImagePath(image) {
  const pathname = imagePathname(image);
  if (!pathname) return ogImageMap['/images/hcp-home/hero-fantasy-eyes.webp'] || '/images/hcp-home/hero-fantasy-eyes.webp';
  if (pathname.includes('-1200x630.webp')) return pathname;
  return ogImageMap[pathname] || pathname;
}

export function ogImageDescriptor(image) {
  const pathname = resolveOgImagePath(image);
  const url = pathname.startsWith('http') ? pathname : absoluteSeoUrl(pathname);
  const isGenerated = pathname.includes('-1200x630.webp');
  return {
    url,
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    type: isGenerated ? OG_IMAGE_TYPE : mimeFromPath(pathname),
  };
}

function mimeFromPath(pathname) {
  const lower = String(pathname || '').toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return OG_IMAGE_TYPE;
}

export function organizationJsonLd() {
  const sameAs = Object.values(site.social || {}).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    legalName: site.name,
    url: absoluteSeoUrl('/'),
    logo: absoluteSeoUrl('/images/sleek-box-studio-packaging-logo.webp'),
    description: site.summary || site.description,
    areaServed: site.areaServed || 'United States',
    knowsAbout: [...(site.packagingCapabilities || []), ...(site.industriesServed || [])],
    ...(site.productionLocation
      ? {
          address: {
            '@type': 'PostalAddress',
            addressLocality: site.productionLocation,
            addressCountry: 'PK',
          },
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(site.email || site.phone
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            ...(site.email ? { email: site.email } : {}),
            ...(site.phone ? { telephone: site.phone } : {}),
            areaServed: 'US',
            availableLanguage: ['English'],
          },
        }
      : {}),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: absoluteSeoUrl('/'),
    description: site.summary || site.description,
    inLanguage: 'en-US',
    about: {
      '@type': 'Thing',
      name: 'Custom printed packaging',
      description: site.orderingProcess,
    },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: absoluteSeoUrl('/'),
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${absoluteSeoUrl('/industries')}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

/** Search crawlers used by Google, Bing/Copilot, ChatGPT Search, and Perplexity. */
export const AI_SEARCH_CRAWLERS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
];

export function buildPageMetadata({
  title,
  description,
  path = '/',
  image,
  host,
  noIndex = false,
  omitCanonical = false,
  omitOgUrl = false,
  ogType = 'website',
  publishedTime,
  modifiedTime,
  author,
}) {
  const url = absoluteSeoUrl(path);
  // noIndex must win even when NEXT_PUBLIC_ALLOW_INDEXING=true on production.
  const robots = noIndex ? NOINDEX_FOLLOW_ROBOTS : robotsDirective(host);
  const ogImage = ogImageDescriptor(image || '/images/hcp-home/hero-fantasy-eyes.webp');
  // Error / noindex pages should not advertise a canonical URL.
  const skipCanonical = omitCanonical || noIndex;
  const skipOgUrl = omitOgUrl || noIndex;
  const articleAuthor = String(author || '').trim();
  const publishedIso = toIsoDateTime(publishedTime);
  const modifiedIso = toIsoDateTime(modifiedTime || publishedTime);
  const isArticle = ogType === 'article';
  // Next.js metadata rejects og:type=product, so product pages emit that tag separately.
  const nextOgType = ogType === 'product' ? null : ogType;

  return {
    title,
    description,
    metadataBase: new URL(siteOrigin()),
    alternates: skipCanonical ? { canonical: null } : { canonical: url },
    robots,
    ...(isArticle && articleAuthor ? { authors: [{ name: articleAuthor }] } : {}),
    openGraph: {
      title,
      description,
      ...(skipOgUrl ? { url: null } : { url }),
      siteName: site.name,
      ...(nextOgType ? { type: nextOgType } : {}),
      locale: 'en_US',
      images: [ogImage],
      ...(isArticle && publishedIso ? { publishedTime: publishedIso } : {}),
      ...(isArticle && modifiedIso ? { modifiedTime: modifiedIso } : {}),
      ...(isArticle && articleAuthor ? { authors: [articleAuthor] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}
