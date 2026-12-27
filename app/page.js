import HomePage from '../src/views/HomePage';
import { getPageMeta } from '../src/data/pageMetas';
import { absoluteSeoUrl, buildPageMetadata } from '../src/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const seo = getPageMeta('/') || {};
  return buildPageMetadata({
    title: seo.metaTitle || 'Custom Box Packaging Made for Your Brand | Box Studio',
    description:
      seo.metaDescription ||
      'Custom box packaging made to your size, print and finish. Box Studio makes custom boxes for retail, cosmetics and more in bulk. Request a quote today.',
    path: '/',
    image: absoluteSeoUrl('/images/home-hero/premium-packaging-desktop.webp'),
  });
}

export default function Page() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/images/home-hero/desktop.webp"
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/home-hero/mobile.webp"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <HomePage />
    </>
  );
}
