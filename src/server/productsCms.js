import { normalizeProductsCms } from '../data/catalogContent';
import { readCatalog, writeCatalog } from './catalogFile';
import { dbConfigured, query } from './db';
import { ensureHomeCmsSchema } from './homeCms';
import { getIndustriesContent } from './industriesCms';

const PRODUCTS_PAGE_SLUG = 'products';

async function resolveIndustries() {
  let catalogIndustries = [];
  try {
    catalogIndustries = readCatalog()?.industries || [];
  } catch {
    catalogIndustries = [];
  }

  try {
    const industries = await getIndustriesContent();
    if (industries?.content?.items?.length) return industries.content.items;
  } catch {
    // Fall through to catalog industries.
  }

  return catalogIndustries;
}

function seedProductsFromCatalog(industries) {
  try {
    const catalog = readCatalog();
    const items = catalog?.products || [];
    if (!items.length) {
      return { items: [] };
    }
    return normalizeProductsCms({ items }, industries);
  } catch (error) {
    // Keep the editor usable even if one product record is temporarily invalid.
    try {
      const catalog = readCatalog();
      return { items: Array.isArray(catalog?.products) ? catalog.products : [] };
    } catch {
      return { items: [] };
    }
  }
}

export async function getProductsContent() {
  const industries = await resolveIndustries();

  if (!dbConfigured()) {
    return {
      source: 'catalog',
      content: seedProductsFromCatalog(industries),
      industries,
      updatedAt: null,
    };
  }

  await ensureHomeCmsSchema();
  const result = await query(
    'SELECT content, updated_at FROM cms_pages WHERE slug = $1 LIMIT 1',
    [PRODUCTS_PAGE_SLUG],
  );

  if (!result.rows.length) {
    const seeded = seedProductsFromCatalog(industries);
    await query(
      `INSERT INTO cms_pages (slug, content, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (slug) DO NOTHING`,
      [PRODUCTS_PAGE_SLUG, JSON.stringify(seeded)],
    );
    return {
      source: 'postgres',
      content: seeded,
      industries,
      updatedAt: new Date().toISOString(),
    };
  }

  const row = result.rows[0];
  return {
    source: 'postgres',
    content: normalizeProductsCms(row.content, industries),
    industries,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

export async function saveProductsContent(input) {
  const industries = await resolveIndustries();
  const content = normalizeProductsCms(input, industries);

  if (!dbConfigured()) {
    const previous = readCatalog();
    const next = writeCatalog({
      ...previous,
      products: content.items,
    });
    return {
      source: 'catalog',
      content: normalizeProductsCms({ items: next.products }, industries),
      industries,
      updatedAt: new Date().toISOString(),
      previous,
      next,
    };
  }

  await ensureHomeCmsSchema();
  const result = await query(
    `INSERT INTO cms_pages (slug, content, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (slug) DO UPDATE
       SET content = EXCLUDED.content,
           updated_at = NOW()
     RETURNING updated_at`,
    [PRODUCTS_PAGE_SLUG, JSON.stringify(content)],
  );

  return {
    source: 'postgres',
    content,
    industries,
    updatedAt: result.rows[0]?.updated_at
      ? new Date(result.rows[0].updated_at).toISOString()
      : new Date().toISOString(),
  };
}

export function productsPathsToRevalidate(content, previousContent, industries = []) {
  const paths = new Set(['/', '/industries', '/admin/products', '/admin']);
  const items = Array.isArray(content?.items) ? content.items : [];
  const previousItems = Array.isArray(previousContent?.items) ? previousContent.items : [];

  for (const item of [...items, ...previousItems]) {
    if (item?.slug) paths.add(`/${item.slug}`);
  }
  for (const industry of industries) {
    if (industry?.pathSlug) paths.add(`/${industry.pathSlug}`);
    if (industry?.slug) paths.add(`/${industry.slug}`);
  }

  return [...paths];
}
