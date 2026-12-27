import IndustriesPage from '../../src/views/IndustriesPage';
import { getPageMeta } from '../../src/data/pageMetas';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

const seo = getPageMeta('/industries') || {};

export const metadata = buildPageMetadata({
  title: seo.metaTitle || 'Custom Boxes for All Industries We Serve | Box Studio',
  description:
    seo.metaDescription ||
    'Custom boxes for industries we serve: beauty, food, bakery, health, apparel and jewelry. Wholesale packaging with logo printing. Get a free quote today.',
  path: '/industries',
  image: absoluteSeoUrl('/images/premium-products-in-six-elegant-arches.png'),
});

export default function Page() {
  return <IndustriesPage />;
}
