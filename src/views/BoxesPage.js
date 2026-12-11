'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Accordion from '../components/Accordion';
import CtaArrow from '../components/CtaArrow';
import HomeFaq from '../components/HomeFaq';
import ProductCard from '../components/ProductCard';
import { getIndustryDescription, getIndustryDetailFaqs, getIndustryGroup } from '../data/industries';
import { absoluteUrl } from '../data/site';
import { useCatalog } from '../context/CatalogContext';
import { usePageMeta } from '../hooks/usePageMeta';

const PRODUCT_BATCH_SIZE = 12;

const INDUSTRY_DESCRIPTION_DUMMY_PARAS = [
  'Dummy paragraph one. This is placeholder industry copy so we can check how the description block looks with longer content and a capped scroll area.',
  'Dummy paragraph two. Packaging notes, structure options, finish ideas, and production cues would normally sit here for this industry path.',
  'Dummy paragraph three. Keep scanning to confirm the thin scrollbar appears once the visible height hits about three paragraphs.',
  'Dummy paragraph four. More rough placeholder text about cartons, sleeves, trays, kits, board choices, and print finishes for UI review only.',
  'Dummy paragraph five. Another temporary block so the scroll region has enough content to move through without growing the section height.',
  'Dummy paragraph six. Still dummy. Quote flow, proofing, MOQ, and shipping details would replace this once real copy is ready.',
  'Dummy paragraph seven. Final placeholder line for scrollbar testing on industry description sections before real SEO text lands.',
];

export default function BoxesPage({
  categorySlug,
  initialQuery = '',
  initialIndustry = '',
}) {
  const loadMoreRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(PRODUCT_BATCH_SIZE);
  const { categories, products, industries: industryDefs, getCategory } = useCatalog();
  const query = String(initialQuery || '').trim();
  const needle = query.toLowerCase();
  const industrySlug = String(initialIndustry || '').trim().toLowerCase();
  const industry = categorySlug ? null : getIndustryGroup(industrySlug, categories, industryDefs);
  const category = categorySlug ? getCategory(categorySlug) : null;
  const pool = category
    ? products.filter(
        (item) =>
          item.category === category.slug ||
          (Array.isArray(item.categories) && item.categories.includes(category.slug))
      )
    : industry
      ? products.filter((item) => {
          const productCategories = Array.isArray(item.categories) && item.categories.length
            ? item.categories
            : [item.category];
          return productCategories.some((slug) => industry.categorySlugs.includes(slug));
        })
      : products;
  const results = needle
    ? pool.filter((item) => [item.name, item.categoryLabel].join(' ').toLowerCase().includes(needle))
    : pool;
  const path = category
    ? `/${category.slug}`
    : industry
      ? `/${industry.pathSlug || industry.slug}`
      : '/industries';
  const title = category
    ? (category.heading || category.name)
    : industry
      ? (industry.title || `${industry.name} Packaging`)
      : 'Shop By Industry';
  const progressivelyLoad = !categorySlug;
  const visibleResults = progressivelyLoad ? results.slice(0, visibleCount) : results;
  const hasMore = progressivelyLoad && visibleCount < results.length;
  const industryFaqs = industry ? getIndustryDetailFaqs(industry) : [];
  const industryDescription = industry ? getIndustryDescription(industry) : null;
  const industryIntro = industry
    ? (industry.intro || `Browse custom ${industry.name.toLowerCase()} packaging from Box Studio. Review structures and finishes, then request a production quote. Minimum order quantity (MOQ) is 1,000 pcs.`)
    : '';
  const industryImage = industry?.image || '/images/Premium products in six elegant arches.png';
  const industryAlt = industry?.alt || `${title} from Box Studio`;
  const industryHeroBg = industry?.heroBg || '#f2efed';

  useEffect(() => {
    setVisibleCount(PRODUCT_BATCH_SIZE);
  }, [categorySlug, industrySlug, needle]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasMore) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((count) => Math.min(count + PRODUCT_BATCH_SIZE, results.length));
        }
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, results.length]);

  const metaTitle = category
    ? (category.metaTitle || `${title} | Box Studio`)
    : industry
      ? (industry.metaTitle || `${title} | Box Studio`)
      : 'Custom Product Boxes | Custom Packaging Catalog | Box Studio';
  const metaDescription = category
    ? (category.metaDescription || category.intro)
    : industry
      ? `Explore custom ${industry.name.toLowerCase()} packaging from Box Studio. Review structures, finishes, and request a production quote.`
      : 'Browse custom product boxes and printed packaging by category. Open a box to review structure details and request a production quote.';

  const faqSource = category?.faqs?.length ? category.faqs : industryFaqs;
  const faqEntities = faqSource
    .filter((item) => item?.q && item?.a)
    .map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    }));

  usePageMeta({
    title: metaTitle,
    description: metaDescription,
    path,
    image: absoluteUrl(category ? category.image : industryImage),
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: title,
          url: absoluteUrl(path),
          description: metaDescription,
        },
        ...(faqEntities.length
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: faqEntities,
              },
            ]
          : []),
      ],
    },
  });

  return (
    <div className={`catalog-page${industry ? ' catalog-page-industry' : ''}`}>
      {industry ? (
        <section
          className="catalog-industry-hero"
          aria-labelledby="industry-hero-heading"
          style={{ backgroundColor: industryHeroBg }}
        >
          <div className="catalog-industry-hero-copy">
            <p className="catalog-industry-hero-kicker">Industry</p>
            <h1 id="industry-hero-heading">{title}</h1>
            <p>{query ? `Boxes matching “${query}”.` : industryIntro}</p>
            <Link href="/quote" className="catalog-industry-hero-link">
              Start a project
              <CtaArrow />
            </Link>
          </div>
          <div className="catalog-industry-hero-media">
            <img
              src={industryImage}
              alt={industryAlt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </section>
      ) : (
        <header className="page-intro">
          <p className="eyebrow">{category ? (category.eyebrow || 'Category') : 'Catalog'}</p>
          <h1>{title}</h1>
          <p>
            {query
              ? `Boxes matching “${query}”.`
              : category
                ? `${category.intro} ${category.moq ? (category.moq.toLowerCase().startsWith('minimum') ? category.moq : `Minimum order quantity (MOQ) is ${category.moq}.`) : 'Minimum order quantity (MOQ) is 1,000 pcs.'}`
                : 'Each box is named for the product it holds. The photo shows that product in the box. Minimum order quantity (MOQ) is 1,000 pcs.'}
          </p>
        </header>
      )}
      <div className="shop-layout">
        <div>
          <p className="result-count" aria-live="polite">
            {results.length} {results.length === 1 ? 'box' : 'boxes'}
          </p>
          {results.length ? (
            <>
              <div className="product-grid shop-grid">
                {visibleResults.map((product) => (
                  <ProductCard key={product.slug} product={product} unoptimizedImage />
                ))}
              </div>
              {hasMore ? (
                <div
                  ref={loadMoreRef}
                  className="catalog-load-more"
                  role="status"
                  aria-label="Loading more custom boxes"
                />
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <h2>No boxes match</h2>
              <p>Try the product name, or open all custom boxes.</p>
              <Link href="/industries" className="btn btn-dark">Browse industries</Link>
            </div>
          )}
        </div>
      </div>
      {category?.faqs?.length ? (
        <section className="faq-section category-faqs">
          <h2>Questions about {category.name}</h2>
          <Accordion items={category.faqs} />
        </section>
      ) : null}
      {industry && industryDescription ? (
        <section
          className="catalog-industry-description"
          aria-labelledby="industry-description-heading"
        >
          <div className="catalog-industry-description-inner">
            <h2 id="industry-description-heading">{industryDescription.heading}</h2>
            <div className="catalog-industry-description-scroll">
              <div className="catalog-industry-description-copy">
                {(industryDescription.paragraphs?.length
                  ? industryDescription.paragraphs
                  : INDUSTRY_DESCRIPTION_DUMMY_PARAS
                ).map((paragraph, index) => (
                  <p key={`industry-desc-${index}`}>{paragraph}</p>
                ))}
              </div>
            </div>
            <Link href="/quote" className="catalog-industry-description-link">
              Get a quote
              <CtaArrow />
            </Link>
          </div>
        </section>
      ) : null}
      {industry && industryFaqs.length ? <HomeFaq faqs={industryFaqs} /> : null}
    </div>
  );
}
