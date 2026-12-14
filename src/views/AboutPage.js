'use client';

import Link from 'next/link';
import { useCatalog } from '../context/CatalogContext';
import { DEFAULT_ABOUT_PAGE } from '../data/catalogContent';
import { absoluteUrl, configuredContact, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './AboutPage.module.css';

const contact = configuredContact();

function Arrow() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 15 15 3M7 3h8v8" />
    </svg>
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

export default function AboutPage() {
  const { about: aboutFromCatalog } = useCatalog();
  const about = aboutFromCatalog || DEFAULT_ABOUT_PAGE;
  const hero = about.hero || DEFAULT_ABOUT_PAGE.hero;
  const stats = Array.isArray(about.stats) && about.stats.length
    ? about.stats
    : DEFAULT_ABOUT_PAGE.stats;
  const contactSection = about.contactSection || DEFAULT_ABOUT_PAGE.contactSection;
  const features = Array.isArray(about.features) && about.features.length
    ? about.features
    : DEFAULT_ABOUT_PAGE.features;
  const seo = about.seo || DEFAULT_ABOUT_PAGE.seo;

  usePageMeta({
    title: seo.metaTitle || 'About Box Studio | Custom Printed Packaging Manufacturer',
    description:
      seo.metaDescription
      || 'Box Studio designs and manufactures custom printed packaging for cosmetics, skincare, fragrance, food, healthcare, and retail brands — quote-led production for U.S. customers.',
    path: '/about',
    image: (() => {
      const src = hero.image || '/images/about/beauty-collection.webp';
      return /^https?:\/\//i.test(src) ? src : absoluteUrl(src);
    })(),
    keywords: [
      'about Box Studio',
      'custom packaging manufacturer',
      'printed packaging company',
      'cosmetic box manufacturer',
    ],
  });

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="about-heading">
        <div className={styles.heroCopy}>
          <div className={styles.heroBackdrop} aria-hidden="true">
            <img
              src={hero.backdropImage || hero.image}
              alt=""
              loading="eager"
              decoding="async"
            />
          </div>
          <div className={styles.heroCard}>
            <TextTag
              id="about-heading"
              tag={hero.headingTag || 'h1'}
              fontSize={hero.headingFontSize}
            >
              {hero.heading}
            </TextTag>
            <TextTag tag={hero.subheadingTag || 'h2'} fontSize={hero.subheadingFontSize}>
              {hero.subheading}
            </TextTag>
            <TextTag tag={hero.p1Tag || 'p'} fontSize={hero.p1FontSize}>
              {hero.p1}
            </TextTag>
            <TextTag tag={hero.p2Tag || 'p'} fontSize={hero.p2FontSize}>
              {hero.p2}
            </TextTag>
          </div>
        </div>
        <div className={styles.heroMedia}>
          <img
            src={hero.image}
            alt={hero.imageAlt || ''}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>

      <section className={styles.stats} aria-label="Box Studio at a glance">
        {stats.map((item) => (
          <div key={`${item.value}-${item.label}`} className={styles.stat}>
            <strong style={item.valueFontSize ? { fontSize: `${item.valueFontSize}px` } : undefined}>
              {item.value}
            </strong>
            <span style={item.labelFontSize ? { fontSize: `${item.labelFontSize}px` } : undefined}>
              {item.label}
            </span>
          </div>
        ))}
      </section>

      <section className={styles.proof} aria-labelledby="about-contact-heading">
        <div className={styles.proofInner}>
          <TextTag
            id="about-contact-heading"
            tag={contactSection.headingTag || 'h2'}
            fontSize={contactSection.headingFontSize}
          >
            {contactSection.heading}
          </TextTag>
          <TextTag tag={contactSection.introTag || 'p'} fontSize={contactSection.introFontSize}>
            {contactSection.intro}
          </TextTag>
          <dl className={styles.proofList}>
            {contact.address ? (
              <div>
                <dt>Primary location</dt>
                <dd>{site.productionLocation}</dd>
              </div>
            ) : null}
            {site.usPresence ? (
              <div>
                <dt>US presence</dt>
                <dd>{site.usPresence}</dd>
              </div>
            ) : null}
            {contact.email ? (
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </dd>
              </div>
            ) : null}
            {contact.phone ? (
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a>
                </dd>
              </div>
            ) : null}
          </dl>
          <TextTag tag={contactSection.followTextTag || 'p'} fontSize={contactSection.followTextFontSize}>
            {contactSection.followText}{' '}
            <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            ,{' '}
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            , and{' '}
            <a href={site.social.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
            .
          </TextTag>
        </div>
      </section>

      <div className={styles.featuresWrap}>
        {features.map((feature) => (
          <section key={feature.id} className={styles.feature}>
            <div className={styles.featureCopy}>
              <TextTag tag={feature.headingTag || 'h2'} fontSize={feature.headingFontSize}>
                {feature.heading}
              </TextTag>
              <TextTag tag={feature.copyTag || 'p'} fontSize={feature.copyFontSize}>
                {feature.copy}
              </TextTag>
              {feature.linkText ? (
                <TextLink href={feature.linkHref || '/industries'}>{feature.linkText}</TextLink>
              ) : null}
            </div>
            <div className={styles.featureMedia}>
              <img
                src={feature.image}
                alt={feature.imageAlt || ''}
                loading="lazy"
                decoding="async"
              />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
