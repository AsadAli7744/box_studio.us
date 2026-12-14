/**
 * Senior SEO helpers for Box Studio.
 * Product and industry *names* are never rewritten — only titles, descriptions,
 * keywords, and supporting copy around those exact names.
 */

function cleanSpace(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

export function clipSeoText(value = '', max = 160) {
  const text = cleanSpace(value);
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[.,;:]+$/, '')}…`;
}

export function coreFromProductName(name = '') {
  return cleanSpace(name)
    .replace(/\s+boxes$/i, '')
    .replace(/\s+box$/i, '')
    .replace(/\s+packaging$/i, '')
    .trim();
}

function uniqueList(items = []) {
  const seen = new Set();
  return items.filter((item) => {
    const key = cleanSpace(item).toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** ~55–60 char title: exact product name first, brand last. */
export function buildProductMetaTitle(productName) {
  const name = cleanSpace(productName) || 'Custom Packaging Boxes';
  const title = `${name} | Custom Printed Packaging | Box Studio`;
  return title.length <= 65 ? title : clipSeoText(`${name} | Box Studio`, 60).replace(/…$/, '');
}

/** Search-intent meta description with CTA; keeps product name intact. */
export function buildProductMetaDescription(productName, industryName = '', note = '') {
  const name = cleanSpace(productName) || 'custom packaging boxes';
  const industry = cleanSpace(industryName)
    .replace(/\s+packaging$/i, '')
    .trim();
  const detail = cleanSpace(note)
    .replace(/^(main\b|where these products are supplied|supporting branded products|if supplied|if offered)\b.*/i, '')
    .replace(/^(main (industry )?landing page|main category|main .+ page)\.?$/i, '')
    .trim();

  const lead = industry
    ? `Order custom ${name} for ${industry.toLowerCase()} brands.`
    : `Order custom ${name} from Box Studio.`;
  const middle = detail
    ? ` ${detail.charAt(0).toUpperCase()}${detail.slice(1).replace(/\.$/, '')}.`
    : ' Sized to your product with print, foil, emboss, and soft-touch finishes available.';
  const cta = ' Request a quote — MOQ 1,000 pcs.';
  return clipSeoText(`${lead}${middle}${cta}`, 158);
}

/** Card / intro blurb that stays keyword-aware without renaming the product. */
export function buildProductSeoShort(productName, industryName = '', note = '') {
  const name = cleanSpace(productName);
  const label = name.replace(/^Custom\s+/i, '').toLowerCase();
  const industry = cleanSpace(industryName)
    .replace(/\s+packaging$/i, '')
    .trim()
    .toLowerCase();
  const detail = cleanSpace(note)
    .replace(/^(main\b|where these products are supplied|supporting branded products|if supplied|if offered)\b.*/i, '')
    .replace(/^(main (industry )?landing page|main category|main .+ page)\.?$/i, '')
    .trim()
    .replace(/\.$/, '');

  let short = detail
    ? `Custom printed ${label} for ${industry || 'brand'} packaging lines. ${detail.charAt(0).toUpperCase()}${detail.slice(1)}. Request a production quote.`
    : `Custom printed ${label} for ${industry || 'brand'} packaging — sized to your product, printed for shelf and unboxing. Request a quote (MOQ 1,000 pcs).`;

  return clipSeoText(short, 155);
}

export function buildProductSeoDescription(productName, industryName = '', note = '') {
  const name = cleanSpace(productName);
  const industry = cleanSpace(industryName) || 'your industry';
  const detail = cleanSpace(note)
    .replace(/^(main\b|where these products are supplied|supporting branded products|if supplied|if offered)\b.*/i, '')
    .replace(/^(main (industry )?landing page|main category|main .+ page)\.?$/i, '')
    .trim();

  const parts = [
    `${name} from Box Studio — custom printed packaging for ${industry} brands that need a precise product fit, clear branding, and finishes that hold up on shelf and in unboxing.`,
    detail ? `${detail.replace(/\.$/, '')}.` : null,
    'Choose structure and board, confirm dimensions, then request a quote with artwork notes. Minimum order quantity (MOQ) is 1,000 pcs. Production begins after proof approval.',
  ].filter(Boolean);

  return cleanSpace(parts.join(' '));
}

/**
 * High-intent keywords for meta + schema.
 * Avoids spammy “custom custom …” duplication while covering real search patterns.
 */
export function buildProductKeywords(productName, industryName = '') {
  const name = cleanSpace(productName);
  const lower = name.toLowerCase();
  const core = coreFromProductName(name).toLowerCase() || lower;
  const industry = cleanSpace(industryName)
    .replace(/\s+packaging$/i, '')
    .trim()
    .toLowerCase();

  return uniqueList([
    lower,
    `${core} boxes`,
    `${core} packaging`,
    `${core} packaging boxes`,
    `custom ${lower}`,
    `custom ${core} packaging`,
    `printed ${lower}`,
    `wholesale ${lower}`,
    `buy ${lower}`,
    `order ${lower}`,
    `${core} boxes with logo`,
    `packaging box for my ${core} brand`,
    industry ? `${industry} packaging boxes` : '',
    industry ? `custom ${industry} packaging` : '',
    'custom packaging boxes',
    'custom printed packaging',
    'Box Studio packaging',
  ]);
}

export function buildIndustryMetaTitle(industryName, industryTitle = '') {
  const name = cleanSpace(industryName);
  const title = cleanSpace(industryTitle) || `${name} Packaging`;
  const candidate = `${title} | Custom Boxes | Box Studio`;
  if (candidate.length <= 62) return candidate;
  return clipSeoText(`Custom ${name} Packaging Boxes | Box Studio`, 60).replace(/…$/, '');
}

export function buildIndustryMetaDescription(industryName, blurb = '', productNames = []) {
  const name = cleanSpace(industryName);
  const lower = name.toLowerCase();
  const lead = cleanSpace(blurb)
    ? `${cleanSpace(blurb)} `
    : `Custom printed packaging for ${lower} brands. `;
  const samples = (productNames || []).slice(0, 3).filter(Boolean);
  const sampleLine = samples.length
    ? `Browse ${samples.join(', ')}, and more. `
    : 'Browse formats sized to your product. ';
  const cta = 'Request a quote from Box Studio — MOQ 1,000 pcs.';
  return clipSeoText(`${lead}${sampleLine}${cta}`, 158);
}

export function buildIndustryKeywords(industryName, productNames = []) {
  const name = cleanSpace(industryName);
  const lower = name.toLowerCase();
  const products = (productNames || []).slice(0, 8).map((item) => String(item).toLowerCase());
  return uniqueList([
    `${lower} packaging`,
    `${lower} packaging boxes`,
    `custom ${lower} packaging`,
    `custom ${lower} boxes`,
    `printed ${lower} packaging`,
    `wholesale ${lower} packaging`,
    `packaging for ${lower} brands`,
    ...products,
    'custom packaging boxes',
    'custom printed boxes',
    'Box Studio',
  ]);
}

/** Hub / marketing page SEO presets (exact public labels preserved in H1s elsewhere). */
export const HUB_SEO = {
  home: {
    metaTitle: 'Custom Packaging Boxes | Printed Cosmetic & Brand Packaging | Box Studio',
    metaDescription:
      'Design and order custom printed packaging boxes for cosmetics, skincare, makeup, fragrance, food, and retail brands. Sized to your product — request a quote (MOQ 1,000 pcs).',
    keywords: [
      'custom packaging boxes',
      'custom printed boxes',
      'cosmetic packaging boxes',
      'skincare packaging',
      'makeup boxes',
      'perfume boxes',
      'custom brand packaging',
      'Box Studio',
    ],
  },
  industries: {
    metaTitle: 'Shop By Industry | Custom Packaging Boxes by Market | Box Studio',
    metaDescription:
      'Shop custom packaging by industry — cosmetics & skincare, makeup, hair care, fragrance, foodservice, bakery, chocolate, healthcare, and more. Open a path and request a quote.',
    keywords: [
      'shop by industry packaging',
      'custom packaging by industry',
      'cosmetic packaging',
      'food packaging boxes',
      'healthcare packaging boxes',
      'Box Studio industries',
    ],
  },
  styles: {
    metaTitle: 'Shop By Style | Custom Box Structures & Cartons | Box Studio',
    metaDescription:
      'Browse custom packaging by structure — rigid boxes, folding cartons, corrugated mailers, trays, and specialty shapes. Pick a style, then request a production quote.',
    keywords: [
      'box styles',
      'folding cartons',
      'rigid boxes',
      'corrugated packaging',
      'custom carton structures',
      'shop by style packaging',
    ],
  },
  materials: {
    metaTitle: 'Shop By Material | Paperboard, Kraft & Corrugated | Box Studio',
    metaDescription:
      'Explore packaging materials — SBS/C2S paperboard, kraft, corrugated flute, greyboard, specialty wraps, and more. Match board to your product, then request a quote.',
    keywords: [
      'packaging materials',
      'kraft packaging',
      'paperboard boxes',
      'corrugated boxes',
      'custom box materials',
      'shop by material',
    ],
  },
  others: {
    metaTitle: 'Others | Labels, Bags, Sleeves, Inserts & Mailers | Box Studio',
    metaDescription:
      'Complementary packaging from Box Studio — labels, stickers, hang tags, paper bags, sleeves, inserts, mailers, and more. Coordinate with your cartons and request a quote.',
    keywords: [
      'packaging labels',
      'custom paper bags',
      'box sleeves',
      'packaging inserts',
      'mailer boxes',
      'hang tags',
    ],
  },
  about: {
    metaTitle: 'About Box Studio | Custom Printed Packaging Manufacturer',
    metaDescription:
      'Box Studio designs and manufactures custom printed packaging for cosmetics, skincare, fragrance, food, healthcare, and retail brands — quote-led production for U.S. customers.',
    keywords: [
      'about Box Studio',
      'custom packaging manufacturer',
      'printed packaging company',
      'cosmetic box manufacturer',
    ],
  },
  quote: {
    metaTitle: 'Request a Custom Packaging Quote | MOQ 1,000 pcs | Box Studio',
    metaDescription:
      'Request a custom packaging quote. Share product type, size, material, finish, quantity (MOQ 1,000 pcs), and artwork. Box Studio confirms structure, proof, and production timing.',
    keywords: [
      'custom packaging quote',
      'order custom boxes',
      'packaging MOQ',
      'request packaging quote',
    ],
  },
};
