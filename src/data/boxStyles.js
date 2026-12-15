/**
 * Single source of truth for Shop By Style.
 * Nav mega menu, mobile menu, /box-by-style, and home style carousel read from here.
 * This list is about physical construction, shape, opening method, and closure — not industries.
 */

import { SHOP_CATEGORY_PRODUCT_SLUGS } from './shopCategoryProductSlugs.js';

const STYLE_FALLBACK = '/images/box-styles/style-diagram.jpg';

const IMAGES = {
  tray: '/images/box-styles/four-corner-display-lid.png',
  sleeve: '/images/box-styles/double-glue-side-wall.png',
  pillow: '/images/box-styles/pillow-box.png',
  tuck: '/images/box-styles/reverse-tuck-end.png',
  gift: '/images/box-styles/briefcase-gift-box.png',
  diagram: STYLE_FALLBACK,
};

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\//g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * @typedef {{
 *   name: string,
 *   definition: string,
 *   image?: string,
 *   art?: string,
 *   featured?: boolean,
 * }} ShopStyleSeed
 *
 * @typedef {{
 *   id: string,
 *   label: string,
 *   codePrefix: string,
 *   intro: string,
 *   styles: ShopStyleSeed[],
 * }} ShopStyleGroup
 */

/** @type {ShopStyleGroup[]} */
export const SHOP_BY_STYLE_GROUPS = [
  {
    id: 'rigid',
    label: 'Rigid box styles',
    codePrefix: 'Rigid',
    intro: 'Premium rigid constructions with magnetic, lift-off, drawer, book-style, and tray formats.',
    styles: [
      {
        name: 'Magnetic Closure Boxes',
        definition: 'Rigid box with magnetic flap closure.',
        image: IMAGES.gift,
        art: 'briefcase',
        featured: true,
      },
      {
        name: 'Two-Piece Rigid Boxes (Lid & Base)',
        definition: 'Separate lid and base.',
        image: IMAGES.gift,
        art: 'briefcase',
        featured: true,
      },
      {
        name: 'Lift-Off Lid Boxes',
        definition: 'Removable lid over a rigid base.',
        image: IMAGES.gift,
        art: 'briefcase',
      },
      {
        name: 'Shoulder-Neck Boxes',
        definition: 'Rigid shoulder/neck construction.',
        image: IMAGES.diagram,
        art: 'briefcase',
      },
      {
        name: 'Drawer / Slide Boxes',
        definition: 'Inner tray slides out of outer sleeve.',
        image: IMAGES.sleeve,
        art: 'tray',
        featured: true,
      },
      {
        name: 'Book-Style Boxes',
        definition: 'Hinged book-opening rigid box.',
        image: IMAGES.gift,
        art: 'briefcase',
      },
      {
        name: 'Hinged Lid Boxes',
        definition: 'Attached lid construction.',
        image: IMAGES.gift,
        art: 'briefcase',
      },
      {
        name: 'Collapsible Rigid Boxes',
        definition: 'Fold-flat rigid construction; list only if offered.',
        image: IMAGES.diagram,
        art: 'briefcase',
      },
      {
        name: 'Tray & Sleeve Rigid Boxes',
        definition: 'Rigid tray with outer sleeve.',
        image: IMAGES.sleeve,
        art: 'tray',
      },
    ],
  },
  {
    id: 'folding-carton',
    label: 'Folding carton styles and closures',
    codePrefix: 'Folding',
    intro: 'Paperboard carton styles defined by tuck, lock, seal, sleeve, window, and display openings.',
    styles: [
      {
        name: 'Straight Tuck End Boxes',
        definition: 'Top and bottom tuck in the same direction.',
        image: IMAGES.tuck,
        art: 'straight',
        featured: true,
      },
      {
        name: 'Reverse Tuck End Boxes',
        definition: 'Top and bottom tuck in opposite directions.',
        image: IMAGES.tuck,
        art: 'tuck',
        featured: true,
      },
      {
        name: 'Tuck Top Boxes',
        definition: 'Tuck-in top closure.',
        image: IMAGES.tuck,
        art: 'tuck',
      },
      {
        name: 'Tuck Top / Snap Lock Bottom Boxes',
        definition: 'Tuck top with locking base.',
        image: IMAGES.tuck,
        art: 'lock',
      },
      {
        name: 'Crash Lock / Auto-Lock Bottom Boxes',
        definition: 'Pre-glued automatic base.',
        image: IMAGES.tuck,
        art: 'auto',
      },
      {
        name: '1-2-3 Bottom / Snap Lock Cartons',
        definition: 'Manual interlocking bottom; distinguish from auto-lock.',
        image: IMAGES.tuck,
        art: 'lock',
      },
      {
        name: 'Seal End Cartons',
        definition: 'Ends sealed/glued for product packing.',
        image: IMAGES.diagram,
        art: 'seal',
      },
      {
        name: 'Sleeve Boxes',
        definition: 'Printed sleeve around a tray or product.',
        image: IMAGES.sleeve,
        art: 'tray',
      },
      {
        name: 'Tray & Sleeve Boxes',
        definition: 'Tray plus outer sleeve.',
        image: IMAGES.sleeve,
        art: 'tray',
      },
      {
        name: 'Window Cartons',
        definition: 'Cartons with a viewing window.',
        image: IMAGES.diagram,
        art: 'window',
      },
      {
        name: 'Pillow Boxes',
        definition: 'Curved pillow-shaped folded carton.',
        image: IMAGES.pillow,
        art: 'pillow',
        featured: true,
      },
      {
        name: 'Gable Boxes',
        definition: 'Gable-top carton, often with handle.',
        image: IMAGES.diagram,
        art: 'header',
      },
      {
        name: 'Four-Corner / Six-Corner Tray Boxes',
        definition: 'Folded tray constructions.',
        image: IMAGES.tray,
        art: 'tray',
      },
      {
        name: 'Dispenser Boxes',
        definition: 'Perforated or dispensing opening where suitable.',
        image: IMAGES.diagram,
        art: 'dispenser',
      },
      {
        name: 'Hanger Boxes',
        definition: 'Cartons with hanging tab.',
        image: IMAGES.diagram,
        art: 'hanger',
      },
      {
        name: 'Display / Counter Display Boxes',
        definition: 'Retail display cartons.',
        image: IMAGES.tray,
        art: 'tray',
      },
    ],
  },
  {
    id: 'corrugated-shipping',
    label: 'Corrugated and shipping styles',
    codePrefix: 'Corrugated',
    intro: 'Mailers, slotted cartons, foodservice trays, and protective shipping constructions.',
    styles: [
      {
        name: 'Corrugated Mailer Boxes',
        definition: 'Self-locking mailer, commonly used for e-commerce.',
        image: IMAGES.diagram,
        art: 'rett',
        featured: true,
      },
      {
        name: 'Regular Slotted Cartons (RSC)',
        definition: 'Standard shipping carton.',
        image: IMAGES.diagram,
        art: 'seal',
      },
      {
        name: 'Die-Cut Corrugated Boxes',
        definition: 'Custom-cut protective or presentation structures.',
        image: IMAGES.diagram,
        art: 'triangle',
      },
      {
        name: 'Pizza Boxes',
        definition: 'Flat corrugated/paperboard pizza carton.',
        image: IMAGES.diagram,
        art: 'tray',
      },
      {
        name: 'Burger & Clamshell Boxes',
        definition: 'Foodservice clamshell-style carton.',
        image: IMAGES.diagram,
        art: 'tray',
      },
      {
        name: 'Food Trays & Open Trays',
        definition: 'Tray formats for takeaway or display.',
        image: IMAGES.tray,
        art: 'tray',
      },
      {
        name: 'Literature / Book Mailers',
        definition: 'Protective mailer for flat products.',
        image: IMAGES.diagram,
        art: 'rett',
      },
      {
        name: 'Roll-End Tuck-Front Mailers',
        definition: 'Mailer construction with tuck front.',
        image: IMAGES.diagram,
        art: 'rett',
      },
      {
        name: 'One-Piece Folder Boxes',
        definition: 'Flat-product protective packaging.',
        image: IMAGES.diagram,
        art: 'rett',
      },
    ],
  },
  {
    id: 'shape-specialty',
    label: 'Shape-led and specialty styles',
    codePrefix: 'Specialty',
    intro: 'Shape-led and specialty constructions for gift, display, and custom die-cut needs.',
    styles: [
      {
        name: 'Square Boxes',
        definition: 'Square footprint; can be rigid or folding carton.',
        image: IMAGES.gift,
        art: 'briefcase',
      },
      {
        name: 'Rectangular Boxes',
        definition: 'Rectangular footprint.',
        image: IMAGES.tuck,
        art: 'straight',
      },
      {
        name: 'Round Boxes',
        definition: 'Round rigid or paperboard construction, if offered.',
        image: IMAGES.diagram,
        art: 'pillow',
      },
      {
        name: 'Hexagon Boxes',
        definition: 'Six-sided construction, if offered.',
        image: IMAGES.diagram,
        art: 'triangle',
      },
      {
        name: 'Heart-Shaped Boxes',
        definition: 'Specialty gift construction, if offered.',
        image: IMAGES.diagram,
        art: 'pillow',
      },
      {
        name: 'Triangle Boxes',
        definition: 'Triangular packaging, if offered.',
        image: IMAGES.diagram,
        art: 'triangle',
      },
      {
        name: 'Cone / Tube-Style Paper Packaging',
        definition: 'Only if available from production partners.',
        image: IMAGES.diagram,
        art: 'header',
      },
      {
        name: 'Custom Die-Cut Boxes',
        definition: 'Custom structural shapes.',
        image: IMAGES.diagram,
        art: 'window',
      },
      {
        name: 'Window Display Boxes',
        definition: 'Product visibility with display function.',
        image: IMAGES.tray,
        art: 'window',
      },
    ],
  },
];

/** Flat list used by nav, /box-by-style, and related UI. */
export const BOX_STYLES = SHOP_BY_STYLE_GROUPS.flatMap((group) =>
  group.styles.map((style, index) => {
    const slug = slugify(style.name);
    const productSlug = SHOP_CATEGORY_PRODUCT_SLUGS.styles?.[slug] || `custom-${slug}`;
    return {
      slug,
      productSlug,
      href: `/${productSlug}`,
      title: style.name,
      definition: style.definition,
      code: `${group.codePrefix} - ${String(index + 1).padStart(2, '0')}`,
      groupId: group.id,
      groupLabel: group.label,
      art: style.art || 'tray',
      image: style.image || STYLE_FALLBACK,
      featured: Boolean(style.featured),
    };
  }),
);

export const FEATURED_BOX_STYLES = BOX_STYLES.filter((item) => item.featured);

/** Styles shown in the header mega / mobile Shop By Style menus. */
export const STYLE_MENU_ITEMS = (() => {
  const featured = FEATURED_BOX_STYLES;
  const rest = BOX_STYLES.filter((item) => !item.featured);
  return [...featured, ...rest].slice(0, 11);
})();

export function getBoxStyle(slug) {
  const needle = String(slug || '').trim().toLowerCase();
  if (!needle) return null;
  return BOX_STYLES.find((item) => item.slug === needle) || null;
}
