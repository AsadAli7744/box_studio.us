'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CtaArrow from '../components/CtaArrow';
import HomeFaq from '../components/HomeFaq';
import ProductCard from '../components/ProductCard';
import { getIndustryDescription, getIndustryDetailFaqs, getIndustryGroup } from '../data/industries';
import { absoluteUrl } from '../data/site';
import { useCatalog } from '../context/CatalogContext';
import { usePageMeta } from '../hooks/usePageMeta';

const PRODUCT_BATCH_SIZE = 12;

function TextTag({ tag = 'p', children, className, id, fontSize }) {
  const allowed = tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p';
  const Tag = allowed ? tag : 'p';
  return (
    <Tag
      id={id}
      className={className}
      style={fontSize ? { fontSize: `${fontSize}px` } : undefined}
    >
      {children}
    </Tag>
  );
}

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
  initialQuery = '',
  initialIndustry = '',
}) {
  const loadMoreRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(PRODUCT_BATCH_SIZE);
  const { products, industries: industryDefs } = useCatalog();
  const query = String(initialQuery || '').trim();
  const needle = query.toLowerCase();
  const industrySlug = String(initialIndustry || '').trim().toLowerCase();
  const industry = getIndustryGroup(industrySlug, industryDefs);
  const pool = industry
    ? products.filter((item) => item.industry === industry.slug)
    : products;
  const results = needle
    ? pool.filter((item) => [item.name, item.industryLabel].join(' ').toLowerCase().includes(needle))
    : pool;
  const path = industry
    ? `/${industry.pathSlug || industry.slug}`
    : '/industries';
  const title = industry
    ? (industry.title || `${industry.name} Packaging`)
    : 'Shop By Industry';
  const progressivelyLoad = true;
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
  }, [industrySlug, needle]);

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

  const metaTitle = industry
    ? (industry.metaTitle || `${title} | Box Studio`)
    : 'Custom Product Boxes | Custom Packaging Catalog | Box Studio';
  const metaDescription = industry
    ? (industry.metaDescription || `Explore custom ${industry.name.toLowerCase()} packaging from Box Studio. Review structures, finishes, and request a production quote.`)
    : 'Browse custom product boxes and printed packaging by industry. Open a box to review structure details and request a production quote.';

  const faqEntities = industryFaqs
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
    image: absoluteUrl(industryImage),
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
            <TextTag
              tag={industry?.titleTag || 'h1'}
              id="industry-hero-heading"
              fontSize={industry?.titleFontSize}
            >
              {title}
            </TextTag>
            {query ? (
              <p>{`Boxes matching “${query}”.`}</p>
            ) : (
              <TextTag
                tag={industry?.introTag || 'p'}
                fontSize={industry?.introFontSize}
              >
                {industryIntro}
              </TextTag>
            )}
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
          <p className="eyebrow">Catalog</p>
          <h1>{title}</h1>
          <p>
            {query
              ? `Boxes matching “${query}”.`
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
      {industry && industryDescription ? (
        <section
          className="catalog-industry-description"
          aria-labelledby="industry-description-heading"
        >
          <div className="catalog-industry-description-inner">
            <TextTag
              tag={industryDescription.headingTag || industry?.descriptionHeadingTag || 'h2'}
              id="industry-description-heading"
              fontSize={industryDescription.headingFontSize || industry?.descriptionHeadingFontSize}
            >
              {industryDescription.heading}
            </TextTag>
            <div className="catalog-industry-description-scroll">
              <div className="catalog-industry-description-copy">
                {(industryDescription.paragraphs?.length
                  ? industryDescription.paragraphs
                  : INDUSTRY_DESCRIPTION_DUMMY_PARAS.map((text) => ({ text, tag: 'p', fontSize: '' }))
                ).map((paragraph, index) => {
                  const text = typeof paragraph === 'string' ? paragraph : paragraph?.text;
                  const tag = typeof paragraph === 'string' ? 'p' : (paragraph?.tag || 'p');
                  const fontSize = typeof paragraph === 'string' ? '' : paragraph?.fontSize;
                  return (
                    <TextTag key={`industry-desc-${index}`} tag={tag} fontSize={fontSize}>
                      {text}
                    </TextTag>
                  );
                })}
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
