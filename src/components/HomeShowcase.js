'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { DEFAULT_HOME_PAGE } from '../data/catalogContent';
import styles from './HomeShowcase.module.css';

function TextTag({ tag = 'p', children, className, fontSize }) {
  const allowed = tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p' || tag === 'span';
  const Tag = allowed ? tag : 'p';
  return (
    <Tag
      className={className}
      style={fontSize ? { fontSize: `${fontSize}px` } : undefined}
    >
      {children}
    </Tag>
  );
}

export default function HomeShowcase({ config }) {
  const defaults = DEFAULT_HOME_PAGE.showcaseSection || { items: [] };
  const items = Array.isArray(config?.items) && config.items.length
    ? config.items.slice(0, 4)
    : defaults.items;
  const [active, setActive] = useState(0);

  const goTo = useCallback((index) => {
    if (!items.length) return;
    const next = ((index % items.length) + items.length) % items.length;
    setActive(next);
  }, [items.length]);

  useEffect(() => {
    if (items.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % items.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  useEffect(() => {
    if (active > items.length - 1) setActive(0);
  }, [active, items.length]);

  if (!items.length) return null;

  const item = items[active] || items[0];
  const imageLeft = active % 2 === 0;

  return (
    <section className={styles.section} aria-label="Featured packaging" aria-roledescription="carousel">
      <div className={styles.inner}>
        <article
          className={`${styles.slide} ${imageLeft ? styles.imageLeft : styles.imageRight}`.trim()}
          aria-live="polite"
        >
          <div className={styles.media}>
            {item.image ? (
              <img
                key={item.image}
                src={item.image}
                alt={item.imageAlt || ''}
                loading="eager"
                decoding="async"
              />
            ) : null}
          </div>
          <div className={styles.copy}>
            {item.label ? (
              <TextTag
                tag={item.labelTag || 'p'}
                className={styles.label}
                fontSize={item.labelFontSize}
              >
                {item.label}
              </TextTag>
            ) : null}
            <h2 className={styles.heading}>
              <TextTag
                tag={item.headingTag || 'span'}
                className={styles.headingMain}
                fontSize={item.headingFontSize}
              >
                {item.heading}
              </TextTag>{' '}
              <TextTag
                tag={item.headingAccentTag || 'span'}
                className={styles.headingAccent}
                fontSize={item.headingAccentFontSize}
              >
                {item.headingAccent}
              </TextTag>
            </h2>
            {item.copy ? (
              <TextTag
                tag={item.copyTag || 'p'}
                className={styles.body}
                fontSize={item.copyFontSize}
              >
                {item.copy}
              </TextTag>
            ) : null}
            {item.ctaLabel ? (
              <Link href={item.ctaHref || '/quote'} className={styles.cta}>
                {item.ctaLabel}
              </Link>
            ) : null}
          </div>
        </article>

        {items.length > 1 ? (
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Previous slide"
              onClick={() => goTo(active - 1)}
            >
              ‹
            </button>
            <div className={styles.dots} role="tablist" aria-label="Showcase slides">
              {items.map((slide, index) => (
                <button
                  key={slide.id || index}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-label={`Show slide ${index + 1}`}
                  className={`${styles.dot} ${index === active ? styles.isActive : ''}`.trim()}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Next slide"
              onClick={() => goTo(active + 1)}
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
