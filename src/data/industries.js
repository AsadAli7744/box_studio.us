import {
  SHOP_BY_INDUSTRY,
  buildIndustrySeoCopy,
  getShopIndustryDefinitions,
  industryPathSlugFromName,
} from './shopByIndustry';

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
  return industryPathSlugFromName(name) || (() => {
    const core = slugifySegment(name);
    return core ? `custom-${core}-packaging-boxes` : '';
  })();
}

const INDUSTRY_DESCRIPTIONS = Object.fromEntries(
  SHOP_BY_INDUSTRY.map((industry) => {
    const seo = buildIndustrySeoCopy(industry);
    return [industry.slug, { heading: seo.heading, paragraphs: seo.paragraphs }];
  }),
);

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

/** Active industry list — sourced only from `shopByIndustry.js`. */
export const INDUSTRY_DEFINITIONS = getShopIndustryDefinitions().map((industry) => ({
  ...industry,
  categorySlugs: [],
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
      heroImage: industry.heroImage || industry.image || '/images/cat-all.jpg',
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
      metaTitle: industry.metaTitle || `${title} | Custom Boxes | Box Studio`,
      metaDescription:
        industry.metaDescription
        || industry.intro
        || `Custom ${String(industry.name || '').toLowerCase()} packaging boxes from Box Studio. Browse formats, confirm structure and finishes, then request a production quote (MOQ 1,000 pcs).`,
      keywords: industry.keywords || '',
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
      heroImage: industry.heroImage || industry.image || '/images/cat-all.jpg',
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
  'cosmetics-skincare': ['makeup-color-cosmetics'],
  'makeup-color-cosmetics': ['cosmetics-skincare'],
  'health-wellness-supplements': ['pharmaceutical-healthcare'],
  'pharmaceutical-healthcare': ['health-wellness-supplements'],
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
