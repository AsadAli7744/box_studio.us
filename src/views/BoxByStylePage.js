'use client';

import Link from 'next/link';
import { BOX_STYLES } from '../data/boxStyles';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import styles from './BoxByStylePage.module.css';

const OG_IMAGE = BOX_STYLES[0]?.image || '/images/box-styles/style-diagram.jpg';

export default function BoxByStylePage() {
  usePageMeta({
    title: 'Box By Style | Custom Packaging Structures | Box Studio',
    description:
      'Explore Box Studio carton and tray styles — reverse tuck, straight tuck, seal end, trays, dispensers, and more. Request a custom packaging quote.',
    path: '/box-by-style',
    image: absoluteUrl(OG_IMAGE),
  });

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Structures</p>
        <h1>Box By Style</h1>
        <p>
          Browse packaging structures available for custom print. Pick a style, then request a quote
          with your size, artwork, and quantity.
        </p>
      </header>

      <ul className={styles.grid}>
        {BOX_STYLES.map(({ slug, title, code, image }) => (
          <li key={slug} id={slug} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.brand}>{site.name}</span>
              <span className={styles.badge}>In Stock</span>
            </div>

            <div className={styles.art}>
              <img
                src={image}
                alt={title}
                loading="lazy"
                decoding="async"
              />
            </div>
            <p className={styles.code}>{code}</p>
            <h2>{title}</h2>

            <Link href="/quote" className={styles.cta}>
              Explore more
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
