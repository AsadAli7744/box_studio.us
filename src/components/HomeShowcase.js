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
  const [imageReady, setImageReady] = useState(false);
  const imageKey = items.map((slide) => slide?.image || '').join('|');
  const activeImage = items[active]?.image || '';

  const goTo = useCallback((index) => {
    if (!items.length) return;
    const next = ((index % items.length) + items.length) % items.length;
    setActive(next);
  }, [items.length]);

  useEffect(() => {
    imageKey.split('|').forEach((src) => {
      if (!src) return;
      const image = new window.Image();
      image.src = src;
    });
  }, [imageKey]);

  useEffect(() => {
    if (!activeImage) {
      setImageReady(true);
      return undefined;
    }
    let cancelled = false;
    setImageReady(false);
    const image = new window.Image();
    const markReady = () => {
      if (!cancelled) setImageReady(true);
    };
    image.onload = markReady;
    image.onerror = markReady;
    image.src = activeImage;
    if (image.complete) markReady();
    return () => {
      cancelled = true;
    };
  }, [activeImage]);

  useEffect(() => {
    if (!imageReady || items.length < 2) return undefined;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % items.length);
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [active, imageReady, items.length]);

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
            {items.map((slide, index) => (
              slide.image ? (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={index === active ? (slide.imageAlt || '') : ''}
                  aria-hidden={index === active ? undefined : true}
                  className={index === active ? styles.isActive : styles.isIdle}
                  loading="eager"
                  decoding="async"
                />
              ) : null
            ))}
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
