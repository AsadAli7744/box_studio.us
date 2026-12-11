/**
 * One-shot: remap catalog products from categories → industries,
 * seed industries into catalog.json, drop categories[].
 *
 * Usage: node scripts/migrate-categories-to-industries.js
 */
const fs = require('fs');
const path = require('path');

const CATEGORY_TO_INDUSTRY = {
  'cosmetics-and-makeup-boxes': 'cosmetics-makeup',
  'skincare-packaging-boxes': 'skincare',
  'perfume-and-fragrance-boxes': 'perfume-fragrance',
  'candles-and-home-fragrance-boxes': 'candles-home-fragrance',
  'soap-bath-and-personal-care-boxes': 'soap-bath-personal-care',
  'supplements-and-wellness-boxes': 'supplements-wellness',
  'chocolate-and-confectionery-boxes': 'chocolate-confectionery',
  'food-and-bakery-boxes': 'food-bakery',
  'coffee-and-tea-boxes': 'coffee-tea',
  'jewelry-and-accessories-boxes': 'jewelry-accessories',
  'healthcare-and-pharmaceuticals-boxes': 'healthcare-pharmaceuticals',
  'apparel-and-fashion-boxes': 'apparel-fashion',
  'electronics-and-tech-accessories-boxes': 'electronics-tech-accessories',
  'pet-products-boxes': 'pet-products',
  'toys-games-and-collectibles-boxes': 'toys-games-collectibles',
  'ecommerce-and-subscription-boxes': 'ecommerce-subscription-brands',
  'wine-beer-and-spirits-boxes': 'wine-beer-spirits',
  'cbd-products-boxes': 'cbd-products',
  'cigar-packaging-boxes': 'cigars',
  'box-styles': 'box-styles',
  'print-and-inserts': 'print-and-inserts',
};

function slugifySegment(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function industryPathSlug(name) {
  const core = slugifySegment(name);
  return core ? `custom-${core}-packaging-boxes` : '';
}

const EXTRA_INDUSTRIES = [
  {
    slug: 'box-styles',
    name: 'Box Styles',
    title: 'Box Styles',
    pathSlug: 'box-styles',
    metaTitle: 'Custom Box Styles & Packaging Formats | Box Studio',
    heroBg: '#f2efed',
    image: '/images/cat-all.jpg',
  },
  {
    slug: 'print-and-inserts',
    name: 'Print & Inserts',
    title: 'Print & Inserts',
    pathSlug: 'print-and-inserts',
    metaTitle: 'Custom Print & Packaging Inserts | Box Studio',
    heroBg: '#eef2f0',
    image: '/images/cat-all.jpg',
  },
];

async function main() {
  const { INDUSTRY_DEFINITIONS, getDefaultIndustryRecords } = await import(
    pathToFileURL(path.join(__dirname, '../src/data/industries.js')).href
  );

  const catalogPath = path.join(__dirname, '../content/catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const categories = Array.isArray(catalog.categories) ? catalog.categories : [];
  const byCategory = new Map(categories.map((item) => [item.slug, item]));

  const defaults = getDefaultIndustryRecords();
  const industries = [...defaults];

  for (const extra of EXTRA_INDUSTRIES) {
    if (industries.some((item) => item.slug === extra.slug)) continue;
    const cat = byCategory.get(extra.slug);
    industries.push({
      slug: extra.slug,
      name: extra.name,
      title: extra.title,
      pathSlug: extra.pathSlug || industryPathSlug(extra.name),
      metaTitle: cat?.metaTitle || extra.metaTitle || '',
      metaDescription: cat?.metaDescription || '',
      heroBg: extra.heroBg,
      image: cat?.image || extra.image,
      alt: cat?.alt || `${extra.title} from Box Studio`,
      intro:
        cat?.intro ||
        `Browse custom ${extra.name.toLowerCase()} from Box Studio. Review structures and finishes, then request a production quote.`,
      descriptionHeading: cat?.heading || extra.title,
      descriptionParagraphs: cat?.intro ? [cat.intro] : [],
      faqs: Array.isArray(cat?.faqs) ? cat.faqs : [],
    });
  }

  // Enrich default industries from linked category CMS copy where useful.
  for (const industry of industries) {
    const def = INDUSTRY_DEFINITIONS.find((item) => item.slug === industry.slug);
    const legacySlug = def?.categorySlugs?.[0];
    const cat = legacySlug ? byCategory.get(legacySlug) : byCategory.get(industry.slug);
    if (!cat) continue;
    if (!industry.metaDescription && cat.metaDescription) industry.metaDescription = cat.metaDescription;
    if ((!industry.image || industry.image === '/images/cat-all.jpg') && cat.image) industry.image = cat.image;
    if (!industry.alt && cat.alt) industry.alt = cat.alt;
    if (!industry.intro && cat.intro) industry.intro = cat.intro;
    if ((!industry.faqs || !industry.faqs.length) && cat.faqs?.length) industry.faqs = cat.faqs;
  }

  // Drop categorySlugs from stored industries.
  const cleanedIndustries = industries.map((item) => {
    const { categorySlugs, ...rest } = item;
    return rest;
  });

  const industrySlugs = new Set(cleanedIndustries.map((item) => item.slug));
  const unmapped = new Set();

  const products = (catalog.products || []).map((product) => {
    const fromIndustry = product.industry || product.industrySlug;
    const mapped = fromIndustry || CATEGORY_TO_INDUSTRY[product.category] || '';
    if (!mapped || !industrySlugs.has(mapped)) {
      unmapped.add(`${product.slug} ← ${product.category || fromIndustry || '(none)'}`);
    }
    const next = { ...product, industry: mapped || product.category || '' };
    delete next.category;
    delete next.categories;
    delete next.industrySlug;
    return next;
  });

  if (unmapped.size) {
    console.warn('Unmapped products:\n', [...unmapped].join('\n'));
    process.exitCode = 1;
  }

  const nextCatalog = {
    ...catalog,
    industries: cleanedIndustries,
    products,
  };
  delete nextCatalog.categories;

  fs.writeFileSync(catalogPath, `${JSON.stringify(nextCatalog, null, 2)}\n`);
  console.log(
    `Migrated ${products.length} products → industries; stored ${cleanedIndustries.length} industries; removed categories.`,
  );
}

function pathToFileURL(filePath) {
  const { pathToFileURL: toUrl } = require('url');
  return toUrl(filePath);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
