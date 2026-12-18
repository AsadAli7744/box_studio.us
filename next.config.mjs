/** Live industry SEO paths (Shop By Industry). */
const I = {
  cosmetics: '/custom-cosmetics-and-skincare-packaging-boxes',
  makeup: '/custom-makeup-and-color-cosmetics-packaging-boxes',
  hair: '/custom-hair-care-packaging-boxes',
  fragrance: '/custom-fragrance-and-essential-oils-packaging-boxes',
  foodservice: '/custom-foodservice-and-restaurant-packaging-boxes',
  bakery: '/custom-bakery-and-desserts-packaging-boxes',
  chocolate: '/custom-chocolate-confectionery-and-sweets-packaging-boxes',
  coffee: '/custom-coffee-tea-and-packaged-food-packaging-boxes',
  wellness: '/custom-health-wellness-and-supplements-packaging-boxes',
  pharma: '/custom-pharmaceutical-and-healthcare-packaging-boxes',
  apparel: '/custom-apparel-fashion-and-textiles-packaging-boxes',
  jewelry: '/custom-jewelry-watches-and-accessories-packaging-boxes',
  gifts: '/custom-gifts-corporate-and-promotional-packaging-boxes',
  candles: '/custom-candles-home-fragrance-and-homeware-packaging-boxes',
  electronics: '/custom-electronics-and-tech-accessories-packaging-boxes',
  toys: '/custom-toys-games-and-collectibles-packaging-boxes',
  pet: '/custom-pet-products-packaging-boxes',
  ecommerce: '/custom-e-commerce-and-subscription-brands-packaging-boxes',
  stationery: '/custom-books-stationery-and-creative-products-packaging-boxes',
  cbd: '/custom-cbd-hemp-and-regulated-specialty-products-packaging-boxes',
  cigars: '/custom-cigars-and-tobacco-accessories-packaging-boxes',
  automotive: '/custom-automotive-and-industrial-components-packaging-boxes',
};

/** Live product paths used as redirect targets. */
const P = {
  lipstick: '/lipstick-and-lip-gloss-boxes',
  mascara: '/mascara-and-eyeliner-boxes',
  shampoo: '/shampoo-and-conditioner-packaging',
  makeupKit: '/makeup-kit-and-gift-set-boxes',
  perfume: '/perfume-packaging-boxes',
  perfumeGift: '/perfume-gift-set-boxes',
  luxuryGift: '/luxury-gift-boxes',
  mailer: '/e-commerce-mailer-boxes',
  cosmetic: '/cosmetic-packaging-boxes',
  skincare: '/skincare-packaging-boxes',
  faceCream: '/face-cream-and-moisturizer-boxes',
  cookie: '/cookie-and-biscuit-boxes',
  chocolateBar: '/chocolate-bar-boxes-and-sleeves',
  coffee: '/coffee-packaging-boxes',
  candy: '/candy-and-sweet-boxes',
  snack: '/snack-packaging-boxes',
  tea: '/tea-packaging-boxes',
  jewelryGift: '/jewelry-gift-boxes',
  holidayGift: '/holiday-and-seasonal-gift-boxes',
  candle: '/candle-packaging-boxes',
  candleGift: '/candle-gift-boxes',
  lashes: '/false-eyelash-packaging',
  blush: '/blush-and-highlighter-boxes',
  powder: '/face-cream-and-moisturizer-boxes',
  sleeves: '/printed-sleeves-bands-and-belly-bands',
  subscription: '/subscription-boxes',
  burger: '/burger-boxes',
};

const legacyCategories = {
  'folding-cartons': I.cosmetics,
  'rigid-boxes': I.gifts,
  'corrugated-boxes': I.foodservice,
  'mailer-boxes': I.ecommerce,
  'kraft-boxes': I.bakery,
  'gift-boxes': I.gifts,
};

/**
 * Old catalog category URLs → current industry SEO paths.
 * Do NOT include live product slugs here (e.g. skincare-packaging-boxes, cigar-packaging-boxes)
 * or those product pages become unreachable.
 */
const legacyCatalogCategories = {
  'cosmetics-and-makeup-boxes': I.cosmetics,
  'perfume-and-fragrance-boxes': I.fragrance,
  'candles-and-home-fragrance-boxes': I.candles,
  'soap-bath-and-personal-care-boxes': I.cosmetics,
  'supplements-and-wellness-boxes': I.wellness,
  'chocolate-and-confectionery-boxes': I.chocolate,
  'food-and-bakery-boxes': I.bakery,
  'coffee-and-tea-boxes': I.coffee,
  'jewelry-and-accessories-boxes': I.jewelry,
  'healthcare-and-pharmaceuticals-boxes': I.pharma,
  'apparel-and-fashion-boxes': I.apparel,
  'electronics-and-tech-accessories-boxes': I.electronics,
  'pet-products-boxes': I.pet,
  'toys-games-and-collectibles-boxes': I.toys,
  'ecommerce-and-subscription-boxes': I.ecommerce,
  'wine-beer-and-spirits-boxes': I.gifts,
  'cbd-products-boxes': I.cbd,
  'custom-cosmetics-and-makeup-packaging-boxes': I.cosmetics,
  'custom-skincare-packaging-boxes': I.cosmetics,
  'custom-perfume-and-fragrance-packaging-boxes': I.fragrance,
  'custom-candles-and-home-fragrance-packaging-boxes': I.candles,
  'custom-soap-bath-and-personal-care-packaging-boxes': I.cosmetics,
  'custom-supplements-and-wellness-packaging-boxes': I.wellness,
  'custom-chocolate-and-confectionery-packaging-boxes': I.chocolate,
  'custom-food-and-bakery-packaging-boxes': I.foodservice,
  'custom-coffee-and-tea-packaging-boxes': I.coffee,
  'custom-jewelry-and-accessories-packaging-boxes': I.jewelry,
  'custom-healthcare-and-pharmaceuticals-packaging-boxes': I.pharma,
  'custom-apparel-and-fashion-packaging-boxes': I.apparel,
  'custom-wine-beer-and-spirits-packaging-boxes': I.gifts,
  'custom-cbd-products-packaging-boxes': I.cbd,
  'custom-cigars-packaging-boxes': I.cigars,
};

/** Old structure product URLs under /products/:slug */
const legacyProducts = {
  'straight-tuck-end-box': P.lipstick,
  'reverse-tuck-end-box': P.mascara,
  'auto-lock-bottom-box': P.shampoo,
  'sleeve-and-tray-box': P.makeupKit,
  'magnetic-closure-rigid-box': P.perfume,
  'two-piece-lid-and-base-box': P.perfumeGift,
  'rigid-drawer-box': P.luxuryGift,
  'shipping-box': I.ecommerce,
  'full-overlap-shipping-box': I.ecommerce,
  'die-cut-mailer-box': P.mailer,
  'roll-end-tuck-mailer': I.ecommerce,
  'kraft-product-box': P.cookie,
  'window-gift-box': P.luxuryGift,
  'foldable-gift-box': P.luxuryGift,
};

const legacyUses = {
  cosmetics: I.cosmetics,
  retail: I.makeup,
  gifts: I.gifts,
  food: I.foodservice,
  ecommerce: I.ecommerce,
  corporate: I.gifts,
};

/** Retired public product/category URLs → closest live page. */
const legacyDeadPages = {
  'cosmetic-boxes': I.cosmetics,
  'makeup-boxes': I.makeup,
  'skincare-boxes': I.cosmetics,
  'sun-care-boxes': I.cosmetics,
  'hair-care-boxes': I.hair,
  'soap-body-care-boxes': I.cosmetics,
  'soap-boxes': I.cosmetics,
  'fragrance-boxes': I.fragrance,
  'mens-grooming-boxes': I.cosmetics,
  'beauty-gift-boxes': I.gifts,
  'beauty-pr-boxes': I.gifts,
  'beauty-startup-packaging': I.cosmetics,
  'beauty-subscription-boxes': P.subscription,
  'small-order-cosmetic-boxes': P.cosmetic,
  'wholesale-cosmetic-boxes': P.cosmetic,
  'cosmetic-packaging-design': I.cosmetics,
  'custom-printed-boxes': P.cosmetic,
  'display-boxes': '/box-by-style',
  'food-boxes': I.foodservice,
  'restaurant-food-boxes': I.foodservice,
  'shipping-boxes': I.ecommerce,
  'travel-beauty-set-boxes': I.cosmetics,
  'lipstick-boxes': P.lipstick,
  'lip-gloss-boxes': P.lipstick,
  'mascara-boxes': P.mascara,
  'perfume-boxes': P.perfume,
  // Do NOT redirect perfume-gift-set-boxes → itself (infinite 308). Live PDP stays at that slug.
  'shampoo-boxes': P.shampoo,
  'makeup-set-boxes': P.makeupKit,
  'blush-boxes': P.blush,
  'face-powder-boxes': P.powder,
  'custom-lipstick-boxes': P.lipstick,
  'custom-perfume-bottle-boxes': P.perfume,
  'custom-face-cream-boxes': P.faceCream,
  'custom-mascara-boxes': P.mascara,
  'custom-soap-bar-boxes': I.cosmetics,
  'custom-candle-jar-boxes': P.candle,
  'custom-cookie-boxes': P.cookie,
  'custom-chocolate-bar-boxes': P.chocolateBar,
  'custom-coffee-bag-boxes': P.coffee,
  'custom-candy-boxes': P.candy,
  'custom-snack-multipack-boxes': P.snack,
  'custom-tea-bag-boxes': P.tea,
  'custom-gift-boxes-with-lids': P.luxuryGift,
  'custom-gift-boxes': P.luxuryGift,
  'custom-printed-mailer-boxes': P.mailer,
  'custom-mailer-boxes': P.mailer,
  'custom-drawer-boxes': '/box-by-style',
  'custom-magnetic-closure-rigid-boxes': '/box-by-style',
  'custom-jewelry-set-boxes': P.jewelryGift,
  'custom-two-piece-folding-cartons': '/box-by-style',
  'custom-holiday-chocolate-gift-boxes': P.holidayGift,
  'custom-perfume-gift-set-boxes': P.perfumeGift,
  'custom-candle-gift-set-boxes': P.candleGift,
  'custom-eyelash-boxes': P.lashes,
  'custom-makeup-gift-set-boxes': P.makeupKit,
  // custom-packaging-sleeves / custom-sleeve-boxes are live PDPs (Others / Box by Style).
  'custom-bottle-boxes': P.cosmetic,
  'custom-corporate-gift-boxes': '/corporate-gift-boxes',
  'custom-flat-mailer-boxes': P.mailer,
  'custom-heavy-shipping-boxes': I.ecommerce,
  'custom-kraft-boxes': P.cookie,
  'custom-lid-and-base-boxes': P.luxuryGift,
  'custom-lotion-boxes': P.faceCream,
  'custom-shipping-boxes': I.ecommerce,
  'custom-skincare-jar-boxes': P.faceCream,
  'custom-skincare-set-boxes': '/facial-kit-and-skincare-set-boxes',
  'custom-window-boxes': '/box-by-style',
};

function mapped(source, table) {
  return Object.entries(table)
    .map(([slug, destination]) => ({
      source: source.replace(':slug', slug),
      destination,
      permanent: true,
    }))
    // Never emit source→same-path redirects (breaks crawlers with 308 loops).
    .filter((rule) => {
      const from = String(rule.source || '').replace(/\/$/, '') || '/';
      const to = String(rule.destination || '').replace(/\/$/, '') || '/';
      return from !== to;
    });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    localPatterns: [
      { pathname: '/assets/**' },
      { pathname: '/images/**' },
    ],
  },
  async redirects() {
    return [
      { source: '/contact', destination: '/quote', permanent: true },
      { source: '/custom-box-for-your-brand', destination: '/quote', permanent: true },
      { source: '/request-a-quote', destination: '/quote', permanent: true },
      { source: '/custom-boxes', destination: '/industries', permanent: true },
      { source: '/christmas-boxes', destination: '/others', permanent: true },
      { source: '/home-3', destination: '/', permanent: true },
      ...mapped('/:slug', legacyDeadPages),
      ...mapped('/:slug', legacyCatalogCategories),
      ...mapped('/boxes/:slug', legacyCategories),
      { source: '/boxes/:categorySlug', destination: '/industries', permanent: true },
      ...mapped('/products/:slug', legacyProducts),
      { source: '/products/:productSlug', destination: '/industries', permanent: true },
      ...mapped('/uses/:slug', legacyUses),
      { source: '/uses/:useSlug', destination: '/industries', permanent: true },
      { source: '/uses', destination: '/industries', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        // Avoid caching a stale /about response after the old permanent redirect was removed.
        source: '/about',
        headers: [
          { key: 'Cache-Control', value: 'private, no-cache, no-store, max-age=0, must-revalidate' },
        ],
      },
    ];
  },
};

export default nextConfig;
