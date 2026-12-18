import fs from 'fs';
import { unstable_cache } from 'next/cache';
import { buildShopCatalogSeed } from '../data/shopByIndustry';
import { buildShopCategoryCatalogSeed } from '../data/shopCategoryProducts';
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

/**
 * Public industries/products come from code seeds (not DB / catalog.json product rows):
 * - Shop By Industry seed
 * - Shop By Material / Style / Others PDP seed
 */
function withShopByIndustryCatalog(catalog) {
  try {
    const industrySeed = buildShopCatalogSeed();
    const categorySeed = buildShopCategoryCatalogSeed();
    const usedSlugs = new Set(industrySeed.products.map((item) => item.slug));
    const categoryProducts = categorySeed.products.filter((item) => {
      if (usedSlugs.has(item.slug)) return false;
      usedSlugs.add(item.slug);
      return true;
    });
    const industrySlugs = new Set(industrySeed.industries.map((item) => item.slug));
    const categoryIndustries = categorySeed.industries.filter((item) => !industrySlugs.has(item.slug));

    const industries = normalizeIndustries([
      ...industrySeed.industries,
      ...categoryIndustries,
    ]);
    const products = normalizeProducts(
      [...industrySeed.products, ...categoryProducts],
      industries,
    );
    return {
      ...catalog,
      industries,
      products,
      home: {
        ...catalog.home,
        // Keep CMS/home copy, but industry page FAQs stay from seed industries when rendered.
      },
    };
  } catch (error) {
    console.error('withShopByIndustryCatalog failed; keeping base catalog', error);
    return catalog;
  }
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

  // Industries + products stay on code seeds (shop-by-industry + material/style/others).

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
