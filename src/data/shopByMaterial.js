/**
 * Single source of truth for Shop By Material.
 * Nav mega/mobile menus and /shop-by-material read from here.
 * Materials describe what packaging is made from.
 */

import { SHOP_CATEGORY_PRODUCT_SLUGS } from './shopCategoryProductSlugs.js';

const IMAGE_FALLBACK = '/images/box-styles/style-diagram.jpg';

const IMAGES = {
  rigid: '/images/box-styles/briefcase-gift-box.png',
  folding: '/images/box-styles/reverse-tuck-end.png',
  corrugated: '/images/box-styles/four-corner-display-lid.png',
  kraft: '/images/box-styles/double-glue-side-wall.png',
  specialty: '/images/box-styles/pillow-box.png',
  diagram: IMAGE_FALLBACK,
};

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\//g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** @typedef {{ name: string, covers: string, image?: string, featured?: boolean }} MaterialSeed */

/** @type {MaterialSeed[]} */
export const SHOP_BY_MATERIALS = [
  {
    name: 'Rigid Board Packaging',
    covers:
      'Greyboard-based rigid boxes wrapped with printed or specialty paper. Suited to premium gift, retail, and presentation structures with strong walls, crisp print wraps, and lasting shelf presence.',
    image: IMAGES.rigid,
    featured: true,
  },
  {
    name: 'Folding Carton Board / Paperboard Packaging',
    covers:
      'Paperboard for folding cartons across common board grades. Ideal for retail cartons and product sleeves with sharp print, light-to-medium protection, and efficient flat-pack shipping.',
    image: IMAGES.folding,
    featured: true,
  },
  {
    name: 'Art Card Packaging',
    covers:
      'Printed art-card cartons, sleeves, and similar products in available GSM ranges. Delivers high-quality graphics for cosmetics, confectionery, and branded retail packaging.',
    image: IMAGES.folding,
    featured: true,
  },
  {
    name: 'Corrugated Board Packaging',
    covers:
      'Fluted board for mailers, shipping cartons, pizza boxes, and protective packaging. Built for strength in transit with options from light e-commerce mailers to heavy-duty shippers.',
    image: IMAGES.corrugated,
    featured: true,
  },
  {
    name: 'Kraft Paper & Kraft Board Packaging',
    covers:
      'Kraft-look boxes, bags, sleeves, and wraps. Natural aesthetic with solid durability for eco-minded retail, foodservice, and unboxing experiences.',
    image: IMAGES.kraft,
    featured: true,
  },
  {
    name: 'Specialty & Textured Paper Packaging',
    covers:
      'Textured, colored, metallic-look, and premium wrapping papers. Used as wraps and overlays on rigid and carton structures where tactile finish and visual depth matter.',
    image: IMAGES.specialty,
  },
  {
    name: 'Recycled Paperboard Packaging',
    covers:
      'Paperboard packaging with confirmed recycled content where supplier documentation supports the claim. Suitable for cartons and boards when sustainability messaging must stay accurate.',
    image: IMAGES.kraft,
  },
  {
    name: 'Coated Paper Packaging',
    covers:
      'Coated stocks for printed packaging and wraps. Smooth surfaces support vivid color, fine detail, and consistent finish quality on cartons and brand wraps.',
    image: IMAGES.folding,
  },
  {
    name: 'Flexible Packaging / Mylar Bags',
    covers:
      'Flexible pouch family for bags and barrier packs. Laminate structures and barrier properties are specified only when verified for the product application.',
    image: IMAGES.diagram,
  },
  {
    name: 'Tissue Paper',
    covers:
      'Printed or plain tissue for wrapping and presentation. Soft protective layer for gifts, apparel, and unboxing inserts with optional brand print.',
    image: IMAGES.specialty,
  },
  {
    name: 'Wrapping Paper',
    covers:
      'Printed gift wrap and branded wrapping sheets or rolls. Used for gift presentation, kit wraps, and promotional packaging finishes.',
    image: IMAGES.specialty,
  },
];

/** Flat material list for nav + page cards. */
export const BOX_MATERIALS = SHOP_BY_MATERIALS.map((material, index) => {
  const slug = slugify(material.name);
  const productSlug = SHOP_CATEGORY_PRODUCT_SLUGS.materials?.[slug] || `custom-${slug}`;
  return {
    slug,
    productSlug,
    href: `/${productSlug}`,
    title: material.name,
    definition: material.covers,
    code: `Material - ${String(index + 1).padStart(2, '0')}`,
    image: material.image || IMAGE_FALLBACK,
    featured: Boolean(material.featured),
  };
});

export const FEATURED_BOX_MATERIALS = BOX_MATERIALS.filter((item) => item.featured);

/** Materials shown in the header mega / mobile Shop By Material menus. */
export const MATERIAL_MENU_ITEMS = (() => {
  const featured = FEATURED_BOX_MATERIALS;
  const rest = BOX_MATERIALS.filter((item) => !item.featured);
  return [...featured, ...rest].slice(0, 11);
})();

export function getBoxMaterial(slug) {
  const needle = String(slug || '').trim().toLowerCase();
  if (!needle) return null;
  return BOX_MATERIALS.find((item) => item.slug === needle) || null;
}
