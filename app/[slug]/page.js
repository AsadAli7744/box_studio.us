import { notFound } from 'next/navigation';
import { getIndustryGroup, getIndustryPathSlugs } from '../../src/data/industries';
import { getPublicCatalog } from '../../src/server/publicCatalog';
import { buildPageMetadata } from '../../src/lib/seo';
import EntryPage from './entry';

/**
 * Only paths from generateStaticParams are valid.
 * Unknown slugs must 404 at the routing layer — otherwise Next can stream a soft 200
 * (x-nextjs-prerender) with the not-found UI, which Google treats as a soft 404.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const catalog = await getPublicCatalog();
  return [
    ...catalog.products.map((item) => ({ slug: item.slug })),
    ...getIndustryPathSlugs(catalog.industries).map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const catalog = await getPublicCatalog();
  const product = catalog.products.find((item) => item.slug === slug);
  if (product) {
    return buildPageMetadata({
      title: product.metaTitle || `${product.name} | Custom Printed Packaging | Box Studio`,
      description: product.meta || product.short || product.description,
      path: `/${product.slug}`,
      image: product.ogImage || product.images?.[0]?.src,
      ogType: 'product',
    });
  }

  const industry = getIndustryGroup(slug, catalog.industries);
  if (industry) {
    return buildPageMetadata({
      title: industry.metaTitle || `${industry.title} | Custom Boxes | Box Studio`,
      description:
        industry.metaDescription ||
        industry.intro ||
        `Explore custom ${industry.name.toLowerCase()} packaging from Box Studio. Review structures, finishes, and request a production quote.`,
      path: `/${industry.pathSlug}`,
      image: industry.heroImage || industry.image,
    });
  }

  return buildPageMetadata({
    title: 'Page not found | Box Studio',
    description: 'This Box Studio page is not available.',
    path: `/${slug}`,
    noIndex: true,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const catalog = await getPublicCatalog();
  const product = catalog.products.find((item) => item.slug === slug);
  const known = Boolean(product) || Boolean(getIndustryGroup(slug, catalog.industries));
  if (!known) notFound();
  return (
    <>
      {product ? <meta property="og:type" content="product" /> : null}
      <EntryPage />
    </>
  );
}
