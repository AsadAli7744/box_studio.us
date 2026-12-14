import { DEFAULT_HERO_SLIDES, DEFAULT_HOME_PAGE } from './catalogContent';
import { buildShopCatalogSeed } from './shopByIndustry';

export function buildDefaultCatalog() {
  const seed = buildShopCatalogSeed();

  return {
    home: { ...DEFAULT_HOME_PAGE },
    heroSlides: DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
    industries: seed.industries,
    products: seed.products,
  };
}
