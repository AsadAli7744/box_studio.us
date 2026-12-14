'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Testimonials from '../components/Testimonials';
// import BoxByStyle from '../components/BoxByStyle';
import HomeBlogs from '../components/HomeBlogs';
import HomeFaq from '../components/HomeFaq';
import HomeFeatures from '../components/HomeFeatures';
import HomeShowcase from '../components/HomeShowcase';
import HowItWorksAdvanced from '../components/HowItWorksAdvanced';
import SlidingPackColumns from '../components/SlidingPackColumns';
import CtaArrow from '../components/CtaArrow';
import TrustedByBar from '../components/TrustedByBar';
import { useCatalog } from '../context/CatalogContext';
import { listedIndustries } from '../data/industries';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './HcpHomePage.module.css';

const WHATSAPP_NUMBER = '12254835392';
const HERO_OG = '/images/cat-cosmetic-lineup.jpg';

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 2v.2l8 5 8-5V7H4Zm0 2.55V17h16V9.55l-7.47 4.67a1 1 0 0 1-1.06 0L4 9.55Z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2 .01 7Z" />
    </svg>
  );
}

function TextTag({ tag = 'p', children, className, id, fontSize }) {
  const allowed = tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p';
  const Tag = allowed ? tag : 'p';
  return (
    <Tag
      id={id}
      className={className}
      style={{ fontSize: fontSize ? `${fontSize}px` : undefined }}
    >
      {children}
    </Tag>
  );
}

function Hero({ hero }) {
  const headingText = (
    hero?.heading || 'Custom Packaging Design & Manufacturing for Businesses'
  ).replace(/\n+/g, ' ');
  const lead =
    hero?.copy ||
    hero?.p1 ||
    'Box Studio designs and manufactures custom packaging for businesses across industries. Our capabilities span folding cartons, rigid boxes, mailer boxes, labels, stickers, paper bags and hang tags. From structural design and material selection to printing, finishing and production, we work with you to develop packaging that meets your product specifications and business requirements.';
  const quoteHref = hero?.primaryHref || hero?.ctaHref || '/quote';
  const ctaText = hero?.primaryLabel || hero?.ctaText || 'Get a Quote';
  const heroBackground = hero?.backgroundColor || '#eef4f2';

  return (
    <section
      className={styles.heroSection}
      aria-labelledby="hcp-home-heading"
      style={{ background: heroBackground }}
    >
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <TextTag
            tag={hero?.headingTag || 'h1'}
            id="hcp-home-heading"
            fontSize={hero?.headingFontSize}
          >
            {headingText}
          </TextTag>
          <TextTag
            tag={hero?.copyTag || 'p'}
            className={styles.heroLead}
            fontSize={hero?.copyFontSize}
          >
            {lead}
          </TextTag>
        </div>

        <div className={styles.heroVisual}>
          <SlidingPackColumns slides={hero?.slides || []} />
        </div>

        <div className={styles.heroActions}>
          <Link href={quoteHref} className={styles.heroPrimaryCta}>
            <SendIcon />
            <span style={{ fontSize: hero?.primaryLabelFontSize ? `${hero.primaryLabelFontSize}px` : undefined }}>
              {ctaText}
            </span>
          </Link>
          <a href={`mailto:${site.email}`} className={styles.heroSecondaryCta}>
            <EmailIcon />
            <span>Email us</span>
          </a>
        </div>
      </div>

      <div className={styles.leftDock} aria-label="Quick contact">
        <a
          href="tel:+12254835392"
          className={`${styles.leftDockBtn} ${styles.dockPhone}`}
          aria-label={`Call ${site.phone}`}
          title={`Call ${site.phone}`}
        >
          <PhoneIcon />
        </a>
        <a
          href={`mailto:${site.email}`}
          className={`${styles.leftDockBtn} ${styles.dockEmail}`}
          aria-label={`Email ${site.email}`}
          title={`Email ${site.email}`}
        >
          <EmailIcon />
        </a>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.leftDockBtn} ${styles.dockWhatsapp}`}
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
        >
          <WhatsAppIcon />
        </a>
      </div>
    </section>
  );
}

const DEFAULT_INDUSTRY_POINTS = [
  'Custom structures',
  'Print-ready finishes',
  'Quote-led production',
];

function industryCardPoints(industry, products) {
  const related = (Array.isArray(products) ? products : [])
    .filter((product) => product?.industry === industry.slug)
    .map((product) => String(product?.name || '').trim())
    .filter(Boolean)
    .slice(0, 3);
  if (related.length) return related;

  const fromIntro = String(industry?.intro || '')
    .split(/[.;]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 18 && part.length < 56)
    .slice(0, 3);
  if (fromIntro.length >= 2) return fromIntro;

  return DEFAULT_INDUSTRY_POINTS;
}

const INDUSTRY_PREVIEW_DESKTOP = 9;
const INDUSTRY_PREVIEW_MOBILE = 6;

function IndustryPairs({ industries, products, section }) {
  const [expanded, setExpanded] = useState(false);
  const [previewCount, setPreviewCount] = useState(INDUSTRY_PREVIEW_DESKTOP);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const sync = () => {
      setPreviewCount(media.matches ? INDUSTRY_PREVIEW_MOBILE : INDUSTRY_PREVIEW_DESKTOP);
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const list = Array.isArray(industries) ? industries : [];
  const hasMore = list.length > previewCount;
  const visible = expanded || !hasMore ? list : list.slice(0, previewCount);

  return (
    <section
      className={styles.industryPairsSection}
      aria-labelledby="industry-pairs-heading"
    >
      <div className={styles.industryPairsInner}>
        <header className={styles.industryPairsHeader}>
          <TextTag
            tag={section?.eyebrowTag || 'p'}
            className={styles.industryPairsEyebrow}
            fontSize={section?.eyebrowFontSize}
          >
            {section?.eyebrow || 'Shop by industry'}
          </TextTag>
          <TextTag
            tag={section?.headingTag || 'h2'}
            id="industry-pairs-heading"
            fontSize={section?.headingFontSize}
          >
            {section?.heading || 'Browse packaging by industry'}
          </TextTag>
          <TextTag
            tag={section?.leadTag || 'p'}
            className={styles.industryPairsLead}
            fontSize={section?.leadFontSize}
          >
            {section?.lead ||
              'Pick an industry to explore structures, finishes, and quote-ready options.'}
          </TextTag>
        </header>

        <ul className={styles.industryPairs}>
          {visible.map((item) => {
            const points = industryCardPoints(item, products);
            return (
              <li key={item.slug} className={styles.industryPairCard}>
                <Link href={item.href} className={styles.industryPairLink}>
                  <div className={styles.industryPairMedia}>
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className={styles.industryPairBody}>
                    <h3>{item.name || item.title}</h3>
                    <ul className={styles.industryPairPoints}>
                      {points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <span className={styles.industryPairAction}>
                      Explore
                      <CtaArrow className={styles.industryPairActionArrow} />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {hasMore && !expanded ? (
          <div className={styles.industryPairsMore}>
            <button
              type="button"
              className={styles.industryPairsMoreBtn}
              onClick={() => setExpanded(true)}
            >
              See all industries
              <CtaArrow className={styles.industryPairActionArrow} />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default function HcpHomePage() {
  const { industries: industryDefs, products, home } = useCatalog();
  const industries = listedIndustries(industryDefs);
  const homeData = home || {};
  const seo = homeData.seo || {};
  const hero = homeData.hero || {};

  usePageMeta({
    title: seo.metaTitle || 'Custom Packaging Boxes | Printed Cosmetic & Brand Packaging | Box Studio',
    description:
      seo.metaDescription ||
      'Design and order custom printed packaging boxes for cosmetics, skincare, makeup, fragrance, food, and retail brands. Sized to your product — request a quote (MOQ 1,000 pcs).',
    path: '/',
    image: absoluteUrl(HERO_OG),
    keywords: [
      'custom packaging boxes',
      'custom printed boxes',
      'cosmetic packaging boxes',
      'skincare packaging',
      'makeup boxes',
      'perfume boxes',
      'Box Studio',
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      url: site.url,
      description: seo.metaDescription || site.summary || site.description,
    },
  });

  return (
    <div className={styles.home}>
      <Hero hero={hero} />
      <TrustedByBar />
      <IndustryPairs
        industries={industries}
        products={products}
        section={homeData.industriesSection}
      />
      <HomeShowcase config={homeData.showcaseSection} />
      <HomeFeatures config={homeData.featuresSection} />
      {/* <BoxByStyle /> */}
      <HowItWorksAdvanced config={homeData.howItWorksSection} />
      <Testimonials
        heading={homeData.testimonialsSection?.heading || 'What our customers say'}
        headingTag={homeData.testimonialsSection?.headingTag || 'h2'}
        headingFontSize={homeData.testimonialsSection?.headingFontSize}
        items={
          Array.isArray(homeData.testimonialsSection?.items) && homeData.testimonialsSection.items.length
            ? homeData.testimonialsSection.items
            : undefined
        }
      />
      <HomeBlogs />
      <HomeFaq faqs={homeData.faqs} />
    </div>
  );
}
