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

/** @typedef {{ name: string, note?: string, image?: string, imageAlt?: string, gallery?: { src: string, alt: string }[] }} ShopProductSeed */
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
      {
        name: 'Cosmetic Packaging Boxes',
        note: 'Main industry landing page for cosmetic brands.',
        image: '/images/products/cosmetic-packaging-boxes.webp',
        imageAlt: 'Burgundy, ivory and blush cosmetic boxes with gold foil logos and fluted embossing',
        gallery: [
          {
            src: '/images/products/cosmetic-packaging-boxes-open.webp',
            alt: 'Open cosmetic folding carton with marbled interior print next to a closed lipstick box',
          },
          {
            src: '/images/products/cosmetic-packaging-boxes-detail.webp',
            alt: 'Close-up of a burgundy cosmetic box with gold foil and fluted embossing',
          },
        ],
      },
      {
        name: 'Skincare Packaging Boxes',
        note: 'Skincare ranges and product collections.',
        image: '/images/products/skincare-packaging-boxes.webp',
        imageAlt: 'Sage, forest green and ivory skincare boxes in linen-textured board with gold foil',
        gallery: [
          {
            src: '/images/products/skincare-packaging-boxes-range.webp',
            alt: 'Flat lay of six skincare boxes in sage, ivory and forest green',
          },
          {
            src: '/images/products/skincare-packaging-boxes-detail.webp',
            alt: 'Close-up of a sage linen-textured skincare box with botanical embossing and gold foil',
          },
        ],
      },
      {
        name: 'Serum & Dropper Bottle Boxes',
        note: 'Small cartons and bottle inserts.',
        image: '/images/products/serum-and-dropper-bottle-boxes.webp',
        imageAlt: 'Ivory and dark brown serum boxes with gold foil sunburst, one open around a dropper bottle',
        gallery: [
          {
            src: '/images/products/serum-and-dropper-bottle-boxes-insert.webp',
            alt: 'Rigid serum box with a fitted insert holding an amber dropper bottle',
          },
          {
            src: '/images/products/serum-and-dropper-bottle-boxes-detail.webp',
            alt: 'Close-up of a dark serum box with a gold foil sunburst design',
          },
        ],
      },
      {
        name: 'Face Cream & Moisturizer Boxes',
        note: 'Jars, tubes and cream products.',
        image: '/images/products/face-cream-and-moisturizer-boxes.webp',
        imageAlt: 'Pale blue face cream carton beside a navy rigid box with a cream jar in a fitted insert',
        gallery: [
          {
            src: '/images/products/face-cream-and-moisturizer-boxes-range.webp',
            alt: 'Stack of navy, pale blue and white face cream boxes with embossed rings',
          },
          {
            src: '/images/products/face-cream-and-moisturizer-boxes-detail.webp',
            alt: 'Close-up of a navy face cream box with silver foil logo and embossed rings',
          },
        ],
      },
      {
        name: 'Facial Kit & Skincare Set Boxes',
        note: 'Multi-product kits and routines.',
        image: '/images/products/facial-kit-and-skincare-set-boxes.webp',
        imageAlt: 'Open magnetic-style facial kit box with skincare products held in a fitted insert',
        gallery: [
          {
            src: '/images/products/facial-kit-and-skincare-set-boxes-closed.webp',
            alt: 'Purple and lilac rigid facial kit boxes with rose gold foil logos',
          },
          {
            src: '/images/products/facial-kit-and-skincare-set-boxes-detail.webp',
            alt: 'Close-up of a rigid facial kit box lid with rose gold foil and embossed arches',
          },
        ],
      },
      {
        name: 'Cosmetic Gift Set Boxes',
        note: 'Premium gift and promotional sets.',
        image: '/images/products/cosmetic-gift-set-boxes.webp',
        imageAlt: 'Burgundy and blush lid-and-base cosmetic gift boxes with satin ribbon bows',
        gallery: [
          {
            src: '/images/products/cosmetic-gift-set-boxes-open.webp',
            alt: 'Open cosmetic gift set box with marbled lining and four beauty products',
          },
          {
            src: '/images/products/cosmetic-gift-set-boxes-detail.webp',
            alt: 'Close-up of a burgundy gift box with satin ribbon bow and gold foil logo',
          },
        ],
      },
      {
        name: 'Cosmetic Sample & Discovery Boxes',
        note: 'Trial-size and sampler collections.',
        image: '/images/products/cosmetic-sample-and-discovery-boxes.webp',
        imageAlt: 'Teal discovery set box with gold foil lid and five labelled sample vials',
        gallery: [
          {
            src: '/images/products/cosmetic-sample-and-discovery-boxes-drawer.webp',
            alt: 'Drawer-style discovery box sliding open to show sample vials',
          },
          {
            src: '/images/products/cosmetic-sample-and-discovery-boxes-detail.webp',
            alt: 'Close-up of labelled sample vials seated in a fitted discovery box insert',
          },
        ],
      },
      {
        name: 'Cosmetic Labels & Stickers',
        note: 'Product labels, seals and branded stickers.',
        image: '/images/products/cosmetic-labels-and-stickers.webp',
        imageAlt: 'Roll of printed cosmetic labels with a labelled dropper bottle and round stickers',
        gallery: [
          {
            src: '/images/products/cosmetic-labels-and-stickers-sheet.webp',
            alt: 'Sheet of cosmetic labels in several shapes with round sticker seals',
          },
          {
            src: '/images/products/cosmetic-labels-and-stickers-detail.webp',
            alt: 'Close-up of a cosmetic label roll with gold foil details',
          },
        ],
      },
      {
        name: 'Cosmetic Paper Bags',
        note: 'Retail and gift bags.',
        image: '/images/products/cosmetic-paper-bags.webp',
        imageAlt: 'Green and ivory cosmetic paper bags with rope handles and gold foil logos',
        gallery: [
          {
            src: '/images/products/cosmetic-paper-bags-range.webp',
            alt: 'Three cosmetic paper bags in green, ivory and blush with tissue paper',
          },
          {
            src: '/images/products/cosmetic-paper-bags-detail.webp',
            alt: 'Close-up of a green paper bag with gold eyelets, rope handles and foil logo',
          },
        ],
      },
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
      {
        name: 'Makeup Packaging Boxes',
        note: 'Main makeup packaging page.',
        image: '/images/products/makeup-packaging-boxes.webp',
        imageAlt: 'Black, ivory and red makeup boxes with gold foil art deco pattern and a lipstick',
        gallery: [
          {
            src: '/images/products/makeup-packaging-boxes-range.webp',
            alt: 'Flat lay of black, red and ivory printed makeup boxes',
          },
          {
            src: '/images/products/makeup-packaging-boxes-drawer.webp',
            alt: 'Black makeup drawer box sliding open to show a compact and lipstick',
          },
        ],
      },
      {
        name: 'Lipstick & Lip Gloss Boxes',
        note: 'Small folding cartons and presentation boxes.',
        image: '/images/products/lipstick-and-lip-gloss-boxes.webp',
        imageAlt: 'Lipstick boxes in five shades from blush to deep red with embossed waves',
        gallery: [
          {
            src: '/images/products/lipstick-and-lip-gloss-boxes-display.webp',
            alt: 'Red counter display box filled with lip gloss cartons',
          },
          {
            src: '/images/products/lipstick-and-lip-gloss-boxes-open.webp',
            alt: 'Open coral lipstick box with marbled interior and a lipstick rising out',
          },
        ],
      },
      {
        name: 'Foundation & Concealer Boxes',
        note: 'Cartons for bottles, tubes and containers.',
        image: '/images/products/foundation-and-concealer-boxes.webp',
        imageAlt: 'Foundation box with a die-cut window beside a concealer box and foundation bottle',
        gallery: [
          {
            src: '/images/products/foundation-and-concealer-boxes-shades.webp',
            alt: 'Five foundation boxes fanned out from light to deep shades',
          },
          {
            src: '/images/products/foundation-and-concealer-boxes-gift.webp',
            alt: 'Dark brown lid-and-base foundation box with contour line pattern',
          },
        ],
      },
      {
        name: 'Mascara & Eyeliner Boxes',
        note: 'Compact cartons.',
        image: '/images/products/mascara-and-eyeliner-boxes.webp',
        imageAlt: 'Stack of slim mascara boxes in black, white, blue and lime',
        gallery: [
          {
            src: '/images/products/mascara-and-eyeliner-boxes-tubes.webp',
            alt: 'Round paper tube boxes for mascara in four colors',
          },
          {
            src: '/images/products/mascara-and-eyeliner-boxes-cards.webp',
            alt: 'Eyeliner packs on printed hanging cards',
          },
        ],
      },
      {
        name: 'Eyeshadow Palette Boxes',
        note: 'Palette cartons and inserts.',
        image: '/images/products/eyeshadow-palette-boxes.webp',
        imageAlt: 'Open eyeshadow palette box with twelve shades and a mirror',
        gallery: [
          {
            src: '/images/products/eyeshadow-palette-boxes-sleeve.webp',
            alt: 'Eyeshadow palette carton with a geometric pattern beside a small open palette',
          },
          {
            src: '/images/products/eyeshadow-palette-boxes-stack.webp',
            alt: 'Stack of printed eyeshadow palette boxes in five designs',
          },
        ],
      },
      {
        name: 'Blush & Highlighter Boxes',
        note: 'Compact product packaging.',
        image: '/images/products/blush-and-highlighter-boxes.webp',
        imageAlt: 'White floral blush box with a round window beside an open highlighter compact',
        gallery: [
          {
            src: '/images/products/blush-and-highlighter-boxes-round.webp',
            alt: 'Round and hexagonal floral blush boxes stacked with an open compact',
          },
          {
            src: '/images/products/blush-and-highlighter-boxes-range.webp',
            alt: 'Six floral blush boxes arranged around a blush compact',
          },
        ],
      },
      {
        name: 'Makeup Kit & Gift Set Boxes',
        note: 'Multi-item kits.',
        image: '/images/products/makeup-kit-and-gift-set-boxes.webp',
        imageAlt: 'Navy three-drawer makeup kit box with gold foil stars',
        gallery: [
          {
            src: '/images/products/makeup-kit-and-gift-set-boxes-open.webp',
            alt: 'Burgundy makeup gift box with double-opening lid and fitted products',
          },
          {
            src: '/images/products/makeup-kit-and-gift-set-boxes-case.webp',
            alt: 'Ivory makeup case box with a green handle and metal clasp',
          },
        ],
      },
      {
        name: 'False Eyelash Packaging',
        note: 'Boxes, sleeves and backing cards.',
        image: '/images/products/false-eyelash-packaging.webp',
        imageAlt: 'Open black eyelash box with rose foil sunburst lid and a pair of lashes',
        gallery: [
          {
            src: '/images/products/false-eyelash-packaging-range.webp',
            alt: 'Eyelash boxes in pink, lilac, black and white, open and closed',
          },
          {
            src: '/images/products/false-eyelash-packaging-card.webp',
            alt: 'Hexagonal eyelash box beside a display card with three lash styles',
          },
        ],
      },
      {
        name: 'Makeup Bags, Labels & Stickers',
        note: 'Where these products are supplied.',
        image: '/images/products/makeup-bags-labels-and-stickers.webp',
        imageAlt: 'Cream zip makeup bag with printed logo, hang tag, lipstick and compact',
        gallery: [
          {
            src: '/images/products/makeup-bags-labels-and-stickers-stickers.webp',
            alt: 'Sheet of printed makeup labels and round stickers',
          },
          {
            src: '/images/products/makeup-bags-labels-and-stickers-bag.webp',
            alt: 'Yellow polka dot paper bag with a zip makeup pouch and labelled jar',
          },
        ],
      },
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
      {
        name: 'Hair Care Packaging Boxes',
        note: 'Main category.',
        image: '/images/products/hair-care-packaging-boxes.webp',
        imageAlt: 'Teal, terracotta and amber hair care boxes with a pump bottle',
        gallery: [
          {
            src: '/images/products/hair-care-packaging-boxes-range.webp',
            alt: 'Flat lay of hair care boxes with a wooden comb and hair swatch',
          },
          {
            src: '/images/products/hair-care-packaging-boxes-open.webp',
            alt: 'Open terracotta hair care set box with three products in an insert',
          },
        ],
      },
      {
        name: 'Shampoo & Conditioner Packaging',
        note: 'Cartons and coordinated sets.',
        image: '/images/products/shampoo-and-conditioner-packaging.webp',
        imageAlt: 'Blue window box holding shampoo and conditioner bottles',
        gallery: [
          {
            src: '/images/products/shampoo-and-conditioner-packaging-hexagon.webp',
            alt: 'Three hexagonal shampoo and conditioner boxes on blue stands',
          },
          {
            src: '/images/products/shampoo-and-conditioner-packaging-carrier.webp',
            alt: 'Hair care carrier box with a handle holding three bottles',
          },
        ],
      },
      {
        name: 'Hair Oil & Hair Serum Boxes',
        note: 'Small bottle cartons.',
        image: '/images/products/hair-oil-and-hair-serum-boxes.webp',
        imageAlt: 'Green hair serum box with gold botanical foil, a hexagonal box and a dropper bottle',
        gallery: [
          {
            src: '/images/products/hair-oil-and-hair-serum-boxes-tubes.webp',
            alt: 'Brown paper tube boxes with gold lines, one open with a hair oil bottle',
          },
          {
            src: '/images/products/hair-oil-and-hair-serum-boxes-open.webp',
            alt: 'Open cream hair oil box with a dropper bottle and patterned interior',
          },
        ],
      },
      {
        name: 'Hair Mask & Treatment Boxes',
        note: 'Jars, tubes and kits.',
        image: '/images/products/hair-mask-and-treatment-boxes.webp',
        imageAlt: 'Round purple and peach hair mask boxes beside an open cream jar',
        gallery: [
          {
            src: '/images/products/hair-mask-and-treatment-boxes-sachets.webp',
            alt: 'Counter display box filled with hair mask sachets',
          },
          {
            src: '/images/products/hair-mask-and-treatment-boxes-range.webp',
            alt: 'Three hair treatment boxes around a bowl of hair mask',
          },
        ],
      },
      {
        name: 'Hair Color Kit Boxes',
        note: 'Multi-component product kits.',
        image: '/images/products/hair-color-kit-boxes.webp',
        imageAlt: 'Copper and ruby hair color boxes with a color tube and mixing bowl',
        gallery: [
          {
            src: '/images/products/hair-color-kit-boxes-open.webp',
            alt: 'Open hair color kit box with tubes, mixing bowl and brush',
          },
          {
            src: '/images/products/hair-color-kit-boxes-shades.webp',
            alt: 'Wall of hair color boxes in twelve packs showing six shades',
          },
        ],
      },
      {
        name: 'Hair Extension Packaging',
        note: 'Presentation boxes, sleeves and bags.',
        image: '/images/products/hair-extension-packaging.webp',
        imageAlt: 'Black hair extension box with a window showing blonde hair beside an ivory box',
        gallery: [
          {
            src: '/images/products/hair-extension-packaging-cards.webp',
            alt: 'Hair extensions hanging from printed header cards',
          },
          {
            src: '/images/products/hair-extension-packaging-open.webp',
            alt: 'Open blush hair extension box with brown hair laid inside',
          },
        ],
      },
      {
        name: 'Hair Care Gift Sets',
        note: 'Multi-product sets.',
        image: '/images/products/hair-care-gift-sets.webp',
        imageAlt: 'Round botanical hair care gift box with a ribbon bow and pump bottle',
        gallery: [
          {
            src: '/images/products/hair-care-gift-sets-cabinet.webp',
            alt: 'Cabinet-style hair care gift box with double doors and two shelves',
          },
          {
            src: '/images/products/hair-care-gift-sets-range.webp',
            alt: 'Four hair care gift boxes with ribbons and printed bands',
          },
        ],
      },
      {
        name: 'Hair Care Labels',
        note: 'Product labels and seals.',
        image: '/images/products/hair-care-labels.webp',
        imageAlt: 'Four hair care bottles with printed teal, yellow, navy and pink labels',
        gallery: [
          {
            src: '/images/products/hair-care-labels-strips.webp',
            alt: 'Strips of printed hair care labels in five colors',
          },
          {
            src: '/images/products/hair-care-labels-rolls.webp',
            alt: 'Rolls of printed hair care labels with a labelled bottle and jar',
          },
        ],
      },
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
      {
        name: 'Perfume Packaging Boxes',
        note: 'Main fragrance page.',
        image: '/images/products/perfume-packaging-boxes.webp',
        imageAlt: 'White fluted perfume box beside an amber perfume bottle on a deep green background',
        gallery: [
          {
            src: '/images/products/perfume-packaging-boxes-open.webp',
            alt: 'Open perfume box showing the bottle inside',
          },
          {
            src: '/images/products/perfume-packaging-boxes-range.webp',
            alt: 'Perfume boxes in different shapes and colors',
          },
        ],
      },
      {
        name: 'Luxury Perfume & Cologne Boxes',
        note: 'Premium rigid and folding cartons.',
        image: '/images/products/luxury-perfume-and-cologne-boxes.webp',
        imageAlt: 'Navy rigid cologne box with copper foil logo beside an open box and cologne bottle',
        gallery: [
          {
            src: '/images/products/luxury-perfume-and-cologne-boxes-cabinet.webp',
            alt: 'Door-opening rigid cologne box with the bottle standing inside',
          },
          {
            src: '/images/products/luxury-perfume-and-cologne-boxes-tubes.webp',
            alt: 'White fluted round cologne boxes with gold lids',
          },
        ],
      },
      {
        name: 'Perfume Gift Set Boxes',
        note: 'Multi-product presentation sets.',
        image: '/images/products/perfume-gift-set-boxes.webp',
        imageAlt: 'Open perfume gift set box with a perfume bottle and matching body care products',
        gallery: [
          {
            src: '/images/products/perfume-gift-set-boxes-ribbon.webp',
            alt: 'Perfume gift box tied with a ribbon bow',
          },
          {
            src: '/images/products/perfume-gift-set-boxes-drawer.webp',
            alt: 'Purple two-drawer perfume gift box with floral foil artwork',
          },
        ],
      },
      {
        name: 'Fragrance Discovery & Sample Set Boxes',
        note: 'Miniatures and sampler collections.',
        image: '/images/products/fragrance-discovery-and-sample-set-boxes.webp',
        imageAlt: 'Open fragrance discovery set box with a row of sample vials',
        gallery: [
          {
            src: '/images/products/fragrance-discovery-and-sample-set-boxes-sleeves.webp',
            alt: 'Slide-out sleeve boxes holding fragrance sample vials',
          },
          {
            src: '/images/products/fragrance-discovery-and-sample-set-boxes-wallet.webp',
            alt: 'Fold-out fragrance sample card holding six colored vials',
          },
        ],
      },
      {
        name: 'Essential Oil Packaging Boxes',
        note: 'Small bottle cartons.',
        image: '/images/products/essential-oil-packaging-boxes.webp',
        imageAlt: 'Lavender, eucalyptus and orange essential oil boxes with amber bottles',
        gallery: [
          {
            src: '/images/products/essential-oil-packaging-boxes-display.webp',
            alt: 'Green counter display box filled with essential oil cartons',
          },
          {
            src: '/images/products/essential-oil-packaging-boxes-open.webp',
            alt: 'Open green essential oil carton with an amber bottle rising out',
          },
        ],
      },
      {
        name: 'Essential Oil Gift & Sample Kit Boxes',
        note: 'Multi-bottle sets and discovery kits.',
        image: '/images/products/essential-oil-gift-and-sample-kit-boxes.webp',
        imageAlt: 'Open green essential oil kit box holding eight amber bottles with colored caps',
        gallery: [
          {
            src: '/images/products/essential-oil-gift-and-sample-kit-boxes-case.webp',
            alt: 'Yellow essential oil carry case box with an orange slice pattern',
          },
          {
            src: '/images/products/essential-oil-gift-and-sample-kit-boxes-tray.webp',
            alt: 'Essential oil sample kit with six bottles beside its printed lid',
          },
        ],
      },
      {
        name: 'Diffuser Packaging Boxes',
        note: 'Protective cartons and inserts.',
        image: '/images/products/diffuser-packaging-boxes.webp',
        imageAlt: 'White diffuser box with a window beside a reed diffuser on a navy background',
        gallery: [
          {
            src: '/images/products/diffuser-packaging-boxes-open.webp',
            alt: 'Open olive green diffuser carton with a white reed diffuser',
          },
          {
            src: '/images/products/diffuser-packaging-boxes-round.webp',
            alt: 'Round and hexagonal diffuser boxes with a reed diffuser on top',
          },
        ],
      },
      {
        name: 'Fragrance Labels & Paper Bags',
        note: 'Supporting branded products.',
        image: '/images/products/fragrance-labels-and-paper-bags.webp',
        imageAlt: 'Burgundy perfume paper bag with gold foil logo beside a labelled perfume bottle',
        gallery: [
          {
            src: '/images/products/fragrance-labels-and-paper-bags-sheet.webp',
            alt: 'Sheet of printed fragrance labels and round stickers',
          },
          {
            src: '/images/products/fragrance-labels-and-paper-bags-range.webp',
            alt: 'Three perfume paper bags with a roll of printed labels',
          },
        ],
      },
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
      {
        name: 'Pizza Boxes',
        note: 'Standard and custom printed pizza cartons.',
        image: '/images/products/pizza-boxes.webp',
        imageAlt: 'Open red pizza box with a printed lid and a pepperoni pizza inside',
        gallery: [
          {
            src: '/images/products/pizza-boxes-stack.webp',
            alt: 'Stack of printed white and kraft pizza boxes',
          },
          {
            src: '/images/products/pizza-boxes-kraft.webp',
            alt: 'Kraft pizza box and lid seen from above with a pizza',
          },
        ],
      },
      {
        name: 'Burger Boxes',
        note: 'Clamshell-style burger cartons.',
        image: '/images/products/burger-boxes.webp',
        imageAlt: 'Open red burger clamshell box with a cheeseburger inside',
        gallery: [
          {
            src: '/images/products/burger-boxes-kraft.webp',
            alt: 'Closed kraft burger clamshell box beside a cheeseburger',
          },
          {
            src: '/images/products/burger-boxes-range.webp',
            alt: 'Striped burger boxes with a fries carton and a burger',
          },
        ],
      },
      {
        name: 'French Fries & Side Boxes',
        note: 'Fries, wedges and side portions.',
        image: '/images/products/french-fries-and-side-boxes.webp',
        imageAlt: 'Two striped fries cartons filled with french fries',
        gallery: [
          {
            src: '/images/products/french-fries-and-side-boxes-tray.webp',
            alt: 'Gingham fries tray with two dip cups seen from above',
          },
          {
            src: '/images/products/french-fries-and-side-boxes-tubs.webp',
            alt: 'Printed paper tubs filled with fries and onion rings',
          },
        ],
      },
      {
        name: 'Fried Chicken & Meal Boxes',
        note: 'Meal boxes and food trays.',
        image: '/images/products/fried-chicken-and-meal-boxes.webp',
        imageAlt: 'Red and white striped fried chicken bucket filled with drumsticks',
        gallery: [
          {
            src: '/images/products/fried-chicken-and-meal-boxes-carry.webp',
            alt: 'Yellow family meal box with a carry handle and fried chicken',
          },
          {
            src: '/images/products/fried-chicken-and-meal-boxes-meal.webp',
            alt: 'Three-compartment meal box with chicken, fries and coleslaw',
          },
        ],
      },
      {
        name: 'Sandwich & Wrap Boxes',
        note: 'Sandwich, sub and wrap cartons.',
        image: '/images/products/sandwich-and-wrap-boxes.webp',
        imageAlt: 'Triangular sandwich boxes with windows showing filled sandwiches',
        gallery: [
          {
            src: '/images/products/sandwich-and-wrap-boxes-sub.webp',
            alt: 'Green sub sandwich box with printed liner paper',
          },
          {
            src: '/images/products/sandwich-and-wrap-boxes-wraps.webp',
            alt: 'Two sub sandwiches wrapped in printed paper with branded bands',
          },
        ],
      },
      {
        name: 'Takeaway Food Boxes',
        note: 'General takeaway cartons.',
        image: '/images/products/takeaway-food-boxes.webp',
        imageAlt: 'Open white takeaway box with a printed lid and fresh salad',
        gallery: [
          {
            src: '/images/products/takeaway-food-boxes-stack.webp',
            alt: 'Stack of kraft and green takeaway boxes with printed logos',
          },
          {
            src: '/images/products/takeaway-food-boxes-compartments.webp',
            alt: 'Takeaway box with compartments for salad, rice and chicken',
          },
        ],
      },
      {
        name: 'Noodle & Chinese Takeout Boxes',
        note: 'Folded food pails/cartons where supported.',
        image: '/images/products/noodle-and-chinese-takeout-boxes.webp',
        imageAlt: 'White takeout pail beside an open black noodle box with chopsticks',
        gallery: [
          {
            src: '/images/products/noodle-and-chinese-takeout-boxes-range.webp',
            alt: 'Red, yellow and white patterned noodle boxes',
          },
          {
            src: '/images/products/noodle-and-chinese-takeout-boxes-bowl.webp',
            alt: 'Noodle bowl with prawns and egg seen from above beside a printed box',
          },
        ],
      },
      {
        name: 'Food Trays & Snack Trays',
        note: 'Serving and takeaway trays.',
        image: '/images/products/food-trays-and-snack-trays.webp',
        imageAlt: 'Gingham nacho tray and yellow hot dog tray filled with food',
        gallery: [
          {
            src: '/images/products/food-trays-and-snack-trays-stack.webp',
            alt: 'Stack of printed food trays beside a tray of popcorn',
          },
          {
            src: '/images/products/food-trays-and-snack-trays-hot-dogs.webp',
            alt: 'Kraft hot dog trays with blue gingham liners seen from above',
          },
        ],
      },
      {
        name: 'Food Paper Bags',
        note: 'Takeaway and carry bags.',
        image: '/images/products/food-paper-bags.webp',
        imageAlt: 'Kraft food paper bag with baguettes beside a small white snack bag',
        gallery: [
          {
            src: '/images/products/food-paper-bags-carry.webp',
            alt: 'Cream takeaway paper bag with handles beside a coffee cup',
          },
          {
            src: '/images/products/food-paper-bags-flat-lay.webp',
            alt: 'Teal and kraft food paper bags seen from above with bread',
          },
        ],
      },
      {
        name: 'Food Wrapping Paper',
        note: 'Printed food wraps, subject to food-contact suitability.',
        image: '/images/products/food-wrapping-paper.webp',
        imageAlt: 'Burger on printed food wrapping paper beside a paper roll',
        gallery: [
          {
            src: '/images/products/food-wrapping-paper-wrapped.webp',
            alt: 'Two burgers wrapped in gingham and kraft printed paper with stickers',
          },
          {
            src: '/images/products/food-wrapping-paper-sheets.webp',
            alt: 'Sheets of printed food wrapping paper with a sub sandwich',
          },
        ],
      },
      {
        name: 'Cup Sleeves',
        note: 'Printed sleeves for hot beverage cups, if supplied.',
        image: '/images/products/cup-sleeves.webp',
        imageAlt: 'Two coffee cups with printed orange and kraft cup sleeves',
        gallery: [
          {
            src: '/images/products/cup-sleeves-stack.webp',
            alt: 'Coffee cup beside a stack of printed cup sleeves',
          },
          {
            src: '/images/products/cup-sleeves-range.webp',
            alt: 'Three coffee cups with teal, orange and yellow printed sleeves',
          },
        ],
      },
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
      {
        name: 'Cake Boxes',
        note: 'Whole cake and celebration cake cartons.',
        image: '/images/products/cake-boxes.webp',
        imageAlt: 'Pink striped cake box with a window showing a celebration cake',
        gallery: [
          {
            src: '/images/products/cake-boxes-carry.webp',
            alt: 'Pink polka dot cake carry box with a handle beside a cake slice',
          },
          {
            src: '/images/products/cake-boxes-open.webp',
            alt: 'Open cake box and striped lid seen from above with a pink drip cake',
          },
        ],
      },
      {
        name: 'Cupcake Boxes',
        note: 'Single and multi-cupcake boxes with inserts.',
        image: '/images/products/cupcake-boxes.webp',
        imageAlt: 'Open mint cupcake box holding six frosted cupcakes',
        gallery: [
          {
            src: '/images/products/cupcake-boxes-single.webp',
            alt: 'Three single cupcake boxes with windows',
          },
          {
            src: '/images/products/cupcake-boxes-dozen.webp',
            alt: 'Yellow cupcake box holding twelve cupcakes seen from above',
          },
        ],
      },
      {
        name: 'Pastry & Dessert Boxes',
        note: 'Pastries, slices and plated desserts for takeaway.',
        image: '/images/products/pastry-and-dessert-boxes.webp',
        imageAlt: 'Open navy pastry box with fruit tarts, an eclair and a croissant',
        gallery: [
          {
            src: '/images/products/pastry-and-dessert-boxes-carry.webp',
            alt: 'White pastry carry box with a handle beside a cake slice and tart',
          },
          {
            src: '/images/products/pastry-and-dessert-boxes-range.webp',
            alt: 'Three small pastry boxes and lids seen from above',
          },
        ],
      },
      {
        name: 'Donut Boxes',
        note: 'Single and multi-donut cartons.',
        image: '/images/products/donut-boxes.webp',
        imageAlt: 'Open pink donut box holding nine glazed donuts',
        gallery: [
          {
            src: '/images/products/donut-boxes-window.webp',
            alt: 'Yellow donut box with a window beside a stack of donuts',
          },
          {
            src: '/images/products/donut-boxes-single.webp',
            alt: 'Four single donut boxes seen from above',
          },
        ],
      },
      {
        name: 'Cookie & Biscuit Boxes',
        note: 'Retail and gift cartons.',
        image: '/images/products/cookie-and-biscuit-boxes.webp',
        imageAlt: 'Blue cookie box with a window beside a stack of chocolate chip cookies',
        gallery: [
          {
            src: '/images/products/cookie-and-biscuit-boxes-round.webp',
            alt: 'Round gingham and dotted biscuit boxes with cookies',
          },
          {
            src: '/images/products/cookie-and-biscuit-boxes-assorted.webp',
            alt: 'Assorted biscuit box with three compartments seen from above',
          },
        ],
      },
      {
        name: 'Macaron Boxes',
        note: 'Multi-piece boxes with inserts.',
        image: '/images/products/macaron-boxes.webp',
        imageAlt: 'Long pink macaron box holding a row of colorful macarons',
        gallery: [
          {
            src: '/images/products/macaron-boxes-drawer.webp',
            alt: 'Black two-drawer macaron box with gold foil logo',
          },
          {
            src: '/images/products/macaron-boxes-round.webp',
            alt: 'Round green macaron box and lid seen from above',
          },
        ],
      },
      {
        name: 'Bakery Gift Boxes',
        note: 'Premium bakery presentation.',
        image: '/images/products/bakery-gift-boxes.webp',
        imageAlt: 'Open burgundy bakery gift box with cupcakes, cookies, macarons and jam',
        gallery: [
          {
            src: '/images/products/bakery-gift-boxes-ribbon.webp',
            alt: 'Green and cream bakery gift box tied with a ribbon beside cookies',
          },
          {
            src: '/images/products/bakery-gift-boxes-assorted.webp',
            alt: 'Nine-compartment bakery gift box with assorted treats',
          },
        ],
      },
      {
        name: 'Bakery Paper Bags',
        note: 'Bread, pastry and bakery carry bags.',
        image: '/images/products/bakery-paper-bags.webp',
        imageAlt: 'Kraft bakery bag with baguettes beside a loaf and croissant',
        gallery: [
          {
            src: '/images/products/bakery-paper-bags-carry.webp',
            alt: 'Red gingham and blue bakery paper bags with handles',
          },
          {
            src: '/images/products/bakery-paper-bags-flat.webp',
            alt: 'Flat bread and croissant bags seen from above',
          },
        ],
      },
      {
        name: 'Bakery Tissue & Greaseproof-Style Paper',
        note: 'Only list food-contact grades when verified.',
        image: '/images/products/bakery-tissue-and-greaseproof-style-paper.webp',
        imageAlt: 'Bakery tray lined with printed bakery paper and croissants beside a paper roll',
        gallery: [
          {
            src: '/images/products/bakery-tissue-and-greaseproof-style-paper-rolls.webp',
            alt: 'Three rolls of printed bakery paper with a stack of sheets',
          },
          {
            src: '/images/products/bakery-tissue-and-greaseproof-style-paper-sheets.webp',
            alt: 'Printed bakery paper sheets with donuts and a croissant',
          },
        ],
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
              preferred: item.image,
              fallback: industry.image,
            }),
            alt: item.imageAlt || `${item.name} — custom ${industry.name} packaging from Box Studio`,
          },
          ...(item.gallery || []),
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
