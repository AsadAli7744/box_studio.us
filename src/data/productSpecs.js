/**
 * Tabbed capabilities / specifications content for product detail pages.
 * Layout mirrors common packaging-spec UI; copy is Box Studio oriented.
 */

const IMG = '/images/Custom Ornament Packaging Boxes _ The Custom Boxes';

export const PRODUCT_SPEC_TABS = [
  {
    id: 'specifications',
    label: 'Specifications',
    heading: 'Specifications',
    intro:
      'Tell us the size, material, print, and finish you need for this packaging. Share dimensions, artwork, and quantity on your quote — we confirm structure and decoration on proof before production. Minimum order quantity (MOQ) is 1,000 pcs.',
    type: 'spec-grid',
    items: [
      { title: 'Dimensions', detail: 'All custom sizes & shapes' },
      { title: 'Printing', detail: 'CMYK, Pantone (PMS), or unprinted' },
      {
        title: 'Paper stock',
        detail: 'Paperboard, kraft, art card, corrugated, and specialty wraps by grade',
      },
      { title: 'Quantities', detail: 'From 1,000 pcs — volume pricing on quote' },
      { title: 'Coating', detail: 'Gloss, matte, soft-touch, spot UV' },
      { title: 'Default process', detail: 'Die cutting, gluing, scoring, perforation' },
      {
        title: 'Options',
        detail: 'Window cut-outs, foil stamping, embossing, PVC windows, inserts',
      },
      { title: 'Proof', detail: 'Flat view, 3D mock-up, physical sampling on request' },
      { title: 'Turnaround', detail: 'Confirmed on quote — rush options available' },
    ],
  },
  {
    id: 'materials',
    label: 'Material & Stock',
    heading: 'Material & Stock',
    intro:
      'Board and wrap choices drive durability, print quality, and unboxing feel. We recommend stock based on structure, product weight, and the finish you want on shelf or in transit.',
    type: 'media-grid',
    items: [
      { title: 'SBS / C2S board', image: `${IMG}/imgi_143_material_image_1.webp` },
      { title: 'Greyboard / chipboard', image: `${IMG}/imgi_144_material_image_2.webp` },
      { title: 'Natural kraft', image: `${IMG}/imgi_148_material_image_6.webp` },
      { title: 'White kraft', image: `${IMG}/imgi_150_material_image_8.webp` },
      { title: 'Black kraft', image: `${IMG}/imgi_151_material_image_9.webp` },
      { title: 'Corrugated flute', image: `${IMG}/imgi_152_material_image_14.webp` },
      { title: 'Textured specialty', image: `${IMG}/imgi_153_material_image_15.webp` },
      { title: 'Metallic-look stock', image: `${IMG}/imgi_154_material_image_16.webp` },
      { title: 'Holographic options', image: `${IMG}/imgi_155_material_image_17.webp` },
    ],
  },
  {
    id: 'printing',
    label: 'Printing Methods',
    heading: 'Printing Methods',
    intro:
      'Choose the print process that fits your artwork, run length, and finish plan. We match method to board and decoration so color stays consistent across reorders.',
    type: 'feature-grid',
    items: [
      {
        title: 'Offset printing',
        detail: 'High-volume color consistency for branded cartons and sets.',
        image: `${IMG}/imgi_162_material_image_24.webp`,
      },
      {
        title: 'Digital printing',
        detail: 'Flexible for shorter runs, versions, and fast artwork changes.',
        image: `${IMG}/imgi_57_tcb-digital-printing-20261123.jpg`,
      },
      {
        title: 'Screen printing',
        detail: 'Bold coverage and specialty ink effects on selected surfaces.',
        image: `${IMG}/imgi_56_tcb-screen-printing-20261123.jpg`,
      },
    ],
  },
  {
    id: 'inks',
    label: 'Inks',
    heading: 'Inks',
    intro:
      'Ink systems support brand color, metallic accents, and eco-minded options. Pantone matching is available where your project requires exact brand hues.',
    type: 'media-grid',
    items: [
      { title: 'Pantone / PMS', image: `${IMG}/imgi_156_material_image_18.webp` },
      { title: 'Pantone metallic', image: `${IMG}/imgi_157_material_image_19.webp` },
      { title: 'CMYK process', image: `${IMG}/imgi_158_material_image_20.webp` },
      { title: 'Water-based', image: `${IMG}/imgi_159_material_image_21.webp` },
      { title: 'Soy / vegetable', image: `${IMG}/imgi_160_material_image_22.webp` },
      { title: 'Fluorescent', image: `${IMG}/imgi_161_material_image_23.webp` },
    ],
  },
  {
    id: 'finishing',
    label: 'Finishing',
    heading: 'Finishing',
    intro:
      'Finishes protect print and define how the pack feels in hand. Soft-touch, foil, spot UV, and lamination are confirmed against the approved dieline.',
    type: 'media-grid',
    items: [
      { title: 'Matte lamination', image: `${IMG}/imgi_163_material_image_25.webp` },
      { title: 'Gloss lamination', image: `${IMG}/imgi_164_material_image_26.webp` },
      { title: 'Soft-touch', image: `${IMG}/imgi_165_material_image_27.webp` },
      { title: 'Spot UV', image: `${IMG}/imgi_166_material_image_28.webp` },
      { title: 'Aqueous coating', image: `${IMG}/imgi_167_material_image_29.webp` },
      { title: 'Anti-scratch', image: `${IMG}/imgi_168_material_image_30.webp` },
    ],
  },
  {
    id: 'addons',
    label: 'Add-Ons',
    heading: 'Add-Ons',
    intro:
      'Add-ons elevate presentation and function — from foil and embossing to windows, ribbons, and protective inserts for kits and fragile products.',
    type: 'media-grid',
    items: [
      { title: 'Foil stamping', image: `${IMG}/imgi_169_material_image_31.webp` },
      { title: 'Embossing', image: `${IMG}/imgi_170_material_image_32.webp` },
      { title: 'Debossing', image: `${IMG}/imgi_171_material_image_33.webp` },
      { title: 'Window / PVC', image: `${IMG}/imgi_55_material_image_11.webp` },
      { title: 'Inserts & dividers', image: `${IMG}/imgi_152_material_image_14.webp` },
      { title: 'Ribbon & handles', image: `${IMG}/imgi_153_material_image_15.webp` },
    ],
  },
];

export function getProductSpecTabs(productName) {
  const name = String(productName || 'this packaging').trim();
  return PRODUCT_SPEC_TABS.map((tab) => {
    if (tab.id !== 'specifications') return tab;
    return {
      ...tab,
      intro: `Specify size, material, print, and finish for ${name}. Share dimensions, artwork, and quantity on your quote — we confirm structure and decoration on proof before production. Minimum order quantity (MOQ) is 1,000 pcs.`,
    };
  });
}
