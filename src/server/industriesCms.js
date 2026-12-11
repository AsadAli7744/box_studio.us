import {
  DEFAULT_INDUSTRIES_PAGE,
  normalizeIndustries,
  normalizeIndustriesCms,
  normalizeIndustriesPage,
} from '../data/catalogContent';
import { readCatalog, writeCatalog } from './catalogFile';
import { dbConfigured, query } from './db';
import { ensureHomeCmsSchema } from './homeCms';

const INDUSTRIES_PAGE_SLUG = 'industries';

function seedIndustriesFromCatalog() {
  try {
    const catalog = readCatalog();
    return normalizeIndustriesCms({
      page: catalog?.home?.industriesPage || DEFAULT_INDUSTRIES_PAGE,
      items: catalog?.industries || [],
    });
  } catch {
    return normalizeIndustriesCms({
      page: DEFAULT_INDUSTRIES_PAGE,
      items: [],
    });
  }
}

export async function getIndustriesContent() {
  if (!dbConfigured()) {
    return {
      source: 'catalog',
      content: seedIndustriesFromCatalog(),
      updatedAt: null,
    };
  }

  await ensureHomeCmsSchema();
  const result = await query(
    'SELECT content, updated_at FROM cms_pages WHERE slug = $1 LIMIT 1',
    [INDUSTRIES_PAGE_SLUG],
  );

  if (!result.rows.length) {
    const seeded = seedIndustriesFromCatalog();
    await query(
      `INSERT INTO cms_pages (slug, content, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (slug) DO NOTHING`,
      [INDUSTRIES_PAGE_SLUG, JSON.stringify(seeded)],
    );
    return { source: 'postgres', content: seeded, updatedAt: new Date().toISOString() };
  }

  const row = result.rows[0];
  return {
    source: 'postgres',
    content: normalizeIndustriesCms(row.content),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

export async function saveIndustriesContent(input) {
  const content = normalizeIndustriesCms(input);

  if (!dbConfigured()) {
    const previous = readCatalog();
    const next = writeCatalog({
      ...previous,
      industries: content.items,
      home: {
        ...previous.home,
        industriesPage: content.page,
      },
    });
    return {
      source: 'catalog',
      content: normalizeIndustriesCms({
        page: next.home?.industriesPage,
        items: next.industries,
      }),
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
    [INDUSTRIES_PAGE_SLUG, JSON.stringify(content)],
  );

  return {
    source: 'postgres',
    content,
    updatedAt: result.rows[0]?.updated_at
      ? new Date(result.rows[0].updated_at).toISOString()
      : new Date().toISOString(),
  };
}

export function industriesPathsToRevalidate(content, previousContent) {
  const paths = new Set(['/', '/industries', '/admin/industries', '/admin']);
  const items = Array.isArray(content?.items) ? content.items : [];
  const previousItems = Array.isArray(previousContent?.items) ? previousContent.items : [];

  for (const item of items) {
    if (item?.pathSlug) paths.add(`/${item.pathSlug}`);
    if (item?.slug) paths.add(`/${item.slug}`);
  }
  for (const item of previousItems) {
    if (item?.pathSlug) paths.add(`/${item.pathSlug}`);
    if (item?.slug) paths.add(`/${item.slug}`);
  }

  return [...paths];
}

export { normalizeIndustries, normalizeIndustriesPage };
