import { DEFAULT_HOME_PAGE, normalizeHomePage } from '../data/catalogContent';
import { readCatalog } from './catalogFile';
import { dbConfigured, query } from './db';

const HOME_PAGE_SLUG = 'home';

let schemaReady = false;

export const HOME_SECTIONS = [
  { key: 'hero', label: 'Hero' },
  { key: 'industriesSection', label: 'Shop by industry' },
  { key: 'showcaseSection', label: 'Featured packaging' },
  { key: 'featuresSection', label: 'Why Choose Us' },
  { key: 'howItWorksSection', label: 'How it works' },
  { key: 'testimonialsSection', label: 'What our customers say' },
  { key: 'faqs', label: 'Homepage FAQs' },
  { key: 'seo', label: 'SEO' },
];

export async function ensureHomeCmsSchema() {
  if (!dbConfigured()) return false;
  if (schemaReady) return true;
  await query(`
    CREATE TABLE IF NOT EXISTS cms_pages (
      slug TEXT PRIMARY KEY,
      content JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaReady = true;
  return true;
}

function seedHomeFromCatalog() {
  try {
    const catalog = readCatalog();
    return normalizeHomePage(catalog?.home || DEFAULT_HOME_PAGE);
  } catch {
    return normalizeHomePage(DEFAULT_HOME_PAGE);
  }
}

export async function getHomeContent() {
  if (!dbConfigured()) {
    return {
      source: 'catalog',
      content: seedHomeFromCatalog(),
      updatedAt: null,
    };
  }

  await ensureHomeCmsSchema();
  const result = await query(
    'SELECT content, updated_at FROM cms_pages WHERE slug = $1 LIMIT 1',
    [HOME_PAGE_SLUG],
  );

  if (!result.rows.length) {
    const seeded = seedHomeFromCatalog();
    await query(
      `INSERT INTO cms_pages (slug, content, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (slug) DO NOTHING`,
      [HOME_PAGE_SLUG, JSON.stringify(seeded)],
    );
    return { source: 'postgres', content: seeded, updatedAt: new Date().toISOString() };
  }

  const row = result.rows[0];
  return {
    source: 'postgres',
    content: normalizeHomePage(row.content),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
  };
}

export async function saveHomeContent(input) {
  if (!dbConfigured()) {
    throw new Error('Set DATABASE_URL before saving home CMS content.');
  }
  await ensureHomeCmsSchema();
  const content = normalizeHomePage(input);
  const result = await query(
    `INSERT INTO cms_pages (slug, content, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (slug) DO UPDATE
       SET content = EXCLUDED.content,
           updated_at = NOW()
     RETURNING updated_at`,
    [HOME_PAGE_SLUG, JSON.stringify(content)],
  );
  return {
    source: 'postgres',
    content,
    updatedAt: result.rows[0]?.updated_at
      ? new Date(result.rows[0].updated_at).toISOString()
      : new Date().toISOString(),
  };
}

export async function saveHomeSection(sectionKey, sectionValue) {
  const allowed = new Set(HOME_SECTIONS.map((item) => item.key));
  if (!allowed.has(sectionKey)) {
    throw new Error(`Unknown home section “${sectionKey}”.`);
  }
  const current = await getHomeContent();
  const next = {
    ...current.content,
    [sectionKey]: sectionValue,
  };
  return saveHomeContent(next);
}
