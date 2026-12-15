'use client';

import Link from 'next/link';
import CtaArrow from '../components/CtaArrow';
import { BOX_STYLES, SHOP_BY_STYLE_GROUPS } from '../data/boxStyles';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './BoxByStylePage.module.css';

const HERO_IMAGE = '/images/category-rigid-boxes.jpg';
const OG_IMAGE = BOX_STYLES[0]?.image || HERO_IMAGE;

export default function BoxByStylePage() {
  usePageMeta({
    title: 'Shop By Style | Custom Box Structures & Cartons | Box Studio',
    description:
      'Browse custom packaging by structure — rigid boxes, folding cartons, corrugated mailers, trays, and specialty shapes. Pick a style, then request a production quote.',
    path: '/box-by-style',
    image: absoluteUrl(OG_IMAGE),
    keywords: [
      'box styles',
      'folding cartons',
      'rigid boxes',
      'corrugated packaging',
      'custom carton structures',
    ],
  });

  return (
    <div className={styles.page}>
      <section
        className={`catalog-industry-hero ${styles.pageHero}`}
        aria-labelledby="style-hero-heading"
        style={{ backgroundColor: '#f2efed' }}
      >
        <div className="catalog-industry-hero-copy">
          <p className="catalog-industry-hero-kicker">Structures</p>
          <h1 id="style-hero-heading">Shop By Style</h1>
          <p>
            Browse physical constructions by shape, opening method, and closure — rigid boxes, folding
            cartons, corrugated mailers, and specialty formats. Pick a style, then request a quote with
            your size, artwork, and quantity.
          </p>
          <Link href="/quote" className="catalog-industry-hero-link">
            Start a project
            <CtaArrow />
          </Link>
        </div>
        <div className="catalog-industry-hero-media">
          <img
            src={HERO_IMAGE}
            alt="Custom rigid and folding carton packaging structures"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>

      <div className={styles.body}>
        {SHOP_BY_STYLE_GROUPS.map((group) => {
          const items = BOX_STYLES.filter((style) => style.groupId === group.id);
          if (!items.length) return null;
          return (
            <section key={group.id} className={styles.group} aria-labelledby={`style-group-${group.id}`}>
              <div className={styles.groupHead}>
                <h2 id={`style-group-${group.id}`}>{group.label}</h2>
                <p>{group.intro}</p>
              </div>
              <ul className={styles.grid}>
                {items.map(({ slug, href, title, code, image, definition }) => (
                  <li key={slug} id={slug} className={styles.card}>
                    <div className={styles.cardTop}>
                      <span className={styles.brand}>{site.name}</span>
                      <span className={styles.badge}>In Stock</span>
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
          );
        })}
      </div>
    </div>
  );
}
