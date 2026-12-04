'use client';

import Link from 'next/link';
import { FEATURED_BOX_STYLES } from '../data/boxStyles';
import { site } from '../data/site';
import styles from './BoxByStyle.module.css';

const STYLE_IMAGE = '/images/box-styles/style-diagram.jpg';

export default function BoxByStyle() {
  return (
    <section className={styles.section} aria-labelledby="box-by-style-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Structures</p>
          <h2 id="box-by-style-heading">Box By Style</h2>
          <p className={styles.lead}>
            Featured carton and tray structures — explore the full style library for every format.
          </p>
        </header>

        <ul className={styles.row}>
          {FEATURED_BOX_STYLES.map(({ slug, title, code }, index) => (
            <li key={slug} className={styles.card} style={{ '--style-index': index }}>
              <div className={styles.cardTop}>
                <span className={styles.brand}>{site.name}</span>
                <span className={styles.badge}>In Stock</span>
              </div>

              <div className={styles.art}>
                <img
                  src={STYLE_IMAGE}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <p className={styles.code}>{code}</p>
              <h3>{title}</h3>

              <Link href={`/box-by-style#${slug}`} className={styles.cta}>
                Explore more
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.footer}>
          <Link href="/box-by-style" className={styles.allLink}>
            View all box styles
          </Link>
        </div>
      </div>
    </section>
  );
}
