import Home3Page from '../../src/views/Home3Page';
import { getPublicCatalog } from '../../src/server/publicCatalog';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export async function generateMetadata() {
  const catalog = await getPublicCatalog();
  const seo = catalog?.home?.seo || {};
  return buildPageMetadata({
    title: seo.metaTitle || 'Custom Cosmetic Packaging & Printed Boxes | Box Studio',
    description:
      seo.metaDescription ||
      'Get custom printed cosmetic boxes for makeup, skincare, and fragrance. Choose your carton size, foil stamping, and embossing. Request a quote from Box Studio.',
    path: '/home-3',
    image: absoluteSeoUrl('/images/cat-cosmetic-lineup.jpg'),
  });
}

export default function Page() {
  return <Home3Page />;
}
