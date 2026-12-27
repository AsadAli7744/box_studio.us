'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import HomeFaq from '../components/HomeFaq';
import { useCatalog } from '../context/CatalogContext';
import { listedIndustries, INDUSTRY_PAGE_FAQS } from '../data/industries';
import { DEFAULT_INDUSTRIES_PAGE } from '../data/catalogContent';
import { getPageContent } from '../data/pageContent';
import { getPageMeta } from '../data/pageMetas';
import PageContentBlocks from '../components/PageContentBlocks';
import { absoluteUrl } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import CtaArrow from '../components/CtaArrow';
import styles from './IndustriesPage.module.css';

const closingImages = [
  '/images/industries/closing/reale-minis-gift-set.jpg',
  '/images/industries/closing/collagen-beauty-gift-set.jpg',
  '/images/industries/closing/pastel-creams-folding-cartons.jpg',
];

function TextLink({ href, children }) {
  return (
    <Link href={href} className={styles.textLink}>
      <span>{children}</span>
      <CtaArrow />
    </Link>
  );
}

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

function FadeImages({ images, alt }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div className={styles.featureImage}>
      {images.map((src, index) => (
        <img
          key={src}
          src={src}
          alt={index === 0 ? alt : ''}
          aria-hidden={index === 0 ? undefined : true}
          className={index === active ? styles.isActive : ''}
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ))}
    </div>
  );
}

export default function IndustriesPage() {
  const { industries: industryDefs, home } = useCatalog();
  const industries = listedIndustries(industryDefs);
  const industriesPage = home?.industriesPage || {};
  const pageContent = getPageContent('/industries');

  const pageMeta = getPageMeta('/industries') || {};

  usePageMeta({
    title: pageMeta.metaTitle || 'Custom Boxes for All Industries We Serve | Box Studio',
    description:
      pageMeta.metaDescription ||
      'Custom boxes for industries we serve: beauty, food, bakery, health, apparel and jewelry. Wholesale packaging with logo printing. Get a free quote today.',
    path: '/industries',
    image: absoluteUrl(industriesPage.image || '/images/premium-products-in-six-elegant-arches.png'),
  });

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="industries-hero-heading">
        <div className={styles.heroCopy}>
          <TextTag
            tag={industriesPage.kickerTag || 'p'}
            className={styles.heroKicker}
            fontSize={industriesPage.kickerFontSize}
          >
            {industriesPage.kicker || 'Box Studio'}
          </TextTag>
          <TextTag
            tag={industriesPage.headingTag || 'h1'}
            id="industries-hero-heading"
            className={styles.heroHeading}
            fontSize={industriesPage.headingFontSize}
          >
            {pageContent?.h1 || industriesPage.heading || 'Shop By Industry'}
          </TextTag>
          <TextTag
            tag={industriesPage.copyTag || 'p'}
            className={styles.heroLead}
            fontSize={industriesPage.copyFontSize}
          >
            {(pageContent?.intro || []).join(' ') ||
              industriesPage.copy ||
              'Packaging shaped around the product it holds. Browse by industry, then open the formats that fit your brand and production needs.'}
          </TextTag>
          <TextLink href={industriesPage.ctaHref || '/quote'}>
            <span style={industriesPage.ctaLabelFontSize ? { fontSize: `${industriesPage.ctaLabelFontSize}px` } : undefined}>
              {industriesPage.ctaLabel || 'Start a project'}
            </span>
          </TextLink>
        </div>
        <div className={styles.heroMedia}>
          <img
            src={industriesPage.image || '/images/premium-products-in-six-elegant-arches.png'}
            alt={industriesPage.imageAlt || 'Custom packaging across cosmetics, skincare, fragrance, healthcare and food.'}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>

      <section className={`${styles.section} ${styles.beige}`}>
        <div className={styles.sectionInner}>
          <div className={styles.grid}>
            {industries.map((industry) => (
              <article key={industry.slug} className={styles.card}>
                <Link href={industry.href} className={styles.cardLink}>
                  <div
                    className={styles.cardMedia}
                    style={industry.heroBg ? { backgroundColor: industry.heroBg } : undefined}
                  >
                    <img src={industry.image} alt={industry.alt} loading="lazy" decoding="async" />
                    <span className={styles.cardAction}>
                      Explore
                      <CtaArrow className={styles.cardActionArrow} />
                    </span>
                  </div>
                  <div className={styles.cardBody}>
                    <TextTag
                      tag={industry.titleTag || 'h3'}
                      className={styles.cardTitle}
                      fontSize={industry.titleFontSize}
                    >
                      {industry.title}
                    </TextTag>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      {pageContent?.sections?.length ? (
        <section className={`${styles.section} ${styles.copySection}`} aria-label="Industry packaging overview">
          <div className={`${styles.sectionInner} ${styles.copyInner}`}>
            <PageContentBlocks sections={pageContent.sections} />
          </div>
        </section>
      ) : null}
      <div className={styles.featureWrap}>
        <FadeImages
          images={closingImages}
          alt="Custom gift-set and folding carton packaging for beauty and skincare brands."
        />
      </div>
      <HomeFaq
        faqs={
          pageContent?.faqs?.length
            ? pageContent.faqs
            : (industriesPage.faqs?.length ? industriesPage.faqs : null) || INDUSTRY_PAGE_FAQS || DEFAULT_INDUSTRIES_PAGE.faqs
        }
        heading={pageContent?.faqHeading || undefined}
      />
    </div>
  );
}
