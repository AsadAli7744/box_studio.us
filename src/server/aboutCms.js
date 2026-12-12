import { DEFAULT_ABOUT_PAGE, normalizeAboutPage } from '../data/catalogContent';
import { readCatalog } from './catalogFile';
import { dbConfigured, query } from './db';
import { ensureHomeCmsSchema } from './homeCms';

const ABOUT_PAGE_SLUG = 'about';

function seedAboutFromCatalog() {
  try {
    const catalog = readCatalog();
    return normalizeAboutPage(catalog?.about || DEFAULT_ABOUT_PAGE);
  } catch {
    return normalizeAboutPage(DEFAULT_ABOUT_PAGE);
  }
}

export async function getAboutContent() {
  if (!dbConfigured()) {
    return {
      source: 'catalog',
      content: seedAboutFromCatalog(),
      updatedAt: null,
    };
  }

  await ensureHomeCmsSchema();
  const result = await query(
    'SELECT content, updated_at FROM cms_pages WHERE slug = $1 LIMIT 1',
    [ABOUT_PAGE_SLUG],
  );

  if (!result.rows.length) {
    const seeded = seedAboutFromCatalog();
    await query(
      `INSERT INTO cms_pages (slug, content, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (slug) DO NOTHING`,
      [ABOUT_PAGE_SLUG, JSON.stringify(seeded)],
    );
    return { source: 'postgres', content: seeded, updatedAt: new Date().toISOString() };
  }

  const row = result.rows[0];
  return {
    source: 'postgres',
    content: normalizeAboutPage(row.content),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

export async function saveAboutContent(input) {
  if (!dbConfigured()) {
    throw new Error('Set DATABASE_URL before saving about CMS content.');
  }
  await ensureHomeCmsSchema();
  const content = normalizeAboutPage(input);
  const result = await query(
    `INSERT INTO cms_pages (slug, content, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (slug) DO UPDATE
       SET content = EXCLUDED.content,
           updated_at = NOW()
     RETURNING updated_at`,
    [ABOUT_PAGE_SLUG, JSON.stringify(content)],
  );
  return {
    source: 'postgres',
    content,
    updatedAt: result.rows[0]?.updated_at
      ? new Date(result.rows[0].updated_at).toISOString()
      : new Date().toISOString(),
  };
}
