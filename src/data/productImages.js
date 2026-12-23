/**
 * Per-product main photos for PDPs and Open Graph crops.
 * Industry cards and style diagrams are shared assets; product pages need their own image.
 */

const PLACEHOLDER = '/images/box-styles/style-diagram.jpg';
const SHARED_STYLE_IMAGES = new Set([
  PLACEHOLDER,
  '/images/box-styles/four-corner-display-lid.png',
  '/images/box-styles/double-glue-side-wall.png',
  '/images/box-styles/pillow-box.png',
  '/images/box-styles/reverse-tuck-end.png',
  '/images/box-styles/briefcase-gift-box.png',
]);

const STRUCTURE_PHOTOS = {
  'straight-tuck-end-box': '/images/product-straight-tuck-end.jpg',
  'reverse-tuck-end-box': '/images/product-reverse-tuck-end.jpg',
  'auto-lock-bottom-box': '/images/product-auto-lock-bottom.jpg',
  'sleeve-and-tray-box': '/images/product-sleeve-and-tray.jpg',
  'magnetic-closure-rigid-box': '/images/product-magnetic-closure.jpg',
  'two-piece-lid-and-base-box': '/images/product-lid-and-base.jpg',
  'rigid-drawer-box': '/images/product-rigid-drawer.jpg',
  'shipping-box': '/images/product-shipping-box.jpg',
  'die-cut-mailer-box': '/images/product-die-cut-mailer.jpg',
  'roll-end-tuck-mailer': '/images/product-roll-end-mailer.jpg',
  'kraft-product-box': '/images/product-kraft-product.jpg',
  'window-gift-box': '/images/product-window-gift.jpg',
  'foldable-gift-box': '/images/product-foldable-gift.jpg',
};

const RULES = [
  { test: /takeaway|takeout|noodle|chinese/, src: '/images/food-takeaway.jpg' },
  { test: /burger|clamshell/, src: '/images/food-burger.jpg' },
  { test: /fries|side box/, src: '/images/food-fries.jpg' },
  { test: /sandwich|wrap box/, src: '/images/food-sandwich.jpg' },
  { test: /pizza|fried chicken|meal box|food tray|snack tray/, src: '/images/food-meal.jpg' },
  { test: /bakery gift/, src: '/images/g-bakery-open.jpg' },
  { test: /cake|cupcake|pastry|donut|macaron|bakery|dessert/, src: '/images/food-bakery.jpg' },
  { test: /cookie|biscuit/, src: '/images/use-cookie.jpg' },
  { test: /chocolate bar/, src: '/images/use-chocolate-bar.jpg' },
  { test: /truffle|praline/, src: '/images/use-truffle.jpg' },
  { test: /candy|sweet|confection/, src: '/images/use-candy.jpg' },
  { test: /chocolate/, src: '/images/use-chocolate-bar.jpg' },
  { test: /coffee/, src: '/images/use-coffee.jpg' },
  { test: /tea/, src: '/images/use-tea.jpg' },
  { test: /cereal|breakfast/, src: '/images/use-cereal.jpg' },
  { test: /snack|honey|spice|gourmet|frozen|dry fruit|nut/, src: '/images/use-honey.jpg' },
  { test: /lipstick|lip gloss|lip balm/, src: '/images/use-lipstick.jpg' },
  { test: /mascara/, src: '/images/use-mascara.jpg' },
  { test: /eyeliner|eyeshadow|blush|highlighter/, src: '/images/use-eyeshadow.jpg' },
  { test: /eyelash/, src: '/images/use-eyelash.jpg' },
  { test: /foundation|concealer/, src: '/images/use-foundation.jpg' },
  { test: /nail/, src: '/images/use-nail-polish.jpg' },
  { test: /serum|dropper/, src: '/images/use-serum.jpg' },
  { test: /cream|moistur/, src: '/images/use-skincare-jar.jpg' },
  { test: /face wash|facial/, src: '/images/use-face-wash.jpg' },
  { test: /sunscreen/, src: '/images/use-sunscreen.jpg' },
  { test: /skincare set|facial kit|cosmetic gift|makeup kit|discovery|sample/, src: '/images/use-skincare-set.jpg' },
  { test: /cosmetic bottle|cosmetic packaging|skincare packaging|makeup packaging/, src: '/images/use-cosmetic-bottle.jpg' },
  { test: /shampoo|conditioner/, src: '/images/use-shampoo.jpg' },
  { test: /hair oil|hair serum/, src: '/images/use-hair-oil.jpg' },
  { test: /hair mask|hair color|hair extension|hair care/, src: '/images/use-hair-mask.jpg' },
  { test: /perfume|cologne|fragrance|essential oil|diffuser/, src: '/images/use-perfume.jpg' },
  { test: /soap|bath bomb/, src: '/images/use-soap.jpg' },
  { test: /bath salt/, src: '/images/use-bath-salt.jpg' },
  { test: /candle/, src: '/images/use-candle-mailer.jpg' },
  { test: /jewelry|ring box|necklace|bracelet|earring|watch/, src: '/images/use-jewelry.jpg' },
  { test: /shoe/, src: '/images/use-shoe-mailer.jpg' },
  { test: /clothing mailer|fashion|apparel|shirt|scarf|garment/, src: '/images/use-clothing-mailer.jpg' },
  { test: /subscription/, src: '/images/use-subscription.jpg' },
  { test: /return/, src: '/images/use-return-mailer.jpg' },
  { test: /mailer|e-commerce|ecommerce|delivery/, src: '/images/use-mailer-order.jpg' },
  { test: /shipping|corrugated carton/, src: '/images/use-shipping-order.jpg' },
  { test: /corporate gift|luxury gift|gift hamper|personalized gift|wedding|holiday|promotional/, src: '/images/use-corporate-gift.jpg' },
  { test: /window/, src: '/images/g-window-open.jpg' },
  { test: /display|counter/, src: '/images/use-counter-display.jpg' },
  { test: /drawer/, src: '/images/use-drawer-kit.jpg' },
  { test: /sleeve/, src: '/images/use-sleeve-set.jpg' },
  { test: /lid/, src: '/images/use-lid-gift.jpg' },
  { test: /kraft/, src: '/images/use-kraft-goods.jpg' },
  { test: /cbd oil|cbd topical|cbd|hemp/, src: '/images/use-serum.jpg' },
  { test: /supplement|vitamin|protein|herbal|pharma|medicine|capsule|vial|diagnostic|medical/, src: '/images/use-jar-lock-base.jpg' },
  { test: /label|sticker|hang tag/, src: '/images/use-sample-mailer.jpg' },
  { test: /paper bag|gift bag/, src: '/images/use-flat-mailer.jpg' },
  { test: /tissue|wrapping|greaseproof/, src: '/images/use-foldable-gift.jpg' },
  { test: /pet treat|pet grooming|pet accessory|pet gift|pet product/, src: '/images/use-kraft-goods.jpg' },
  { test: /toy|board game|puzzle|collectible|craft/, src: '/images/use-window-gift.jpg' },
  { test: /book|journal|stationery|greeting|invitation/, src: '/images/use-accessory-mailer.jpg' },
  { test: /electronic|phone|headphone|earbud|gadget|tech/, src: '/images/use-beauty-mailer.jpg' },
  { test: /cigar/, src: '/images/use-lid-gift.jpg' },
  { test: /automotive|hardware|industrial/, src: '/images/use-heavy-ship.jpg' },
];

const FALLBACK_POOL = [
  '/images/use-cosmetic-bottle.jpg',
  '/images/use-skincare-jar.jpg',
  '/images/use-lipstick.jpg',
  '/images/use-perfume.jpg',
  '/images/use-shampoo.jpg',
  '/images/food-takeaway.jpg',
  '/images/g-bakery-kraft.jpg',
  '/images/use-chocolate-bar.jpg',
  '/images/use-coffee.jpg',
  '/images/use-jewelry.jpg',
  '/images/use-corporate-gift.jpg',
  '/images/use-subscription.jpg',
  '/images/product-magnetic-closure.jpg',
  '/images/product-window-gift.jpg',
  '/images/product-die-cut-mailer.jpg',
];

function hashSlug(value) {
  const text = String(value || '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function productOgImagePath(slug) {
  const clean = String(slug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean ? `/images/products/${clean}-1200x630.webp` : '';
}

export function resolveProductImage({ name, slug, structure, preferred, fallback } = {}) {
  const preferredSrc = String(preferred || '').trim();
  if (preferredSrc && !SHARED_STYLE_IMAGES.has(preferredSrc)) return preferredSrc;

  const haystack = `${name || ''} ${slug || ''}`.toLowerCase();
  const matched = RULES.find((rule) => rule.test.test(haystack));
  if (matched) return matched.src;

  const structureSrc = STRUCTURE_PHOTOS[String(structure || '').trim()];
  if (structureSrc) return structureSrc;

  const fallbackSrc = String(fallback || '').trim();
  if (fallbackSrc && fallbackSrc !== PLACEHOLDER) return fallbackSrc;

  return FALLBACK_POOL[hashSlug(slug || name) % FALLBACK_POOL.length];
}
