'use client';

import { useId, useState } from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';
import styles from './Testimonials.module.css';

const examples = [
  {
    id: 'solomun',
    name: 'Solomun',
    company: 'Kapgel Kebap',
    quote: 'Pro brute virtute volumus eu, ad option copiosae voluptatibus sit.',
    avatar: 'data:image/webp;base64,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',
  },
  {
    id: 'anissa',
    name: 'Anissa Mat',
    company: 'Hood Snacks',
    quote: 'Fugit placerat tacimates sit eu, esse ubique doming sea ne, omnis noster per ad. Stet tantas indoctum vim cu.',
    avatar: 'data:image/webp;base64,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',
  },
  {
    id: 'albert',
    name: 'Albert Hoffman',
    company: 'Mamba Burger',
    quote: 'Unum comprehensam eum id. Nominati adversarium dissentiunt id vix. Cum eu vitae maiorum.',
    avatar: 'data:image/webp;base64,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',
  },
];

export default function Testimonials({
  items = examples,
  heading = 'What our customers say',
  headingTag = 'h2',
  headingFontSize,
} = {}) {
  const headingId = useId();
  const [position, setPosition] = useState(0);
  const resolvedItems = (items?.length ? items : examples).map((item, index) => ({
    ...item,
    id: item.id || `testimonial-${index + 1}`,
    avatar: item.avatar || examples[index % examples.length]?.avatar || '',
  }));

  if (resolvedItems.length === 0) return null;

  const active = (position + Math.min(1, resolvedItems.length - 1)) % resolvedItems.length;
  const atOffset = (offset) => resolvedItems[(active + offset + resolvedItems.length) % resolvedItems.length];
  const visible = resolvedItems.length === 1
    ? [{ item: resolvedItems[0], placement: styles.center }]
    : [
        { item: atOffset(-1), placement: styles.left },
        { item: atOffset(0), placement: styles.center },
        ...(resolvedItems.length > 2 ? [{ item: atOffset(1), placement: styles.right }] : []),
      ];

  const go = (dir) => {
    setPosition((current) => (current + dir + resolvedItems.length) % resolvedItems.length);
  };

  const HeadingTag = ['h1', 'h2', 'h3', 'h4', 'p'].includes(headingTag) ? headingTag : 'h2';

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <HeadingTag
        id={headingId}
        className={styles.heading}
        style={{ fontSize: headingFontSize ? `${headingFontSize}px` : undefined }}
      >
        {heading}
      </HeadingTag>
      <div className={styles.cards}>
        {visible.map(({ item, placement }) => (
          <article key={`${item.id}-${placement}`} className={`${styles.card} ${placement}`}>
            <span className={styles.backing} aria-hidden="true" />
            <span className={styles.surface} aria-hidden="true" />
            <div className={styles.content}>
              <img className={styles.avatar} src={item.avatar} width={98} height={98} alt="" />
              <h3
                className={styles.name}
                style={{ fontSize: item.nameFontSize ? `${item.nameFontSize}px` : undefined }}
              >
                {item.name}
              </h3>
              <p
                className={styles.company}
                style={{ fontSize: item.companyFontSize ? `${item.companyFontSize}px` : undefined }}
              >
                {item.company}
              </p>
              <span className={styles.mark} aria-hidden="true">”</span>
              <blockquote
                className={styles.quote}
                style={{ fontSize: item.quoteFontSize ? `${item.quoteFontSize}px` : undefined }}
              >
                {item.quote}
              </blockquote>
            </div>
          </article>
        ))}
      </div>
      {resolvedItems.length > 1 && (
        <div className={styles.nav} role="group" aria-label="Choose a testimonial">
          <button type="button" className={styles.arrow} aria-label="Previous testimonial" onClick={() => go(-1)}>
            <HiChevronLeft />
          </button>
          <div className={styles.dots}>
            {resolvedItems.map((_, index) => {
              const item = resolvedItems[(index + 1) % resolvedItems.length];
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show testimonial by ${item.name}`}
                  aria-pressed={index === position % resolvedItems.length}
                  onClick={() => setPosition(index)}
                />
              );
            })}
          </div>
          <button type="button" className={styles.arrow} aria-label="Next testimonial" onClick={() => go(1)}>
            <HiChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}
