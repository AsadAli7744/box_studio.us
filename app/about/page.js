import AboutPage from '../../src/views/AboutPage';
import { DEFAULT_ABOUT_PAGE, normalizeAboutPage } from '../../src/data/catalogContent';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';
import { getPublicCatalog } from '../../src/server/publicCatalog';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const catalog = await getPublicCatalog();
  const about = normalizeAboutPage(catalog?.about || DEFAULT_ABOUT_PAGE);
  const image = about.hero?.image || '/images/about/beauty-collection.webp';
  return buildPageMetadata({
    title: about.seo?.metaTitle || 'About Box Studio | Custom Packaging',
    description:
      about.seo?.metaDescription
      || 'Box Studio designs and manufactures custom printed packaging for cosmetics, skincare, fragrance, healthcare, food and retail brands.',
    path: '/about',
    image: /^https?:\/\//i.test(image) ? image : absoluteSeoUrl(image),
  });
}

export default function Page() {
  return <AboutPage />;
}
