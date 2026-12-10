'use client';

import Link from 'next/link';
import styles from './SlidingPackColumns.module.css';

export const DEFAULT_PACK_COLUMNS = [
  [
    { src: '/images/use-lipstick.jpg', alt: 'Custom lipstick folding carton', href: '/custom-lipstick-boxes' },
    { src: '/images/g-perfume-closed.jpg', alt: 'Closed custom perfume box', href: '/custom-perfume-bottle-boxes' },
    { src: '/images/cat-skincare-lineup.jpg', alt: 'Skincare packaging lineup', href: '/custom-face-cream-boxes' },
    { src: '/images/g-mascara-window.jpg', alt: 'Mascara carton with window', href: '/custom-mascara-boxes' },
    { src: '/images/use-soap.jpg', alt: 'Custom soap packaging box', href: '/custom-soap-bar-boxes' },
    { src: '/images/g-jar-window.jpg', alt: 'Jar carton with product window', href: '/custom-candle-jar-boxes' },
  ],
  [
    { src: '/images/food-bakery.jpg', alt: 'Kraft bakery box with window', href: '/custom-cookie-boxes' },
    { src: '/images/g-chocolate-open.jpg', alt: 'Open chocolate gift carton', href: '/custom-chocolate-bar-boxes' },
    { src: '/images/g-coffee-open.jpg', alt: 'Open coffee packaging carton', href: '/custom-coffee-bag-boxes' },
    { src: '/images/g-candy-window.jpg', alt: 'Candy box with clear window', href: '/custom-candy-boxes' },
    { src: '/images/food-burger.jpg', alt: 'Custom kraft burger box', href: '/custom-snack-multipack-boxes' },
    { src: '/images/g-tea-open.jpg', alt: 'Open tea carton packaging', href: '/custom-tea-bag-boxes' },
  ],
  [
    { src: '/images/g-gift-closed.jpg', alt: 'Closed rigid gift box', href: '/custom-gift-boxes-with-lids' },
    { src: '/images/g-mailer-closed.jpg', alt: 'Custom printed mailer box', href: '/custom-printed-mailer-boxes' },
    { src: '/images/g-drawer-closed.jpg', alt: 'Drawer-style packaging box', href: '/custom-drawer-boxes' },
    { src: '/images/category-rigid-boxes.jpg', alt: 'Rigid box packaging samples', href: '/custom-magnetic-closure-rigid-boxes' },
    { src: '/images/g-jewelry-closed.jpg', alt: 'Jewelry packaging carton', href: '/custom-jewelry-set-boxes' },
    { src: '/images/g-lid-closed.jpg', alt: 'Lid and base gift box', href: '/custom-two-piece-folding-cartons' },
  ],
  [
    { src: '/images/christmas-house.jpg', alt: 'House-shaped holiday carton', href: '/custom-holiday-chocolate-gift-boxes' },
    { src: '/images/cat-fragrance-lineup.jpg', alt: 'Fragrance packaging lineup', href: '/custom-perfume-gift-set-boxes' },
    { src: '/images/g-candle-insert.jpg', alt: 'Candle box with insert', href: '/custom-candle-gift-set-boxes' },
    { src: '/images/use-eyelash.jpg', alt: 'Custom eyelash packaging box', href: '/custom-eyelash-boxes' },
    { src: '/images/cat-makeup-lineup.jpg', alt: 'Makeup packaging lineup', href: '/custom-makeup-gift-set-boxes' },
    { src: '/images/g-sleeve-window.jpg', alt: 'Sleeve and tray window pack', href: '/custom-packaging-sleeves' },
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
