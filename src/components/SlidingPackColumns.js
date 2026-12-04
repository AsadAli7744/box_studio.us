'use client';

import styles from './SlidingPackColumns.module.css';

const COLUMN_SETS = [
  [
    { src: '/images/use-lipstick.jpg', alt: 'Custom lipstick folding carton' },
    { src: '/images/g-perfume-closed.jpg', alt: 'Closed custom perfume box' },
    { src: '/images/cat-skincare-lineup.jpg', alt: 'Skincare packaging lineup' },
    { src: '/images/g-mascara-window.jpg', alt: 'Mascara carton with window' },
    { src: '/images/use-soap.jpg', alt: 'Custom soap packaging box' },
    { src: '/images/g-jar-window.jpg', alt: 'Jar carton with product window' },
  ],
  [
    { src: '/images/food-bakery.jpg', alt: 'Kraft bakery box with window' },
    { src: '/images/g-chocolate-open.jpg', alt: 'Open chocolate gift carton' },
    { src: '/images/g-coffee-open.jpg', alt: 'Open coffee packaging carton' },
    { src: '/images/g-candy-window.jpg', alt: 'Candy box with clear window' },
    { src: '/images/food-burger.jpg', alt: 'Custom kraft burger box' },
    { src: '/images/g-tea-open.jpg', alt: 'Open tea carton packaging' },
  ],
  [
    { src: '/images/g-gift-closed.jpg', alt: 'Closed rigid gift box' },
    { src: '/images/g-mailer-closed.jpg', alt: 'Custom printed mailer box' },
    { src: '/images/g-drawer-closed.jpg', alt: 'Drawer-style packaging box' },
    { src: '/images/category-rigid-boxes.jpg', alt: 'Rigid box packaging samples' },
    { src: '/images/g-jewelry-closed.jpg', alt: 'Jewelry packaging carton' },
    { src: '/images/g-lid-closed.jpg', alt: 'Lid and base gift box' },
  ],
  [
    { src: '/images/christmas-house.jpg', alt: 'House-shaped holiday carton' },
    { src: '/images/cat-fragrance-lineup.jpg', alt: 'Fragrance packaging lineup' },
    { src: '/images/g-candle-insert.jpg', alt: 'Candle box with insert' },
    { src: '/images/use-eyelash.jpg', alt: 'Custom eyelash packaging box' },
    { src: '/images/cat-makeup-lineup.jpg', alt: 'Makeup packaging lineup' },
    { src: '/images/g-sleeve-window.jpg', alt: 'Sleeve and tray window pack' },
  ],
];

function Column({ images, direction, duration, delay }) {
  const loop = [...images, ...images];

  return (
    <div className={styles.column} aria-hidden="true">
      <div
        className={`${styles.track} ${direction === 'down' ? styles.trackDown : styles.trackUp}`}
        style={{ '--slide-duration': duration, '--slide-delay': delay }}
      >
        {loop.map((item, index) => (
          <div className={styles.tile} key={`${item.src}-${index}`}>
            <img
              src={item.src}
              alt=""
              loading="eager"
              decoding="async"
              draggable={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SlidingPackColumns({ className = '' }) {
  return (
    <div className={`${styles.stage} ${className}`.trim()} aria-hidden="true">
      <div className={styles.rail}>
        {COLUMN_SETS.map((images, index) => (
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
