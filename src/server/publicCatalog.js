import fs from 'fs';
import { unstable_cache } from 'next/cache';
import { buildShopCatalogSeed } from '../data/shopByIndustry';
import { normalizeIndustries, normalizeProducts } from '../data/catalogContent';
import { catalogFilePath, readCatalog } from './catalogFile';
import { dbConfigured } from './db';
import { getAboutContent } from './aboutCms';
import { getHomeContent } from './homeCms';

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

/** Always use the file-based Shop By Industry seed (not DB / catalog.json industries). */
function withShopByIndustryCatalog(catalog) {
  const seed = buildShopCatalogSeed();
  const industries = normalizeIndustries(seed.industries);
  const products = normalizeProducts(seed.products, industries);
  return {
    ...catalog,
    industries,
    products,
    home: {
      ...catalog.home,
      // Keep CMS/home copy, but industry page FAQs stay from seed industries when rendered.
    },
  };
}

/** Public catalog with CMS overlays from Postgres when configured. */
export async function getPublicCatalog() {
  const catalog = withShopByIndustryCatalog(await readBaseCatalog());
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

  // Industries + products intentionally stay on the file seed for now
  // (one source of truth in src/data/shopByIndustry.js).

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
