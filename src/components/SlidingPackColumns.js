'use client';

import Link from 'next/link';
import styles from './SlidingPackColumns.module.css';

export const DEFAULT_PACK_COLUMNS = [
  [
    { src: '/images/use-lipstick.jpg', alt: 'Custom lipstick folding carton', href: '/lipstick-and-lip-gloss-boxes' },
    { src: '/images/g-perfume-closed.jpg', alt: 'Closed custom perfume box', href: '/perfume-packaging-boxes' },
    { src: '/images/cat-skincare-lineup.jpg', alt: 'Skincare packaging lineup', href: '/face-cream-and-moisturizer-boxes' },
    { src: '/images/g-mascara-window.jpg', alt: 'Mascara carton with window', href: '/mascara-and-eyeliner-boxes' },
    { src: '/images/use-soap.jpg', alt: 'Custom skincare packaging box', href: '/skincare-packaging-boxes' },
    { src: '/images/g-jar-window.jpg', alt: 'Jar carton with product window', href: '/candle-packaging-boxes' },
  ],
  [
    { src: '/images/food-bakery.jpg', alt: 'Kraft bakery box with window', href: '/cookie-and-biscuit-boxes' },
    { src: '/images/g-chocolate-open.jpg', alt: 'Open chocolate gift carton', href: '/chocolate-bar-boxes-and-sleeves' },
    { src: '/images/g-coffee-open.jpg', alt: 'Open coffee packaging carton', href: '/coffee-packaging-boxes' },
    { src: '/images/g-candy-window.jpg', alt: 'Candy box with clear window', href: '/candy-and-sweet-boxes' },
    { src: '/images/food-burger.jpg', alt: 'Custom kraft burger box', href: '/burger-boxes' },
    { src: '/images/g-tea-open.jpg', alt: 'Open tea carton packaging', href: '/tea-packaging-boxes' },
  ],
  [
    { src: '/images/g-gift-closed.jpg', alt: 'Closed rigid gift box', href: '/luxury-gift-boxes' },
    { src: '/images/g-mailer-closed.jpg', alt: 'Custom printed mailer box', href: '/e-commerce-mailer-boxes' },
    { src: '/images/g-drawer-closed.jpg', alt: 'Drawer-style packaging box', href: '/box-by-style' },
    { src: '/images/category-rigid-boxes.jpg', alt: 'Rigid box packaging samples', href: '/box-by-style' },
    { src: '/images/g-jewelry-closed.jpg', alt: 'Jewelry packaging carton', href: '/jewelry-gift-boxes' },
    { src: '/images/g-lid-closed.jpg', alt: 'Lid and base gift box', href: '/corporate-gift-boxes' },
  ],
  [
    { src: '/images/christmas-house.jpg', alt: 'House-shaped holiday carton', href: '/holiday-and-seasonal-gift-boxes' },
    { src: '/images/cat-fragrance-lineup.jpg', alt: 'Fragrance packaging lineup', href: '/perfume-gift-set-boxes' },
    { src: '/images/g-candle-insert.jpg', alt: 'Candle box with insert', href: '/candle-gift-boxes' },
    { src: '/images/use-eyelash.jpg', alt: 'Custom eyelash packaging box', href: '/false-eyelash-packaging' },
    { src: '/images/cat-makeup-lineup.jpg', alt: 'Makeup packaging lineup', href: '/makeup-kit-and-gift-set-boxes' },
    { src: '/images/g-sleeve-window.jpg', alt: 'Sleeve and tray window pack', href: '/printed-sleeves-bands-and-belly-bands' },
  ],
];

function normalizeSlides(slides) {
  if (!Array.isArray(slides)) return [];
  return slides
    .map((item) => {
      if (typeof item === 'string') {
        return item ? { src: item, alt: '', href: '' } : null;
      }
      const src = item?.src;
      if (!src) return null;
      const href = String(item.href || item.linkHref || '').trim();
      return {
        src,
        alt: item.alt || '',
        href: href.startsWith('/') ? href : '',
      };
    })
    .filter(Boolean);
}

function buildColumns(slides) {
  const items = normalizeSlides(slides);
  if (items.length < 4) return DEFAULT_PACK_COLUMNS;

  const columns = [[], [], [], []];
  items.forEach((item, index) => {
    columns[index % 4].push(item);
  });

  return columns.map((column, index) => (column.length ? column : DEFAULT_PACK_COLUMNS[index]));
}

function PackTile({ item }) {
  const image = (
    <img
      src={item.src}
      alt={item.alt || ''}
      loading="eager"
      decoding="async"
      draggable={false}
    />
  );

  if (item.href) {
    return (
      <Link
        href={item.href}
        className={styles.tile}
        aria-label={item.alt || 'View packaging product'}
      >
        {image}
      </Link>
    );
  }

  return <div className={styles.tile}>{image}</div>;
}

function Column({ images, direction, duration, delay }) {
  const loop = [...images, ...images];

  return (
    <div className={styles.column}>
      <div
        className={`${styles.track} ${direction === 'down' ? styles.trackDown : styles.trackUp}`}
        style={{ '--slide-duration': duration, '--slide-delay': delay }}
      >
        {loop.map((item, index) => (
          <PackTile key={`${item.src}-${item.href || 'x'}-${index}`} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function SlidingPackColumns({ className = '', slides = [] }) {
  const columns = buildColumns(slides);

  return (
    <div className={`${styles.stage} ${className}`.trim()}>
      <div className={styles.rail}>
        {columns.map((images, index) => (
          <Column
            key={index}
            images={images}
            direction={index % 2 === 0 ? 'up' : 'down'}
            duration={`${38 + index * 6}s`}
            delay={`${index * -4}s`}
          />
        ))}
      </div>
    </div>
  );
}
