import { finishes, inserts, materials } from './catalog';
import {
  getDefaultIndustryRecords,
  INDUSTRY_PAGE_FAQS,
  industryPathSlug,
  industrySlugFromCategory,
} from './industries';
import { getProduct, products as structureProducts } from './products';

export const RESERVED_SLUGS = new Set([
  'about',
  'contact',
  'quote',
  'request-a-quote',
  'custom-boxes',
  'custom-box-for-your-brand',
  'industries',
  'box-by-style',
  'shop-by-material',
  'others',
  'trends',
  'beautiful-future',
  'updates',
  'admin',
  'api',
]);

/** Pseudo-products that must never render as catalog pages. */
export const EXCLUDED_PRODUCT_SLUGS = new Set(['request-a-quote', 'christmas-boxes']);

const materialIds = new Set(materials.map((item) => item.id));
const finishIds = new Set(finishes.map((item) => item.id));
const insertIds = new Set(inserts.map((item) => item.id));

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function cleanText(value, max) {
  return String(value ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);
}

export const TEXT_TAG_OPTIONS = [
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'p', label: 'Paragraph' },
  { value: 'span', label: 'Inline' },
];

export function normalizeTextTag(value, fallback = 'p') {
  const tag = String(value || '').toLowerCase().trim();
  if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p' || tag === 'span') {
    return tag;
  }
  return fallback;
}

/** Empty string = use CSS default. Otherwise 8–200 px. */
export function normalizeFontSizePx(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = Number(String(value).replace(/px$/i, '').trim());
  if (!Number.isFinite(n)) return '';
  const rounded = Math.round(n);
  if (rounded < 8 || rounded > 200) return '';
  return rounded;
}

function imagePath(value) {
  const src = String(value || '').trim();
  if (!src || src.includes('..')) return '';
  // Nested public image paths use lowercase-hyphen filenames.
  if (/^\/(images|assets)\/[a-zA-Z0-9._\-/]+$/.test(src)) return src;
  // Allow absolute HTTPS URLs (S3 / CloudFront CMS uploads).
  if (/^https:\/\//i.test(src) && src.length <= 500) {
    try {
      const url = new URL(src);
      if (url.protocol === 'https:') return src;
    } catch {
      return '';
    }
  }
  return '';
}

function cleanFaqs(list, { strict = false } = {}) {
  if (!Array.isArray(list)) return [];
  const faqs = [];
  for (const item of list) {
    const q = cleanText(item?.q, 300);
    const a = cleanText(item?.a, 2000);
    if (!q && !a) continue;
    if (!q || !a) {
      // Incomplete CMS rows must not crash the public site.
      if (strict) throw new Error('Finish each question and answer.');
      continue;
    }
    faqs.push({
      q,
      a,
      qTag: normalizeTextTag(item?.qTag, 'h3'),
      aTag: normalizeTextTag(item?.aTag, 'p'),
      qFontSize: normalizeFontSizePx(item?.qFontSize),
      aFontSize: normalizeFontSizePx(item?.aFontSize),
    });
  }
  if (faqs.length > 24) {
    if (strict) throw new Error('Use 24 questions or fewer.');
    return faqs.slice(0, 24);
  }
  return faqs;
}

function pickIds(list, allowed) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.map((id) => String(id)).filter((id) => allowed.has(id)))];
}

export function structureChoices() {
  return structureProducts.map((item) => ({ slug: item.slug, name: item.name }));
}

export function blankIndustry() {
  return {
    slug: '',
    name: '',
    title: '',
    pathSlug: '',
    metaTitle: '',
    metaDescription: '',
    heroBg: '#f2efed',
    image: '/images/cat-all.jpg',
    heroImage: '/images/cat-all.jpg',
    alt: '',
    intro: '',
    descriptionHeading: '',
    descriptionParagraphs: [],
    faqs: [],
    listed: true,
  };
}

export const DEFAULT_INDUSTRIES_PAGE = {
  kicker: 'Box Studio',
  heading: 'Shop By Industry',
  copy: 'Packaging shaped around the product it holds. Browse by industry, then open the formats that fit your brand and production needs.',
  ctaLabel: 'Start a project',
  ctaHref: '/quote',
  image: '/images/premium-products-in-six-elegant-arches.png',
  imageAlt: 'Custom packaging across cosmetics, skincare, fragrance, healthcare and food.',
  faqs: INDUSTRY_PAGE_FAQS,
};

export function normalizeIndustriesPage(input = {}) {
  const defaults = DEFAULT_INDUSTRIES_PAGE;
  const raw = input && typeof input === 'object' ? input : {};
  return {
    kicker: cleanText(raw.kicker, 80) || defaults.kicker,
    heading: cleanText(raw.heading, 160) || defaults.heading,
    copy: cleanText(raw.copy, 1200) || defaults.copy,
    ctaLabel: cleanText(raw.ctaLabel, 80) || defaults.ctaLabel,
    ctaHref: pagePath(raw.ctaHref, defaults.ctaHref),
    image: imagePath(raw.image) || cleanText(raw.image, 300) || defaults.image,
    imageAlt: cleanText(raw.imageAlt, 300) || defaults.imageAlt,
    faqs: cleanFaqs(raw.faqs?.length ? raw.faqs : defaults.faqs),
    kickerTag: normalizeTextTag(raw.kickerTag, 'p'),
    headingTag: normalizeTextTag(raw.headingTag, 'h1'),
    copyTag: normalizeTextTag(raw.copyTag, 'p'),
    ctaLabelTag: normalizeTextTag(raw.ctaLabelTag, 'p'),
    kickerFontSize: normalizeFontSizePx(raw.kickerFontSize),
    headingFontSize: normalizeFontSizePx(raw.headingFontSize),
    copyFontSize: normalizeFontSizePx(raw.copyFontSize),
    ctaLabelFontSize: normalizeFontSizePx(raw.ctaLabelFontSize),
  };
}

function normalizeDescriptionParagraphs(list, fallback = []) {
  const source = Array.isArray(list) && list.length ? list : fallback;
  return source
    .map((item) => {
      if (typeof item === 'string') {
        const text = cleanText(item, 1200);
        return text ? { text, tag: 'p', fontSize: '' } : null;
      }
      const text = cleanText(item?.text ?? item?.body ?? '', 1200);
      if (!text) return null;
      return {
        text,
        tag: normalizeTextTag(item?.tag, 'p'),
        fontSize: normalizeFontSizePx(item?.fontSize),
      };
    })
    .filter(Boolean)
    .slice(0, 12);
}

export function normalizeIndustriesCms(input = {}) {
  const raw = input && typeof input === 'object' ? input : {};
  return {
    page: normalizeIndustriesPage(raw.page || raw.landing || raw.industriesPage || {}),
    items: normalizeIndustries(raw.items || raw.industries || []),
  };
}

/** Map old industry slugs → new slugs after an industries CMS save. */
export function buildIndustrySlugRemap(previousItems = [], nextItems = []) {
  const previous = Array.isArray(previousItems) ? previousItems : [];
  const next = Array.isArray(nextItems) ? nextItems : [];
  const nextSlugs = new Set(
    next.map((item) => String(item?.slug || '').trim()).filter(Boolean),
  );
  const prevSlugs = new Set(
    previous.map((item) => String(item?.slug || '').trim()).filter(Boolean),
  );

  const unmatchedPrev = previous.filter((item) => {
    const slug = String(item?.slug || '').trim();
    return slug && !nextSlugs.has(slug);
  });
  const unmatchedNext = next.filter((item) => {
    const slug = String(item?.slug || '').trim();
    return slug && !prevSlugs.has(slug);
  });

  const remap = {};
  const usedNext = new Set();

  function claim(prev, match) {
    if (!match) return false;
    const from = String(prev?.slug || '').trim();
    const to = String(match?.slug || '').trim();
    if (!from || !to || from === to || usedNext.has(to)) return false;
    remap[from] = to;
    usedNext.add(to);
    return true;
  }

  for (const prev of unmatchedPrev) {
    const byPath = unmatchedNext.find((item) => (
      !usedNext.has(String(item?.slug || '').trim())
      && item?.pathSlug
      && prev?.pathSlug
      && item.pathSlug === prev.pathSlug
    ));
    if (claim(prev, byPath)) continue;

    const byName = unmatchedNext.find((item) => (
      !usedNext.has(String(item?.slug || '').trim())
      && item?.name
      && prev?.name
      && item.name === prev.name
    ));
    if (claim(prev, byName)) continue;
  }

  const stillPrev = unmatchedPrev.filter((item) => !remap[String(item?.slug || '').trim()]);
  const stillNext = unmatchedNext.filter((item) => !usedNext.has(String(item?.slug || '').trim()));
  const pairCount = Math.min(stillPrev.length, stillNext.length);
  for (let i = 0; i < pairCount; i += 1) {
    claim(stillPrev[i], stillNext[i]);
  }

  return remap;
}

export function applyIndustrySlugRemapToProducts(products = [], slugMap = {}) {
  const map = slugMap && typeof slugMap === 'object' ? slugMap : {};
  if (!Object.keys(map).length) {
    return { items: Array.isArray(products) ? products : [], changed: 0 };
  }

  let changed = 0;
  const items = (Array.isArray(products) ? products : []).map((item) => {
    const current = String(item?.industry || item?.industrySlug || '').trim();
    const next = map[current];
    if (!next || next === current) return item;
    changed += 1;
    return {
      ...item,
      industry: next,
    };
  });

  return { items, changed };
}

export const DEFAULT_HOME_FAQS = [
  {
    q: '1. What types of custom packaging does Box Studio make?',
    a: "We make a wide range of custom packaging, including rigid boxes, folding cartons, corrugated mailer boxes, kraft boxes, labels, stickers, paper bags, hang tags and other printed packaging. Each order can be developed around the product's dimensions, packaging structure, materials and branding requirements.",
  },
  {
    q: '2. What is the minimum order quantity for custom packaging?',
    a: 'Our minimum order quantity depends on the type of packaging. Rigid boxes start at 500 pieces, while folding cartons, mailer boxes and most other packaging products start at 1,000 pieces. Roll labels have a minimum of 5,000 pieces. We also welcome larger-volume and bulk orders. Orders below the applicable minimum quantity are not accepted.',
  },
  {
    q: '3. Can Box Studio design my packaging from scratch?',
    a: "Yes. You don't need to arrive with a finished packaging design. You can share your logo, product details, reference images or even just an initial idea. We can develop the packaging design from scratch or work on improving an existing design. Customers with print-ready artwork can also proceed directly with their supplied files.",
  },
  {
    q: '4. Do you provide 3D mockups and physical samples?',
    a: 'After an order is confirmed, we prepare the packaging design and 3D mockup at no additional charge. Physical samples can also be arranged where the product and production process allow. Sampling is generally included, although additional charges may apply when significant manual work is involved or a customer requests substantial changes after a sample has been made. Some products are manufactured directly and cannot be sampled.',
  },
  {
    q: '5. How long does custom packaging production take?',
    a: "Production time depends on the product, order quantity and finishing requirements. Some orders take around 5–7 days, while others may require up to 15 days. We'll confirm the expected production timeline based on your order before production begins.",
  },
  {
    q: '6. Do you ship custom packaging internationally?',
    a: 'Box Studio primarily works with U.S.-based companies and brands and also accepts orders worldwide. All current production takes place in Karachi, Pakistan. Customers are responsible for arranging and paying for shipping separately. If you need assistance, we can connect you with shipping companies or obtain freight quotations on your behalf once production is complete and the shipment\'s actual weight and volume are available. Payments must be made by wire transfer to our official company bank account for the required banking and export documentation.',
  },
  {
    q: '7. What is your refund and shipping policy?',
    a: 'Shipping is arranged and paid by the client and is not included in the production price. Once production begins after proof approval, orders are non-refundable. Finished packaging must be received or shipping arranged within 15 days of the production-complete notice, or the order may be disposed of without further notice. Full details are on our Refund & Shipping Policy page.',
  },
  {
    q: '8. How do I reach Box Studio customer service?',
    a: 'Contact customer service by email at info@boxstudio.us or by phone at +1 225-483-5392. Our team can help with quote questions, artwork and proof approval, production status, and shipping coordination assistance. We respond in English during ordinary business hours.',
  },
];

export const DEFAULT_HOME_PAGE = {
  seo: {
    metaTitle: 'Custom Packaging Boxes | Printed Cosmetic & Brand Packaging | Box Studio',
    metaDescription:
      'Design and order custom printed packaging boxes for cosmetics, skincare, makeup, fragrance, food, and retail brands. Sized to your product — request a quote (MOQ 1,000 pcs).',
  },
  hero: {
    kicker: '',
    heading: 'Custom Packaging Design & Manufacturing for Businesses',
    copy: 'Box Studio designs and manufactures custom packaging for businesses across industries. Our capabilities span folding cartons, rigid boxes, mailer boxes, labels, stickers, paper bags and hang tags. From structural design and material selection to printing, finishing and production, we work with you to develop packaging that meets your product specifications and business requirements.',
    p1: 'Box Studio designs and manufactures custom packaging for businesses across industries. Our capabilities span folding cartons, rigid boxes, mailer boxes, labels, stickers, paper bags and hang tags. From structural design and material selection to printing, finishing and production, we work with you to develop packaging that meets your product specifications and business requirements.',
    p2: 'From structural design and material selection to printing, finishing and production, we work with you to develop packaging that meets your product specifications and business requirements.',
    backgroundColor: '#eef4f2',
    ctaText: 'Get a Quote',
    ctaHref: '/quote',
    primaryLabel: 'Get a Quote',
    primaryHref: '/quote',
    secondaryLabel: 'Email us',
    secondaryHref: '',
    desktopImage: '',
    mobileImage: '',
    desktopAlt: '',
    mobileAlt: '',
    slides: [],
  },
  industriesPage: DEFAULT_INDUSTRIES_PAGE,
  industriesSection: {
    eyebrow: 'Shop by industry',
    heading: 'Browse packaging by industry',
    lead: 'Pick an industry to explore structures, finishes, and quote-ready options.',
    intro: 'Pick an industry to explore structures, finishes, and quote-ready options.',
    linkText: 'Shop By Industry',
    linkHref: '/industries',
    bannerHeadline: 'Cosmetics, Skincare, Fragrance, Food, Healthcare, Jewelry, Apparel, and more.',
    bannerLinkText: 'View all industries',
    bannerLinkHref: '/industries',
    mobileHeadline: 'Cosmetics, Skincare, Fragrance, Food, Healthcare, Jewelry, Apparel, and more.',
    mobileImage: '/images/premium-products-in-six-elegant-arches.png',
    mobileImageAlt: 'Custom packaging across beauty, food, healthcare, and retail industries.',
  },
  showcaseSection: {
    items: [
      {
        id: 'mailer-boxes',
        label: 'Best Seller',
        heading: 'Custom',
        headingAccent: 'Mailer Boxes',
        copy:
          'Sturdy, print-ready mailer boxes with tape-free interlocking styles. Sized to your product and branded for unboxing that sells.',
        ctaLabel: 'Get a quote',
        ctaHref: '/quote',
        image: '/images/g-mailer-closed.jpg',
        imageAlt: 'Custom printed mailer boxes from Box Studio',
      },
      {
        id: 'rigid-boxes',
        label: 'Premium Pick',
        heading: 'Custom',
        headingAccent: 'Rigid Boxes',
        copy:
          'Magnetic closure and lid-base rigid formats for gifts, kits, and luxury launches. Clean edges, soft-touch options, and proof-led production.',
        ctaLabel: 'Get a quote',
        ctaHref: '/quote',
        image: '/images/category-rigid-boxes.jpg',
        imageAlt: 'Custom rigid packaging boxes from Box Studio',
      },
      {
        id: 'folding-cartons',
        label: 'High Volume',
        heading: 'Custom',
        headingAccent: 'Folding Cartons',
        copy:
          'Die-cut friendly cartons for cosmetics, skincare, and retail lines. Match board, print, and finishing to your brand system.',
        ctaLabel: 'Get a quote',
        ctaHref: '/quote',
        image: '/images/cat-makeup-lineup.jpg',
        imageAlt: 'Custom folding carton packaging from Box Studio',
      },
      {
        id: 'gift-sets',
        label: 'Seasonal Favorite',
        heading: 'Custom',
        headingAccent: 'Gift Sets',
        copy:
          'Drawer styles, sleeves, and set packaging built for presentation. Ideal for launches, kits, and holiday collections.',
        ctaLabel: 'Get a quote',
        ctaHref: '/quote',
        image: '/images/g-gift-closed.jpg',
        imageAlt: 'Custom gift set packaging from Box Studio',
      },
    ],
  },
  featuresSection: {
    eyebrow: 'Why BoxStudio',
    heading: 'Why Choose BoxStudio?',
    lead:
      'Design, production, and global delivery — a complete packaging partner for your brand.',
    items: [
      {
        title: 'Design Comes Free',
        text: 'Custom, brand-focused packaging design at no extra cost.',
        image: '/images/why-us/design.png',
        imageAlt: 'Custom packaging design with dieline and foil-stamped box',
        icon: 'pen',
      },
      {
        title: 'In-House Production',
        text: 'Complete control for consistent quality and faster turnaround.',
        image: '/images/why-us/manufacturing.png',
        imageAlt: 'In-house packaging manufacturing equipment',
        icon: 'layers',
      },
      {
        title: 'Premium Packaging, Better Value',
        text: 'Global quality with competitive manufacturing costs.',
        image: '/images/why-us/production-design.png',
        imageAlt: 'BoxStudio branded custom packaging',
        icon: '',
      },
      {
        title: 'Global Order Support',
        text: 'Reliable shipping and export assistance to the US and worldwide.',
        image: '/images/why-us/global.png',
        imageAlt: 'Global shipping and order support',
        icon: 'globe',
      },
    ],
  },
  howItWorksSection: {
    eyebrow: 'How it works',
    heading: 'From quote request to delivery',
    lead:
      'Watch each stage light up — from quote to proof to delivery — so the process stays clear before production starts.',
    ctaLabel: 'Start with a quote',
    ctaHref: '/quote',
    steps: [
      {
        title: 'Submit quote request',
        text: 'Share your requirements, box style, dimensions, and quantity.',
      },
      {
        title: 'We reach out & finalize pricing',
        text: 'Our team connects with you, understands your needs, and finalizes the best pricing.',
      },
      {
        title: 'Box mockup is prepared',
        text: 'We create a digital or physical mockup for your approval.',
      },
      {
        title: 'Order preparation',
        text: 'Once approved, we begin production with premium materials and precision.',
      },
      {
        title: 'Quality check',
        text: 'Every box goes through a strict quality check to ensure it meets our high standards.',
      },
      {
        title: 'Delivered to client',
        text: 'Your custom packaging is safely packed and delivered on time, every time.',
      },
    ],
  },
  testimonialsSection: {
    heading: 'What our customers say',
    items: [
      {
        id: 'solomun',
        name: 'Solomun',
        company: 'Kapgel Kebap',
        quote: 'Pro brute virtute volumus eu, ad option copiosae voluptatibus sit.',
        avatar: '',
      },
      {
        id: 'anissa',
        name: 'Anissa Mat',
        company: 'Hood Snacks',
        quote:
          'Fugit placerat tacimates sit eu, esse ubique doming sea ne, omnis noster per ad. Stet tantas indoctum vim cu.',
        avatar: '',
      },
      {
        id: 'albert',
        name: 'Albert Hoffman',
        company: 'Mamba Burger',
        quote: 'Unum comprehensam eum id. Nominati adversarium dissentiunt id vix. Cum eu vitae maiorum.',
        avatar: '',
      },
    ],
  },
  discoverSection: {
    heading: 'Discover what we do',
    lead: 'Box Studio creates custom printed boxes for cosmetics, skincare, fragrance, food, and other retail products. We help you choose the right box style, size, and finish, then turn your idea into packaging ready for production.',
    p1: 'Box Studio creates custom printed boxes for cosmetics, skincare, fragrance, food, and other retail products. We help you choose the right box style, size, and finish, then turn your idea into packaging ready for production.',
    p2: 'Explore folding cartons, window boxes, kraft boxes, packaging sleeves, trays, and gift boxes. Add details like gold or silver foil stamping and embossing to make your packaging stand out on the shelf.',
    cardTitle: 'Explore folding cartons, window boxes, kraft boxes, packaging sleeves, trays, and gift boxes.',
    cardLinkText: 'Learn About Box Studio',
    cardLinkHref: '/about',
    linkText: 'Learn About Box Studio',
    linkHref: '/about',
    gallery: [],
    images: [
      '/images/what-we-do/brow-obsession-premium-carton-flatlay-4.webp',
      '/images/what-we-do/aqua-skincare-carton-quartet-1.webp',
      '/images/what-we-do/honey-gold-art-deco-cosmetic-packaging-3.webp',
    ],
    imagesAlt: 'A collection of premium custom cosmetic and skincare packaging.',
  },
  futureSection: {
    title: 'A beautiful future',
    heading: 'A beautiful future',
    body: 'Better packaging begins with considered choices: the right structure, the right amount of material and finishes selected for a clear purpose.\n\nWe help brands compare paperboard, kraft and recyclable options while keeping protection, print quality and shelf presence in view.',
    paragraphs: [
      'Better packaging begins with considered choices: the right structure, the right amount of material and finishes selected for a clear purpose.',
      'We help brands compare paperboard, kraft and recyclable options while keeping protection, print quality and shelf presence in view.',
    ],
    linkText: 'Find out more',
    linkHref: '/beautiful-future',
    images: [
      '/images/beautiful-future/mmckewtrojgeinzxiw4j.webp',
      '/images/beautiful-future/drift-beauty-cartons-on-ivory-stone-6.webp',
      '/images/beautiful-future/ioxxesfonf8hzb05og3z.webp',
    ],
    alt: 'A refined collection of modern beauty packaging.',
  },
  trendsSection: {
    title: 'Be inspired by packaging trends',
    heading: 'Be inspired by packaging trends',
    body: 'A distinctive finish, proportion or opening detail can turn a familiar packaging box into something memorable.\n\nUse current colour, material and decoration ideas as a starting point, then make the final packaging recognisably yours.',
    paragraphs: [
      'A distinctive finish, proportion or opening detail can turn a familiar packaging box into something memorable.',
      'Use current colour, material and decoration ideas as a starting point, then make the final packaging recognisably yours.',
    ],
    linkText: 'Explore Packaging Design Trends',
    linkHref: '/trends',
    images: [
      '/images/trends/paradiso-botanical-folding-carton-collection-3.webp',
      '/images/trends/caresse-rose-peach-embossed-carton-collection-4.webp',
      '/images/trends/pastel-creams-folding-carton-showcase-5.webp',
      '/images/trends/turquoise-luxury-folding-carton-showcase-2.webp',
      '/images/trends/dreamy-starlight-skincare-carton-collection-1.webp',
    ],
    alt: 'A collection of contemporary packaging box trends.',
  },
  faqs: DEFAULT_HOME_FAQS,
};

function normalizeImageList(list, fallback = []) {
  if (!Array.isArray(list) || !list.length) return fallback.map((item) => (
    typeof item === 'string' ? { src: item, alt: '' } : { src: item.src, alt: item.alt || '' }
  ));
  return list
    .map((item) => {
      if (typeof item === 'string') {
        const src = imagePath(item) || cleanText(item, 300);
        return src ? { src, alt: '' } : null;
      }
      const src = imagePath(item?.src) || cleanText(item?.src, 300);
      if (!src) return null;
      return { src, alt: cleanText(item?.alt, 240) };
    })
    .filter(Boolean)
    .slice(0, 8);
}

function normalizeHeroPackSlides(list, fallback = []) {
  const source = Array.isArray(list) && list.length ? list : fallback;
  return source
    .map((item) => {
      if (typeof item === 'string') {
        const src = imagePath(item) || cleanText(item, 300);
        return src ? { src, alt: '', href: '' } : null;
      }
      const src = imagePath(item?.src) || cleanText(item?.src, 300);
      if (!src) return null;
      return {
        src,
        alt: cleanText(item?.alt, 240),
        href: optionalPagePath(item?.href || item?.linkHref, ''),
      };
    })
    .filter(Boolean)
    .slice(0, 24);
}

function paragraphsFromBody(body, fallback = []) {
  const parts = cleanText(body, 6000)
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 6);
  return parts.length ? parts : fallback;
}

export function normalizeHomePage(input) {
  const source = input && typeof input === 'object' ? input : {};
  const d = DEFAULT_HOME_PAGE;

  const rawSeo = source.seo || {};
  const seo = {
    metaTitle: cleanText(rawSeo.metaTitle, 160) || d.seo.metaTitle,
    metaDescription: cleanText(rawSeo.metaDescription, 360) || d.seo.metaDescription,
  };

  const rawHero = source.hero || {};
  const copy = cleanText(rawHero.copy, 1600) || cleanText(rawHero.p1, 800) || d.hero.copy;
  const primaryHref = pagePath(rawHero.primaryHref || rawHero.ctaHref, d.hero.primaryHref);
  const hero = {
    kicker: cleanText(rawHero.kicker, 140) || d.hero.kicker,
    heading: cleanText(rawHero.heading, 200) || d.hero.heading,
    copy,
    p1: copy,
    p2: cleanText(rawHero.p2, 800) || d.hero.p2,
    backgroundColor: cleanText(rawHero.backgroundColor, 32) || d.hero.backgroundColor || '#eef4f2',
    ctaText: cleanText(rawHero.primaryLabel || rawHero.ctaText, 60) || d.hero.ctaText,
    ctaHref: primaryHref,
    primaryLabel: cleanText(rawHero.primaryLabel || rawHero.ctaText, 60) || d.hero.primaryLabel,
    primaryHref,
    secondaryLabel: cleanText(rawHero.secondaryLabel, 60) || d.hero.secondaryLabel,
    // Secondary CTA on the live hero is a fixed mailto; keep optional path data if present.
    secondaryHref: optionalPagePath(rawHero.secondaryHref, d.hero.secondaryHref),
    desktopImage: imagePath(rawHero.desktopImage) || cleanText(rawHero.desktopImage, 300) || d.hero.desktopImage,
    mobileImage: imagePath(rawHero.mobileImage) || cleanText(rawHero.mobileImage, 300) || d.hero.mobileImage,
    desktopAlt: cleanText(rawHero.desktopAlt, 240) || d.hero.desktopAlt,
    mobileAlt: cleanText(rawHero.mobileAlt, 240) || d.hero.mobileAlt,
    slides: normalizeHeroPackSlides(rawHero.slides, d.hero.slides),
    headingTag: normalizeTextTag(rawHero.headingTag, 'h1'),
    copyTag: normalizeTextTag(rawHero.copyTag, 'p'),
    primaryLabelTag: normalizeTextTag(rawHero.primaryLabelTag, 'p'),
    headingFontSize: normalizeFontSizePx(rawHero.headingFontSize),
    copyFontSize: normalizeFontSizePx(rawHero.copyFontSize),
    primaryLabelFontSize: normalizeFontSizePx(rawHero.primaryLabelFontSize),
  };

  const rawInd = source.industriesSection || {};
  const lead = cleanText(rawInd.lead || rawInd.intro, 1200) || d.industriesSection.lead;
  const industriesSection = {
    eyebrow: cleanText(rawInd.eyebrow, 80) || d.industriesSection.eyebrow || 'Shop by industry',
    heading: cleanText(rawInd.heading, 160) || d.industriesSection.heading,
    lead,
    intro: lead,
    eyebrowTag: normalizeTextTag(rawInd.eyebrowTag, 'p'),
    headingTag: normalizeTextTag(rawInd.headingTag, 'h2'),
    leadTag: normalizeTextTag(rawInd.leadTag, 'p'),
    eyebrowFontSize: normalizeFontSizePx(rawInd.eyebrowFontSize),
    headingFontSize: normalizeFontSizePx(rawInd.headingFontSize),
    leadFontSize: normalizeFontSizePx(rawInd.leadFontSize),
    linkText: cleanText(rawInd.linkText, 80) || d.industriesSection.linkText,
    linkHref: pagePath(rawInd.linkHref, d.industriesSection.linkHref),
    bannerHeadline: cleanText(rawInd.bannerHeadline || rawInd.mobileHeadline, 200) || d.industriesSection.bannerHeadline,
    bannerLinkText: cleanText(rawInd.bannerLinkText, 80) || d.industriesSection.bannerLinkText,
    bannerLinkHref: pagePath(rawInd.bannerLinkHref || rawInd.linkHref, d.industriesSection.bannerLinkHref),
    mobileHeadline: cleanText(rawInd.mobileHeadline || rawInd.bannerHeadline, 200) || d.industriesSection.mobileHeadline,
    mobileImage: imagePath(rawInd.mobileImage) || cleanText(rawInd.mobileImage, 300) || d.industriesSection.mobileImage,
    mobileImageAlt: cleanText(rawInd.mobileImageAlt, 300) || d.industriesSection.mobileImageAlt,
  };

  const rawShowcase = source.showcaseSection || {};
  const showcaseDefaults = d.showcaseSection || { items: [] };
  const showcaseSource = Array.isArray(rawShowcase.items) && rawShowcase.items.length
    ? rawShowcase.items
    : showcaseDefaults.items;
  const showcaseItems = showcaseSource.slice(0, 4).map((item, index) => {
    const fallback = showcaseDefaults.items[index] || showcaseDefaults.items[0] || {};
    let id = slugify(item?.id || item?.headingAccent || item?.heading) || fallback.id || `slide-${index + 1}`;
    return {
      id,
      label: cleanText(item?.label, 80) || fallback.label || '',
      labelTag: normalizeTextTag(item?.labelTag, 'p'),
      labelFontSize: normalizeFontSizePx(item?.labelFontSize),
      heading: cleanText(item?.heading, 120) || fallback.heading || '',
      headingTag: normalizeTextTag(item?.headingTag, 'span'),
      headingFontSize: normalizeFontSizePx(item?.headingFontSize),
      headingAccent: cleanText(item?.headingAccent, 120) || fallback.headingAccent || '',
      headingAccentTag: normalizeTextTag(item?.headingAccentTag, 'span'),
      headingAccentFontSize: normalizeFontSizePx(item?.headingAccentFontSize),
      copy: cleanText(item?.copy || item?.text || item?.p1, 2000) || fallback.copy || '',
      copyTag: normalizeTextTag(item?.copyTag, 'p'),
      copyFontSize: normalizeFontSizePx(item?.copyFontSize),
      ctaLabel: cleanText(item?.ctaLabel || item?.buttonLabel, 80) || fallback.ctaLabel || 'Get a quote',
      ctaHref: optionalPagePath(item?.ctaHref || item?.buttonHref, fallback.ctaHref || '/quote'),
      image: imagePath(item?.image) || fallback.image || '',
      imageAlt: cleanText(item?.imageAlt || item?.alt, 200) || fallback.imageAlt || '',
    };
  });
  const showcaseSection = {
    items: showcaseItems.length ? showcaseItems : showcaseDefaults.items,
  };

  const rawFeatures = source.featuresSection || {};
  const featureDefaults = d.featuresSection || {};
  const rawFeatureItems = Array.isArray(rawFeatures.items) ? rawFeatures.items : [];
  const hasWhyUsArt = rawFeatureItems.some((item) =>
    /\/images\/why[- ]us\//i.test(String(item?.image || '')),
  );
  const featureSourceItems = hasWhyUsArt && rawFeatureItems.length
    ? rawFeatureItems
    : featureDefaults.items || [];
  const featureItems = featureSourceItems
    .map((item, index) => {
      const fallback = (featureDefaults.items || [])[index] || {};
      return {
        title: cleanText(item?.title, 160) || fallback.title || '',
        text: cleanText(item?.text, 1200) || fallback.text || '',
        image: imagePath(item?.image) || fallback.image || '',
        imageAlt: cleanText(item?.imageAlt || item?.alt, 200) || fallback.imageAlt || '',
        icon: cleanText(item?.icon, 40) || fallback.icon || '',
        titleTag: normalizeTextTag(item?.titleTag, 'h3'),
        textTag: normalizeTextTag(item?.textTag, 'p'),
        titleFontSize: normalizeFontSizePx(item?.titleFontSize),
        textFontSize: normalizeFontSizePx(item?.textFontSize),
      };
    })
    .filter((item) => item.title || item.text)
    .slice(0, 4);
  const featuresSection = {
    eyebrow: hasWhyUsArt
      ? (cleanText(rawFeatures.eyebrow, 80) || featureDefaults.eyebrow || 'Why BoxStudio')
      : (featureDefaults.eyebrow || 'Why BoxStudio'),
    heading: hasWhyUsArt
      ? (cleanText(rawFeatures.heading, 200) || featureDefaults.heading || '')
      : (featureDefaults.heading || ''),
    lead: hasWhyUsArt
      ? (cleanText(rawFeatures.lead, 1200) || featureDefaults.lead || '')
      : (featureDefaults.lead || ''),
    eyebrowTag: normalizeTextTag(rawFeatures.eyebrowTag, 'p'),
    headingTag: normalizeTextTag(rawFeatures.headingTag, 'h2'),
    leadTag: normalizeTextTag(rawFeatures.leadTag, 'p'),
    eyebrowFontSize: normalizeFontSizePx(rawFeatures.eyebrowFontSize),
    headingFontSize: normalizeFontSizePx(rawFeatures.headingFontSize),
    leadFontSize: normalizeFontSizePx(rawFeatures.leadFontSize),
    items: featureItems.length ? featureItems : [...(featureDefaults.items || [])],
  };

  const rawHow = source.howItWorksSection || {};
  const howDefaults = d.howItWorksSection || {};
  const howSteps = (
    Array.isArray(rawHow.steps) && rawHow.steps.length
      ? rawHow.steps
      : howDefaults.steps || []
  )
    .map((item) => ({
      title: cleanText(item?.title, 120),
      text: cleanText(item?.text, 400),
      titleTag: normalizeTextTag(item?.titleTag, 'h3'),
      textTag: normalizeTextTag(item?.textTag, 'p'),
      titleFontSize: normalizeFontSizePx(item?.titleFontSize),
      textFontSize: normalizeFontSizePx(item?.textFontSize),
    }))
    .filter((item) => item.title || item.text)
    .slice(0, 8);
  const howItWorksSection = {
    eyebrow: cleanText(rawHow.eyebrow, 80) || howDefaults.eyebrow || 'How it works',
    heading: cleanText(rawHow.heading, 160) || howDefaults.heading || '',
    lead: cleanText(rawHow.lead, 1200) || howDefaults.lead || '',
    ctaLabel: cleanText(rawHow.ctaLabel, 80) || howDefaults.ctaLabel || 'Start with a quote',
    ctaHref: pagePath(rawHow.ctaHref, howDefaults.ctaHref || '/quote'),
    eyebrowTag: normalizeTextTag(rawHow.eyebrowTag, 'p'),
    headingTag: normalizeTextTag(rawHow.headingTag, 'h2'),
    leadTag: normalizeTextTag(rawHow.leadTag, 'p'),
    ctaLabelTag: normalizeTextTag(rawHow.ctaLabelTag, 'p'),
    eyebrowFontSize: normalizeFontSizePx(rawHow.eyebrowFontSize),
    headingFontSize: normalizeFontSizePx(rawHow.headingFontSize),
    leadFontSize: normalizeFontSizePx(rawHow.leadFontSize),
    ctaLabelFontSize: normalizeFontSizePx(rawHow.ctaLabelFontSize),
    steps: howSteps.length ? howSteps : [...(howDefaults.steps || [])],
  };

  const rawTestimonials = source.testimonialsSection || {};
  const testimonialDefaults = d.testimonialsSection || {};
  const testimonialItems = (
    Array.isArray(rawTestimonials.items) && rawTestimonials.items.length
      ? rawTestimonials.items
      : testimonialDefaults.items || []
  )
    .map((item, index) => ({
      id: slugify(item?.id || item?.name || `testimonial-${index + 1}`) || `testimonial-${index + 1}`,
      name: cleanText(item?.name, 80),
      company: cleanText(item?.company, 120),
      quote: cleanText(item?.quote, 600),
      avatar: imagePath(item?.avatar) || cleanText(item?.avatar, 400) || '',
      nameTag: normalizeTextTag(item?.nameTag, 'h3'),
      companyTag: normalizeTextTag(item?.companyTag, 'p'),
      quoteTag: normalizeTextTag(item?.quoteTag, 'p'),
      nameFontSize: normalizeFontSizePx(item?.nameFontSize),
      companyFontSize: normalizeFontSizePx(item?.companyFontSize),
      quoteFontSize: normalizeFontSizePx(item?.quoteFontSize),
    }))
    .filter((item) => item.name || item.quote)
    .slice(0, 12);
  const testimonialsSection = {
    heading: cleanText(rawTestimonials.heading, 160) || testimonialDefaults.heading || 'What our customers say',
    headingTag: normalizeTextTag(rawTestimonials.headingTag, 'h2'),
    headingFontSize: normalizeFontSizePx(rawTestimonials.headingFontSize),
    items: testimonialItems.length ? testimonialItems : [...(testimonialDefaults.items || [])],
  };

  const rawDisc = source.discoverSection || {};
  const discoverGallery = normalizeImageList(rawDisc.gallery || rawDisc.images, d.discoverSection.images.map((src) => ({ src, alt: '' })));
  const discoverSection = {
    heading: cleanText(rawDisc.heading, 160) || d.discoverSection.heading,
    lead: cleanText(rawDisc.lead || rawDisc.p1, 1200) || d.discoverSection.lead,
    p1: cleanText(rawDisc.p1 || rawDisc.lead, 1200) || d.discoverSection.p1,
    p2: cleanText(rawDisc.p2 || rawDisc.cardTitle, 1200) || d.discoverSection.p2,
    cardTitle: cleanText(rawDisc.cardTitle || rawDisc.p2, 1200) || d.discoverSection.cardTitle,
    cardLinkText: cleanText(rawDisc.cardLinkText || rawDisc.linkText, 80) || d.discoverSection.cardLinkText,
    cardLinkHref: pagePath(rawDisc.cardLinkHref || rawDisc.linkHref, d.discoverSection.cardLinkHref),
    linkText: cleanText(rawDisc.linkText || rawDisc.cardLinkText, 80) || d.discoverSection.linkText,
    linkHref: pagePath(rawDisc.linkHref || rawDisc.cardLinkHref, d.discoverSection.linkHref),
    gallery: discoverGallery,
    images: discoverGallery.map((item) => item.src),
    imagesAlt: cleanText(rawDisc.imagesAlt, 300) || d.discoverSection.imagesAlt,
  };

  const rawFuture = source.futureSection || {};
  const futureParagraphs = Array.isArray(rawFuture.paragraphs) && rawFuture.paragraphs.length
    ? rawFuture.paragraphs.map((p) => cleanText(p, 1000)).filter(Boolean).slice(0, 6)
    : paragraphsFromBody(rawFuture.body, d.futureSection.paragraphs);
  const futureImages = normalizeImageList(rawFuture.images || rawFuture.gallery, d.futureSection.images.map((src) => ({ src, alt: '' })));
  const futureSection = {
    title: cleanText(rawFuture.title || rawFuture.heading, 160) || d.futureSection.title,
    heading: cleanText(rawFuture.heading || rawFuture.title, 160) || d.futureSection.heading,
    body: cleanText(rawFuture.body, 6000) || futureParagraphs.join('\n\n'),
    paragraphs: futureParagraphs,
    linkText: cleanText(rawFuture.linkText, 80) || d.futureSection.linkText,
    linkHref: pagePath(rawFuture.linkHref, d.futureSection.linkHref),
    images: futureImages.map((item) => item.src),
    gallery: futureImages,
    alt: cleanText(rawFuture.alt, 300) || d.futureSection.alt,
  };

  const rawTrends = source.trendsSection || {};
  const trendsParagraphs = Array.isArray(rawTrends.paragraphs) && rawTrends.paragraphs.length
    ? rawTrends.paragraphs.map((p) => cleanText(p, 1000)).filter(Boolean).slice(0, 6)
    : paragraphsFromBody(rawTrends.body, d.trendsSection.paragraphs);
  const trendsImages = normalizeImageList(rawTrends.images || rawTrends.gallery, d.trendsSection.images.map((src) => ({ src, alt: '' })));
  const trendsSection = {
    title: cleanText(rawTrends.title || rawTrends.heading, 160) || d.trendsSection.title,
    heading: cleanText(rawTrends.heading || rawTrends.title, 160) || d.trendsSection.heading,
    body: cleanText(rawTrends.body, 6000) || trendsParagraphs.join('\n\n'),
    paragraphs: trendsParagraphs,
    linkText: cleanText(rawTrends.linkText, 80) || d.trendsSection.linkText,
    linkHref: pagePath(rawTrends.linkHref, d.trendsSection.linkHref),
    images: trendsImages.map((item) => item.src),
    gallery: trendsImages,
    alt: cleanText(rawTrends.alt, 300) || d.trendsSection.alt,
  };

  const faqs = cleanFaqs(source.faqs?.length ? source.faqs : d.faqs);

  const industriesPage = normalizeIndustriesPage(source.industriesPage || d.industriesPage || DEFAULT_INDUSTRIES_PAGE);

  return {
    seo,
    hero,
    industriesSection,
    industriesPage,
    showcaseSection,
    featuresSection,
    howItWorksSection,
    testimonialsSection,
    discoverSection,
    futureSection,
    trendsSection,
    faqs,
  };
}

function normalizeIndustryColor(value, fallback = '#f2efed') {
  const color = cleanText(value, 32);
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color)) return color;
  return fallback;
}

export function normalizeIndustries(input) {
  const defaults = getDefaultIndustryRecords();
  const rawList = Array.isArray(input) && input.length ? input : defaults;
  if (rawList.length > 40) throw new Error('Use 40 industries or fewer.');

  const industries = [];
  const seenSlugs = new Set();
  const seenPaths = new Set();

  rawList.forEach((raw, index) => {
    const fallback = defaults.find((item) => item.slug === slugify(raw?.slug))
      || defaults[index]
      || defaults[0]
      || blankIndustry();
    const name = cleanText(raw?.name, 120) || fallback.name;
    const slug = slugify(raw?.slug || name) || fallback.slug;
    const label = name || `Industry ${index + 1}`;
    if (!name) throw new Error('Every industry needs a name.');
    if (!slug) throw new Error(`“${label}” needs a usable address key.`);
    if (RESERVED_SLUGS.has(slug)) throw new Error(`“${slug}” is already used by another page.`);
    if (seenSlugs.has(slug)) throw new Error(`Two industries use “${slug}”.`);

    const title = cleanText(raw?.title, 160) || fallback.title || `${name} Packaging`;
    const pathSlug = slugify(raw?.pathSlug || industryPathSlug(name) || fallback.pathSlug);
    if (!pathSlug) throw new Error(`“${label}” needs a public URL slug.`);
    if (RESERVED_SLUGS.has(pathSlug)) throw new Error(`“${pathSlug}” is already used by another page.`);
    if (seenPaths.has(pathSlug) || seenSlugs.has(pathSlug)) {
      throw new Error(`Two industries use the public URL “${pathSlug}”.`);
    }

    const fallbackParagraphs = normalizeDescriptionParagraphs(fallback.descriptionParagraphs || []);
    const descriptionParagraphs = normalizeDescriptionParagraphs(
      Array.isArray(raw?.descriptionParagraphs) && raw.descriptionParagraphs.length
        ? raw.descriptionParagraphs
        : String(raw?.descriptionBody || '')
            .split(/\n{2,}/)
            .map((part) => part.trim())
            .filter(Boolean),
      fallbackParagraphs,
    );

    seenSlugs.add(slug);
    seenPaths.add(pathSlug);
    industries.push({
      slug,
      name,
      title,
      pathSlug,
      metaTitle: cleanText(raw?.metaTitle, 160) || fallback.metaTitle || '',
      metaDescription: cleanText(raw?.metaDescription, 360) || fallback.metaDescription || '',
      keywords: cleanText(raw?.keywords, 500) || fallback.keywords || '',
      heroBg: normalizeIndustryColor(raw?.heroBg, fallback.heroBg || '#f2efed'),
      image: imagePath(raw?.image) || cleanText(raw?.image, 300) || fallback.image || '/images/cat-all.jpg',
      heroImage:
        imagePath(raw?.heroImage)
        || cleanText(raw?.heroImage, 300)
        || fallback.heroImage
        || imagePath(raw?.image)
        || cleanText(raw?.image, 300)
        || fallback.image
        || '/images/cat-all.jpg',
      alt: cleanText(raw?.alt, 240) || fallback.alt || `${title} from Box Studio`,
      intro: cleanText(raw?.intro, 1200) || fallback.intro || '',
      descriptionHeading: cleanText(raw?.descriptionHeading, 200) || fallback.descriptionHeading || '',
      descriptionParagraphs: descriptionParagraphs.length ? descriptionParagraphs : fallbackParagraphs,
      titleTag: normalizeTextTag(raw?.titleTag, 'h1'),
      introTag: normalizeTextTag(raw?.introTag, 'p'),
      descriptionHeadingTag: normalizeTextTag(raw?.descriptionHeadingTag, 'h2'),
      titleFontSize: normalizeFontSizePx(raw?.titleFontSize),
      introFontSize: normalizeFontSizePx(raw?.introFontSize),
      descriptionHeadingFontSize: normalizeFontSizePx(raw?.descriptionHeadingFontSize),
      faqs: cleanFaqs(raw?.faqs?.length ? raw.faqs : fallback.faqs || []),
      listed: raw?.listed === false || fallback.listed === false ? false : true,
    });
  });

  return industries;
}

export const DEFAULT_HERO_SLIDES = [
  {
    id: 'any-box-packaging',
    title: 'Any box packaging, sized to your product',
    lead: 'One product, a set, or an order you ship. Tell us what goes inside and how you sell it, then request a quote for that box.',
    image: '/images/hero-smooth.png',
    alt: 'Six custom boxes: a tall green carton, an open gift carton, a cream cylinder, an open kraft mailer, an orange hexagonal box, and a cream drawer.',
    collage: false,
    primaryLabel: 'Get a Quote',
    primaryHref: '/quote',
    secondaryLabel: 'Explore boxes',
    secondaryHref: '/industries',
  },
  {
    id: 'folding-cartons',
    title: 'Folding cartons for every product you pack',
    lead: 'Beauty, food, gifts, electronics, and orders you ship. One range of cartons, made to the product they hold.',
    image: '/images/hero-packaging.png',
    alt: 'A collection of folding carton boxes for cosmetics, food, gifts, electronics, coffee, and delivery.',
    collage: true,
    primaryLabel: 'Get a Quote',
    primaryHref: '/quote',
    secondaryLabel: 'Explore boxes',
    secondaryHref: '/industries',
  },
];

export function blankHeroSlide() {
  return {
    id: '',
    title: '',
    lead: '',
    image: '',
    alt: '',
    collage: false,
    primaryLabel: 'Get a Quote',
    primaryHref: '/quote',
    secondaryLabel: 'Explore boxes',
    secondaryHref: '/industries',
  };
}

function pagePath(value, fallback) {
  const src = String(value || '').trim();
  if (!src) return fallback;
  // Invalid CMS links must fall back — never crash homepage hydration.
  if (!/^\/[a-zA-Z0-9/_-]*$/.test(src)) return fallback;
  return src;
}

function optionalPagePath(value, fallback = '') {
  const src = String(value || '').trim();
  if (!src) return fallback || '';
  if (!/^\/[a-zA-Z0-9/_-]*$/.test(src)) return fallback || '';
  return src;
}

function uniqueSlideId(raw, index, used) {
  let id = slugify(raw?.id || raw?.title) || `slide-${index + 1}`;
  const base = id;
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function normalizeHeroSlides(list) {
  const source = Array.isArray(list) ? list : DEFAULT_HERO_SLIDES;
  if (source.length > 6) throw new Error('Use 6 hero slides or fewer.');
  const used = new Set();
  const slides = source.map((raw, index) => {
    const title = cleanText(raw?.title, 140);
    const label = title || `Slide ${index + 1}`;
    if (!title) throw new Error('Every hero slide needs a title.');
    const lead = cleanText(raw?.lead, 400);
    if (!lead) throw new Error(`“${label}” needs a short line of text.`);
    const image = imagePath(raw?.image);
    if (!image) throw new Error(`“${label}” needs an image.`);
    const alt = cleanText(raw?.alt, 240);
    if (!alt) throw new Error(`“${label}” needs a description of its image.`);
    const primaryLabel = cleanText(raw?.primaryLabel, 40);
    const secondaryLabel = cleanText(raw?.secondaryLabel, 40);
    return {
      id: uniqueSlideId(raw, index, used),
      title,
      lead,
      image,
      alt,
      collage: Boolean(raw?.collage),
      primaryLabel,
      primaryHref: primaryLabel ? pagePath(raw?.primaryHref, '/quote') : '',
      secondaryLabel,
      secondaryHref: secondaryLabel ? pagePath(raw?.secondaryHref, '/industries') : '',
    };
  });
  if (!slides.length) throw new Error('Add at least one hero slide.');
  return slides;
}

export function blankProduct(industry, structureSlug) {
  const structure = getProduct(structureSlug) || structureProducts[0];
  const name = '';
  return {
    slug: '',
    name,
    industry: industry || '',
    structure: structure?.slug || '',
    short: '',
    meta: '',
    metaTitle: '',
    keywords: '',
    moq: '',
    description: 'Custom packaging for this product. Share size, board, finish, and quantity on your quote.',
    images: [{ src: '/images/cat-all.jpg', alt: 'Custom packaging product from Box Studio' }],
    sections: [
      { heading: 'When this box fits', body: 'Use this format when the product footprint and shelf presentation match this structure.' },
      { heading: 'How this differs', body: 'Compare board, opening style, and finishing options against nearby formats in this industry.' },
      { heading: 'What to send with the quote', body: 'Include dimensions, quantity, artwork status, and any foil, embossing, or window needs.' },
    ],
    uses: [],
    related: [],
    showOnHome: false,
    syncReciprocal: false,
    showInProducts: [],
    faqs: [],
    structureText: structure?.structure || '',
    measurement: structure?.measurement || '',
    structuralOptions: [...(structure?.structuralOptions || [])],
    materialIds: [...(structure?.materialIds || [])],
    finishIds: [...(structure?.finishIds || [])],
    insertIds: [...(structure?.insertIds || [])],
    nameTag: 'h1',
    shortTag: 'p',
    descriptionTag: 'p',
    nameFontSize: '',
    shortFontSize: '',
    descriptionFontSize: '',
  };
}

export function normalizeProducts(input, industriesInput) {
  const industries = normalizeIndustries(industriesInput);
  const industrySlugs = new Set(industries.map((item) => item.slug));
  const industryPathSlugs = new Set(industries.map((item) => item.pathSlug));
  const rawProducts = Array.isArray(input) ? input : [];
  if (rawProducts.length > 500) throw new Error('Use 500 products or fewer.');

  const products = [];
  const seenProducts = new Set();
  rawProducts.forEach((raw, index) => {
    const name = cleanText(raw?.name, 140);
    const slug = slugify(raw?.slug || name);
    const label = name || `Product ${index + 1}`;
    if (!name) throw new Error('Every product needs a name.');
    if (!slug) throw new Error(`“${label}” needs a usable address.`);
    if (RESERVED_SLUGS.has(slug)) throw new Error(`“${slug}” is already used by another page.`);
    if (industrySlugs.has(slug) || industryPathSlugs.has(slug) || seenProducts.has(slug)) {
      throw new Error(`“${slug}” is already used.`);
    }
    const industry = slugify(
      raw?.industry
      || raw?.industrySlug
      || industrySlugFromCategory(raw?.category)
      || '',
    );
    if (!industrySlugs.has(industry)) throw new Error(`“${label}” needs an industry.`);
    const structureSlug = slugify(raw?.structure);
    const structure = getProduct(structureSlug);
    if (!structure) throw new Error(`“${label}” needs a structure.`);
    const images = (Array.isArray(raw?.images) ? raw.images : [])
      .map((image) => ({
        src: imagePath(image?.src) || cleanText(image?.src, 300),
        alt: cleanText(image?.alt, 240),
      }))
      .filter((image) => image.src);
    if (!images.length) throw new Error(`“${label}” needs at least one image.`);
    if (images.some((image) => !image.alt)) throw new Error(`“${label}” needs a description for each image.`);
    const description = cleanText(raw?.description, 1600);
    if (!description) throw new Error(`“${label}” needs a description.`);
    seenProducts.add(slug);
    const sections = (Array.isArray(raw?.sections) ? raw.sections : [])
      .map((section) => ({
        heading: cleanText(section?.heading, 160),
        body: cleanText(section?.body, 1800),
        headingTag: normalizeTextTag(section?.headingTag, 'h3'),
        bodyTag: normalizeTextTag(section?.bodyTag, 'p'),
        headingFontSize: normalizeFontSizePx(section?.headingFontSize),
        bodyFontSize: normalizeFontSizePx(section?.bodyFontSize),
      }))
      .filter((section) => section.heading || section.body);
    if (sections.some((section) => !section.heading || !section.body)) {
      throw new Error(`Finish each text section on “${label}”.`);
    }
    products.push({
      slug,
      name,
      industry,
      structure: structure.slug,
      short: cleanText(raw?.short, 320),
      meta: cleanText(raw?.meta, 360),
      metaTitle: cleanText(raw?.metaTitle, 160),
      keywords: cleanText(raw?.keywords, 500),
      moq: cleanText(raw?.moq, 80),
      description,
      images: images.slice(0, 8),
      ogImage:
        imagePath(raw?.ogImage)
        || cleanText(raw?.ogImage, 300)
        || `/images/products/${slug}-1200x630.webp`,
      sections: sections.slice(0, 16),
      uses: (Array.isArray(raw?.uses) ? raw.uses : [])
        .map((item) => cleanText(item, 140))
        .filter(Boolean)
        .slice(0, 12),
      related: (Array.isArray(raw?.related) ? raw.related : [])
        .map((link) => ({ slug: slugify(link?.slug), note: cleanText(link?.note, 240) }))
        .filter((link) => link.slug)
        .slice(0, 12),
      showOnHome: Boolean(raw?.showOnHome),
      syncReciprocal: Boolean(raw?.syncReciprocal),
      showInProducts: Array.isArray(raw?.showInProducts)
        ? raw.showInProducts.map((item) => slugify(item)).filter(Boolean)
        : [],
      faqs: cleanFaqs(raw?.faqs),
      structureText: cleanText(raw?.structureText, 1800) || structure.structure,
      measurement: cleanText(raw?.measurement, 900) || structure.measurement,
      structuralOptions: (Array.isArray(raw?.structuralOptions) ? raw.structuralOptions : structure.structuralOptions)
        .map((item) => cleanText(item, 180))
        .filter(Boolean)
        .slice(0, 8),
      materialIds: Array.isArray(raw?.materialIds) ? pickIds(raw.materialIds, materialIds) : [...structure.materialIds],
      finishIds: Array.isArray(raw?.finishIds) ? pickIds(raw.finishIds, finishIds) : [...structure.finishIds],
      insertIds: Array.isArray(raw?.insertIds) ? pickIds(raw.insertIds, insertIds) : [...structure.insertIds],
      nameTag: normalizeTextTag(raw?.nameTag, 'h1'),
      shortTag: normalizeTextTag(raw?.shortTag, 'p'),
      descriptionTag: normalizeTextTag(raw?.descriptionTag, 'p'),
      nameFontSize: normalizeFontSizePx(raw?.nameFontSize),
      shortFontSize: normalizeFontSizePx(raw?.shortFontSize),
      descriptionFontSize: normalizeFontSizePx(raw?.descriptionFontSize),
    });
  });

  if (!products.length) throw new Error('Add at least one product.');

  const productSlugs = new Set(products.map((item) => item.slug));
  products.forEach((product) => {
    product.related.forEach((link) => {
      if (!productSlugs.has(link.slug) || link.slug === product.slug) {
        throw new Error(`“${product.name}” links to a box that is not in the catalog.`);
      }
    });
  });

  return products;
}

export function normalizeProductsCms(input = {}, industriesInput) {
  const raw = input && typeof input === 'object' ? input : {};
  return {
    items: normalizeProducts(raw.items || raw.products || [], industriesInput),
  };
}

export const DEFAULT_ABOUT_PAGE = {
  seo: {
    metaTitle: 'About Box Studio | Custom Printed Packaging Manufacturer',
    metaDescription:
      'Box Studio designs and manufactures custom printed packaging in Karachi, Pakistan for U.S.-based companies and brands — quote-led production with client-arranged shipping.',
  },
  hero: {
    heading: 'About Box Studio',
    headingTag: 'h1',
    headingFontSize: '',
    subheading:
      'Box Studio is a packaging partner for the design, development and manufacture of custom printed boxes',
    subheadingTag: 'h2',
    subheadingFontSize: '',
    p1:
      'From first concept through production, Box Studio works with beauty, skincare, fragrance, healthcare, food and retail brands — primarily U.S.-based companies — to design and supply packaging shaped around the product it holds. We focus on clear structures, print-ready finishes and a quote-led path from sample brief to finished run.',
    p1Tag: 'p',
    p1FontSize: '',
    p2:
      'Folding cartons, rigid boxes, kraft formats, sleeves, trays, gift sets and related print finishing are developed around your dimensions, materials and brand presentation — then quoted for manufacture at our Karachi production facilities. Shipping is arranged and paid by the client once the order is ready.',
    p2Tag: 'p',
    p2FontSize: '',
    backdropImage: '/images/about/beauty-collection.webp',
    image: '/images/about/beauty-collection.webp',
    imageAlt: 'Custom Box Studio beauty packaging collection.',
  },
  stats: [
    { value: 'CUSTOM', label: 'Packaging formats' },
    { value: 'MULTI', label: 'Industry collections' },
    { value: 'QUOTE', label: 'Project-led quoting' },
    { value: '1,000', label: 'pcs MOQ' },
  ],
  contactSection: {
    heading: 'Company details & customer service',
    headingTag: 'h2',
    headingFontSize: '',
    intro:
      'Box Studio manufactures custom packaging in Karachi, Pakistan, and primarily serves U.S.-based companies and brands. Use the contacts below for quotes, proof approval, production updates, and shipping coordination help. Country-of-origin details for each order are confirmed on production documents and export paperwork.',
    introTag: 'p',
    introFontSize: '',
    followText: 'Follow Box Studio on',
    followTextTag: 'p',
    followTextFontSize: '',
  },
  features: [
    {
      id: 'end-to-end',
      heading: 'End-to-end support for your brand',
      headingTag: 'h2',
      headingFontSize: '',
      copy:
        'With a clear focus on structure, materials and finishing detail, Box Studio supports brands from early packaging direction through artwork guidance and production quoting — so teams get direct customer-service feedback and a practical path to finished packaging.',
      copyTag: 'p',
      copyFontSize: '',
      linkText: 'Discover packaging by industry',
      linkHref: '/industries',
      image: '/images/about/brow-products.webp',
      imageAlt: 'Custom brow product packaging from Box Studio.',
    },
    {
      id: 'production-shipping',
      heading: 'Where is packaging produced and shipped?',
      headingTag: 'h2',
      headingFontSize: '',
      copy:
        'Custom packaging is manufactured in Karachi, Pakistan. We primarily work with U.S.-based companies and brands. Finished orders are packed and made ready for client-arranged shipping; customers arrange and pay freight separately. Lead times, country-of-origin marking, and any sample or proof step are confirmed before production starts. Once production begins, orders follow our no-refund policy.',
      copyTag: 'p',
      copyFontSize: '',
      linkText: 'Request a packaging quote',
      linkHref: '/quote',
      image: '/images/about/tottles-bottles.webp',
      imageAlt: 'Custom bottle and tottle packaging formats from Box Studio.',
    },
    {
      id: 'capabilities',
      heading: 'Production-ready packaging capabilities',
      headingTag: 'h2',
      headingFontSize: '',
      copy:
        'The Box Studio portfolio includes folding cartons, rigid boxes, kraft packaging, sleeves and trays, gift formats and related print finishes. Brands choose a structure, confirm dimensions and materials, then request a quote for production. Minimum order quantity is 1,000 pcs.',
      copyTag: 'p',
      copyFontSize: '',
      linkText: 'Browse by industry',
      linkHref: '/industries',
      image: '/images/about/compacts-palettes-kits.webp',
      imageAlt: 'Custom compact, palette and kit packaging from Box Studio.',
    },
  ],
};

export function normalizeAboutPage(input) {
  const raw = input && typeof input === 'object' ? input : {};
  const defaults = DEFAULT_ABOUT_PAGE;
  const rawHero = raw.hero && typeof raw.hero === 'object' ? raw.hero : {};
  const rawContact = raw.contactSection && typeof raw.contactSection === 'object' ? raw.contactSection : {};
  const rawSeo = raw.seo && typeof raw.seo === 'object' ? raw.seo : {};

  const statsSource = Array.isArray(raw.stats) && raw.stats.length ? raw.stats : defaults.stats;
  const stats = statsSource.slice(0, 8).map((item, index) => ({
    value: cleanText(item?.value, 40) || defaults.stats[index]?.value || '',
    label: cleanText(item?.label, 80) || defaults.stats[index]?.label || '',
    valueTag: normalizeTextTag(item?.valueTag, 'p'),
    labelTag: normalizeTextTag(item?.labelTag, 'p'),
    valueFontSize: normalizeFontSizePx(item?.valueFontSize),
    labelFontSize: normalizeFontSizePx(item?.labelFontSize),
  })).filter((item) => item.value || item.label);

  const featureDefaults = defaults.features;
  const featuresSource = Array.isArray(raw.features) && raw.features.length
    ? raw.features
    : featureDefaults;
  const usedIds = new Set();
  const features = featuresSource.slice(0, 6).map((item, index) => {
    const fallback = featureDefaults[index] || featureDefaults[0];
    let id = slugify(item?.id || item?.heading) || fallback.id || `feature-${index + 1}`;
    const base = id;
    let n = 2;
    while (usedIds.has(id)) {
      id = `${base}-${n}`;
      n += 1;
    }
    usedIds.add(id);
    return {
      id,
      heading: cleanText(item?.heading, 200) || fallback.heading,
      headingTag: normalizeTextTag(item?.headingTag, 'h2'),
      headingFontSize: normalizeFontSizePx(item?.headingFontSize),
      copy: cleanText(item?.copy, 2000) || fallback.copy,
      copyTag: normalizeTextTag(item?.copyTag, 'p'),
      copyFontSize: normalizeFontSizePx(item?.copyFontSize),
      linkText: cleanText(item?.linkText, 120) || fallback.linkText,
      linkHref: optionalPagePath(item?.linkHref, fallback.linkHref || '/industries'),
      image: imagePath(item?.image) || fallback.image,
      imageAlt: cleanText(item?.imageAlt, 200) || fallback.imageAlt || '',
    };
  });

  return {
    seo: {
      metaTitle: cleanText(rawSeo.metaTitle, 120) || defaults.seo.metaTitle,
      metaDescription: cleanText(rawSeo.metaDescription, 320) || defaults.seo.metaDescription,
    },
    hero: {
      heading: cleanText(rawHero.heading, 120) || defaults.hero.heading,
      headingTag: normalizeTextTag(rawHero.headingTag, 'h1'),
      headingFontSize: normalizeFontSizePx(rawHero.headingFontSize),
      subheading: cleanText(rawHero.subheading, 300) || defaults.hero.subheading,
      subheadingTag: normalizeTextTag(rawHero.subheadingTag, 'h2'),
      subheadingFontSize: normalizeFontSizePx(rawHero.subheadingFontSize),
      p1: cleanText(rawHero.p1, 2000) || defaults.hero.p1,
      p1Tag: normalizeTextTag(rawHero.p1Tag, 'p'),
      p1FontSize: normalizeFontSizePx(rawHero.p1FontSize),
      p2: cleanText(rawHero.p2, 2000) || defaults.hero.p2,
      p2Tag: normalizeTextTag(rawHero.p2Tag, 'p'),
      p2FontSize: normalizeFontSizePx(rawHero.p2FontSize),
      backdropImage: imagePath(rawHero.backdropImage) || defaults.hero.backdropImage,
      image: imagePath(rawHero.image) || defaults.hero.image,
      imageAlt: cleanText(rawHero.imageAlt, 200) || defaults.hero.imageAlt,
    },
    stats: stats.length ? stats : defaults.stats.map((item) => ({
      ...item,
      valueTag: 'p',
      labelTag: 'p',
      valueFontSize: '',
      labelFontSize: '',
    })),
    contactSection: {
      heading: cleanText(rawContact.heading, 160) || defaults.contactSection.heading,
      headingTag: normalizeTextTag(rawContact.headingTag, 'h2'),
      headingFontSize: normalizeFontSizePx(rawContact.headingFontSize),
      intro: cleanText(rawContact.intro, 2000) || defaults.contactSection.intro,
      introTag: normalizeTextTag(rawContact.introTag, 'p'),
      introFontSize: normalizeFontSizePx(rawContact.introFontSize),
      followText: cleanText(rawContact.followText, 160) || defaults.contactSection.followText,
      followTextTag: normalizeTextTag(rawContact.followTextTag, 'p'),
      followTextFontSize: normalizeFontSizePx(rawContact.followTextFontSize),
    },
    features: features.length ? features : featureDefaults,
  };
}

export function normalizeCatalog(input) {
  const source = input && typeof input === 'object' ? input : {};
  const industries = normalizeIndustries(source.industries);
  if (!industries.length) throw new Error('Add at least one industry.');
  const products = normalizeProducts(source.products, industries);
  const heroSlides = normalizeHeroSlides(source.heroSlides);
  const home = normalizeHomePage(source.home);
  const about = normalizeAboutPage(source.about);
  return { home, about, heroSlides, products, industries };
}

function safeNormalizeIndustries(input) {
  try {
    return normalizeIndustries(input);
  } catch (error) {
    console.error('normalizeIndustries failed in presentCatalog', error);
    const list = Array.isArray(input) ? input : [];
    return list
      .map((raw, index) => ({
        slug: slugify(raw?.slug || raw?.name) || `industry-${index + 1}`,
        name: cleanText(raw?.name, 120) || `Industry ${index + 1}`,
        title: cleanText(raw?.title, 160) || cleanText(raw?.name, 120) || `Industry ${index + 1}`,
        pathSlug: slugify(raw?.pathSlug || raw?.slug || raw?.name) || `industry-${index + 1}`,
        metaTitle: cleanText(raw?.metaTitle, 160),
        metaDescription: cleanText(raw?.metaDescription, 360),
        keywords: cleanText(raw?.keywords, 500),
        heroBg: normalizeIndustryColor(raw?.heroBg, '#f2efed'),
        image: imagePath(raw?.image) || cleanText(raw?.image, 300) || '/images/cat-all.jpg',
        heroImage:
          imagePath(raw?.heroImage)
          || cleanText(raw?.heroImage, 300)
          || imagePath(raw?.image)
          || cleanText(raw?.image, 300)
          || '/images/cat-all.jpg',
        alt: cleanText(raw?.alt, 240) || 'Packaging from Box Studio',
        intro: cleanText(raw?.intro, 1200),
        descriptionHeading: cleanText(raw?.descriptionHeading, 200),
        descriptionParagraphs: Array.isArray(raw?.descriptionParagraphs) ? raw.descriptionParagraphs : [],
        titleTag: 'h1',
        introTag: 'p',
        descriptionHeadingTag: 'h2',
        titleFontSize: '',
        introFontSize: '',
        descriptionHeadingFontSize: '',
        faqs: cleanFaqs(raw?.faqs),
        listed: raw?.listed !== false,
      }))
      .filter((item) => item.slug && item.name);
  }
}

function safeNormalizeHomePage(input) {
  try {
    return input ? normalizeHomePage(input) : DEFAULT_HOME_PAGE;
  } catch (error) {
    console.error('normalizeHomePage failed in presentCatalog', error);
    return DEFAULT_HOME_PAGE;
  }
}

function safeNormalizeAboutPage(input) {
  try {
    return input ? normalizeAboutPage(input) : DEFAULT_ABOUT_PAGE;
  } catch (error) {
    console.error('normalizeAboutPage failed in presentCatalog', error);
    return DEFAULT_ABOUT_PAGE;
  }
}

export function presentCatalog(doc) {
  const source = doc && typeof doc === 'object' ? doc : {};
  const industries = safeNormalizeIndustries(source.industries).map((industry) => ({
    ...industry,
    descriptionParagraphs: (Array.isArray(industry.descriptionParagraphs) ? industry.descriptionParagraphs : []).map((item) => (
      typeof item === 'string' ? item : { ...item }
    )),
    faqs: (Array.isArray(industry.faqs) ? industry.faqs : []).map((item) => ({ ...item })),
  }));
  const byIndustry = new Map(industries.map((industry) => [industry.slug, industry]));

  const products = (Array.isArray(source.products) ? source.products : [])
    .filter((record) => record && !EXCLUDED_PRODUCT_SLUGS.has(slugify(record?.slug)))
    .map((record) => {
      const structure = getProduct(record.structure);
      const industrySlug = record.industry
        || industrySlugFromCategory(record.category)
        || '';
      const industry = byIndustry.get(industrySlug);
      const images = Array.isArray(record.images) ? record.images : [];
      const sections = Array.isArray(record.sections) ? record.sections : [];
      const faqs = Array.isArray(record.faqs) ? record.faqs : [];
      const related = Array.isArray(record.related) ? record.related : [];
      return {
        ...(structure || {}),
        slug: record.slug,
        name: record.name,
        industry: industrySlug,
        industryLabel: industry?.name || industrySlug,
        industryHeading: industry?.title || industry?.name || industrySlug,
        industryHref: industry ? `/${industry.pathSlug}` : '/industries',
        structureName: structure?.name || record.structure,
        structureSlug: record.structure,
        short: record.short,
        description: record.description,
        meta: record.meta,
        metaTitle: record.metaTitle || '',
        keywords: record.keywords || '',
        moq: record.moq || '',
        images: images.map((image) => ({ ...image })),
        ogImage:
          imagePath(record?.ogImage)
          || `/images/products/${record.slug}-1200x630.webp`,
        sections: sections.map((section) => ({ ...section })),
        faqs: faqs.map((item) => ({ ...item })),
        related: related
          .map((link) => ({ ...link }))
          .filter((link) => link?.slug && !EXCLUDED_PRODUCT_SLUGS.has(link.slug)),
        showOnHome: Boolean(record.showOnHome),
        syncReciprocal: Boolean(record.syncReciprocal),
        showInProducts: Array.isArray(record.showInProducts) ? [...record.showInProducts] : [],
        applications: Array.isArray(record.uses) ? [...record.uses] : [],
        structure: record.structureText || structure?.structure || '',
        measurement: record.measurement || structure?.measurement || '',
        structuralOptions: record.structuralOptions?.length ? [...record.structuralOptions] : [...(structure?.structuralOptions || [])],
        materialIds: Array.isArray(record.materialIds) ? [...record.materialIds] : [...(structure?.materialIds || [])],
        finishIds: Array.isArray(record.finishIds) ? [...record.finishIds] : [...(structure?.finishIds || [])],
        insertIds: Array.isArray(record.insertIds) ? [...record.insertIds] : [...(structure?.insertIds || [])],
        nameTag: record.nameTag || 'h1',
        shortTag: record.shortTag || 'p',
        descriptionTag: record.descriptionTag || 'p',
        nameFontSize: record.nameFontSize || '',
        shortFontSize: record.shortFontSize || '',
        descriptionFontSize: record.descriptionFontSize || '',
      };
    })
    .filter((item) => item.slug && item.name);

  return {
    home: safeNormalizeHomePage(source.home),
    about: safeNormalizeAboutPage(source.about),
    heroSlides: (Array.isArray(source.heroSlides) ? source.heroSlides : []).map((slide) => ({ ...slide })),
    products,
    industries,
    getProduct(slug) {
      const needle = String(slug || '').trim().toLowerCase();
      if (!needle) return null;
      return products.find((item) => item.slug === needle) || null;
    },
    getIndustry(slug) {
      const needle = String(slug || '').trim().toLowerCase();
      if (!needle) return null;
      return industries.find(
        (item) => item.slug === needle || item.pathSlug === needle,
      ) || null;
    },
  };
}
