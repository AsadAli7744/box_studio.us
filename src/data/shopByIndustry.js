/**
 * Single source of truth for Shop By Industry + related product titles.
 * Nav, industries page, industry detail pages, and product listings read from here.
 * Do not load industries/products from the database while this file is active.
 */

import {
  buildIndustryKeywords,
  buildIndustryMetaDescription,
  buildIndustryMetaTitle,
  buildProductKeywords,
  buildProductMetaDescription,
  buildProductMetaTitle,
  buildProductSeoDescription,
  buildProductSeoShort,
  clipSeoText,
} from './seoContent.js';
import { productOgImagePath, resolveProductImage } from './productImages.js';
import { getPageMeta } from './pageMetas.js';

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** @typedef {{ name: string, note?: string }} ShopProductSeed */
/** @typedef {{
 *   slug: string,
 *   name: string,
 *   title: string,
 *   blurb: string,
 *   image: string,
 *   heroImage?: string,
 *   heroBg: string,
 *   products: ShopProductSeed[],
 * }} ShopIndustrySeed */

/** @type {ShopIndustrySeed[]} */
export const SHOP_BY_INDUSTRY = [
  {
    slug: 'cosmetics-skincare',
    name: 'Cosmetics & Skincare',
    title: 'Cosmetics & Skincare Packaging',
    blurb:
      'Core market for premium folding cartons, rigid boxes, labels, bags and coordinated packaging sets.',
    image: '/images/industries/cosmetic-packaging.jpg',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/cosmetic-packaging-8x7.webp',
    heroBg: '#f4ebe8',
    products: [
      { name: 'Cosmetic Packaging Boxes', note: 'Main industry landing page for cosmetic brands.' },
      { name: 'Skincare Packaging Boxes', note: 'Skincare ranges and product collections.' },
      { name: 'Serum & Dropper Bottle Boxes', note: 'Small cartons and bottle inserts.' },
      { name: 'Face Cream & Moisturizer Boxes', note: 'Jars, tubes and cream products.' },
      { name: 'Facial Kit & Skincare Set Boxes', note: 'Multi-product kits and routines.' },
      { name: 'Cosmetic Gift Set Boxes', note: 'Premium gift and promotional sets.' },
      { name: 'Cosmetic Sample & Discovery Boxes', note: 'Trial-size and sampler collections.' },
      { name: 'Cosmetic Labels & Stickers', note: 'Product labels, seals and branded stickers.' },
      { name: 'Cosmetic Paper Bags', note: 'Retail and gift bags.' },
    ],
  },
  {
    slug: 'makeup-color-cosmetics',
    name: 'Makeup & Color Cosmetics',
    title: 'Makeup & Color Cosmetics Packaging',
    blurb:
      'Dedicated applications for color cosmetics where product dimensions and presentation differ from general skincare.',
    image: '/images/industries/luxury-makeup.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/luxury-makeup-8x7.webp',
    heroBg: '#f1ebe8',
    products: [
      { name: 'Makeup Packaging Boxes', note: 'Main makeup packaging page.' },
      { name: 'Lipstick & Lip Gloss Boxes', note: 'Small folding cartons and presentation boxes.' },
      { name: 'Foundation & Concealer Boxes', note: 'Cartons for bottles, tubes and containers.' },
      { name: 'Mascara & Eyeliner Boxes', note: 'Compact cartons.' },
      { name: 'Eyeshadow Palette Boxes', note: 'Palette cartons and inserts.' },
      { name: 'Blush & Highlighter Boxes', note: 'Compact product packaging.' },
      { name: 'Makeup Kit & Gift Set Boxes', note: 'Multi-item kits.' },
      { name: 'False Eyelash Packaging', note: 'Boxes, sleeves and backing cards.' },
      { name: 'Makeup Bags, Labels & Stickers', note: 'Where these products are supplied.' },
    ],
  },
  {
    slug: 'hair-care',
    name: 'Hair Care',
    title: 'Hair Care Packaging',
    blurb: 'Packaging for hair-care brands, salon ranges and treatment collections.',
    image: '/images/industries/haircare-packaging.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/haircare-packaging-8x7.webp',
    heroBg: '#e9f3f7',
    products: [
      { name: 'Hair Care Packaging Boxes', note: 'Main category.' },
      { name: 'Shampoo & Conditioner Packaging', note: 'Cartons and coordinated sets.' },
      { name: 'Hair Oil & Hair Serum Boxes', note: 'Small bottle cartons.' },
      { name: 'Hair Mask & Treatment Boxes', note: 'Jars, tubes and kits.' },
      { name: 'Hair Color Kit Boxes', note: 'Multi-component product kits.' },
      { name: 'Hair Extension Packaging', note: 'Presentation boxes, sleeves and bags.' },
      { name: 'Hair Care Gift Sets', note: 'Multi-product sets.' },
      { name: 'Hair Care Labels', note: 'Product labels and seals.' },
    ],
  },
  {
    slug: 'fragrance-essential-oils',
    name: 'Fragrance & Essential Oils',
    title: 'Fragrance & Essential Oils Packaging',
    blurb:
      'Perfume, fragrance and essential-oil applications kept together at industry level when separate landing pages are not required.',
    image: '/images/industries/fragrance-perfume-packaging.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/fragrance-perfume-packaging-8x7.webp',
    heroBg: '#efeaf6',
    products: [
      { name: 'Perfume Packaging Boxes', note: 'Main fragrance page.' },
      { name: 'Luxury Perfume & Cologne Boxes', note: 'Premium rigid and folding cartons.' },
      { name: 'Perfume Gift Set Boxes', note: 'Multi-product presentation sets.' },
      { name: 'Fragrance Discovery & Sample Set Boxes', note: 'Miniatures and sampler collections.' },
      { name: 'Essential Oil Packaging Boxes', note: 'Small bottle cartons.' },
      { name: 'Essential Oil Gift & Sample Kit Boxes', note: 'Multi-bottle sets and discovery kits.' },
      { name: 'Diffuser Packaging Boxes', note: 'Protective cartons and inserts.' },
      { name: 'Fragrance Labels & Paper Bags', note: 'Supporting branded products.' },
    ],
  },
  {
    slug: 'foodservice-restaurant',
    name: 'Foodservice & Restaurant Packaging',
    title: 'Foodservice & Restaurant Packaging',
    blurb:
      'Paper-based takeaway and delivery packaging. Food-contact suitability must be verified for each construction.',
    image: '/images/industries/food-restaurant-packaging.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/food-restaurant-packaging-8x7.webp',
    heroBg: '#f1efe6',
    products: [
      { name: 'Pizza Boxes', note: 'Standard and custom printed pizza cartons.' },
      { name: 'Burger Boxes', note: 'Clamshell-style burger cartons.' },
      { name: 'French Fries & Side Boxes', note: 'Fries, wedges and side portions.' },
      { name: 'Fried Chicken & Meal Boxes', note: 'Meal boxes and food trays.' },
      { name: 'Sandwich & Wrap Boxes', note: 'Sandwich, sub and wrap cartons.' },
      { name: 'Takeaway Food Boxes', note: 'General takeaway cartons.' },
      { name: 'Noodle & Chinese Takeout Boxes', note: 'Folded food pails/cartons where supported.' },
      { name: 'Food Trays & Snack Trays', note: 'Serving and takeaway trays.' },
      { name: 'Food Paper Bags', note: 'Takeaway and carry bags.' },
      { name: 'Food Wrapping Paper', note: 'Printed food wraps, subject to food-contact suitability.' },
      { name: 'Cup Sleeves', note: 'Printed sleeves for hot beverage cups, if supplied.' },
    ],
  },
  {
    slug: 'bakery-desserts',
    name: 'Bakery & Desserts',
    title: 'Bakery & Desserts Packaging',
    blurb:
      'Separate from general restaurant packaging because cake, pastry and bakery formats have distinct structures and buyer intent.',
    image: '/images/industries/bakery-and-desserts.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/bakery-desserts-8x7.webp',
    heroBg: '#f5efe6',
    products: [
      { name: 'Cake Boxes', note: 'Whole cake and celebration cake cartons.' },
      { name: 'Cupcake Boxes', note: 'Single and multi-cupcake boxes with inserts.' },
      { name: 'Pastry & Dessert Boxes', note: 'Pastries, slices and plated desserts for takeaway.' },
      { name: 'Donut Boxes', note: 'Single and multi-donut cartons.' },
      { name: 'Cookie & Biscuit Boxes', note: 'Retail and gift cartons.' },
      { name: 'Macaron Boxes', note: 'Multi-piece boxes with inserts.' },
      { name: 'Bakery Gift Boxes', note: 'Premium bakery presentation.' },
      { name: 'Bakery Paper Bags', note: 'Bread, pastry and bakery carry bags.' },
      {
        name: 'Bakery Tissue & Greaseproof-Style Paper',
        note: 'Only list food-contact grades when verified.',
      },
    ],
  },
  {
    slug: 'chocolate-confectionery-sweets',
    name: 'Chocolate, Confectionery & Sweets',
    title: 'Chocolate, Confectionery & Sweets Packaging',
    blurb: 'Premium gifting and retail packaging for chocolate and confectionery brands.',
    image: '/images/industries/chocolate-confectionery-sweets.webp',
    heroBg: '#f3ebe3',
    products: [
      { name: 'Chocolate Packaging Boxes', note: 'Main chocolate packaging page.' },
      { name: 'Chocolate Bar Boxes & Sleeves', note: 'Printed cartons and sleeves.' },
      { name: 'Chocolate Gift Boxes', note: 'Assorted chocolate presentation.' },
      { name: 'Truffle & Praline Boxes', note: 'Compartment inserts and trays.' },
      { name: 'Candy & Sweet Boxes', note: 'Retail and gift packaging.' },
      { name: 'Confectionery Gift Boxes', note: 'Seasonal and premium collections.' },
      { name: 'Dry Fruit & Nut Gift Boxes', note: 'Premium food gifting.' },
    ],
  },
  {
    slug: 'coffee-tea-packaged-food',
    name: 'Coffee, Tea & Packaged Food',
    title: 'Coffee, Tea & Packaged Food Packaging',
    blurb:
      'Secondary paper packaging for packaged food brands. Do not imply direct food-contact performance without confirmation.',
    image: '/images/industries/coffee-tea-packaged-food.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/coffee-tea-packaged-food-8x7.webp',
    heroBg: '#efe7df',
    products: [
      { name: 'Coffee Packaging Boxes', note: 'Secondary cartons and gift packaging.' },
      { name: 'Tea Packaging Boxes', note: 'Tea cartons and presentation sets.' },
      { name: 'Coffee & Tea Gift Boxes', note: 'Curated sets.' },
      { name: 'Snack Packaging Boxes', note: 'Retail cartons and multipacks.' },
      { name: 'Cereal & Breakfast Product Boxes', note: 'Folding cartons where suitable.' },
      {
        name: 'Frozen Food Cartons',
        note: 'Only where board/coating and cold-chain requirements are confirmed.',
      },
      { name: 'Gourmet & Specialty Food Boxes', note: 'Premium packaged food brands.' },
      { name: 'Food Labels & Stickers', note: 'Product labels, seals and branding.' },
    ],
  },
  {
    slug: 'health-wellness-supplements',
    name: 'Health, Wellness & Supplements',
    title: 'Health, Wellness & Supplements Packaging',
    blurb: 'Secondary packaging for wellness and nutrition brands.',
    image: '/images/industries/health-wellness-supplements.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/health-wellness-supplements-8x7.webp',
    heroBg: '#eaf1ea',
    products: [
      { name: 'Health Supplement Packaging Boxes', note: 'Main category.' },
      { name: 'Vitamin & Mineral Boxes', note: 'Bottle and pack cartons.' },
      { name: 'Protein & Nutrition Product Boxes', note: 'Secondary cartons and kits.' },
      { name: 'Herbal Product Packaging', note: 'Cartons and labels.' },
      { name: 'Wellness Kit & Gift Boxes', note: 'Multi-product kits.' },
      { name: 'First Aid Kit Boxes', note: 'Organized kit cartons.' },
      {
        name: 'Medical Device Packaging',
        note: 'Only where product protection and specifications can be met.',
      },
      { name: 'Supplement Labels', note: 'Product and information labels.' },
    ],
  },
  {
    slug: 'pharmaceutical-healthcare',
    name: 'Pharmaceutical & Healthcare',
    title: 'Pharmaceutical & Healthcare Packaging',
    blurb:
      'Focus on secondary cartons, labels and inserts. Avoid unsupported claims of medical-grade certification or regulatory compliance.',
    image: '/images/industries/pharmaceutical-healthcare.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/pharmaceutical-healthcare-8x7.webp',
    heroBg: '#e8eef6',
    products: [
      { name: 'Pharmaceutical Folding Cartons', note: 'Main category.' },
      { name: 'Medicine & Tablet Boxes', note: 'Secondary cartons for medicine packs.' },
      { name: 'Capsule & Blister Pack Cartons', note: 'Cartons for blister packs.' },
      { name: 'Vial Packaging Boxes', note: 'Small cartons and inserts.' },
      { name: 'Diagnostic & Test Kit Boxes', note: 'Kit cartons and inserts.' },
      { name: 'Medical Supply Boxes', note: 'Secondary packaging for supplies.' },
      {
        name: 'Pharmaceutical Labels',
        note: 'Labels subject to client/regulatory artwork approval.',
      },
      {
        name: 'Healthcare Product Inserts & Leaflets',
        note: 'Printed inserts where supplied.',
      },
    ],
  },
  {
    slug: 'apparel-fashion-textiles',
    name: 'Apparel, Fashion & Textiles',
    title: 'Apparel, Fashion & Textiles Packaging',
    blurb: 'Cross-sell boxes with bags, tags, labels and tissue.',
    image: '/images/industries/apparel-fashion-textiles.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/apparel-fashion-textiles-8x7.webp',
    heroBg: '#f1ebe8',
    products: [
      { name: 'Apparel Packaging Boxes', note: 'Main category.' },
      { name: 'Shirt & T-Shirt Boxes', note: 'Folded garment packaging.' },
      { name: 'Scarf Packaging Boxes', note: 'Rigid or folding boxes for folded scarves.' },
      { name: 'Fashion & Clothing Mailer Boxes', note: 'E-commerce shipping.' },
      { name: 'Shoe Boxes', note: 'Footwear cartons where supported.' },
      { name: 'Clothing Hang Tags', note: 'Printed brand and price tags.' },
      {
        name: 'Garment Labels',
        note: 'Woven/printed labels only if sourced or supplied; clarify exact capability.',
      },
      { name: 'Clothing Paper Bags', note: 'Retail carry bags.' },
      { name: 'Printed Tissue Paper', note: 'Branded garment wrapping.' },
      { name: 'Gift Wrapping Paper', note: 'Fashion gifting and retail.' },
    ],
  },
  {
    slug: 'jewelry-watches-accessories',
    name: 'Jewelry, Watches & Accessories',
    title: 'Jewelry, Watches & Accessories Packaging',
    blurb: 'Premium presentation packaging and printed accessories.',
    image: '/images/industries/jewelry-watches-accessories.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/jewelry-watches-accessories-8x7.webp',
    heroBg: '#f2eef6',
    products: [
      { name: 'Jewelry Packaging Boxes', note: 'Main category.' },
      { name: 'Ring Boxes', note: 'Ring inserts and presentation.' },
      { name: 'Necklace & Bracelet Boxes', note: 'Long-format inserts.' },
      { name: 'Earring Boxes & Jewelry Cards', note: 'Small boxes and backing cards.' },
      { name: 'Watch Packaging Boxes', note: 'Presentation boxes.' },
      { name: 'Jewelry Gift Boxes', note: 'Gift-ready packaging.' },
      { name: 'Jewelry Paper Bags', note: 'Retail bags.' },
      { name: 'Jewelry Care & Thank-You Cards', note: 'Printed inserts and cards.' },
    ],
  },
  {
    slug: 'gifts-corporate-promotional',
    name: 'Gifts, Corporate & Promotional',
    title: 'Gifts, Corporate & Promotional Packaging',
    blurb: 'Cross-industry gift packaging for brands, events and campaigns.',
    image: '/images/industries/gifts-corporate-promotional.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/gifts-corporate-promotional-8x7.webp',
    heroBg: '#f5efe8',
    products: [
      { name: 'Luxury Gift Boxes', note: 'Main category.' },
      { name: 'Corporate Gift Boxes', note: 'Branded business gifts.' },
      { name: 'Gift Hamper Boxes', note: 'Larger gift formats and inserts.' },
      { name: 'Personalized Gift Boxes', note: 'Personalized print and presentation.' },
      { name: 'Wedding & Event Favor Boxes', note: 'Event packaging.' },
      { name: 'Holiday & Seasonal Gift Boxes', note: 'Seasonal campaigns.' },
      { name: 'Promotional Product Boxes', note: 'Campaign and merchandise packaging.' },
      { name: 'Gift Bags & Wrapping Paper', note: 'Coordinated gift presentation.' },
      { name: 'Gift Tissue Paper & Gift Tags', note: 'Wrapping accessories.' },
    ],
  },
  {
    slug: 'candles-home-fragrance-homeware',
    name: 'Candles, Home Fragrance & Homeware',
    title: 'Candles, Home Fragrance & Homeware Packaging',
    blurb: 'A strong packaging market with rigid boxes, cartons, inserts and labels.',
    image: '/images/industries/candles-home-fragrance-homeware.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/candles-home-fragrance-homeware-8x7.webp',
    heroBg: '#f5efe6',
    products: [
      { name: 'Candle Packaging Boxes', note: 'Main category.' },
      { name: 'Candle Gift Boxes', note: 'Single and multi-candle sets.' },
      { name: 'Reed Diffuser Packaging', note: 'Bottle cartons and inserts.' },
      { name: 'Wax Melt Packaging Boxes', note: 'Small cartons and sleeves.' },
      { name: 'Home Fragrance Gift Sets', note: 'Multi-item sets.' },
      { name: 'Homeware & Decor Packaging', note: 'Presentation and protective cartons.' },
      {
        name: 'Candle Labels & Warning Labels',
        note: 'Labels; content and regulatory review by brand.',
      },
    ],
  },
  {
    slug: 'electronics-tech-accessories',
    name: 'Electronics & Tech Accessories',
    title: 'Electronics & Tech Accessories Packaging',
    blurb:
      'Protective secondary packaging and presentation cartons. Do not imply electronics cushioning testing unless available.',
    image: '/images/industries/electronics-tech-accessories.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/electronics-tech-accessories-8x7.webp',
    heroBg: '#e9eef2',
    products: [
      { name: 'Electronics Packaging Boxes', note: 'Main category.' },
      { name: 'Mobile Phone Accessory Boxes', note: 'Chargers, cables and accessories.' },
      { name: 'Headphone & Earbud Boxes', note: 'Product cartons and inserts.' },
      { name: 'Small Gadget Packaging', note: 'Compact product cartons.' },
      { name: 'Tech Gift & Presentation Boxes', note: 'Premium presentation.' },
      {
        name: 'Printed Inserts & Product Cards',
        note: 'Instructions, warranty and brand cards.',
      },
    ],
  },
  {
    slug: 'toys-games-collectibles',
    name: 'Toys, Games & Collectibles',
    title: 'Toys, Games & Collectibles Packaging',
    blurb: 'Retail cartons and presentation packaging.',
    image: '/images/industries/toys-games-collectibles.webp',
    heroImage: '/images/industries/box-studio-industry-heroes-8x7/toys-games-collectibles-8x7.webp',
    heroBg: '#f5efe8',
    products: [
      { name: 'Toy Packaging Boxes', note: 'Main category.' },
      { name: 'Board Game & Card Game Boxes', note: 'Game boxes and inserts.' },
      { name: 'Collectible & Trading Card Boxes', note: 'Storage and presentation cartons.' },
      { name: 'Puzzle Packaging Boxes', note: 'Retail cartons.' },
      { name: 'Toy Display Boxes', note: 'Window and retail display formats.' },
      { name: 'Activity & Craft Kit Boxes', note: 'Multi-component kits.' },
    ],
  },
  {
    slug: 'pet-products',
    name: 'Pet Products',
    title: 'Pet Products Packaging',
    blurb: 'Packaging for pet-care brands and accessories.',
    image: '/images/cat-all.jpg',
    heroBg: '#eef3ea',
    products: [
      { name: 'Pet Product Packaging Boxes', note: 'Main category.' },
      { name: 'Pet Treat & Snack Boxes', note: 'Secondary cartons for treats.' },
      { name: 'Pet Grooming Product Boxes', note: 'Shampoo and grooming product cartons.' },
      { name: 'Pet Accessory Boxes', note: 'Accessories and small products.' },
      { name: 'Pet Gift & Subscription Boxes', note: 'Curated boxes.' },
      { name: 'Pet Product Labels', note: 'Labels and stickers.' },
    ],
  },
  {
    slug: 'ecommerce-subscription-brands',
    name: 'E-commerce & Subscription Brands',
    title: 'E-commerce & Subscription Packaging',
    blurb:
      'A buyer segment with clear packaging needs for shipping, unboxing and recurring shipments.',
    image: '/images/industries/closing/reale-minis-gift-set.jpg',
    heroBg: '#eaf1f0',
    products: [
      { name: 'E-commerce Mailer Boxes', note: 'Main category.' },
      { name: 'Subscription Boxes', note: 'Recurring shipment boxes.' },
      { name: 'Product Shipping Boxes', note: 'Corrugated shipping cartons.' },
      { name: 'Branded Delivery Boxes', note: 'Printed outer packaging.' },
      {
        name: 'Returns & Reusable Packaging Concepts',
        note: 'Only where the construction is actually offered.',
      },
      {
        name: 'Branded Packing Inserts',
        note: 'Thank-you cards, instruction cards and inserts.',
      },
      { name: 'Printed Tissue & Packing Paper', note: 'Unboxing and product wrapping.' },
    ],
  },
  {
    slug: 'books-stationery-creative',
    name: 'Books, Stationery & Creative Products',
    title: 'Books, Stationery & Creative Products Packaging',
    blurb: 'A relevant paper-packaging and print-led market.',
    image: '/images/cat-all.jpg',
    heroBg: '#eef2f0',
    products: [
      { name: 'Book & Journal Packaging', note: 'Presentation and shipping cartons.' },
      { name: 'Stationery Gift Boxes', note: 'Pen, notebook and stationery sets.' },
      { name: 'Art & Craft Kit Boxes', note: 'Multi-component kits.' },
      { name: 'Greeting Card & Invitation Boxes', note: 'Presentation packaging.' },
      {
        name: 'Printed Sleeves, Bands & Belly Bands',
        note: 'Paper wraps for books and stationery.',
      },
      { name: 'Paper Bags & Gift Tissue', note: 'Retail presentation.' },
    ],
  },
  {
    slug: 'cbd-hemp-regulated',
    name: 'CBD, Hemp & Regulated Specialty Products',
    title: 'CBD, Hemp & Regulated Specialty Packaging',
    blurb:
      'Specialist landing page only when Box Studio can serve the market and verify relevant packaging requirements.',
    image: '/images/industries/health-and-pharma.webp',
    heroBg: '#eaf2eb',
    products: [
      { name: 'CBD Product Packaging Boxes', note: 'Secondary cartons.' },
      { name: 'CBD Oil Packaging Boxes', note: 'Small bottle cartons.' },
      { name: 'CBD Topical & Skincare Boxes', note: 'Cartons for topical products.' },
      { name: 'Hemp Product Packaging', note: 'Only for eligible products and markets.' },
      {
        name: 'Child-Resistant Packaging Solutions',
        note: 'Only when exact construction, testing and compliance are verified.',
      },
    ],
  },
  {
    slug: 'cigars-tobacco-accessories',
    name: 'Cigars & Tobacco Accessories',
    title: 'Cigars & Tobacco Accessories Packaging',
    blurb: 'Niche packaging for cigar presentation and accessory brands.',
    image: '/images/industries/closing/pastel-creams-folding-cartons.jpg',
    heroBg: '#f0e9e3',
    products: [
      { name: 'Cigar Packaging Boxes', note: 'Presentation boxes.' },
      { name: 'Cigar Gift & Sampler Boxes', note: 'Gift and sampler formats.' },
      { name: 'Cigar Accessory Boxes', note: 'Accessory packaging.' },
    ],
  },
  {
    slug: 'automotive-industrial-components',
    name: 'Automotive & Industrial Components',
    title: 'Automotive & Industrial Components Packaging',
    blurb:
      'B2B packaging opportunity when protective, dimensional and order-volume requirements can be met.',
    image: '/images/cat-all.jpg',
    heroBg: '#e9eef2',
    products: [
      { name: 'Automotive Parts Packaging Boxes', note: 'Secondary cartons for parts.' },
      { name: 'Hardware & Component Boxes', note: 'Small component cartons.' },
      { name: 'Industrial Product Packaging', note: 'Custom cartons and protective inserts.' },
      {
        name: 'Printed Product Labels',
        note: 'Product identification labels where supported.',
      },
    ],
  },
];

export function industryPathSlugFromName(name) {
  const cleaned = String(name || '')
    .replace(/\s*packaging\s*$/i, '')
    .trim();
  const core = slugify(cleaned);
  return core ? `custom-${core}-packaging-boxes` : '';
}

function listProductNames(products, limit = 6) {
  const names = (Array.isArray(products) ? products : [])
    .map((item) => String(item?.name || '').trim())
    .filter(Boolean)
    .slice(0, limit);
  if (!names.length) return 'recommended product formats';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

/**
 * Multi-paragraph SEO copy for the fixed-height scroll section on industry pages.
 * @param {ShopIndustrySeed} industry
 * @returns {{ heading: string, paragraphs: string[] }}
 */
export function buildIndustrySeoCopy(industry) {
  const name = String(industry?.name || 'this industry').trim();
  const lower = name.toLowerCase();
  const title = String(industry?.title || `${name} Packaging`).trim();
  const blurb = String(industry?.blurb || '').trim();
  const productList = listProductNames(industry?.products, 7);
  const focusList = listProductNames(industry?.products, 4);
  const productNames = (industry?.products || []).map((item) => item.name).filter(Boolean);

  return {
    heading: `Custom ${name} packaging boxes`,
    keywords: buildIndustryKeywords(name, productNames),
    paragraphs: [
      blurb
        ? `${blurb} Box Studio designs and manufactures custom ${lower} packaging boxes for brands that need a precise product fit, clear shelf branding, and print quality that stays consistent from first launch through replenishment.`
        : `Box Studio designs and manufactures custom ${lower} packaging boxes for brands that need a precise product fit, clear shelf branding, and print quality that stays consistent from first launch through replenishment.`,
      `Shop ${title} when you need packaging that protects the fill, carries your brand story, and still feels premium on shelf or in unboxing. Start with formats such as ${productList}, then open each product page to refine the carton, tray, or rigid structure that matches your component footprint.`,
      `Popular structures for ${lower} packaging include folding cartons, rigid gift boxes, sleeves, trays, mailers, and coordinated set packaging. We help you choose openings, closures, and inserts that keep items stable in retail display, wholesale cases, and e-commerce transit — so shoppers see the product the way you intended.`,
      `Print and finishing for ${lower} brands typically includes full-color branding, Pantone matching where required, matte or gloss lamination, soft-touch, foil stamping, embossing or debossing, spot UV, and window film when the construction supports it. Finishes are locked to the approved dieline so decoration lands where it belongs.`,
      `Many ${lower} lines also need supporting pieces beyond the primary carton — labels, stickers, bags, sleeves, belly bands, tissue, and inserts that keep multi-product kits organized. Browse ${focusList} as starting points, then note related pieces on your quote if you want a matched set.`,
      `Ready to produce? Request a custom packaging quote with finished size or product dimensions, target quantity, preferred board, and artwork status. Minimum order quantity (MOQ) is 1,000 pcs. After structure and artwork are approved on proof, manufacturing begins.`,
      `Proofing matters for ${lower} packaging because small text, claims panels, and shade or scent systems need accurate placement. Box Studio prepares a digital proof so you can confirm layout, structure, and finishing before the press run — reducing reprint risk and protecting launch timelines.`,
      `Whether you are launching a single hero SKU or building a full ${lower} assortment, use this page to shortlist packaging, then request a production quote with Box Studio for size, material, finish, and quantity that match your brand and sales channel.`,
    ],
  };
}

/** Lightweight industry definitions used by nav helpers and defaults. */
export function getShopIndustryDefinitions() {
  return SHOP_BY_INDUSTRY.map((industry) => {
    const productNames = (industry.products || []).map((item) => item.name).filter(Boolean);
    const pathSlug = industryPathSlugFromName(industry.name);
    const pageMeta = getPageMeta(`/${pathSlug}`);
    return {
      slug: industry.slug,
      name: industry.name,
      title: industry.title,
      metaTitle: pageMeta?.metaTitle || buildIndustryMetaTitle(industry.name, industry.title),
      metaDescription:
        pageMeta?.metaDescription || buildIndustryMetaDescription(industry.name, industry.blurb, productNames),
      keywords: buildIndustryKeywords(industry.name, productNames).join(', '),
      image: industry.image,
      heroImage: industry.heroImage || industry.image,
      heroBg: industry.heroBg,
      pathSlug,
      listed: true,
      blurb: industry.blurb,
    };
  });
}

function uniqueProductSlug(name, industrySlug, used) {
  const base = slugify(name) || `${industrySlug}-product`;
  let slug = base;
  if (used.has(slug)) slug = `${industrySlug}-${base}`;
  let n = 2;
  while (used.has(slug)) {
    slug = `${industrySlug}-${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

/** Card blurb for industry grids — concise, keyword-aware, UI-friendly. */
function buildProductCardShort(name, industryName, note) {
  return buildProductSeoShort(name, industryName, note);
}

/**
 * Catalog-shaped industries + products for normalizeCatalog / presentCatalog.
 * Products are title/note stubs with shared placeholder imagery so UI keeps working.
 */
export function buildShopCatalogSeed() {
  const industries = SHOP_BY_INDUSTRY.map((industry) => {
    const pathSlug = industryPathSlugFromName(industry.name);
    const seo = buildIndustrySeoCopy(industry);
    const productNames = (industry.products || []).map((item) => item.name).filter(Boolean);
    const pageMeta = getPageMeta(`/${pathSlug}`);
    const metaDescription =
      pageMeta?.metaDescription || buildIndustryMetaDescription(industry.name, industry.blurb, productNames);
    return {
      slug: industry.slug,
      name: industry.name,
      title: industry.title,
      pathSlug,
      metaTitle: pageMeta?.metaTitle || buildIndustryMetaTitle(industry.name, industry.title),
      metaDescription,
      keywords: (seo.keywords || buildIndustryKeywords(industry.name, productNames)).join(', '),
      heroBg: industry.heroBg,
      image: industry.image,
      heroImage: industry.heroImage || industry.image,
      alt: `${industry.title} from Box Studio`,
      listed: true,
      intro: clipSeoText(
        `${industry.blurb} Browse ${industry.title.toLowerCase()} formats below, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.`,
        220,
      ),
      descriptionHeading: seo.heading,
      descriptionParagraphs: seo.paragraphs.map((text) => ({ text, tag: 'p', fontSize: '' })),
      faqs: [],
    };
  });

  const usedSlugs = new Set();
  const products = [];

  SHOP_BY_INDUSTRY.forEach((industry) => {
    const industryProducts = industry.products.map((item) => {
      const slug = uniqueProductSlug(item.name, industry.slug, usedSlugs);
      const note = String(item.note || '').trim();
      const short = buildProductCardShort(item.name, industry.name, note);
      const description = buildProductSeoDescription(item.name, industry.name, note);
      const pageMeta = getPageMeta(`/${slug}`);
      const meta = pageMeta?.metaDescription || buildProductMetaDescription(item.name, industry.name, note);
      const keywords = buildProductKeywords(item.name, industry.name).join(', ');
      return {
        slug,
        name: item.name,
        industry: industry.slug,
        structure: 'straight-tuck-end-box',
        short,
        meta,
        metaTitle: pageMeta?.metaTitle || buildProductMetaTitle(item.name),
        keywords,
        moq: '1,000 pcs',
        description,
        images: [
          {
            src: resolveProductImage({
              name: item.name,
              slug,
              fallback: industry.image,
            }),
            alt: `${item.name} — custom ${industry.name} packaging from Box Studio`,
          },
        ],
        ogImage: productOgImagePath(slug),
        sections: [],
        uses: note ? [note] : [`Custom ${item.name} for ${industry.name} brands`],
        related: [],
        faqs: [],
        structureText: '',
        measurement: '',
        structuralOptions: [],
        materialIds: ['paperboard', 'kraft-board'],
        finishIds: ['matte', 'gloss', 'foil', 'emboss', 'spot-uv'],
        insertIds: ['none', 'cradle', 'dividers', 'tissue', 'advice'],
        showOnHome: false,
        syncReciprocal: false,
        showInProducts: [],
      };
    });

    industryProducts.forEach((product, index) => {
      const related = industryProducts
        .filter((_, other) => other !== index)
        .slice(0, 4)
        .map((item) => ({ slug: item.slug, note: '' }));
      products.push({ ...product, related });
    });
  });

  return { industries, products };
}
