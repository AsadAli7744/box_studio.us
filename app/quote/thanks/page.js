import QuoteThanksPage from '../../../src/views/QuoteThanksPage';
import { absoluteSeoUrl, buildPageMetadata } from '../../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Thank you for your quote request | Box Studio',
  description:
    'Your Box Studio quote request was received. Our team will review the details and follow up to confirm packaging, proof, and production timing.',
  path: '/quote/thanks',
  image: absoluteSeoUrl('/images/hero-smooth.png'),
  noIndex: true,
  omitCanonical: true,
  omitOgUrl: true,
});

export default function Page() {
  return <QuoteThanksPage />;
}
