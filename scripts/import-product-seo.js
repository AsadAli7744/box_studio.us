/**
 * Rebuild catalog categories + products from Box_Studio_Product_SEO.md
 * Usage: node scripts/import-product-seo.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SEO_FILE =
  process.env.SEO_FILE ||
  path.join(
    process.env.USERPROFILE || '',
    '.cursor/projects/c-Users-DEV-MTJF-Desktop-projects-mtjfz-boxstudio/attachments/47540314-cc08-4b9b-b0fb-8cb4f18f1e05/Box_Studio_Product_SEO.md',
  );
const CATALOG_PATH = path.join(ROOT, 'content/catalog.json');

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

const INDUSTRY_META = {
  'Cosmetics & Makeup': {
    slug: 'cosmetics-and-makeup-boxes',
    image: '/images/industries/cosmetic packaging.webp',
    metaTitle: 'Custom Cosmetic Boxes & Makeup Packaging | Box Studio',
  },
  Skincare: {
    slug: 'skincare-packaging-boxes',
    image: '/images/industries/skincare.webp',
    metaTitle: 'Custom Skincare Packaging Boxes | Box Studio',
  },
  'Perfume & Fragrance': {
    slug: 'perfume-and-fragrance-boxes',
    image: '/images/industries/fragrance perfume packaging.webp',
    metaTitle: 'Custom Perfume Boxes & Fragrance Packaging | Box Studio',
  },
  'Candles & Home Fragrance': {
    slug: 'candles-and-home-fragrance-boxes',
    image: '/images/industries/closing/pastel-creams-folding-cartons.jpg',
    metaTitle: 'Custom Candle Boxes & Home Fragrance Packaging | Box Studio',
  },
  'Soap, Bath & Personal Care': {
    slug: 'soap-bath-and-personal-care-boxes',
    image: '/images/industries/skincare.webp',
    metaTitle: 'Custom Soap Boxes & Bath Product Packaging | Box Studio',
  },
  'Supplements & Wellness': {
    slug: 'supplements-and-wellness-boxes',
    image: '/images/industries/health and pharma.webp',
    metaTitle: 'Custom Supplement Boxes & Wellness Packaging | Box Studio',
  },
  'Chocolate & Confectionery': {
    slug: 'chocolate-and-confectionery-boxes',
    image: '/images/industries/food-restaurant-packaging.webp',
    metaTitle: 'Custom Chocolate & Candy Packaging Boxes | Box Studio',
  },
  'Food & Bakery': {
    slug: 'food-and-bakery-boxes',
    image: '/images/industries/food-restaurant-packaging.webp',
    metaTitle: 'Custom Food & Bakery Packaging Boxes | Box Studio',
  },
  'Coffee & Tea': {
    slug: 'coffee-and-tea-boxes',
    image: '/images/industries/food-restaurant-packaging.webp',
    metaTitle: 'Custom Coffee & Tea Packaging Boxes | Box Studio',
  },
  'Jewelry & Accessories': {
    slug: 'jewelry-and-accessories-boxes',
    image: '/images/industries/closing/reale-minis-gift-set.jpg',
    metaTitle: 'Custom Jewelry Boxes & Accessory Packaging | Box Studio',
  },
  'Healthcare & Pharmaceuticals': {
    slug: 'healthcare-and-pharmaceuticals-boxes',
    image: '/images/industries/health and pharma.webp',
    metaTitle: 'Custom Pharmaceutical & Healthcare Boxes | Box Studio',
  },
  'Apparel & Fashion': {
    slug: 'apparel-and-fashion-boxes',
    image: '/images/industries/luxury makeup.webp',
    metaTitle: 'Custom Apparel Boxes & Clothing Packaging | Box Studio',
  },
  'Electronics & Tech Accessories': {
    slug: 'electronics-and-tech-accessories-boxes',
    image: '/images/cat-all.jpg',
    metaTitle: 'Custom Electronics & Tech Accessory Boxes | Box Studio',
  },
  'Pet Products': {
    slug: 'pet-products-boxes',
    image: '/images/cat-all.jpg',
    metaTitle: 'Custom Pet Product Packaging Boxes | Box Studio',
  },
  'Toys, Games & Collectibles': {
    slug: 'toys-games-and-collectibles-boxes',
    image: '/images/industries/closing/collagen-beauty-gift-set.jpg',
    metaTitle: 'Custom Toy, Game & Collectible Boxes | Box Studio',
  },
  'E-commerce & Subscription Brands': {
    slug: 'ecommerce-and-subscription-boxes',
    image: '/images/industries/closing/reale-minis-gift-set.jpg',
    metaTitle: 'Custom Subscription Boxes for E-commerce | Box Studio',
  },
  'Wine, Beer & Spirits': {
    slug: 'wine-beer-and-spirits-boxes',
    image: '/images/industries/food-restaurant-packaging.webp',
    metaTitle: 'Custom Wine, Beer & Spirits Packaging Boxes | Box Studio',
  },
  'CBD Products': {
    slug: 'cbd-products-boxes',
    image: '/images/industries/health and pharma.webp',
    metaTitle: 'Custom CBD Boxes & Product Packaging | Box Studio',
  },
  Cigars: {
    slug: 'cigar-packaging-boxes',
    image: '/images/industries/closing/pastel-creams-folding-cartons.jpg',
    metaTitle: 'Custom Cigar Boxes & Cigar Packaging | Box Studio',
  },
  'Shop by Box Style': {
    slug: 'box-styles',
    image: '/images/cat-all.jpg',
    metaTitle: 'Custom Box Styles & Packaging Structures | Box Studio',
  },
  'Print & Inserts': {
    slug: 'print-and-inserts',
    image: '/images/cat-all.jpg',
    metaTitle: 'Custom Print & Packaging Inserts | Box Studio',
  },
};

const STRUCTURE_MAP = [
  [/magnetic/i, 'magnetic-closure-rigid-box'],
  [/drawer/i, 'rigid-drawer-box'],
  [/two-piece|gift boxes with lids|lid and base/i, 'two-piece-lid-and-base-box'],
  [/mailer|roll-end|book mailer/i, 'die-cut-mailer-box'],
  [/shipping|corrugated shipping/i, 'shipping-box'],
  [/window/i, 'window-gift-box'],
  [/sleeve|belly band|multipack sleeve/i, 'sleeve-and-tray-box'],
  [/auto-lock/i, 'auto-lock-bottom-box'],
  [/reverse tuck/i, 'reverse-tuck-end-box'],
  [/kraft/i, 'kraft-product-box'],
];

function pickStructure(name) {
  for (const [re, slug] of STRUCTURE_MAP) {
    if (re.test(name)) return slug;
  }
  return 'straight-tuck-end-box';
}

function parseSeoFile(md) {
  const sections = md.split(/^## /m).slice(1);
  const parsed = [];
  for (const section of sections) {
    const heading = section.split(/\n/)[0].trim().replace(/^\d+\.\s*/, '');
    const lines = section
      .split(/\n/)
      .filter((line) => line.startsWith('|') && !line.includes('Product heading') && !line.includes('---'));
    const products = lines
      .map((line) => {
        const normalized = line.replace(/\\\|/g, '⟦PIPE⟧');
        const cols = normalized
          .split('|')
          .map((part) => part.trim().replace(/⟦PIPE⟧/g, '|'))
          .filter(Boolean);
        return cols;
      })
      .filter((cols) => cols.length >= 3)
      .map(([name, metaTitle, meta]) => ({ name, metaTitle, meta }));
    if (!products.length) continue;
    parsed.push({ heading, products });
  }
  return parsed;
}

function defaultFaqs(productName) {
  return [
    {
      q: 'What is the minimum order quantity (MOQ)?',
      a: 'The minimum order quantity (MOQ) is 1,000 pcs. Custom printed packaging quotes and production runs start at 1,000 units.',
    },
    {
      q: `Can I get a sample of ${productName} before production?`,
      a: 'Yes. We can provide a structural sample to check fit, plus a printed proof before the full production run.',
    },
    {
      q: 'How do I request a quote?',
      a: 'Open the product page, share dimensions, quantity, finishes, and artwork notes, then submit the quote form. Box Studio confirms structure and pricing from that brief.',
    },
  ];
}

function buildImage(name, categoryImage) {
  return [
    {
      src: categoryImage || '/images/cat-all.jpg',
      alt: `${name} — custom printed packaging from Box Studio`,
    },
  ];
}

function main() {
  if (!fs.existsSync(SEO_FILE)) {
    throw new Error(`SEO file not found: ${SEO_FILE}`);
  }
  const md = fs.readFileSync(SEO_FILE, 'utf8');
  const sections = parseSeoFile(md);
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

  const categories = [];
  const products = [];
  const usedSlugs = new Set();
  const industryCategoryMap = {};

  for (const section of sections) {
    const meta = INDUSTRY_META[section.heading];
    if (!meta) {
      throw new Error(`Missing category mapping for section: ${section.heading}`);
    }
    const categorySlug = meta.slug;
    if (usedSlugs.has(categorySlug)) {
      throw new Error(`Duplicate category slug: ${categorySlug}`);
    }
    usedSlugs.add(categorySlug);
    industryCategoryMap[section.heading] = categorySlug;

    categories.push({
      slug: categorySlug,
      name: section.heading,
      heading: section.heading,
      eyebrow: 'Custom packaging',
      moq: '1,000 pcs',
      metaTitle: meta.metaTitle,
      metaDescription: `Browse ${section.heading.toLowerCase()} packaging from Box Studio. Open a product page to review structure details and request a production quote.`,
      image: meta.image,
      alt: `${section.heading} packaging from Box Studio`,
      short: `Custom ${section.heading.toLowerCase()} packaging for your brand.`,
      intro: `Explore custom printed packaging for ${section.heading.toLowerCase()}. Choose a product format, confirm dimensions and finishes, then request a quote.`,
      line: section.heading,
      faqs: [
        {
          q: `What packaging options are available for ${section.heading}?`,
          a: `Browse the ${section.heading} product pages for carton styles sized to common product formats, then request a quote with your dimensions and artwork.`,
        },
      ],
    });

    const categoryProductSlugs = [];
    for (const item of section.products) {
      let slug = slugify(item.name);
      if (!slug) throw new Error(`Could not slugify product: ${item.name}`);
      if (usedSlugs.has(slug)) {
        slug = `${slug}-${categorySlug}`;
      }
      if (usedSlugs.has(slug)) {
        throw new Error(`Duplicate product slug: ${slug}`);
      }
      usedSlugs.add(slug);
      categoryProductSlugs.push(slug);

      products.push({
        slug,
        name: item.name,
        category: categorySlug,
        categories: [categorySlug],
        structure: pickStructure(item.name),
        short: item.meta.slice(0, 140),
        meta: item.meta,
        metaTitle: item.metaTitle,
        moq: '1,000 pcs',
        description: `${item.meta} Box Studio manufactures custom printed packaging to your dimensions, with options for paperboard, kraft, windows, foil, and embossing.`,
        images: buildImage(item.name, meta.image),
        sections: [
          {
            heading: 'When this packaging fits',
            body: `${item.name} are a strong fit when you need branded packaging sized to your product and ready for retail or e-commerce presentation.`,
          },
          {
            heading: 'What to send with the quote',
            body: 'Share internal dimensions, quantity, preferred materials/finishes, and artwork notes so Box Studio can confirm structure and pricing.',
          },
        ],
        uses: [item.name.replace(/^Custom\s+/i, ''), section.heading, 'Retail and e-commerce brands'],
        related: [],
        showOnHome: false,
        syncReciprocal: false,
        showInProducts: [],
        faqs: defaultFaqs(item.name),
      });
    }

    // Wire related products within the same category
    for (let i = 0; i < categoryProductSlugs.length; i += 1) {
      const current = products.find((p) => p.slug === categoryProductSlugs[i]);
      const related = [];
      for (let offset = 1; offset <= 3; offset += 1) {
        const other = categoryProductSlugs[(i + offset) % categoryProductSlugs.length];
        if (!other || other === current.slug) continue;
        related.push({
          slug: other,
          note: `Compare packaging styles for ${products.find((p) => p.slug === other)?.name || other}.`,
        });
      }
      current.related = related;
    }
  }

  catalog.categories = categories;
  catalog.products = products;

  fs.writeFileSync(CATALOG_PATH, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`Wrote ${categories.length} categories and ${products.length} products to content/catalog.json`);
  console.log('Industry category map:');
  Object.entries(industryCategoryMap).forEach(([name, slug]) => {
    console.log(`- ${name} -> ${slug}`);
  });
}

main();
