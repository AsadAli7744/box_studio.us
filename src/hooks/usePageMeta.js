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

function ensureMeta(attribute, key, value) {
  if (!value) return;
  const selector = `meta[${attribute}="${key}"]`;
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(attribute, key);
    document.head.appendChild(node);
  }
  node.setAttribute('content', value);
}

function removeMeta(attribute, key) {
  document.head.querySelectorAll(`meta[${attribute}="${key}"]`).forEach((node) => node.remove());
}

function keepSingleRobots(content) {
  const nodes = [...document.head.querySelectorAll('meta[name="robots"]')];
  nodes.slice(1).forEach((node) => node.remove());
  ensureMeta('name', 'robots', content);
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
    document.title = title;
    ensureMeta('name', 'description', description);
    removeMeta('name', 'keywords');
    removeMeta('name', 'googlebot');

    ensureMeta('property', 'og:title', title);
    ensureMeta('property', 'og:description', description);
    ensureMeta('property', 'og:type', ogType || 'website');
    ensureMeta('property', 'og:site_name', 'Box Studio');
    ensureMeta('property', 'og:locale', 'en_US');

    const skipOgUrl = omitOgUrl || noIndex;
    if (skipOgUrl) {
      removeMeta('property', 'og:url');
    } else if (path) {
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
    } else {
      removeMeta('property', 'article:published_time');
      removeMeta('property', 'article:modified_time');
      removeMeta('property', 'article:author');
      removeMeta('name', 'author');
    }

    const host = window.location.hostname;
    const robots = noIndex
      ? NOINDEX_FOLLOW_ROBOTS
      : indexingAllowed(host)
        ? INDEXABLE_ROBOTS
        : NOINDEX_NOFOLLOW_ROBOTS;
    keepSingleRobots(robots);

    const existingCanonical = document.head.querySelector('link[rel="canonical"]');
    const skipCanonical = omitCanonical || noIndex;
    if (skipCanonical) {
      if (existingCanonical) existingCanonical.remove();
    } else if (path) {
      let canonical = existingCanonical;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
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
