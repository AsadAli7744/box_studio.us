'use client';

import Link from 'next/link';
import CtaArrow from '../components/CtaArrow';
import { BOX_MATERIALS } from '../data/shopByMaterial';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './ShopByMaterialPage.module.css';

const HERO_IMAGE = '/images/category-kraft-boxes.jpg';
const OG_IMAGE = BOX_MATERIALS[0]?.image || HERO_IMAGE;

export default function ShopByMaterialPage() {
  usePageMeta({
    title: 'Shop By Material | Paperboard, Kraft & Corrugated | Box Studio',
    description:
      'Explore packaging materials — SBS/C2S paperboard, kraft, corrugated flute, greyboard, specialty wraps, and more. Match board to your product, then request a quote.',
    path: '/shop-by-material',
    image: absoluteUrl(OG_IMAGE),
    keywords: [
      'packaging materials',
      'kraft packaging',
      'paperboard boxes',
      'corrugated boxes',
      'custom box materials',
    ],
  });

  return (
    <div className={styles.page}>
      <section
        className={`catalog-industry-hero ${styles.pageHero}`}
        aria-labelledby="material-hero-heading"
        style={{ backgroundColor: '#f5efe6' }}
      >
        <div className="catalog-industry-hero-copy">
          <p className="catalog-industry-hero-kicker">Materials</p>
          <h1 id="material-hero-heading">Shop By Material</h1>
          <p>
            Browse what the packaging is made from — board grades, kraft, corrugated, specialty papers,
            and more. Each material covers suitable structures, print quality, durability, and typical
            applications.
          </p>
          <Link href="/quote" className="catalog-industry-hero-link">
            Start a project
            <CtaArrow />
          </Link>
        </div>
        <div className="catalog-industry-hero-media">
          <img
            src={HERO_IMAGE}
            alt="Kraft and board packaging materials from Box Studio"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>

      <div className={styles.body}>
        <section className={styles.group} aria-labelledby="materials-heading">
          <div className={styles.groupHead}>
            <h2 id="materials-heading">Packaging materials</h2>
            <p>
              Each material describes suitable structures, print quality, durability, and typical
              applications.
            </p>
          </div>
          <ul className={styles.grid}>
            {BOX_MATERIALS.map(({ slug, href, title, code, image, definition }) => (
              <li key={slug} id={slug} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.brand}>{site.name}</span>
                  <span className={styles.badge}>Material</span>
                </div>

                <div className={styles.art}>
                  <img src={image} alt={title} loading="lazy" decoding="async" />
                </div>
                <p className={styles.code}>{code}</p>
                <h3>{title}</h3>
                {definition ? <p className={styles.definition}>{definition}</p> : null}

                <Link href={href} className={styles.cta}>
                  Explore more
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
