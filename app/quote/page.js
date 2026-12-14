import QuotePage from '../../src/views/QuotePage';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Request a Custom Packaging Quote | MOQ 1,000 pcs | Box Studio',
  description:
    'Request a custom packaging quote. Share product type, size, material, finish, quantity (MOQ 1,000 pcs), and artwork. Box Studio confirms structure, proof, and production timing.',
  path: '/quote',
  image: absoluteSeoUrl('/images/hero-smooth.png'),
  keywords: [
    'custom packaging quote',
    'order custom boxes',
    'packaging MOQ',
    'request packaging quote',
  ],
});

export default async function Page({ searchParams }) {
  const params = await searchParams;
  return (
    <QuotePage
      initialProductSlug={typeof params?.product === 'string' ? params.product : ''}
    />
  );
}
