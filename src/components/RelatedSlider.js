'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CatalogImage from './CatalogImage';

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function RelatedSlider({ items }) {
  const viewportRef = useRef(null);
  const [overflows, setOverflows] = useState(false);
  const [paused, setPaused] = useState(false);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setOverflows(viewport.scrollWidth > viewport.clientWidth + 2);
  }, []);

  useEffect(() => {
    measure();
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(viewport);
    window.addEventListener('resize', measure);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [items, measure]);

  const scrollByCard = useCallback((direction) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const card = viewport.querySelector('.related-slider-card');
    const step = card ? card.getBoundingClientRect().width + 18 : Math.max(220, viewport.clientWidth * 0.45);
    const max = viewport.scrollWidth - viewport.clientWidth;
    let next = viewport.scrollLeft + direction * step;

    if (direction > 0 && next >= max - 4) next = 0;
    if (direction < 0 && next <= 4) next = max;

    viewport.scrollTo({ left: next, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!overflows || paused) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      scrollByCard(1);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [overflows, paused, scrollByCard]);

  if (!items || !items.length) return null;

  return (
    <section className="related-products" aria-labelledby="related-heading">
      <div className="related-head">
        <h2 id="related-heading">Related products you may like</h2>
      </div>

      <div
        className={`related-slider${overflows ? ' is-overflowing' : ''}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        }}
      >
        {overflows ? (
          <>
            <button
              type="button"
              className="related-slider-nav is-prev"
              aria-label="Previous related products"
              onClick={() => scrollByCard(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="related-slider-nav is-next"
              aria-label="Next related products"
              onClick={() => scrollByCard(1)}
            >
              <ChevronRight />
            </button>
          </>
        ) : null}

        <div
          ref={viewportRef}
          className="related-slider-viewport"
          role="region"
          aria-roledescription="carousel"
          aria-label="Related products"
        >
          <div className="related-slider-track">
            {items.map((link) => {
              const product = link.product;
              const image = product.images?.[0];
              return (
                <Link
                  key={link.slug}
                  href={`/${product.slug}`}
                  className="related-slider-card"
                >
                  <div className="related-card-media">
                    {image ? (
                      <CatalogImage
                        src={image.src}
                        alt={image.alt || product.name}
                        sizes="(max-width: 680px) 68vw, 240px"
                      />
                    ) : null}
                  </div>
                  <div className="related-card-body">
                    <h3>{product.name}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
