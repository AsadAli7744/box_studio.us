import fs from 'fs';
import { unstable_cache } from 'next/cache';
import { catalogFilePath, readCatalog } from './catalogFile';
import { dbConfigured } from './db';
import { getAboutContent } from './aboutCms';
import { getHomeContent } from './homeCms';
import { getIndustriesContent } from './industriesCms';
import { getProductsContent } from './productsCms';

export const PUBLIC_CATALOG_TAG = 'public-catalog';

function catalogRevision() {
  try {
    const stat = fs.statSync(catalogFilePath());
    return `${stat.mtimeMs}:${stat.size}`;
  } catch {
    return 'missing';
  }
}

const readCachedCatalog = unstable_cache(
  async (revision) => {
    void revision;
    return readCatalog();
  },
  ['public-catalog'],
  { tags: [PUBLIC_CATALOG_TAG] },
);

async function readBaseCatalog() {
  if (process.env.NODE_ENV === 'development') return readCatalog();
  return readCachedCatalog(catalogRevision());
}

/** Public catalog with CMS overlays from Postgres when configured. */
export async function getPublicCatalog() {
  const catalog = await readBaseCatalog();
  if (!dbConfigured()) return catalog;

  let next = catalog;

  try {
    const home = await getHomeContent();
    if (home?.content) {
      next = {
        ...next,
        home: home.content,
      };
    }
  } catch {
    // Fall back to catalog.json home if DB is unreachable.
  }

  try {
    const industries = await getIndustriesContent();
    if (industries?.content) {
      next = {
        ...next,
        industries: industries.content.items || next.industries,
        home: {
          ...next.home,
          industriesPage: industries.content.page || next.home?.industriesPage,
        },
      };
    }
  } catch {
    // Fall back to catalog.json industries if DB is unreachable.
  }

  try {
    const products = await getProductsContent();
    if (products?.content?.items) {
      next = {
        ...next,
        products: products.content.items,
      };
    }
  } catch {
    // Fall back to catalog.json products if DB is unreachable.
  }

  try {
    const about = await getAboutContent();
    if (about?.content) {
      next = {
        ...next,
        about: about.content,
      };
    }
  } catch {
    // Fall back to catalog.json / default about if DB is unreachable.
  }

  return next;
}
