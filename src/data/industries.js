function slugifySegment(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const INDUSTRY_PAGE_FAQS = [
  {
    q: '1. How do I choose the right industry packaging path?',
    a: 'Start with the industry closest to your product — cosmetics, skincare, fragrance, food, healthcare, and more. Each path opens formats sized and finished for that category, so you can refine structure and request a quote faster.',
  },
  {
    q: '2. Can one brand order packaging across multiple industries?',
    a: 'Yes. Many brands run separate lines (for example skincare and fragrance). Browse each industry, then submit one quote with the styles and quantities you need, or send separate briefs if timelines differ.',
  },
  {
    q: '3. What if my product does not match a listed industry exactly?',
    a: 'Pick the closest industry for similar structures and finishes, then note your product details on the quote form. We will confirm the right carton, tray, or rigid format before proofing.',
  },
  {
    q: '4. Do industry pages include custom sizes and finishes?',
    a: 'Yes. Industry paths are starting points. You can still specify dimensions, materials, foil, embossing, soft-touch, windows, and other finishes when you request a quote.',
  },
  {
    q: '5. What is the minimum order for industry packaging?',
    a: 'Standard production usually starts at 1,000 pieces. Need a prototype or sample first? Mention that on the quote form and we will confirm options with pricing.',
  },
  {
    q: '6. How do I move from an industry page to a production quote?',
    a: 'Open an industry, choose a product format that fits, then start a quote with size, material, finish, and quantity. Attach artwork if you have it — production begins only after proof approval.',
  },
];

/** FAQs for a single industry landing page (`/custom-…-packaging-boxes`). */
export function getIndustryDetailFaqs(industryOrName = 'this industry') {
  if (industryOrName && typeof industryOrName === 'object') {
    const cmsFaqs = Array.isArray(industryOrName.faqs)
      ? industryOrName.faqs.filter((item) => item?.q && item?.a)
      : [];
    if (cmsFaqs.length) return cmsFaqs.map((item) => ({ q: item.q, a: item.a }));
    return getIndustryDetailFaqs(industryOrName.name || 'this industry');
  }
  const name = String(industryOrName || 'this industry').trim() || 'this industry';
  const lower = name.toLowerCase();
  return [
    {
      q: `1. What packaging can I order for ${lower}?`,
      a: `This page gathers Box Studio formats suited to ${lower}. Open a product to review structure details, then request a quote with your size, material, finish, and quantity.`,
    },
    {
      q: `2. Can I customize sizes and finishes for ${lower} boxes?`,
      a: 'Yes. Industry listings are starting points. You can specify dimensions, board, print, foil, embossing, soft-touch, windows, and other finishes on the quote form.',
    },
    {
      q: '3. What is the minimum order quantity?',
      a: 'Standard production usually starts at 1,000 pieces. Need a sample or prototype first? Note that on the quote form and we will confirm options with pricing.',
    },
    {
      q: '4. Do I approve a proof before production?',
      a: 'Yes. After specs and pricing are confirmed, we prepare a digital mockup/proof. Production starts only after you approve it.',
    },
    {
      q: '5. How long does production usually take?',
      a: 'Many runs move in about 8–12 business days after proof approval, depending on structure, quantity, and finishing. Delivery timing is confirmed with your quote.',
    },
    {
      q: `6. How do I start a ${lower} packaging quote?`,
      a: 'Choose a box format from this page, then open the quote form with style, size, material, finish, and quantity. Attach artwork if you have it — or email info@boxstudio.us.',
    },
  ];
}

/** Public SEO path: custom-{industry}-packaging-boxes */
export function industryPathSlug(name) {
  const core = slugifySegment(name);
  return core ? `custom-${core}-packaging-boxes` : '';
}

const INDUSTRY_DESCRIPTIONS = {
  'cosmetics-makeup': {
    heading: 'Custom cosmetics and makeup packaging',
    paragraphs: [
      'Makeup packaging has to protect fragile formulas, present shade systems clearly, and still feel premium in hand. Box Studio builds folding cartons, sleeves, and gift formats for lipsticks, palettes, mascaras, foundations, and kits — sized to the component you actually ship.',
      'Choose board, print, foil, embossing, soft-touch, or window details that match your brand story, then lock structure and artwork through proof approval before production.',
    ],
  },
  skincare: {
    heading: 'Custom skincare packaging boxes',
    paragraphs: [
      'Skincare cartons need clean panels for claims, stable fits for bottles and jars, and finishes that read as calm or clinical on shelf. We produce boxes for serums, creams, cleansers, masks, and sets with structures that travel well and photograph cleanly.',
      'Share dimensions and finish preferences on your quote. We confirm dieline, mockup, and quantity before the press run so your packaging stays consistent across SKUs.',
    ],
  },
  'perfume-fragrance': {
    heading: 'Custom perfume and fragrance packaging',
    paragraphs: [
      'Fragrance packaging should frame the bottle, protect glass in transit, and leave room for brand storytelling. Box Studio creates perfume cartons, drawer-style gifts, and secondary packaging with foil, embossing, and soft-touch options when the structure allows.',
      'Start from a fragrance-ready format on this page, then refine size, material, and decoration for your bottle footprint and launch quantity.',
    ],
  },
  'candles-home-fragrance': {
    heading: 'Custom candle and home fragrance packaging',
    paragraphs: [
      'Candle and home-fragrance boxes must hold weight, resist heat scuffs, and still look gift-ready. We build sleeves, rigid options, and folding cartons for jars, diffusers, and sets with print finishes that suit lifestyle brands.',
      'Tell us jar size, pack-out, and finish goals. We align structure and proof details so retail and DTC shipments stay consistent.',
    ],
  },
  'soap-bath-personal-care': {
    heading: 'Custom soap, bath, and personal care packaging',
    paragraphs: [
      'Bath and personal-care lines need packaging that handles moisture cues, multipacks, and clear product naming. Box Studio supports soap sleeves, carton wraps, kits, and personal-care sets with practical structures for retail and subscription drops.',
      'Pick a format here, then quote with size, board, and finishing so your line stays cohesive from single SKUs to gift sets.',
    ],
  },
  'supplements-wellness': {
    heading: 'Custom supplement and wellness packaging',
    paragraphs: [
      'Supplement packaging needs trustworthy panels, secure fits for bottles or pouches, and space for required information. We produce cartons and secondary packaging for vitamins, powders, and wellness kits with clean, readable print.',
      'Confirm bottle size, insert needs, and quantity on the quote form. Proof approval keeps claims layout and structure locked before production.',
    ],
  },
  'chocolate-confectionery': {
    heading: 'Custom chocolate and confectionery packaging',
    paragraphs: [
      'Confectionery boxes should protect delicate pieces, support seasonal designs, and feel special at gift moments. Box Studio creates chocolate cartons, sleeves, trays, and assortment formats sized for bars, truffles, and sets.',
      'Share piece count, tray needs, and finish direction. We refine structure and artwork through proofing for retail or gifting runs.',
    ],
  },
  'food-bakery': {
    heading: 'Custom food and bakery packaging',
    paragraphs: [
      'Food and bakery packaging has to balance presentation, protection, and practical pack-out for fresh or shelf-stable goods. We build cartons, sleeves, and bakery boxes that keep branding sharp while handling real shipping and shelf conditions.',
      'Use this industry path to choose a starting format, then quote with dimensions, material, and volume for your product line.',
    ],
  },
  'coffee-tea': {
    heading: 'Custom coffee and tea packaging',
    paragraphs: [
      'Coffee and tea brands need packaging that protects aroma cues, stacks cleanly, and carries origin or blend stories. Box Studio produces cartons and gift formats for bags, tins, sachets, and sampler sets.',
      'Select a structure that fits your fill, then confirm print and finishing details before production so seasonal and core lines stay aligned.',
    ],
  },
  'jewelry-accessories': {
    heading: 'Custom jewelry and accessories packaging',
    paragraphs: [
      'Jewelry packaging should feel intentional in unboxing while protecting delicate pieces. We create rigid and folding formats for rings, necklaces, earrings, and accessory sets with refined print and texture options.',
      'Start with a jewelry-ready box here, then quote insert needs, size, and finish so presentation matches your brand tier.',
    ],
  },
  'healthcare-pharmaceuticals': {
    heading: 'Custom healthcare and pharmaceutical packaging',
    paragraphs: [
      'Healthcare cartons prioritize clarity, secure fit, and reliable production repeats. Box Studio supports pharmaceutical and OTC-style secondary packaging with clean panels for required information and consistent structure across SKUs.',
      'Provide component size, insert requirements, and quantity. We confirm dieline and proof before manufacturing.',
    ],
  },
  'apparel-fashion': {
    heading: 'Custom apparel and fashion packaging',
    paragraphs: [
      'Fashion packaging carries brand presence from tissue wrap to outer carton. We produce apparel boxes, mailers, and accessory formats that keep garments and soft goods protected while staying on-brand for retail and e-commerce.',
      'Choose a format, then specify size, material, and print finishes for launches, wholesale packs, or DTC shipments.',
    ],
  },
  'electronics-tech-accessories': {
    heading: 'Custom electronics and tech accessory packaging',
    paragraphs: [
      'Tech packaging needs precise fit, cable-friendly interiors, and durable transit performance. Box Studio builds cartons and accessory boxes for chargers, cases, earbuds, and kits with clean product storytelling on the outer panels.',
      'Share device dimensions and pack contents on your quote. We align structure, inserts, and proof details before production.',
    ],
  },
  'pet-products': {
    heading: 'Custom pet product packaging',
    paragraphs: [
      'Pet brands need packaging that stands out in crowded aisles and holds treats, grooming goods, or accessories securely. We create cartons and sets tailored to jars, pouches, and multipacks with bold, readable branding.',
      'Browse formats on this page, then quote size, finish, and quantity for retail or subscription releases.',
    ],
  },
  'toys-games-collectibles': {
    heading: 'Custom toy, game, and collectible packaging',
    paragraphs: [
      'Toys and collectibles need durable cartons, clear windows when useful, and strong shelf presence. Box Studio produces packaging for games, figures, and collector sets with structures that protect and display.',
      'Confirm product footprint, window needs, and run size. Proofing locks artwork and structure before manufacturing.',
    ],
  },
  'ecommerce-subscription-brands': {
    heading: 'Custom e-commerce and subscription packaging',
    paragraphs: [
      'Subscription and DTC brands need packaging that survives shipping and still feels curated on arrival. We build mailer-ready cartons, kit boxes, and seasonal set formats designed for repeat unboxing moments.',
      'Pick a structure for your assortment, then quote dimensions, branding, and monthly or launch quantities.',
    ],
  },
  'wine-beer-spirits': {
    heading: 'Custom wine, beer, and spirits packaging',
    paragraphs: [
      'Beverage packaging should protect bottles, support gift occasions, and carry brand cues with weight and finish. Box Studio creates bottle cartons, sleeves, and set packaging for wine, beer, and spirits lines.',
      'Share bottle count and size, then refine material and decoration through quote and proof approval.',
    ],
  },
  'cbd-products': {
    heading: 'Custom CBD product packaging',
    paragraphs: [
      'CBD packaging needs clear information panels, secure component fit, and a professional retail presence. We produce cartons for tinctures, topicals, and kits with finishes that stay consistent across SKUs.',
      'Start from a CBD-ready format, then confirm size, claims layout space, and quantity before production.',
    ],
  },
  cigars: {
    heading: 'Custom cigar packaging',
    paragraphs: [
      'Cigar packaging should feel substantial, protect the product, and present the brand with controlled detail. Box Studio builds rigid and folding cigar formats for singles, samplers, and gift sets.',
      'Choose a starting structure here, then quote dimensions, material, and finishing for your collection or retail line.',
    ],
  },
};

/** Editorial description block for an industry landing page. */
function asDescriptionParagraph(item) {
  if (typeof item === 'string') {
    const text = String(item || '').trim();
    return text ? { text, tag: 'p', fontSize: '' } : null;
  }
  const text = String(item?.text ?? item?.body ?? '').trim();
  if (!text) return null;
  const tag = ['h1', 'h2', 'h3', 'h4', 'p'].includes(item?.tag) ? item.tag : 'p';
  const size = Number(item?.fontSize);
  return {
    text,
    tag,
    fontSize: Number.isFinite(size) && size >= 8 && size <= 200 ? Math.round(size) : '',
  };
}

export function getIndustryDescription(industry) {
  const slug = industry?.slug || '';
  const name = industry?.name || 'this industry';
  const lower = String(name).toLowerCase();
  const cmsHeading = String(industry?.descriptionHeading || '').trim();
  const cmsParagraphs = Array.isArray(industry?.descriptionParagraphs)
    ? industry.descriptionParagraphs.map(asDescriptionParagraph).filter(Boolean)
    : [];
  if (cmsHeading || cmsParagraphs.length) {
    const paragraphs = cmsParagraphs.length
      ? cmsParagraphs
      : [
          {
            text: `Box Studio produces custom printed packaging for ${lower}. Browse formats on this page to match your product footprint, then refine board, print, and finishing details on your quote.`,
            tag: 'p',
            fontSize: '',
          },
        ];
    return {
      heading: cmsHeading || `Custom ${lower} packaging`,
      headingTag: industry?.descriptionHeadingTag || 'h2',
      headingFontSize: industry?.descriptionHeadingFontSize || '',
      paragraphs,
      // Legacy string list for older callers.
      paragraphTexts: paragraphs.map((item) => item.text),
    };
  }
  const custom = INDUSTRY_DESCRIPTIONS[slug];
  if (custom) {
    const paragraphs = custom.paragraphs.map((text) => ({ text, tag: 'p', fontSize: '' }));
    return {
      heading: custom.heading,
      headingTag: 'h2',
      headingFontSize: '',
      paragraphs,
      paragraphTexts: [...custom.paragraphs],
    };
  }
  const fallbackParagraphs = [
    `Box Studio produces custom printed packaging for ${lower}. Browse formats on this page to match your product footprint, then refine board, print, and finishing details on your quote.`,
    'After specs are confirmed, we prepare a digital proof. Production starts only after you approve structure and artwork.',
  ].map((text) => ({ text, tag: 'p', fontSize: '' }));
  return {
    heading: `Custom ${lower} packaging`,
    headingTag: 'h2',
    headingFontSize: '',
    paragraphs: fallbackParagraphs,
    paragraphTexts: fallbackParagraphs.map((item) => item.text),
  };
}

export const INDUSTRY_DEFINITIONS = [
  {
    slug: 'cosmetics-makeup',
    name: 'Cosmetics & Makeup',
    title: 'Cosmetics & Makeup Packaging',
    metaTitle: 'Custom Cosmetic Boxes & Makeup Packaging | Box Studio',
    categorySlugs: ['cosmetics-and-makeup-boxes'],
    image: '/images/industries/cosmetic packaging.webp',
    heroBg: '#f4ebe8',
  },
  {
    slug: 'skincare',
    name: 'Skincare',
    title: 'Skincare Packaging',
    metaTitle: 'Custom Skincare Packaging Boxes | Box Studio',
    categorySlugs: ['skincare-packaging-boxes'],
    image: '/images/industries/skincare.webp',
    heroBg: '#e7f3ef',
  },
  {
    slug: 'perfume-fragrance',
    name: 'Perfume & Fragrance',
    title: 'Perfume & Fragrance Packaging',
    metaTitle: 'Custom Perfume Boxes & Fragrance Packaging | Box Studio',
    categorySlugs: ['perfume-and-fragrance-boxes'],
    image: '/images/industries/fragrance perfume packaging.webp',
    heroBg: '#efeaf6',
  },
  {
    slug: 'candles-home-fragrance',
    name: 'Candles & Home Fragrance',
    title: 'Candles & Home Fragrance Packaging',
    metaTitle: 'Custom Candle Boxes & Home Fragrance Packaging | Box Studio',
    categorySlugs: ['candles-and-home-fragrance-boxes'],
    image: '/images/industries/closing/pastel-creams-folding-cartons.jpg',
    heroBg: '#f5efe6',
  },
  {
    slug: 'soap-bath-personal-care',
    name: 'Soap, Bath & Personal Care',
    title: 'Soap, Bath & Personal Care Packaging',
    metaTitle: 'Custom Soap Boxes & Bath Product Packaging | Box Studio',
    categorySlugs: ['soap-bath-and-personal-care-boxes'],
    image: '/images/industries/skincare.webp',
    heroBg: '#e9f3f7',
  },
  {
    slug: 'supplements-wellness',
    name: 'Supplements & Wellness',
    title: 'Supplements & Wellness Packaging',
    metaTitle: 'Custom Supplement Boxes & Wellness Packaging | Box Studio',
    categorySlugs: ['supplements-and-wellness-boxes'],
    image: '/images/industries/health and pharma.webp',
    heroBg: '#eaf1ea',
  },
  {
    slug: 'chocolate-confectionery',
    name: 'Chocolate & Confectionery',
    title: 'Chocolate & Confectionery Packaging',
    metaTitle: 'Custom Chocolate & Candy Packaging Boxes | Box Studio',
    categorySlugs: ['chocolate-and-confectionery-boxes'],
    image: '/images/industries/food-restaurant-packaging.webp',
    heroBg: '#f3ebe3',
  },
  {
    slug: 'food-bakery',
    name: 'Food & Bakery',
    title: 'Food & Bakery Packaging',
    metaTitle: 'Custom Food & Bakery Packaging Boxes | Box Studio',
    categorySlugs: ['food-and-bakery-boxes'],
    image: '/images/industries/food-restaurant-packaging.webp',
    heroBg: '#f1efe6',
  },
  {
    slug: 'coffee-tea',
    name: 'Coffee & Tea',
    title: 'Coffee & Tea Packaging',
    metaTitle: 'Custom Coffee & Tea Packaging Boxes | Box Studio',
    categorySlugs: ['coffee-and-tea-boxes'],
    image: '/images/industries/food-restaurant-packaging.webp',
    heroBg: '#efe7df',
  },
  {
    slug: 'jewelry-accessories',
    name: 'Jewelry & Accessories',
    title: 'Jewelry & Accessories Packaging',
    metaTitle: 'Custom Jewelry Boxes & Accessory Packaging | Box Studio',
    categorySlugs: ['jewelry-and-accessories-boxes'],
    image: '/images/industries/closing/reale-minis-gift-set.jpg',
    heroBg: '#f2eef6',
  },
  {
    slug: 'healthcare-pharmaceuticals',
    name: 'Healthcare & Pharmaceuticals',
    title: 'Healthcare & Pharmaceuticals Packaging',
    metaTitle: 'Custom Pharmaceutical & Healthcare Boxes | Box Studio',
    categorySlugs: ['healthcare-and-pharmaceuticals-boxes'],
    image: '/images/industries/health and pharma.webp',
    heroBg: '#e8eef6',
  },
  {
    slug: 'apparel-fashion',
    name: 'Apparel & Fashion',
    title: 'Apparel & Fashion Packaging',
    metaTitle: 'Custom Apparel Boxes & Clothing Packaging | Box Studio',
    categorySlugs: ['apparel-and-fashion-boxes'],
    image: '/images/industries/luxury makeup.webp',
    heroBg: '#f1ebe8',
  },
  {
    slug: 'electronics-tech-accessories',
    name: 'Electronics & Tech Accessories',
    title: 'Electronics & Tech Accessories Packaging',
    metaTitle: 'Custom Electronics & Tech Accessory Boxes | Box Studio',
    categorySlugs: ['electronics-and-tech-accessories-boxes'],
    image: '/images/cat-all.jpg',
    heroBg: '#e9eef2',
  },
  {
    slug: 'pet-products',
    name: 'Pet Products',
    title: 'Pet Products Packaging',
    metaTitle: 'Custom Pet Product Packaging Boxes | Box Studio',
    categorySlugs: ['pet-products-boxes'],
    image: '/images/cat-all.jpg',
    heroBg: '#eef3ea',
  },
  {
    slug: 'toys-games-collectibles',
    name: 'Toys, Games & Collectibles',
    title: 'Toys, Games & Collectibles Packaging',
    metaTitle: 'Custom Toy, Game & Collectible Boxes | Box Studio',
    categorySlugs: ['toys-games-and-collectibles-boxes'],
    image: '/images/industries/closing/collagen-beauty-gift-set.jpg',
    heroBg: '#f5efe8',
  },
  {
    slug: 'ecommerce-subscription-brands',
    name: 'E-commerce & Subscription Brands',
    title: 'E-commerce & Subscription Packaging',
    metaTitle: 'Custom Subscription Boxes for E-commerce | Box Studio',
    categorySlugs: ['ecommerce-and-subscription-boxes'],
    image: '/images/industries/closing/reale-minis-gift-set.jpg',
    heroBg: '#eaf1f0',
  },
  {
    slug: 'wine-beer-spirits',
    name: 'Wine, Beer & Spirits',
    title: 'Wine, Beer & Spirits Packaging',
    metaTitle: 'Custom Wine, Beer & Spirits Packaging Boxes | Box Studio',
    categorySlugs: ['wine-beer-and-spirits-boxes'],
    image: '/images/industries/food-restaurant-packaging.webp',
    heroBg: '#f3e9ea',
  },
  {
    slug: 'cbd-products',
    name: 'CBD Products',
    title: 'CBD Products Packaging',
    metaTitle: 'Custom CBD Boxes & Product Packaging | Box Studio',
    categorySlugs: ['cbd-products-boxes'],
    image: '/images/industries/health and pharma.webp',
    heroBg: '#eaf2eb',
  },
  {
    slug: 'cigars',
    name: 'Cigars',
    title: 'Cigar Packaging',
    metaTitle: 'Custom Cigar Boxes & Cigar Packaging | Box Studio',
    categorySlugs: ['cigar-packaging-boxes'],
    image: '/images/industries/closing/pastel-creams-folding-cartons.jpg',
    heroBg: '#f0e9e3',
  },
  {
    slug: 'box-styles',
    name: 'Box Styles',
    title: 'Box Styles',
    metaTitle: 'Custom Box Styles & Packaging Formats | Box Studio',
    categorySlugs: ['box-styles'],
    image: '/images/cat-all.jpg',
    heroBg: '#f2efed',
    pathSlug: 'box-styles',
    listed: false,
  },
  {
    slug: 'print-and-inserts',
    name: 'Print & Inserts',
    title: 'Print & Inserts',
    metaTitle: 'Custom Print & Packaging Inserts | Box Studio',
    categorySlugs: ['print-and-inserts'],
    image: '/images/cat-all.jpg',
    heroBg: '#eef2f0',
    pathSlug: 'print-and-inserts',
    listed: false,
  },
].map((industry) => ({
  ...industry,
  pathSlug: industry.pathSlug || industryPathSlug(industry.name),
}));

/** Industries shown in Shop by Industry menus and grids. */
export function listedIndustries(industryDefs = INDUSTRY_DEFINITIONS) {
  return buildIndustryGroups(industryDefs).filter((industry) => industry.listed !== false);
}

/** Legacy category URL → industry public path (for redirects / resolution). */
export const LEGACY_CATEGORY_REDIRECTS = Object.fromEntries(
  INDUSTRY_DEFINITIONS.flatMap((industry) => {
    const dest = `/${industry.pathSlug || industryPathSlug(industry.name)}`;
    return (industry.categorySlugs || [])
      .filter((slug) => slug && `/${slug}` !== dest)
      .map((slug) => [slug, dest]);
  }),
);

/** Map a legacy category slug to an industry slug. */
export function industrySlugFromCategory(categorySlug) {
  const needle = String(categorySlug || '').trim().toLowerCase();
  if (!needle) return '';
  const match = INDUSTRY_DEFINITIONS.find((industry) =>
    (industry.categorySlugs || []).includes(needle) || industry.slug === needle,
  );
  return match?.slug || '';
}

/** Seed records for CMS / catalog when industries are not yet stored. */
export function getDefaultIndustryRecords() {
  return INDUSTRY_DEFINITIONS.map((industry) => {
    const description = getIndustryDescription(industry);
    return {
      slug: industry.slug,
      name: industry.name,
      title: industry.title || `${industry.name} Packaging`,
      pathSlug: industry.pathSlug || industryPathSlug(industry.name),
      metaTitle: industry.metaTitle || '',
      metaDescription: '',
      heroBg: industry.heroBg || '#f2efed',
      image: industry.image || '/images/cat-all.jpg',
      alt: `${industry.title || industry.name} from Box Studio`,
      listed: industry.listed !== false,
      intro: `Browse custom ${String(industry.name || '').toLowerCase()} packaging from Box Studio. Review structures and finishes, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.`,
      descriptionHeading: description.heading,
      descriptionParagraphs: [...description.paragraphs],
      faqs: getIndustryDetailFaqs(industry.name),
    };
  });
}

export function buildIndustryGroups(industryDefs = INDUSTRY_DEFINITIONS) {
  // Back-compat: older callers passed (categories, industryDefs).
  const list = arguments.length > 1 && Array.isArray(arguments[1]) && arguments[1].length
    ? arguments[1]
    : (Array.isArray(industryDefs) && industryDefs.length ? industryDefs : INDUSTRY_DEFINITIONS);

  return list.map((industry) => {
    const title = industry.title || `${industry.name} Packaging`;
    const pathSlug = industry.pathSlug || industryPathSlug(industry.name);

    return {
      ...industry,
      title,
      pathSlug,
      metaTitle: industry.metaTitle || `${title} | Box Studio`,
      metaDescription: industry.metaDescription || '',
      heroBg: industry.heroBg || '#f2efed',
      intro: industry.intro || '',
      descriptionHeading: industry.descriptionHeading || '',
      descriptionParagraphs: Array.isArray(industry.descriptionParagraphs)
        ? [...industry.descriptionParagraphs]
        : [],
      faqs: Array.isArray(industry.faqs) ? industry.faqs.map((item) => ({ ...item })) : [],
      href: `/${pathSlug}`,
      filterHref: `/${pathSlug}`,
      image: industry.image || '/images/cat-all.jpg',
      alt: industry.alt || `${title} from Box Studio`,
      listed: industry.listed !== false,
    };
  });
}

/** Public industry page paths for sitemap / static generation. */
export function getIndustryPathSlugs(industryDefs = INDUSTRY_DEFINITIONS) {
  const defs = Array.isArray(industryDefs) && industryDefs.length ? industryDefs : INDUSTRY_DEFINITIONS;
  return defs.map((industry) => industry.pathSlug || industryPathSlug(industry.name)).filter(Boolean);
}

export function getIndustryGroup(slug, industryDefs = INDUSTRY_DEFINITIONS) {
  // Back-compat: older callers passed (slug, categories, industryDefs).
  const defs = arguments.length > 2
    ? arguments[2]
    : (Array.isArray(industryDefs) && industryDefs.length ? industryDefs : INDUSTRY_DEFINITIONS);
  const needle = String(slug || '').trim().toLowerCase();
  if (!needle) return null;
  return buildIndustryGroups(defs).find(
    (industry) =>
      industry.slug === needle ||
      industry.pathSlug === needle ||
      industryPathSlug(industry.name) === needle ||
      (industry.categorySlugs || []).includes(needle),
  ) || null;
}

const SKIP_LAUNCH_PRODUCT_SLUGS = new Set([
  'request-a-quote',
  'cosmetic-packaging-design',
  'beauty-startup-packaging',
  'custom-printed-boxes',
  'small-order-cosmetic-boxes',
  'wholesale-cosmetic-boxes',
  'beauty-subscription-boxes',
]);

const LAUNCH_FALLBACK_INDUSTRIES = {
  'cosmetics-makeup': ['skincare'],
  skincare: ['soap-bath-personal-care'],
  'supplements-wellness': ['healthcare-pharmaceuticals'],
  'healthcare-pharmaceuticals': ['supplements-wellness'],
};

function pickProductsFromIndustries(products, industrySlugs, used, limit) {
  const picked = [];
  const allowed = new Set(industrySlugs);
  for (const product of products) {
    const industry = product.industry || industrySlugFromCategory(product.category);
    if (!allowed.has(industry)) continue;
    if (SKIP_LAUNCH_PRODUCT_SLUGS.has(product.slug)) continue;
    if (used.has(product.slug)) continue;
    picked.push(product);
    used.add(product.slug);
    if (picked.length >= limit) return picked;
  }
  return picked;
}

/**
 * Up to two product pages per industry for launch crawl priority in the sitemap.
 */
export function getLaunchProductsByIndustry(products = [], perIndustry = 2, industryDefs = INDUSTRY_DEFINITIONS) {
  const defs = Array.isArray(industryDefs) && industryDefs.length ? industryDefs : INDUSTRY_DEFINITIONS;
  const launch = [];
  const used = new Set();

  defs.forEach((industry) => {
    let picked = pickProductsFromIndustries(products, [industry.slug], used, perIndustry);
    if (picked.length < perIndustry) {
      const fallback = LAUNCH_FALLBACK_INDUSTRIES[industry.slug] || [];
      picked = [
        ...picked,
        ...pickProductsFromIndustries(products, fallback, used, perIndustry - picked.length),
      ];
    }
    picked.forEach((product) => {
      launch.push({ industrySlug: industry.slug, product });
    });
  });

  return launch;
}
