const legacyCategories = {
  'folding-cartons': '/cosmetic-boxes',
  'rigid-boxes': '/beauty-gift-boxes',
  'corrugated-boxes': '/restaurant-food-boxes',
  'mailer-boxes': '/travel-beauty-set-boxes',
  'kraft-boxes': '/soap-boxes',
  'gift-boxes': '/beauty-gift-boxes',
};

/** Old catalog category URLs → industry SEO paths */
const legacyCatalogCategories = {
  'cosmetics-and-makeup-boxes': '/custom-cosmetics-and-makeup-packaging-boxes',
  'skincare-packaging-boxes': '/custom-skincare-packaging-boxes',
  'perfume-and-fragrance-boxes': '/custom-perfume-and-fragrance-packaging-boxes',
  'candles-and-home-fragrance-boxes': '/custom-candles-and-home-fragrance-packaging-boxes',
  'soap-bath-and-personal-care-boxes': '/custom-soap-bath-and-personal-care-packaging-boxes',
  'supplements-and-wellness-boxes': '/custom-supplements-and-wellness-packaging-boxes',
  'chocolate-and-confectionery-boxes': '/custom-chocolate-and-confectionery-packaging-boxes',
  'food-and-bakery-boxes': '/custom-food-and-bakery-packaging-boxes',
  'coffee-and-tea-boxes': '/custom-coffee-and-tea-packaging-boxes',
  'jewelry-and-accessories-boxes': '/custom-jewelry-and-accessories-packaging-boxes',
  'healthcare-and-pharmaceuticals-boxes': '/custom-healthcare-and-pharmaceuticals-packaging-boxes',
  'apparel-and-fashion-boxes': '/custom-apparel-and-fashion-packaging-boxes',
  'electronics-and-tech-accessories-boxes': '/custom-electronics-and-tech-accessories-packaging-boxes',
  'pet-products-boxes': '/custom-pet-products-packaging-boxes',
  'toys-games-and-collectibles-boxes': '/custom-toys-games-and-collectibles-packaging-boxes',
  'ecommerce-and-subscription-boxes': '/custom-e-commerce-and-subscription-brands-packaging-boxes',
  'wine-beer-and-spirits-boxes': '/custom-wine-beer-and-spirits-packaging-boxes',
  'cbd-products-boxes': '/custom-cbd-products-packaging-boxes',
  'cigar-packaging-boxes': '/custom-cigars-packaging-boxes',
};

const legacyProducts = {
  'straight-tuck-end-box': '/lipstick-boxes',
  'reverse-tuck-end-box': '/mascara-boxes',
  'auto-lock-bottom-box': '/shampoo-boxes',
  'sleeve-and-tray-box': '/makeup-set-boxes',
  'magnetic-closure-rigid-box': '/perfume-boxes',
  'two-piece-lid-and-base-box': '/perfume-gift-set-boxes',
  'rigid-drawer-box': '/beauty-pr-boxes',
  'shipping-box': '/industries',
  'full-overlap-shipping-box': '/industries',
  'die-cut-mailer-box': '/travel-beauty-set-boxes',
  'roll-end-tuck-mailer': '/industries',
  'kraft-product-box': '/soap-boxes',
  'window-gift-box': '/beauty-gift-boxes',
  'foldable-gift-box': '/beauty-gift-boxes',
};

const legacyUses = {
  cosmetics: '/cosmetic-boxes',
  retail: '/makeup-boxes',
  gifts: '/beauty-gift-boxes',
  food: '/restaurant-food-boxes',
  ecommerce: '/industries',
  corporate: '/beauty-pr-boxes',
};

function mapped(source, table) {
  return Object.entries(table).map(([slug, destination]) => ({
    source: source.replace(':slug', slug),
    destination,
    permanent: true,
  }));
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
      ...mapped('/:slug', legacyCatalogCategories),
      ...mapped('/boxes/:slug', legacyCategories),
      { source: '/boxes/:categorySlug', destination: '/industries', permanent: true },
      ...mapped('/products/:slug', legacyProducts),
      { source: '/products/:productSlug', destination: '/industries', permanent: true },
      ...mapped('/uses/:slug', legacyUses),
      { source: '/uses/:useSlug', destination: '/industries', permanent: true },
    ];
  },
  async headers() {
    return [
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
