'use client';

import Link from 'next/link';
import CtaArrow from '../components/CtaArrow';
import { OTHER_PRODUCTS } from '../data/shopOthers';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './OthersPage.module.css';

const HERO_IMAGE = '/images/cat-gift-lineup.jpg';
const OG_IMAGE = OTHER_PRODUCTS[0]?.image || HERO_IMAGE;

export default function OthersPage() {
  usePageMeta({
    title: 'Others | Labels, Bags, Sleeves, Inserts & Mailers | Box Studio',
    description:
      'Complementary packaging from Box Studio — labels, stickers, hang tags, paper bags, sleeves, inserts, mailers, and more. Coordinate with your cartons and request a quote.',
    path: '/others',
    image: absoluteUrl(OG_IMAGE),
    keywords: [
      'packaging labels',
      'custom paper bags',
      'box sleeves',
      'packaging inserts',
      'mailer boxes',
    ],
  });

  return (
    <div className={styles.page}>
      <section
        className={`catalog-industry-hero ${styles.pageHero}`}
        aria-labelledby="others-hero-heading"
        style={{ backgroundColor: '#e9eef2' }}
      >
        <div className="catalog-industry-hero-copy">
          <p className="catalog-industry-hero-kicker">Formats</p>
          <h1 id="others-hero-heading">Others</h1>
          <p>
            Labels, bags, sleeves, inserts, mailers, and related packaging formats that sit alongside
            your primary box structures. Browse by typical industries and uses, then request a quote.
          </p>
          <Link href="/quote" className="catalog-industry-hero-link">
            Start a project
            <CtaArrow />
          </Link>
        </div>
        <div className="catalog-industry-hero-media">
          <img
            src={HERO_IMAGE}
            alt="Gift bags, sleeves, and complementary packaging formats"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </section>

      <div className={styles.body}>
        <section className={styles.group} aria-labelledby="others-heading">
          <div className={styles.groupHead}>
            <h2 id="others-heading">Dedicated products</h2>
            <p>Browse formats by typical industries and uses — then request a quote for your specs.</p>
          </div>
          <ul className={styles.grid}>
            {OTHER_PRODUCTS.map(({ slug, href, title, code, image, definition }) => (
              <li key={slug} id={slug} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.brand}>{site.name}</span>
                  <span className={styles.badge}>Other</span>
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
