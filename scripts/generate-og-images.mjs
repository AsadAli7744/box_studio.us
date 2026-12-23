/**
 * Crop product and page images to 1200x630 WebP Open Graph assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = process.cwd();
const publicRoot = path.join(root, 'public');
const mapPath = path.join(root, 'src', 'data', 'ogImageMap.json');

const PAGE_IMAGES = [
  '/images/hcp-home/hero-fantasy-eyes.webp',
  '/images/home-hero/premium-packaging-desktop.webp',
  '/images/home-hero/desktop.webp',
  '/images/home-hero/mobile.webp',
  '/images/premium-products-in-six-elegant-arches.png',
  '/images/hero-smooth.png',
  '/images/hero-boxes.jpg',
  '/images/about/beauty-collection.webp',
  '/images/hcp-home/update-snapshot.jpg',
  '/images/new-page/chromatic-beauty-ribbon.webp',
  '/images/new-page/campaign-hero.webp',
  '/images/cat-cosmetic-lineup.jpg',
  '/images/category-kraft-boxes.jpg',
];

function ogSlug(publicPath) {
  return publicPath
    .replace(/^\//, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function sourceFile(publicPath) {
  return path.join(publicRoot, publicPath.replace(/^\//, '').split('/').join(path.sep));
}

async function cropToOg(sourcePublicPath, destPublicPath) {
  const source = sourceFile(sourcePublicPath);
  const dest = sourceFile(destPublicPath);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing source image: ${sourcePublicPath}`);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(source)
    .rotate()
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .webp({ quality: 82 })
    .toFile(dest);
}

async function loadSeeds() {
  const industry = await import(pathToFileURL(path.join(root, 'src/data/shopByIndustry.js')).href);
  const category = await import(pathToFileURL(path.join(root, 'src/data/shopCategoryProducts.js')).href);
  const highlights = await import(pathToFileURL(path.join(root, 'src/data/highlights.js')).href);
  return {
    industrySeed: industry.buildShopCatalogSeed(),
    categorySeed: category.buildShopCategoryCatalogSeed(),
    highlightCards: highlights.highlightCards,
    getHighlight: highlights.getHighlight,
  };
}

async function main() {
  const { industrySeed, categorySeed, highlightCards, getHighlight } = await loadSeeds();
  const products = [...industrySeed.products, ...categorySeed.products];
  const map = {};

  for (const image of PAGE_IMAGES) {
    const dest = `/images/og/${ogSlug(image)}-1200x630.webp`;
    await cropToOg(image, dest);
    map[image] = dest;
  }

  for (const industry of [...industrySeed.industries, ...categorySeed.industries]) {
    for (const image of [industry.image, industry.heroImage].filter(Boolean)) {
      if (map[image]) continue;
      const dest = `/images/og/${ogSlug(image)}-1200x630.webp`;
      await cropToOg(image, dest);
      map[image] = dest;
    }
  }

  for (const card of highlightCards) {
    const article = getHighlight(card.slug);
    const image = article?.heroImage || card.image;
    if (!image || map[image]) continue;
    const dest = `/images/og/${ogSlug(image)}-1200x630.webp`;
    await cropToOg(image, dest);
    map[image] = dest;
  }

  let productCount = 0;
  for (const product of products) {
    const source = product.images?.[0]?.src;
    const dest = product.ogImage || `/images/products/${product.slug}-1200x630.webp`;
    await cropToOg(source, dest);
    map[source] = map[source] || dest;
    map[dest] = dest;
    productCount += 1;
  }

  fs.writeFileSync(mapPath, `${JSON.stringify(map, null, 2)}\n`);
  console.log(`Wrote ${Object.keys(map).length} OG map entries and ${productCount} product crops.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
