/**
 * Audit registered / linked URLs against the live Shop By Industry catalog.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const shop = await import(pathToFileURL(path.join(root, 'src/data/shopByIndustry.js')).href);
const highlights = await import(pathToFileURL(path.join(root, 'src/data/highlights.js')).href);
const { buildShopCatalogSeed, industryPathSlugFromName, SHOP_BY_INDUSTRY } = shop;
const seed = buildShopCatalogSeed();

const productSlugs = new Set(seed.products.map((p) => p.slug));
const industryPaths = new Set(seed.industries.map((i) => i.pathSlug));
const industrySlugs = new Set(seed.industries.map((i) => i.slug));
const highlightSlugs = new Set((highlights.highlightCards || []).map((c) => c.slug));

const staticRoutes = new Set([
  '/',
  '/about',
  '/industries',
  '/quote',
  '/privacy',
  '/refund-shipping-policy',
  '/box-by-style',
  '/shop-by-material',
  '/others',
  '/updates',
  '/trends',
  '/beautiful-future',
  '/home-3',
  '/admin',
  '/admin/home',
  '/admin/industries',
  '/admin/products',
  '/admin/about',
]);

function isKnown(pathname) {
  const p = pathname.replace(/\/$/, '') || '/';
  if (staticRoutes.has(p)) return 'static';
  if (p.startsWith('/updates/')) {
    const slug = p.slice('/updates/'.length);
    return highlightSlugs.has(slug) ? 'highlight' : 'missing-highlight';
  }
  if (p.startsWith('/admin')) return 'admin';
  const slug = p.slice(1);
  if (!slug || slug.includes('/')) return false;
  if (productSlugs.has(slug)) return 'product';
  if (industryPaths.has(slug)) return 'industry';
  if (industrySlugs.has(slug)) return 'industry-internal-slug';
  return false;
}

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', 'archive', '.git', 'agent-tools'].includes(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, files);
    else if (/\.(js|jsx|mjs|ts|tsx|md|json)$/.test(ent.name)) files.push(full);
  }
  return files;
}

const files = [
  ...walk(path.join(root, 'src')),
  ...walk(path.join(root, 'app')),
  path.join(root, 'next.config.mjs'),
];

const stringPaths = new Map();
const pathRe = /(['"`])(\/(?:[a-z0-9][\w\-/.]*))\1/gi;

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const rel = path.relative(root, file);
  let m;
  while ((m = pathRe.exec(text))) {
    let p = m[2].replace(/\/$/, '') || '/';
    if (
      p.startsWith('/images')
      || p.startsWith('/assets')
      || p.startsWith('/api')
      || p.startsWith('/favicon')
      || p.startsWith('/_next')
      || p.includes('${')
      || p.includes(':')
      || p.endsWith('.webp')
      || p.endsWith('.jpg')
      || p.endsWith('.png')
      || p.endsWith('.svg')
      || p.endsWith('.css')
      || p.endsWith('.js')
    ) {
      continue;
    }
    if (!stringPaths.has(p)) stringPaths.set(p, new Set());
    stringPaths.get(p).add(rel);
  }
}

const configText = fs.readFileSync(path.join(root, 'next.config.mjs'), 'utf8');
const destinations = new Set();
const destRe = /destination:\s*'(\/[^']*)'/g;
let dm;
while ((dm = destRe.exec(configText))) {
  destinations.add(dm[1].replace(/\/$/, '') || '/');
}

// Parse mapped destinations in legacy tables
const tableDestRe = /'([a-z0-9\-]+)':\s*'(\/[^']+)'/g;
const legacyMap = new Map();
while ((dm = tableDestRe.exec(configText))) {
  legacyMap.set(`/${dm[1]}`, dm[2].replace(/\/$/, '') || '/');
}

const brokenLinks = [];
for (const [p, locs] of stringPaths.entries()) {
  const kind = isKnown(p);
  if (!kind) {
    const viaRedirect = legacyMap.get(p);
    brokenLinks.push({
      path: p,
      redirectTo: viaRedirect || null,
      redirectTargetKnown: viaRedirect ? Boolean(isKnown(viaRedirect)) : false,
      refs: [...locs].slice(0, 6),
    });
  }
}

const redirectToMissing = [...destinations].filter((d) => !isKnown(d)).sort();

const thinProducts = seed.products.filter((p) => {
  const desc = String(p.description || '');
  return desc.length < 120;
});

// Products never linked from nav aside from industry listing — all industry products are linked on industry pages
const productsWithoutIndustry = seed.products.filter((p) => !industrySlugs.has(p.industry));

const report = {
  catalog: {
    industries: seed.industries.length,
    products: seed.products.length,
    highlights: highlightSlugs.size,
  },
  specialRoutes: {
    '/home-3': 'Registered app route; blocked in robots; alternate/experimental home — not in main nav',
    '/trends': 'Has page content; linked from llms/sitemap; check nav exposure',
    '/beautiful-future': 'Has page content; linked from llms/sitemap; check nav exposure',
    '/updates': 'Blog hub; in footer/nav',
  },
  redirectDestinationsMissing: redirectToMissing,
  deadOrStaleHardcodedPaths: brokenLinks
    .filter((b) => !b.path.startsWith('/admin'))
    .sort((a, b) => a.path.localeCompare(b.path)),
  thinProducts: thinProducts.slice(0, 20).map((p) => ({ slug: p.slug, name: p.name, len: p.description.length })),
  thinProductCount: thinProducts.length,
  productsWithoutIndustry: productsWithoutIndustry.map((p) => p.slug),
  industryPaths: [...industryPaths].sort(),
  footerSuspects: [
    '/cosmetics-and-makeup-boxes',
    '/skincare-packaging-boxes',
    '/perfume-and-fragrance-boxes',
    '/healthcare-and-pharmaceuticals-boxes',
    '/food-and-bakery-boxes',
    '/jewelry-and-accessories-boxes',
  ].map((p) => ({
    path: p,
    known: isKnown(p),
    redirectTo: legacyMap.get(p) || null,
    redirectTargetKnown: legacyMap.get(p) ? Boolean(isKnown(legacyMap.get(p))) : false,
  })),
};

const out = path.join(root, 'scripts/audit-urls-report.json');
fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
console.log('\nWrote', out);
