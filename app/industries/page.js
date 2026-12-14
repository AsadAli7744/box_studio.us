import IndustriesPage from '../../src/views/IndustriesPage';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Shop By Industry | Custom Packaging Boxes by Market | Box Studio',
  description:
    'Shop custom packaging by industry — cosmetics & skincare, makeup, hair care, fragrance, foodservice, bakery, chocolate, healthcare, and more. Open a path and request a quote.',
  path: '/industries',
  image: absoluteSeoUrl('/images/Premium products in six elegant arches.png'),
  keywords: [
    'shop by industry packaging',
    'custom packaging by industry',
    'cosmetic packaging',
    'food packaging boxes',
    'healthcare packaging boxes',
  ],
});

export default function Page() {
  return <IndustriesPage />;
}
