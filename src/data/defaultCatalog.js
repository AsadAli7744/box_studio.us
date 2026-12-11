import { DEFAULT_HERO_SLIDES, DEFAULT_HOME_PAGE } from './catalogContent';
import { getDefaultIndustryRecords, industrySlugFromCategory } from './industries';
import { offerings } from './offerings';

export function buildDefaultCatalog() {
  const industries = getDefaultIndustryRecords();
  const fallbackIndustry = industries[0]?.slug || '';

  return {
    home: { ...DEFAULT_HOME_PAGE },
    heroSlides: DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
    industries,
    products: offerings.map((product) => ({
      slug: product.slug,
      name: product.name,
      industry: industrySlugFromCategory(product.industry || product.category) || fallbackIndustry,
      structure: product.structureSlug,
      short: product.short,
      meta: product.meta || '',
      description: product.description,
      images: product.images.map((image) => ({ src: image.src, alt: image.alt || '' })),
      sections: (product.sections || []).map((section) => ({ heading: section.heading, body: section.body })),
      uses: [...(product.applications || [])],
      related: (product.related || []).map((link) => ({ slug: link.slug, note: link.note || '' })),
      faqs: (product.faqs || []).map((item) => ({ q: item.q, a: item.a })),
      structureText: typeof product.structure === 'string' ? product.structure : '',
      measurement: product.measurement || '',
      structuralOptions: [...(product.structuralOptions || [])],
      materialIds: [...(product.materialIds || [])],
      finishIds: [...(product.finishIds || [])],
      insertIds: [...(product.insertIds || [])],
    })),
  };
}
