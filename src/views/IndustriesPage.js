'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import HomeFaq from '../components/HomeFaq';
import { useCatalog } from '../context/CatalogContext';
import { listedIndustries, INDUSTRY_PAGE_FAQS } from '../data/industries';
import { DEFAULT_INDUSTRIES_PAGE } from '../data/catalogContent';
import { absoluteUrl } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import CtaArrow from '../components/CtaArrow';
import styles from './IndustriesPage.module.css';

const closingImages = [
  '/images/industries/closing/reale-minis-gift-set.jpg',
  '/images/industries/closing/collagen-beauty-gift-set.jpg',
  '/images/industries/closing/pastel-creams-folding-cartons.jpg',
];

function Arrow() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 15 15 3M7 3h8v8" />    </svg>
  );
}

function TextLink({ href, children }) {
  return (
    <Link href={href} className={styles.textLink}>
      <span>{children}</span>
      <Arrow />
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

  usePageMeta({
    title: 'Shop By Industry | Custom Packaging | Box Studio',
    description:
      industriesPage.copy ||
      'Shop custom packaging by industry for cosmetics, skincare, fragrance, food, healthcare, jewelry, apparel, and more. Choose a path and request a production quote.',
    path: '/industries',
    image: absoluteUrl(industriesPage.image || '/images/Premium products in six elegant arches.png'),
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
            {industriesPage.heading || 'Shop By Industry'}
          </TextTag>
          <TextTag
            tag={industriesPage.copyTag || 'p'}
            className={styles.heroLead}
            fontSize={industriesPage.copyFontSize}
          >
            {industriesPage.copy ||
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
            src={industriesPage.image || '/images/Premium products in six elegant arches.png'}
            alt={industriesPage.imageAlt || 'Custom packaging across cosmetics, skincare, fragrance, healthcare and food.'}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>

      <section className={`${styles.section} ${styles.beige}`}>
        <div className={`${styles.sectionInner} ${styles.intro}`}>
          <h2>Choose your industry</h2>
          <div>
            <p>
            Find custom printed packaging for cosmetics and makeup, skincare, perfume, candles, bath and personal care, supplements, food and bakery, coffee and tea, jewelry, healthcare, apparel, electronics, pet products, toys, subscription brands, spirits, CBD, and cigars. Choose an industry path, then refine structure, finish, and quote details.
            </p>
          </div>
        </div>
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

      <section className={`${styles.section} ${styles.white}`}>
        <div className={styles.closing}>
          <h2>From idea to finished packaging</h2>
          <div>
            <p>
              Once you choose an industry path, refine the structure, materials and finishing details.
              Box Studio helps turn that brief into packaging ready for print and production.
            </p>
            <TextLink href="/quote">Get a Quote for This Box</TextLink>
          </div>
        </div>
      </section>
      <div className={styles.featureWrap}>
        <FadeImages
          images={closingImages}
          alt="Custom gift-set and folding carton packaging for beauty and skincare brands."
        />
      </div>
      <HomeFaq faqs={(industriesPage.faqs?.length ? industriesPage.faqs : null) || INDUSTRY_PAGE_FAQS || DEFAULT_INDUSTRIES_PAGE.faqs} />
    </div>
  );
}
