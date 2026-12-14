import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shop = await import(pathToFileURL(path.join(root, 'src/data/shopByIndustry.js')).href);
const seed = shop.buildShopCatalogSeed();

const live = new Set([
  '/',
  '/industries',
  '/quote',
  '/others',
  '/box-by-style',
  '/shop-by-material',
  '/about',
  '/updates',
  '/trends',
  '/beautiful-future',
  '/privacy',
  '/refund-shipping-policy',
  ...seed.products.map((p) => `/${p.slug}`),
  ...seed.industries.map((i) => `/${i.pathSlug}`),
]);

const productSlugs = new Set(seed.products.map((p) => p.slug));
const cfg = fs.readFileSync(path.join(root, 'next.config.mjs'), 'utf8');

// Collision check: product slug as redirect SOURCE to an industry path
const collisionRe = /'([a-z0-9\-]+)':\s*'(\/custom-[^']+)'/g;
const collisions = [];
let m;
while ((m = collisionRe.exec(cfg))) {
  if (productSlugs.has(m[1])) collisions.push({ slug: m[1], to: m[2] });
}

function hrefsIn(file) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  return [...text.matchAll(/href:\s*'(\/[^']+)'/g)].map((x) => x[1]);
}

function missing(list) {
  return [...new Set(list)].filter((h) => !live.has(h));
}

const packMissing = missing(hrefsIn('src/components/SlidingPackColumns.js'));
const footerMissing = missing(
  hrefsIn('src/components/HcpHomeChrome.js').filter((h) =>
    /industries|custom-|box-by-style|shop-by-material|others|skincare|cosmetics|perfume|healthcare|food|jewelry|about|quote|updates|privacy|refund/.test(
      h,
    ),
  ),
);
const highlightMissing = missing(
  [...fs.readFileSync(path.join(root, 'src/data/highlights.js'), 'utf8').matchAll(/linkHref:\s*'(\/[^']+)'/g)].map(
    (x) => x[1],
  ),
);

// All destination strings in config should be live
const destMissing = [
  ...cfg.matchAll(/:\s*'(?:I\.|P\.|[A-Z.]+)'/g), // skip
];
const stringDests = [...cfg.matchAll(/'(?:\/[a-z0-9\-\/]+)'/g)]
  .map((x) => x[0].slice(1, -1))
  .filter((d) => d.startsWith('/') && !d.includes(':'));
const redirectDestMissing = [...new Set(stringDests)].filter((d) => !live.has(d));

console.log(
  JSON.stringify(
    {
      collisions,
      packMissing,
      footerMissing,
      highlightMissing,
      redirectDestMissing,
      home3Exists: fs.existsSync(path.join(root, 'app/home-3/page.js')),
      home3RedirectInConfig: cfg.includes("source: '/home-3'"),
    },
    null,
    2,
  ),
);
