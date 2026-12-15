/**
 * Single source of truth for the Others catalog page.
 * Nav and /others read from here — labels, bags, sleeves, inserts, mailers, and related formats.
 */

import { SHOP_CATEGORY_PRODUCT_SLUGS } from './shopCategoryProductSlugs.js';

const IMAGE_FALLBACK = '/images/box-styles/style-diagram.jpg';

const IMAGES = {
  label: '/images/box-styles/reverse-tuck-end.png',
  bag: '/images/box-styles/pillow-box.png',
  wrap: '/images/box-styles/double-glue-side-wall.png',
  sleeve: '/images/box-styles/four-corner-display-lid.png',
  insert: '/images/box-styles/briefcase-gift-box.png',
  mailer: '/images/box-styles/four-corner-display-lid.png',
  pouch: '/images/box-styles/style-diagram.jpg',
  card: '/images/box-styles/reverse-tuck-end.png',
};

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\//g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** @typedef {{ name: string, uses: string, image?: string, featured?: boolean }} OtherProductSeed */

/** @type {OtherProductSeed[]} */
export const SHOP_OTHERS_PRODUCTS = [
  {
    name: 'Custom Product Labels',
    uses: 'Cosmetics, food, beverage, health, pharma, candles, pet and retail.',
    image: IMAGES.label,
    featured: true,
  },
  {
    name: 'Custom Roll Labels',
    uses: 'Product labels supplied in roll format; confirm available finishing and dispensing formats.',
    image: IMAGES.label,
    featured: true,
  },
  {
    name: 'Custom Sheet Labels',
    uses: 'Sheet-format labels for short runs, kits, and multi-SKU labelling where roll dispensing is not required.',
    image: IMAGES.label,
  },
  {
    name: 'Custom Stickers',
    uses: 'Brand, promotional, sealing and packaging stickers.',
    image: IMAGES.label,
    featured: true,
  },
  {
    name: 'Custom Hang Tags',
    uses: 'Apparel, fashion, gifts and retail products.',
    image: IMAGES.card,
    featured: true,
  },
  {
    name: 'Custom Paper Bags',
    uses: 'Retail, apparel, cosmetics, jewelry, food and gifts.',
    image: IMAGES.bag,
    featured: true,
  },
  {
    name: 'Custom Gift Bags',
    uses: 'Gift, luxury, retail and event packaging.',
    image: IMAGES.bag,
  },
  {
    name: 'Custom Printed Tissue Paper',
    uses: 'Apparel, gifts, cosmetics, jewelry and e-commerce unboxing.',
    image: IMAGES.wrap,
  },
  {
    name: 'Custom Gift Wrapping Paper',
    uses: 'Retail, gifting, seasonal and promotional use.',
    image: IMAGES.wrap,
  },
  {
    name: 'Custom Packaging Sleeves',
    uses: 'Food, cosmetics, apparel, gifts and product bundling.',
    image: IMAGES.sleeve,
    featured: true,
  },
  {
    name: 'Custom Belly Bands',
    uses: 'Books, apparel, food, cosmetics and gift sets.',
    image: IMAGES.sleeve,
  },
  {
    name: 'Custom Packaging Inserts & Dividers',
    uses: 'Rigid boxes, kits, mailers and multi-product sets.',
    image: IMAGES.insert,
  },
  {
    name: 'Custom Product / Information Cards',
    uses: 'Thank-you, care, instruction, warranty and brand cards.',
    image: IMAGES.card,
  },
  {
    name: 'Custom Backing Cards',
    uses: 'Jewelry, accessories, small retail products and display.',
    image: IMAGES.card,
  },
  {
    name: 'Custom Paper Wraps',
    uses: 'Product wrapping and bundling, subject to material suitability.',
    image: IMAGES.wrap,
  },
  {
    name: 'Custom Corrugated Mailers',
    uses: 'E-commerce and subscription brands.',
    image: IMAGES.mailer,
    featured: true,
  },
  {
    name: 'Custom Shipping Cartons',
    uses: 'E-commerce, wholesale and product distribution.',
    image: IMAGES.mailer,
  },
  {
    name: 'Custom Display Packaging',
    uses: 'Retail counters, product launches and promotional displays.',
    image: IMAGES.insert,
  },
  {
    name: 'Custom Mylar Bags / Pouches',
    uses: 'Flexible pouches for snacks, supplements, and specialty products when the required laminate structures are available.',
    image: IMAGES.pouch,
  },
];

/** Flat product list for nav + page cards. */
export const OTHER_PRODUCTS = SHOP_OTHERS_PRODUCTS.map((product, index) => {
  const slug = slugify(product.name);
  const productSlug = SHOP_CATEGORY_PRODUCT_SLUGS.others?.[slug] || slug;
  return {
    slug,
    productSlug,
    href: `/${productSlug}`,
    title: product.name,
    definition: product.uses,
    code: `Other - ${String(index + 1).padStart(2, '0')}`,
    image: product.image || IMAGE_FALLBACK,
    featured: Boolean(product.featured),
  };
});

export const FEATURED_OTHER_PRODUCTS = OTHER_PRODUCTS.filter((item) => item.featured);

/** Products shown in header menus when a mega/mobile list is needed. */
export const OTHER_MENU_ITEMS = (() => {
  const featured = FEATURED_OTHER_PRODUCTS;
  const rest = OTHER_PRODUCTS.filter((item) => !item.featured);
  return [...featured, ...rest];
})();

export function getOtherProduct(slug) {
  const needle = String(slug || '').trim().toLowerCase();
  if (!needle) return null;
  return OTHER_PRODUCTS.find((item) => item.slug === needle) || null;
}
