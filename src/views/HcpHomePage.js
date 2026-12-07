'use client';

import Link from 'next/link';
import Testimonials from '../components/Testimonials';
import BoxByStyle from '../components/BoxByStyle';
import HomeBlogs from '../components/HomeBlogs';
import HomeFaq from '../components/HomeFaq';
import HomeFeatures from '../components/HomeFeatures';
import HowItWorksAdvanced from '../components/HowItWorksAdvanced';
import TrustedByBar from '../components/TrustedByBar';
import { useCatalog } from '../context/CatalogContext';
import { buildIndustryGroups } from '../data/industries';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './HcpHomePage.module.css';

const DEFAULT_HERO_DESKTOP = '/images/home hero/desktop.webp';
const DEFAULT_HERO_MOBILE = '/images/home hero/mobile.webp';
const WHATSAPP_NUMBER = '12254835392';

function Arrow() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 15 15 3M7 3h8v8" />
    </svg>
  );
}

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

function TextLink({ href, children }) {
  return (
    <Link href={href} className={styles.textLink}>
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}

function Hero({ hero }) {
  const headingText = (hero?.heading || 'Custom Packaging Boxes').replace(/\n+/g, ' ');
  const quoteHref = hero?.primaryHref || hero?.ctaHref || '/quote';
  const desktopSrc = hero?.desktopImage || DEFAULT_HERO_DESKTOP;
  const mobileSrc = hero?.mobileImage || DEFAULT_HERO_MOBILE;
  const desktopAlt = hero?.desktopAlt || 'Premium custom printed packaging boxes — Custom Packaging Solution';
  const mobileAlt = hero?.mobileAlt || desktopAlt;

  return (
    <section className={styles.heroSection} aria-labelledby="hcp-home-heading">
      <h1 id="hcp-home-heading" className="sr-only">
        {headingText}
      </h1>

      <Link href={quoteHref} className={styles.heroDesktopLink} aria-label="Custom Packaging Solution — Get a Quote">
        <img
          src={desktopSrc}
          alt={desktopAlt}
          width={2091}
          height={752}
          className={styles.heroDesktopImg}
          loading="eager"
          fetchPriority="high"
          decoding="sync"
        />
      </Link>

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

      <div className={styles.heroMobileWrap}>
        <Link href={quoteHref} aria-label="Custom Packaging Solution — Get a Quote">
          <img
            src={mobileSrc}
            alt={mobileAlt}
            width={1106}
            height={1422}
            className={styles.heroMobileImg}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
          />
        </Link>
        <div className={styles.heroMobileCtas}>
          <Link href={quoteHref} className={styles.heroMobileBtn}>
            <SendIcon />
            <span>Get Free Quote</span>
          </Link>
          <a
            href={`mailto:${site.email}`}
            className={styles.heroMobileIconBtn}
            aria-label={`Email ${site.email}`}
          >
            <EmailIcon />
          </a>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.heroMobileIconBtn} ${styles.heroMobileWhatsapp}`}
            aria-label="Chat on WhatsApp"
          >
            <WhatsAppIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

function LatestUpdates({ industries, config }) {
  const heading = config?.heading || 'Custom Packaging Boxes by Industry';
  const lead =
    config?.lead ||
    config?.intro ||
    'Find custom printed packaging boxes for cosmetics, skincare, hair care, fragrance, healthcare, and food products. Explore folding cartons for lipsticks, serum bottles, cream jars, perfumes, and more. Choose a box style, size, and finish that fits your product and showcases your brand on the shelf.';
  const linkText = config?.linkText || 'Shop By Industry...';
  const linkHref = config?.linkHref || '/industries';
  const bannerHeadline =
    config?.bannerHeadline || config?.mobileHeadline || 'Cosmetics, Skincare, Make-up, Haircare, Fragrance, Pharma & Healthcare, and Food.';
  const bannerLinkText = config?.bannerLinkText || 'View all industries';
  const bannerLinkHref = config?.bannerLinkHref || '/industries';
  const mobileImage = config?.mobileImage || '/images/Premium products in six elegant arches.png';
  const mobileImageAlt = config?.mobileImageAlt
    || 'Cosmetics, skincare, makeup, fragrance, healthcare, and food products displayed in arches.';

  return (
    <section className={`${styles.section} ${styles.beige} ${styles.industrySection}`}>
      <div className={`${styles.sectionInner} ${styles.copyGrid} ${styles.industryIntro}`}>
        <h2>{heading}</h2>
        <div>
          <p>{lead}</p>
          <TextLink href={linkHref}>{linkText}</TextLink>
        </div>
      </div>
      <div className={styles.sectionInner}>
        <div className={styles.industryDesktop}>
          <div className={styles.updates}>
            {industries.map((item, index) => (
              <article key={item.slug} className={styles.updateCard}>
                <Link href={item.href}>
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading={index < 2 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    decoding="async"
                  />
                  <h3>{item.title}</h3>
                </Link>
              </article>
            ))}
          </div>
        </div>
        <div className={styles.industryMobile}>
          <p>
            {bannerHeadline}{' '}
            <Link href={bannerLinkHref} className={styles.industryInlineLink}>
              {bannerLinkText}
            </Link>
          </p>
          <Link href={bannerLinkHref} aria-label="View all packaging industries">
            <img
              src={mobileImage}
              alt={mobileImageAlt}
              loading="lazy"
              decoding="async"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

function IndustryPairs({ industries }) {
  return (
    <section
      className={`${styles.section} ${styles.industryPairsSection}`}
      aria-labelledby="industry-pairs-heading"
    >
      <div className={styles.sectionInner}>
        <header className={styles.industryPairsHeader}>
          <p className={styles.industryPairsEyebrow}>Shop by industry</p>
          <h2 id="industry-pairs-heading">Browse packaging by category</h2>
        </header>

        <div className={styles.industryPairs}>
          {industries.map((item) => (
            <article key={item.slug} className={styles.updateCard}>
              <Link href={item.href}>
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                />
                <h3>{item.title}</h3>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HcpHomePage() {
  const { categories, home } = useCatalog();
  const industries = buildIndustryGroups(categories);
  const homeData = home || {};
  const seo = homeData.seo || {};
  const hero = homeData.hero || {};
  const industriesSection = homeData.industriesSection || {};
  const heroDesktop = hero.desktopImage || DEFAULT_HERO_DESKTOP;

  usePageMeta({
    title: seo.metaTitle || 'Custom Cosmetic Packaging & Printed Boxes | Box Studio',
    description:
      seo.metaDescription ||
      'Get custom printed cosmetic boxes for makeup, skincare, and fragrance. Choose your carton size, foil stamping, and embossing. Request a quote from Box Studio.',
    path: '/',
    image: absoluteUrl(heroDesktop),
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
      <HomeFeatures />
      <BoxByStyle />
      <LatestUpdates industries={industries} config={industriesSection} />
      <IndustryPairs industries={industries} />
      <HowItWorksAdvanced />
      <Testimonials />
      <HomeBlogs />
      <HomeFaq faqs={homeData.faqs} />
    </div>
  );
}
