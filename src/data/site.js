export const site = {
  name: 'Box Studio',
  domain: 'www.boxstudio.us',
  url: (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SITE_URL
    ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
    : 'https://www.boxstudio.us'),
  description:
    'Design and order custom printed packaging boxes for cosmetics, skincare, makeup, fragrance, food, and retail brands. Sized to your product — request a quote from Box Studio (MOQ 1,000 pcs).',
  // Factual company summary used for structured data consistency.
  // Keep this aligned with visible site content; do not invent claims.
  summary:
    'Box Studio designs and manufactures custom printed packaging boxes in Karachi, Pakistan, primarily for U.S.-based companies and brands across beauty, food, healthcare, and retail. Capabilities include folding cartons, rigid boxes, kraft packaging, sleeves, trays, gift formats, and finishes such as foil, emboss, matte, and soft-touch. Brands choose a structure, confirm dimensions and materials, then request a quote for production; shipping is arranged by the client.',
  industriesServed: [
    'cosmetics and makeup',
    'skincare',
    'perfume and fragrance',
    'candles and home fragrance',
    'soap, bath and personal care',
    'supplements and wellness',
    'chocolate and confectionery',
    'food and bakery',
    'coffee and tea',
    'jewelry and accessories',
    'healthcare and pharmaceuticals',
    'apparel and fashion',
    'electronics and tech accessories',
    'pet products',
    'toys, games and collectibles',
    'e-commerce and subscription brands',
    'wine, beer and spirits',
    'CBD products',
    'cigars',
  ],
  packagingCapabilities: [
    'custom packaging',
    'printed packaging',
    'folding cartons',
    'rigid boxes',
    'kraft packaging',
    'sleeves and trays',
    'gift packaging',
  ],
  orderingProcess:
    'Review packaging options on the website, open a product or category page, then submit a quote request with product details, dimensions, and artwork guidance.',
  areaServed: 'United States',
  // Verified operating details — keep aligned with legal/commercial records.
  productionLocation: 'Karachi, Pakistan',
  usPresence: 'Los Angeles, United States',
  foundingYear: '',
  email: 'info@boxstudio.us',
  phone: '+1 225-483-5392',
  address: 'Karachi, Pakistan · Serving brands in the United States',
  social: {
    instagram: 'https://www.instagram.com/boxstudio.us',
    facebook: 'https://www.facebook.com/share/1C7TFxTZs1/',
    linkedin: 'https://www.linkedin.com/company/boxstudio-usa/',
  },
  /** Review profile links under product galleries. Placeholder: site URL until profiles are live. */
  reviews: {
    google: {
      label: 'Google reviews',
      href: 'https://www.boxstudio.us',
    },
    trustpilot: {
      label: 'Trustpilot reviews',
      href: 'https://www.boxstudio.us',
    },
  },
};

export function absoluteUrl(path = '/') {
  const origin = site.url.replace(/\/$/, '');
  if (!path || path === '/') return `${origin}/`;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export function configuredContact() {
  return {
    email: site.email.trim(),
    phone: site.phone.trim(),
    address: site.address.trim(),
  };
}
