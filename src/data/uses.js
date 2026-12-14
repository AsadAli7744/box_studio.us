export const uses = [
  {
    slug: 'cosmetics',
    name: 'Packaging for Skincare & Cosmetics',
    icon: 'drop',
    tags: ['cosmetics'],
    line: 'Jars, serums, bottles, and sets.',
    intro: 'A skincare brand needs a box that feels as considered as the formula. A tuck carton fits one jar or bottle. A rigid box fits a set someone will keep on a shelf.',
    description: 'Skincare packaging for jars, bottles, and sets. A tuck carton for one piece, a rigid box for a set. Request a quote.',
  },
  {
    slug: 'retail',
    name: 'Boxes for Products on a Shelf',
    icon: 'shelf',
    tags: ['retail'],
    line: 'The face of the product in a store.',
    intro: 'A retail product needs a box that can stand on a shelf and carry the name. Tuck cartons, sleeves, and window boxes do that. Say if it has to hang or stack.',
    description: 'Retail boxes for products that sit on a shelf. Tuck cartons, sleeves, and window boxes with room for your name.',
  },
  {
    slug: 'gifts',
    name: 'Gift Boxes People Want to Open',
    icon: 'gift',
    tags: ['gifts', 'gift-boxes'],
    line: 'For a product that is the present.',
    intro: 'A gift needs a box someone is glad to open. A window shows what is inside. A fold-flat cover stores easily. A rigid lid feels like part of the gift. Tissue or a cradle can be noted with the quote.',
    description: 'Gift boxes for products people give. Choose a window, a fold-flat cover, or a rigid lid, then request a quote.',
  },
  {
    slug: 'food',
    name: 'Cartons for Food Brands',
    icon: 'leaf',
    tags: ['food'],
    line: 'Dry goods that already have an inner pack.',
    intro: 'A food brand needs a carton around the product, usually with a bag or tray as the layer that touches the food. That fit is confirmed for your product. This site does not certify a box for food contact.',
    description: 'Food packaging cartons for dry goods, with an inner bag or tray as the contact layer. Suitability is confirmed with the quote.',
  },
  {
    slug: 'ecommerce',
    name: 'Mailer Boxes for Orders You Ship',
    icon: 'parcel',
    tags: ['e-commerce'],
    line: 'The box that arrives at the door.',
    intro: 'An online order needs a box the customer is willing to open. A mailer closes with a lid. A shipping carton closes with flaps and is often the outer box. Measure the product with anything packed around it.',
    description: 'Mailer boxes and shipping cartons for orders you send to customers. Compare the closures, then request a quote.',
  },
  {
    slug: 'corporate',
    name: 'Boxes for Client Gifts & Kits',
    icon: 'kit',
    tags: ['presentation'],
    line: 'Welcome kits and gifts with your name.',
    intro: 'A company gift needs a box that still feels right after it is opened. Magnetic lids, drawers, and lid-and-base boxes suit welcome kits, client gifts, and documents someone will keep.',
    description: 'Corporate gift boxes for welcome kits and client gifts. Magnetic lids, drawers, and a separate lid and base.',
  },
];

export function getUse(slug) {
  return uses.find((item) => item.slug === slug);
}

export const industries = [
  {
    id: 'all',
    name: 'Shop By Industry',
    href: '/industries',
    icon: 'parcel',
    intro: 'Every box is named for the product it holds. Open one to see that product in the box.',
  },
  {
    id: 'cosmetics-skincare',
    name: 'Cosmetics & Skincare',
    href: '/custom-cosmetics-and-skincare-packaging-boxes',
    icon: 'drop',
    line: 'Serums, creams, cosmetic cartons, and sets',
    intro: 'Custom packaging for cosmetics and skincare brands. Pick the product format you pack.',
  },
  {
    id: 'makeup-color-cosmetics',
    name: 'Makeup & Color Cosmetics',
    href: '/custom-makeup-and-color-cosmetics-packaging-boxes',
    icon: 'shelf',
    line: 'Lipstick, mascara, palettes, and kits',
    intro: 'Colour cosmetics packaging sized to tubes, compacts, and multi-item sets.',
  },
  {
    id: 'foodservice-restaurant',
    name: 'Foodservice & Restaurant',
    href: '/custom-foodservice-and-restaurant-packaging-boxes',
    icon: 'leaf',
    line: 'Burger, pizza, takeaway, and trays',
    intro: 'Foodservice cartons for takeaway, delivery, and counter service.',
  },
  {
    id: 'gifts-corporate-promotional',
    name: 'Gifts & Corporate',
    href: '/custom-gifts-corporate-and-promotional-packaging-boxes',
    icon: 'gift',
    line: 'Gift, hamper, and promotional boxes',
    intro: 'Gift and corporate packaging for presents, kits, and branded giveaways.',
  },
  {
    id: 'jewelry-watches-accessories',
    name: 'Jewelry & Accessories',
    href: '/custom-jewelry-watches-and-accessories-packaging-boxes',
    icon: 'kit',
    line: 'Ring, necklace, watch, and gift boxes',
    intro: 'Jewelry and accessory packaging with presentation-ready structures.',
  },
  {
    id: 'ecommerce-subscription-brands',
    name: 'E-commerce & Mailers',
    href: '/custom-e-commerce-and-subscription-brands-packaging-boxes',
    icon: 'parcel',
    line: 'Mailers, shipping, and subscription boxes',
    intro: 'Mailers and branded delivery packaging for online and subscription brands.',
  },
  {
    id: 'box-by-style',
    name: 'Shop By Style',
    href: '/box-by-style',
    icon: 'parcel',
    line: 'Rigid, folding carton, corrugated, trays',
    intro: 'Browse packaging by construction and opening style.',
  },
];

export function matchesIndustry(product, id) {
  if (!id || id === 'all') return true;
  const industry = industries.find((item) => item.id === id);
  if (!industry) return false;
  if (industry.category && product.category === industry.category) return true;
  if (industry.slugs?.includes(product.slug)) return true;
  if (industry.tags?.some((tag) => product.tags.includes(tag))) return true;
  return false;
}
