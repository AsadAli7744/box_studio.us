import { useEffect } from 'react';
import {
  absoluteSeoUrl,
  INDEXABLE_ROBOTS,
  indexingAllowed,
  NOINDEX_FOLLOW_ROBOTS,
  NOINDEX_NOFOLLOW_ROBOTS,
  ogImageDescriptor,
  toIsoDateTime,
} from '../lib/seo';

/**
 * Next/React own the tags rendered from generateMetadata. Deleting one of those by hand
 * makes React crash on the next navigation ("reading 'removeChild'" of null), so this
 * hook marks the tags it creates and only ever deletes those.
 */
const OWNED_ATTR = 'data-page-meta';

function removeOwnedTags() {
  document.head.querySelectorAll(`[${OWNED_ATTR}]`).forEach((node) => node.remove());
}

function ensureMeta(attribute, key, value) {
  if (!value) return;
  const selector = `meta[${attribute}="${key}"]`;
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(attribute, key);
    node.setAttribute(OWNED_ATTR, '');
    document.head.appendChild(node);
  }
  node.setAttribute('content', value);
}

function syncRobots(content) {
  ensureMeta('name', 'robots', content);
  document.head.querySelectorAll('meta[name="robots"]').forEach((node) => {
    node.setAttribute('content', content);
  });
}

/**
 * Client-side meta sync for soft navigations.
 * Server generateMetadata remains the primary crawlable source.
 */
export function usePageMeta({
  title,
  description,
  path,
  image,
  jsonLd,
  noIndex = false,
  omitCanonical = false,
  omitOgUrl = false,
  ogType = 'website',
  publishedTime,
  modifiedTime,
  author,
}) {
  const serialized = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    removeOwnedTags();
    document.title = title;
    ensureMeta('name', 'description', description);

    ensureMeta('property', 'og:title', title);
    ensureMeta('property', 'og:description', description);
    ensureMeta('property', 'og:type', ogType || 'website');
    ensureMeta('property', 'og:site_name', 'Box Studio');
    ensureMeta('property', 'og:locale', 'en_US');

    const skipOgUrl = omitOgUrl || noIndex;
    if (!skipOgUrl && path) {
      ensureMeta('property', 'og:url', absoluteSeoUrl(path));
    }

    const ogImage = ogImageDescriptor(image);
    ensureMeta('property', 'og:image', ogImage.url);
    ensureMeta('property', 'og:image:width', String(ogImage.width));
    ensureMeta('property', 'og:image:height', String(ogImage.height));
    ensureMeta('property', 'og:image:type', ogImage.type);
    ensureMeta('name', 'twitter:card', 'summary_large_image');
    ensureMeta('name', 'twitter:title', title);
    ensureMeta('name', 'twitter:description', description);
    ensureMeta('name', 'twitter:image', ogImage.url);

    if (ogType === 'article') {
      const publishedIso = toIsoDateTime(publishedTime);
      const modifiedIso = toIsoDateTime(modifiedTime || publishedTime);
      const articleAuthor = String(author || '').trim();
      if (publishedIso) ensureMeta('property', 'article:published_time', publishedIso);
      if (modifiedIso) ensureMeta('property', 'article:modified_time', modifiedIso);
      if (articleAuthor) {
        ensureMeta('name', 'author', articleAuthor);
        ensureMeta('property', 'article:author', articleAuthor);
      }
    }

    const host = window.location.hostname;
    const robots = noIndex
      ? NOINDEX_FOLLOW_ROBOTS
      : indexingAllowed(host)
        ? INDEXABLE_ROBOTS
        : NOINDEX_NOFOLLOW_ROBOTS;
    syncRobots(robots);

    const skipCanonical = omitCanonical || noIndex;
    if (!skipCanonical && path) {
      let canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        canonical.setAttribute(OWNED_ATTR, '');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', absoluteSeoUrl(path));
    }

    let script = document.getElementById('page-jsonld');
    if (serialized) {
      if (!script) {
        script = document.createElement('script');
        script.id = 'page-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = serialized;
    } else if (script) {
      script.remove();
    }
  }, [
    title,
    description,
    path,
    image,
    serialized,
    noIndex,
    omitCanonical,
    omitOgUrl,
    ogType,
    publishedTime,
    modifiedTime,
    author,
  ]);
}
