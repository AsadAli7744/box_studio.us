import { notFound } from 'next/navigation';
import { getIndustryGroup, getIndustryPathSlugs } from '../../src/data/industries';
import { getPublicCatalog } from '../../src/server/publicCatalog';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';
import EntryPage from './entry';

export async function generateStaticParams() {
  const catalog = await getPublicCatalog();
  return [
    ...catalog.categories.map((item) => ({ slug: item.slug })),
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
      title: product.metaTitle || `${product.name} | Custom Packaging | Box Studio`,
      description: product.meta || product.short || product.description,
      path: `/${product.slug}`,
      image: product.images?.[0]?.src,
    });
  }

  const category = catalog.categories.find((item) => item.slug === slug);
  if (category) {
    return buildPageMetadata({
      title: category.metaTitle || `${category.name} | Custom Packaging | Box Studio`,
      description: category.metaDescription || category.intro || category.short || category.name,
      path: `/${category.slug}`,
      image: category.image,
    });
  }

  const industry = getIndustryGroup(slug, catalog.categories, catalog.industries);
  if (industry) {
    return buildPageMetadata({
      title: industry.metaTitle || `${industry.title} | Box Studio`,
      description:
        industry.metaDescription ||
        industry.intro ||
        `Explore custom ${industry.name.toLowerCase()} packaging from Box Studio. Review structures, finishes, and request a production quote.`,
      path: `/${industry.pathSlug}`,
      image: industry.image,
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
  const known =
    catalog.products.some((item) => item.slug === slug) ||
    catalog.categories.some((item) => item.slug === slug) ||
    Boolean(getIndustryGroup(slug, catalog.categories, catalog.industries));
  if (!known) notFound();
  return <EntryPage />;
}
