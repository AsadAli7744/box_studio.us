/**
 * PDP seed for Shop By Material, Box By Style, and Others.
 * Merged into the public catalog alongside buildShopCatalogSeed().
 */

import { BOX_STYLES } from './boxStyles.js';
import { BOX_MATERIALS } from './shopByMaterial.js';
import { OTHER_PRODUCTS } from './shopOthers.js';
import {
  buildProductKeywords,
  buildProductMetaDescription,
  buildProductMetaTitle,
  buildProductSeoDescription,
  buildProductSeoShort,
  clipSeoText,
} from './seoContent.js';
import { productOgImagePath, resolveProductImage } from './productImages.js';

export const CATEGORY_PLACEHOLDER_IMAGE = '/images/box-styles/style-diagram.jpg';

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

function withCustomPrefix(title) {
  const name = String(title || '').trim();
  return name.startsWith('Custom ') ? name : `Custom ${name}`;
}

function faqs(name) {
  return [
    {
      q: 'What is the minimum order quantity (MOQ)?',
      a: 'The minimum order quantity (MOQ) is 1,000 pcs. Custom printed packaging quotes and production runs start at 1,000 units. Rigid-box programs may start at 500 pieces when confirmed on the quote.',
    },
    {
      q: `Can I get a sample of ${name} before production?`,
      a: 'Where the product and process allow, we can arrange a structural sample and a printed proof before the full production run. Some formats are manufactured directly and cannot be sampled.',
    },
    {
      q: 'How do I request a quote?',
      a: 'Open the product page, share dimensions, quantity, materials/finishes, and artwork notes, then submit the quote form. Box Studio confirms structure, timeline, and pricing from that brief.',
    },
    {
      q: 'Where is packaging produced and who arranges shipping?',
      a: 'Production is based in Karachi, Pakistan. We primarily work with U.S.-based companies and brands. Customers arrange and pay for shipping separately once the order is ready.',
    },
  ];
}

function buildProduct({
  name,
  slug,
  industry,
  industryName,
  structure,
  note,
  uses,
  fitBody,
  quoteBody,
  structureText,
  measurement,
  structuralOptions,
  materialIds = ['paperboard', 'kraft-board'],
  finishIds = ['matte', 'gloss', 'foil', 'emboss', 'spot-uv'],
  insertIds = ['none', 'cradle', 'dividers', 'tissue', 'advice'],
  image,
}) {
  const detail = String(note || '').trim();
  const mainImage = resolveProductImage({
    name,
    slug,
    structure,
    preferred: image,
    fallback: CATEGORY_PLACEHOLDER_IMAGE,
  });
  return {
    slug,
    name,
    industry,
    structure,
    short: buildProductSeoShort(name, industryName, detail),
    meta: buildProductMetaDescription(name, industryName, detail),
    metaTitle: buildProductMetaTitle(name),
    keywords: buildProductKeywords(name, industryName).join(', '),
    moq: '1,000 pcs',
    description: buildProductSeoDescription(name, industryName, detail),
    images: [
      {
        src: mainImage,
        alt: `${name} — custom printed packaging from Box Studio`,
      },
    ],
    ogImage: productOgImagePath(slug),
    sections: [
      {
        heading: 'When this packaging fits',
        body: fitBody,
      },
      {
        heading: 'What to send with the quote',
        body: quoteBody,
      },
    ],
    uses,
    related: [],
    faqs: faqs(name),
    structureText,
    measurement,
    structuralOptions,
    materialIds,
    finishIds,
    insertIds,
    showOnHome: false,
    syncReciprocal: false,
    showInProducts: [],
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

export const PACKAGING_MATERIALS_INDUSTRY = {
  slug: 'packaging-materials',
  name: 'Packaging Materials',
  title: 'Packaging Materials',
  pathSlug: 'custom-packaging-materials',
  metaTitle: 'Custom Packaging Materials | Board, Kraft & More | Box Studio',
  metaDescription:
    'Browse packaging materials from Box Studio — rigid board, paperboard, corrugated, kraft, specialty papers, and more. Open a material page and request a quote.',
  keywords: 'packaging materials, paperboard packaging, kraft packaging, corrugated board, Box Studio',
  heroBg: '#f5efe6',
  image: CATEGORY_PLACEHOLDER_IMAGE,
  alt: 'Packaging materials from Box Studio',
  listed: true,
  intro: clipSeoText(
    'Browse packaging materials from Box Studio. Match board and paper options to your product, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.',
    220,
  ),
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
  faqs: [],
};

export const BOX_STYLES_INDUSTRY = {
  slug: 'box-styles',
  name: 'Box Styles',
  title: 'Box Styles',
  pathSlug: 'box-styles',
  metaTitle: 'Custom Box Styles & Packaging Formats | Box Studio',
  metaDescription:
    'Browse custom box styles from Box Studio — rigid boxes, folding cartons, mailers, trays, and specialty shapes. Open a style page and request a quote.',
  keywords: 'box styles, folding cartons, rigid boxes, corrugated mailers, custom carton structures, Box Studio',
  heroBg: '#f2efed',
  image: CATEGORY_PLACEHOLDER_IMAGE,
  alt: 'Box styles from Box Studio',
  listed: true,
  intro: clipSeoText(
    'Browse custom box styles by construction, opening method, and closure. Open a style page, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.',
    220,
  ),
  descriptionHeading: 'Custom box styles packaging',
  descriptionParagraphs: [
    {
      text: 'Box Studio produces custom printed packaging across rigid, folding carton, corrugated, and specialty constructions. Open a style page to match footprint and closure, then refine board and finishing on your quote.',
      tag: 'p',
      fontSize: '',
    },
  ],
  faqs: [],
};

export const PRINT_AND_INSERTS_INDUSTRY = {
  slug: 'print-and-inserts',
  name: 'Print & Inserts',
  title: 'Print & Inserts',
  pathSlug: 'print-and-inserts',
  metaTitle: 'Custom Labels, Bags, Inserts & Packaging Extras | Box Studio',
  metaDescription:
    'Browse labels, stickers, hang tags, bags, sleeves, inserts, mailers, and related packaging extras from Box Studio. Open a product page and request a quote.',
  keywords: 'custom labels, hang tags, paper bags, packaging sleeves, inserts, corrugated mailers, Box Studio',
  heroBg: '#eef2f0',
  image: CATEGORY_PLACEHOLDER_IMAGE,
  alt: 'Print and inserts packaging from Box Studio',
  listed: true,
  intro: clipSeoText(
    'Browse labels, bags, sleeves, inserts, mailers, and related formats that complete a packaging system. Request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.',
    220,
  ),
  descriptionHeading: 'Custom print and packaging extras',
  descriptionParagraphs: [
    {
      text: 'Beyond primary cartons, Box Studio supplies supporting packaging pieces that keep branding consistent across kits, retail packs, and shipments.',
      tag: 'p',
      fontSize: '',
    },
  ],
  faqs: [],
};

function buildMaterialProducts() {
  return BOX_MATERIALS.map((item) => {
    const name = withCustomPrefix(item.title);
    const slug = item.productSlug || `custom-${item.slug}`;
    return buildProduct({
      name,
      slug,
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
      image: item.image,
    });
  });
}

function buildStyleProducts() {
  return BOX_STYLES.map((item) => {
    const name = withCustomPrefix(item.title);
    const slug = item.productSlug || `custom-${item.slug}`;
    return buildProduct({
      name,
      slug,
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
      image: item.image,
    });
  });
}

function buildOtherProducts() {
  return OTHER_PRODUCTS.map((item) => {
    const name = item.title;
    const slug = item.productSlug || item.slug;
    const uses = String(item.definition || '').replace(/\.$/, '');
    const usesLower = uses ? `${uses.charAt(0).toLowerCase()}${uses.slice(1)}` : 'brand packaging programs';
    return buildProduct({
      name,
      slug,
      industry: 'print-and-inserts',
      industryName: 'Print & Inserts',
      structure: OTHER_STRUCTURE_MAP[item.slug] || STRUCTURE.kraft,
      note: item.definition,
      uses: [item.title, 'Print & Inserts', 'Brand packaging extras'],
      fitBody: `${item.title} are a strong fit for branded packaging programs across ${usesLower}.`,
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
      image: item.image,
    });
  });
}

/**
 * Industries + products for material / style / others PDPs.
 * Safe to merge with buildShopCatalogSeed() when slugs do not collide.
 */
export function buildShopCategoryCatalogSeed() {
  const industries = [
    PACKAGING_MATERIALS_INDUSTRY,
    BOX_STYLES_INDUSTRY,
    PRINT_AND_INSERTS_INDUSTRY,
  ];

  const materialProducts = buildMaterialProducts();
  const styleProducts = buildStyleProducts();
  const otherProducts = buildOtherProducts();

  for (const group of [materialProducts, styleProducts, otherProducts]) {
    for (const product of group) {
      product.related = relatedWithin(group, product.slug, 3);
    }
  }

  return {
    industries,
    products: [...materialProducts, ...styleProducts, ...otherProducts],
  };
}
