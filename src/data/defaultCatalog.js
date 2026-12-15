import { DEFAULT_HERO_SLIDES, DEFAULT_HOME_PAGE } from './catalogContent';
import { buildShopCatalogSeed } from './shopByIndustry';
import { buildShopCategoryCatalogSeed } from './shopCategoryProducts';

export function buildDefaultCatalog() {
  const industrySeed = buildShopCatalogSeed();
  const categorySeed = buildShopCategoryCatalogSeed();
  const usedSlugs = new Set(industrySeed.products.map((item) => item.slug));
  const categoryProducts = categorySeed.products.filter((item) => {
    if (usedSlugs.has(item.slug)) return false;
    usedSlugs.add(item.slug);
    return true;
  });
  const industrySlugs = new Set(industrySeed.industries.map((item) => item.slug));
  const categoryIndustries = categorySeed.industries.filter((item) => !industrySlugs.has(item.slug));

  return {
    home: { ...DEFAULT_HOME_PAGE },
    heroSlides: DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
    industries: [...industrySeed.industries, ...categoryIndustries],
    products: [...industrySeed.products, ...categoryProducts],
  };
}
