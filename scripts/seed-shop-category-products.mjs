/**
 * Seed full PDP records for Shop By Material, Box By Style, and Others.
 * Merges into content/catalog.json without duplicating existing product slugs.
 *
 * Usage: node scripts/seed-shop-category-products.mjs
 */

import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const root = process.cwd();
const catalogPath = path.join(root, 'content', 'catalog.json');

const PLACEHOLDER_IMAGE = '/images/box-styles/style-diagram.jpg';

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\//g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function cleanSpace(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function clip(value = '', max = 158) {
  const text = cleanSpace(value);
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[.,;:]+$/, '')}…`;
}

function unique(items = []) {
  const seen = new Set();
  return items.filter((item) => {
    const key = cleanSpace(item).toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function productSlugFromName(name) {
  const base = slugify(name);
  return base.startsWith('custom-') ? base : `custom-${base}`;
}

function metaTitle(name) {
  const title = `${cleanSpace(name)} | Custom Printed Packaging | Box Studio`;
  return title.length <= 65 ? title : clip(`${cleanSpace(name)} | Box Studio`, 60).replace(/…$/, '');
}

function metaDescription(name, note) {
  const detail = cleanSpace(note).replace(/\.$/, '');
  const lead = `Order ${cleanSpace(name)} from Box Studio.`;
  const middle = detail
    ? ` ${detail}.`
    : ' Sized to your product with print and finishing options.';
  return clip(`${lead}${middle} Request a quote — MOQ 1,000 pcs.`, 158);
}

function shortCopy(name, note) {
  const detail = cleanSpace(note).replace(/\.$/, '');
  return clip(
    detail
      ? `${cleanSpace(name)}: ${detail}. Request a production quote (MOQ 1,000 pcs).`
      : `${cleanSpace(name)} from Box Studio — sized to your product. Request a quote (MOQ 1,000 pcs).`,
    155,
  );
}

function longDescription(name, note) {
  const detail = cleanSpace(note).replace(/\.$/, '');
  return cleanSpace(
    [
      `${cleanSpace(name)} from Box Studio are custom manufactured for brands that need accurate fit, clear branding, and production-ready print.`,
      detail ? `${detail}.` : null,
      'Confirm dimensions, material, finishes, and quantity on your quote. Minimum order quantity (MOQ) is 1,000 pcs. Production begins after proof approval. Shipping is arranged by the client.',
    ]
      .filter(Boolean)
      .join(' '),
  );
}

function keywords(name, industryName) {
  const lower = cleanSpace(name).toLowerCase();
  const core = lower
    .replace(/^custom\s+/, '')
    .replace(/\s+boxes$/, '')
    .replace(/\s+box$/, '')
    .replace(/\s+packaging$/, '')
    .trim();
  const industry = cleanSpace(industryName).toLowerCase();
  return unique([
    lower,
    `${core} packaging`,
    `custom ${core}`,
    `custom ${lower}`,
    `printed ${lower}`,
    `wholesale ${lower}`,
    `order ${lower}`,
    industry ? `${industry} packaging` : '',
    'custom packaging boxes',
    'custom printed packaging',
    'Box Studio packaging',
  ]);
}

function faqs(name) {
  return [
    {
      q: 'What is the minimum order quantity (MOQ)?',
      a: 'The minimum order quantity (MOQ) is 1,000 pcs. Custom printed packaging quotes and production runs start at 1,000 units. Rigid-box programs may start at 500 pieces when confirmed on the quote.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
    {
      q: `Can I get a sample of ${name} before production?`,
      a: 'Where the product and process allow, we can arrange a structural sample and a printed proof before the full production run. Some formats are manufactured directly and cannot be sampled.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
    {
      q: 'How do I request a quote?',
      a: 'Open the product page, share dimensions, quantity, materials/finishes, and artwork notes, then submit the quote form. Box Studio confirms structure, timeline, and pricing from that brief.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
    {
      q: 'Where is packaging produced and who arranges shipping?',
      a: 'Production is based in Karachi, Pakistan. We primarily work with U.S.-based companies and brands. Customers arrange and pay for shipping separately once the order is ready.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
  ];
}

function sections(name, fitBody, quoteBody) {
  return [
    {
      heading: 'When this packaging fits',
      body: fitBody || `${name} is a strong fit when you need branded packaging matched to your product, retail presentation, or fulfillment workflow.`,
      headingTag: 'h3',
      bodyTag: 'p',
      headingFontSize: '',
      bodyFontSize: '',
    },
    {
      heading: 'What to send with the quote',
      body:
        quoteBody ||
        'Share internal dimensions or flat size, quantity, preferred materials and finishes, and artwork notes so Box Studio can confirm structure and pricing.',
      headingTag: 'h3',
      bodyTag: 'p',
      headingFontSize: '',
      bodyFontSize: '',
    },
  ];
}

function buildProduct({
  name,
  industry,
  industryName,
  structure,
  note,
  uses,
  related = [],
  structureText = '',
  measurement = '',
  structuralOptions = [],
  materialIds = ['paperboard', 'kraft-board'],
  finishIds = ['matte', 'gloss', 'foil', 'emboss', 'spot-uv'],
  insertIds = ['none', 'cradle', 'dividers', 'tissue', 'advice'],
  fitBody,
  quoteBody,
}) {
  const slug = productSlugFromName(name);
  const short = shortCopy(name, note);
  const meta = metaDescription(name, note);
  return {
    slug,
    name,
    industry,
    structure,
    short,
    meta,
    metaTitle: metaTitle(name),
    keywords: keywords(name, industryName),
    moq: '1,000 pcs',
    description: longDescription(name, note),
    images: [
      {
        src: PLACEHOLDER_IMAGE,
        alt: `${name} — custom printed packaging from Box Studio`,
      },
    ],
    sections: sections(name, fitBody, quoteBody),
    uses,
    related,
    showOnHome: false,
    syncReciprocal: false,
    showInProducts: [],
    faqs: faqs(name),
    structureText,
    measurement,
    structuralOptions,
    materialIds,
    finishIds,
    insertIds,
    nameTag: 'h1',
    shortTag: 'p',
    descriptionTag: 'p',
    nameFontSize: '',
    shortFontSize: '',
    descriptionFontSize: '',
  };
}

const STRUCTURE = {
  ste: 'straight-tuck-end-box',
  rte: 'reverse-tuck-end-box',
  auto: 'auto-lock-bottom-box',
  sleeve: 'sleeve-and-tray-box',
  magnetic: 'magnetic-closure-rigid-box',
  twoPiece: 'two-piece-lid-and-base-box',
  drawer: 'rigid-drawer-box',
  shipping: 'shipping-box',
  mailer: 'die-cut-mailer-box',
  rollEnd: 'roll-end-tuck-mailer',
  kraft: 'kraft-product-box',
  window: 'window-gift-box',
  gift: 'foldable-gift-box',
};

const STYLE_STRUCTURE_MAP = {
  'magnetic-closure-boxes': STRUCTURE.magnetic,
  'two-piece-rigid-boxes-lid-and-base': STRUCTURE.twoPiece,
  'lift-off-lid-boxes': STRUCTURE.twoPiece,
  'shoulder-neck-boxes': STRUCTURE.twoPiece,
  'drawer-slide-boxes': STRUCTURE.drawer,
  'book-style-boxes': STRUCTURE.magnetic,
  'hinged-lid-boxes': STRUCTURE.magnetic,
  'collapsible-rigid-boxes': STRUCTURE.gift,
  'tray-and-sleeve-rigid-boxes': STRUCTURE.sleeve,
  'straight-tuck-end-boxes': STRUCTURE.ste,
  'reverse-tuck-end-boxes': STRUCTURE.rte,
  'tuck-top-boxes': STRUCTURE.ste,
  'tuck-top-snap-lock-bottom-boxes': STRUCTURE.auto,
  'crash-lock-auto-lock-bottom-boxes': STRUCTURE.auto,
  '1-2-3-bottom-snap-lock-cartons': STRUCTURE.auto,
  'seal-end-cartons': STRUCTURE.ste,
  'sleeve-boxes': STRUCTURE.sleeve,
  'tray-and-sleeve-boxes': STRUCTURE.sleeve,
  'window-cartons': STRUCTURE.window,
  'pillow-boxes': STRUCTURE.gift,
  'gable-boxes': STRUCTURE.kraft,
  'four-corner-six-corner-tray-boxes': STRUCTURE.sleeve,
  'dispenser-boxes': STRUCTURE.auto,
  'hanger-boxes': STRUCTURE.ste,
  'display-counter-display-boxes': STRUCTURE.sleeve,
  'corrugated-mailer-boxes': STRUCTURE.mailer,
  'regular-slotted-cartons-rsc': STRUCTURE.shipping,
  'die-cut-corrugated-boxes': STRUCTURE.mailer,
  'pizza-boxes': STRUCTURE.mailer,
  'burger-and-clamshell-boxes': STRUCTURE.kraft,
  'food-trays-and-open-trays': STRUCTURE.sleeve,
  'literature-book-mailers': STRUCTURE.rollEnd,
  'roll-end-tuck-front-mailers': STRUCTURE.rollEnd,
  'one-piece-folder-boxes': STRUCTURE.rollEnd,
  'square-boxes': STRUCTURE.ste,
  'rectangular-boxes': STRUCTURE.ste,
  'round-boxes': STRUCTURE.twoPiece,
  'hexagon-boxes': STRUCTURE.gift,
  'heart-shaped-boxes': STRUCTURE.gift,
  'triangle-boxes': STRUCTURE.gift,
  'cone-tube-style-paper-packaging': STRUCTURE.kraft,
  'custom-die-cut-boxes': STRUCTURE.mailer,
  'window-display-boxes': STRUCTURE.window,
};

const MATERIAL_STRUCTURE_MAP = {
  'rigid-board-packaging': STRUCTURE.magnetic,
  'folding-carton-board-paperboard-packaging': STRUCTURE.ste,
  'art-card-packaging': STRUCTURE.ste,
  'corrugated-board-packaging': STRUCTURE.mailer,
  'kraft-paper-and-kraft-board-packaging': STRUCTURE.kraft,
  'specialty-and-textured-paper-packaging': STRUCTURE.gift,
  'recycled-paperboard-packaging': STRUCTURE.ste,
  'coated-paper-packaging': STRUCTURE.ste,
  'flexible-packaging-mylar-bags': STRUCTURE.kraft,
  'tissue-paper': STRUCTURE.kraft,
  'wrapping-paper': STRUCTURE.kraft,
};

const OTHER_STRUCTURE_MAP = {
  'custom-product-labels': STRUCTURE.kraft,
  'custom-roll-labels': STRUCTURE.kraft,
  'custom-sheet-labels': STRUCTURE.kraft,
  'custom-stickers': STRUCTURE.kraft,
  'custom-hang-tags': STRUCTURE.kraft,
  'custom-paper-bags': STRUCTURE.kraft,
  'custom-gift-bags': STRUCTURE.kraft,
  'custom-printed-tissue-paper': STRUCTURE.kraft,
  'custom-gift-wrapping-paper': STRUCTURE.kraft,
  'custom-packaging-sleeves': STRUCTURE.sleeve,
  'custom-belly-bands': STRUCTURE.sleeve,
  'custom-packaging-inserts-and-dividers': STRUCTURE.sleeve,
  'custom-product-information-cards': STRUCTURE.kraft,
  'custom-backing-cards': STRUCTURE.kraft,
  'custom-paper-wraps': STRUCTURE.kraft,
  'custom-corrugated-mailers': STRUCTURE.mailer,
  'custom-shipping-cartons': STRUCTURE.shipping,
  'custom-display-packaging': STRUCTURE.sleeve,
  'custom-mylar-bags-pouches': STRUCTURE.kraft,
};

const MATERIALS_INDUSTRY = {
  slug: 'packaging-materials',
  name: 'Packaging Materials',
  title: 'Packaging Materials',
  pathSlug: 'custom-packaging-materials',
  metaTitle: 'Custom Packaging Materials | Board, Kraft & More | Box Studio',
  metaDescription:
    'Browse packaging materials from Box Studio — rigid board, paperboard, corrugated, kraft, specialty papers, and more. Open a material page and request a quote.',
  heroBg: '#f5efe6',
  image: PLACEHOLDER_IMAGE,
  alt: 'Packaging materials from Box Studio',
  intro:
    'Browse packaging materials from Box Studio. Match board and paper options to your product, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.',
  descriptionHeading: 'Custom packaging materials',
  descriptionParagraphs: [
    {
      text: 'Box Studio manufactures custom printed packaging across rigid board, folding carton board, corrugated, kraft, and specialty papers. Open a material page to review fit, then confirm specs on your quote.',
      tag: 'p',
      fontSize: '',
    },
    {
      text: 'Production is based in Karachi, Pakistan, and we primarily work with U.S.-based companies and brands. Shipping is arranged by the client.',
      tag: 'p',
      fontSize: '',
    },
  ],
  titleTag: 'h1',
  introTag: 'p',
  descriptionHeadingTag: 'h2',
  titleFontSize: '',
  introFontSize: '',
  descriptionHeadingFontSize: '',
  faqs: [
    {
      q: '1. What packaging materials can I order?',
      a: 'This collection covers rigid board, paperboard, corrugated, kraft, specialty and recycled stocks, plus related wraps and flexible formats where available. Open a material page for details, then request a quote.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
    {
      q: '2. What is the minimum order quantity?',
      a: 'Standard production usually starts at 1,000 pieces. Rigid-box programs may start at 500 pieces when confirmed on the quote.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
    {
      q: '3. Do I approve a proof before production?',
      a: 'Yes. After specs and pricing are confirmed, we prepare a digital proof. Production starts only after you approve it.',
      qTag: 'h3',
      aTag: 'p',
      qFontSize: '',
      aFontSize: '',
    },
  ],
};

async function loadSeeds() {
  // Inline seeds from the source modules by dynamic import via next-less path:
  // read JS files as text and eval is unsafe — instead duplicate the name/note lists
  // by importing through a tiny adapter that doesn't pull Next deps.
  const materialMod = await import(pathToFileURL(path.join(root, 'src/data/shopByMaterial.js')).href).catch(() => null);
  const styleMod = await import(pathToFileURL(path.join(root, 'src/data/boxStyles.js')).href).catch(() => null);
  const otherMod = await import(pathToFileURL(path.join(root, 'src/data/shopOthers.js')).href).catch(() => null);

  if (!materialMod || !styleMod || !otherMod) {
    throw new Error('Could not import shop category seed modules. Ensure they are plain ESM.');
  }

  return {
    materials: materialMod.BOX_MATERIALS,
    styles: styleMod.BOX_STYLES,
    others: otherMod.OTHER_PRODUCTS,
  };
}

function relatedWithin(products, slug, count = 3) {
  return products
    .filter((item) => item.slug !== slug)
    .slice(0, count)
    .map((item) => ({
      slug: item.slug,
      note: `Compare packaging options for ${item.name}.`,
    }));
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const refresh = process.argv.includes('--refresh');

  let materials;
  let styles;
  let others;
  try {
    ({ materials, styles, others } = await loadSeeds());
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  const plannedSlugs = new Set([
    ...materials.map((item) => productSlugFromName(item.title.startsWith('Custom ') ? item.title : `Custom ${item.title}`)),
    ...styles.map((item) => productSlugFromName(item.title.startsWith('Custom ') ? item.title : `Custom ${item.title}`)),
    ...others.map((item) => productSlugFromName(item.title)),
  ]);

  // Remove prior placeholder-seeded category PDPs so --refresh can rewrite copy.
  // Keep older catalog products that already had real imagery / industry content.
  if (refresh) {
    catalog.products = (catalog.products || []).filter((item) => {
      const isPlaceholder = item?.images?.[0]?.src === PLACEHOLDER_IMAGE;
      const isCategoryIndustry = ['packaging-materials', 'box-styles', 'print-and-inserts'].includes(item?.industry);
      return !(isPlaceholder && isCategoryIndustry && plannedSlugs.has(item.slug));
    });
  }

  const existing = new Set((catalog.products || []).map((item) => item.slug));
  const created = [];
  const skipped = [];

  // Ensure packaging-materials industry exists / stays current
  if (!Array.isArray(catalog.industries)) catalog.industries = [];
  const industryIndex = catalog.industries.findIndex((item) => item.slug === MATERIALS_INDUSTRY.slug);
  if (industryIndex >= 0) catalog.industries[industryIndex] = MATERIALS_INDUSTRY;
  else catalog.industries.push(MATERIALS_INDUSTRY);

  const materialProducts = materials.map((item) =>
    buildProduct({
      name: item.title.startsWith('Custom ') ? item.title : `Custom ${item.title}`,
      industry: 'packaging-materials',
      industryName: 'Packaging Materials',
      structure: MATERIAL_STRUCTURE_MAP[item.slug] || STRUCTURE.ste,
      note: item.definition,
      uses: [item.title, 'Packaging Materials', 'Retail and brand packaging'],
      fitBody: `Choose ${item.title.toLowerCase()} when material performance matters as much as print. ${item.definition}`,
      quoteBody:
        'Share the structure you need, internal dimensions, quantity, print finishes, and any recycled-content or barrier requirements so we can confirm the right board or paper stock.',
      structureText:
        'Material selection determines board caliper, print surface, and structural strength. Final construction is confirmed against your product dimensions and finishing brief.',
      measurement:
        'Measure the packed product and add clearance for inserts or wraps. Confirm board grade and wrap stock on the quote so internal fit stays accurate.',
      structuralOptions: [
        'Board or paper grade matched to structure',
        'Print-ready surfaces where coated stocks apply',
        'Optional wraps, windows, and inserts',
      ],
    }),
  );

  const styleProducts = styles.map((item) => {
    const name = item.title.startsWith('Custom ') ? item.title : `Custom ${item.title}`;
    return buildProduct({
      name,
      industry: 'box-styles',
      industryName: 'Box Styles',
      structure: STYLE_STRUCTURE_MAP[item.slug] || STRUCTURE.ste,
      note: item.definition,
      uses: [item.title, item.groupLabel || 'Box Styles', 'Retail and e-commerce brands'],
      fitBody: `${name} are built for projects that need this construction: ${item.definition} Choose this style when opening method, closure, and footprint matter as much as print.`,
      quoteBody:
        'Share internal L×W×H, quantity, board preference, print finishes, and artwork notes. Note any window, insert, or display requirement with the quote.',
      structureText: `${item.definition} Final panels, glue seams, and closures are engineered to your approved dimensions and production proof.`,
      measurement:
        'Measure the product with any insert or tray in place. Provide internal length, width, and height. Do not include tuck length in carton height unless the style requires it.',
      structuralOptions: [
        item.definition,
        'Optional windows, hang tabs, or inserts where the style allows',
        'Print and finishing options confirmed on proof',
      ],
    });
  });

  const otherProducts = others.map((item) =>
    buildProduct({
      name: item.title,
      industry: 'print-and-inserts',
      industryName: 'Print & Inserts',
      structure: OTHER_STRUCTURE_MAP[item.slug] || STRUCTURE.kraft,
      note: item.definition,
      uses: [item.title, 'Print & Inserts', 'Brand packaging extras'],
      fitBody: (() => {
        const uses = item.definition.replace(/\.$/, '');
        const usesLower = uses.charAt(0).toLowerCase() + uses.slice(1);
        return `${item.title} are a strong fit for branded packaging programs across ${usesLower}.`;
      })(),
      quoteBody:
        'Share flat size or dimensions, quantity, material preference, print colors/finishes, and artwork notes. For bags, mailers, or cartons, include packed product size and weight guidance.',
      structureText: `${item.definition} Specs are confirmed against your artwork, size, and finishing brief before production.`,
      measurement:
        'Provide finished size (or roll/sheet specs for labels), quantity, and any hole, score, or adhesive requirements with the quote.',
      structuralOptions: [
        'Sized to your product or packaging system',
        'Print and finishing options on approved artwork',
        'Compatible with boxes, mailers, and retail sets',
      ],
      materialIds: ['paperboard', 'kraft-board'],
      finishIds: ['matte', 'gloss', 'foil', 'spot-uv'],
      insertIds: ['none', 'advice'],
    }),
  );

  // Attach related links within each group
  for (const group of [materialProducts, styleProducts, otherProducts]) {
    for (const product of group) {
      product.related = relatedWithin(group, product.slug, 3);
    }
  }

  const allNew = [...materialProducts, ...styleProducts, ...otherProducts];
  for (const product of allNew) {
    if (existing.has(product.slug)) {
      skipped.push(product.slug);
      continue;
    }
    catalog.products.push(product);
    existing.add(product.slug);
    created.push(product.slug);
  }

  // Write productSlug map sidecar for listing pages to consume without hardcoding
  const withCustomPrefix = (title) =>
    String(title || '').startsWith('Custom ') ? title : `Custom ${title}`;

  const slugMap = {
    materials: Object.fromEntries(
      materials.map((item) => [item.slug, productSlugFromName(withCustomPrefix(item.title))]),
    ),
    styles: Object.fromEntries(
      styles.map((item) => [item.slug, productSlugFromName(withCustomPrefix(item.title))]),
    ),
    others: Object.fromEntries(others.map((item) => [item.slug, productSlugFromName(item.title)])),
  };

  fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
  fs.writeFileSync(
    path.join(root, 'src/data/shopCategoryProductSlugs.js'),
    `/** Auto-generated by scripts/seed-shop-category-products.mjs — productSlug per category card slug */\nexport const SHOP_CATEGORY_PRODUCT_SLUGS = ${JSON.stringify(slugMap, null, 2)};\n`,
    'utf8',
  );

  console.log(
    JSON.stringify(
      {
        created: created.length,
        skippedExisting: skipped.length,
        productsTotal: catalog.products.length,
        industries: catalog.industries.length,
        sampleCreated: created.slice(0, 8),
        sampleSkipped: skipped.slice(0, 8),
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
