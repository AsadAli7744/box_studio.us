'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi2';
import { FEATURED_BOX_STYLES } from '../data/boxStyles';
import { site } from '../data/site';
import styles from './BoxByStyle.module.css';

const MOBILE_MQ = '(max-width: 640px)';
const AUTO_MS = 3500;

export default function BoxByStyle() {
  const trackRef = useRef(null);
  const pauseUntilRef = useRef(0);
  const [active, setActive] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const total = FEATURED_BOX_STYLES.length;

  const scrollToIndex = (index, behavior = 'smooth') => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll(`.${styles.card}`);
    const card = cards[index];
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior });
    setActive(index);
  };

  const goTo = (index) => {
    const next = ((index % total) + total) % total;
    pauseUntilRef.current = Date.now() + AUTO_MS;
    scrollToIndex(next);
  };

  useEffect(() => {
    const media = window.matchMedia(MOBILE_MQ);
    const syncMobile = () => setIsMobile(media.matches);
    syncMobile();
    media.addEventListener('change', syncMobile);
    return () => media.removeEventListener('change', syncMobile);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isMobile) return undefined;

    const syncActive = () => {
      const cards = [...track.querySelectorAll(`.${styles.card}`)];
      if (!cards.length) return;
      const left = track.scrollLeft;
      let nearest = 0;
      let best = Number.POSITIVE_INFINITY;
      cards.forEach((card, index) => {
        const distance = Math.abs(card.offsetLeft - track.offsetLeft - left);
        if (distance < best) {
          best = distance;
          nearest = index;
        }
      });
      setActive(nearest);
    };

    track.addEventListener('scroll', syncActive, { passive: true });
    syncActive();
    return () => track.removeEventListener('scroll', syncActive);
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile || total < 2) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const timer = window.setInterval(() => {
      if (Date.now() < pauseUntilRef.current) return;
      setActive((current) => {
        const next = (current + 1) % total;
        scrollToIndex(next);
        return next;
      });
    }, AUTO_MS);

    return () => window.clearInterval(timer);
  }, [isMobile, total]);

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

        <div className={styles.slider}>
          <ul ref={trackRef} className={styles.row}>
            {FEATURED_BOX_STYLES.map(({ slug, title, code, image }, index) => (
              <li
                key={slug}
                className={`${styles.card} ${active === index ? styles.cardActive : ''}`.trim()}
                style={{ '--style-index': index }}
                aria-current={active === index ? 'true' : undefined}
              >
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
                <h3>{title}</h3>

                <Link href={`/box-by-style#${slug}`} className={styles.cta}>
                  Explore more
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.mobileNav} hidden={!isMobile}>
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Previous box style"
              onClick={() => goTo(active - 1)}
            >
              <HiOutlineChevronLeft aria-hidden="true" />
            </button>

            <div className={styles.dots} role="tablist" aria-label="Box style slides">
              {FEATURED_BOX_STYLES.map((item, index) => (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={active === index}
                  aria-label={`Show ${item.title}`}
                  className={`${styles.dot} ${active === index ? styles.dotActive : ''}`.trim()}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>

            <button
              type="button"
              className={styles.navBtn}
              aria-label="Next box style"
              onClick={() => goTo(active + 1)}
            >
              <HiOutlineChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={styles.footer}>
          <Link href="/box-by-style" className={styles.allLink}>
            View all box styles
          </Link>
        </div>
      </div>
    </section>
  );
}
