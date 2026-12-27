'use client';

import { useEffect, useId, useState } from 'react';
import { CiCircleChevDown } from 'react-icons/ci';
import { DEFAULT_HOME_FAQS } from '../data/catalogContent';
import styles from './HomeFaq.module.css';

export default function HomeFaq({ faqs, heading }) {
  const items = Array.isArray(faqs) && faqs.length ? faqs : DEFAULT_HOME_FAQS;
  const baseId = useId();
  const [openIndexes, setOpenIndexes] = useState(() => new Set());

  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 640px)').matches;
    if (!isMobile) setOpenIndexes(new Set([0, 1]));
  }, []);

  const toggle = (index) => {
    setOpenIndexes((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <section className={styles.section} aria-labelledby="home-faq-heading">
      <div className={styles.mark} aria-hidden="true">
        ?
      </div>
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id="home-faq-heading">
            {heading || (
              <>
                Top <span>FAQs</span>
              </>
            )}
          </h2>
        </header>

        <div className={styles.list}>
          {items.map((item, index) => {
            const isOpen = openIndexes.has(index);
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;

            return (
              <article
                key={`${item.q}-${index}`}
                className={`${styles.entry} ${isOpen ? styles.entryOpen : ''}`}
                style={{ '--faq-index': index }}
              >
                <h3 className={styles.questionWrap}>
                  <button
                    id={buttonId}
                    type="button"
                    className={styles.question}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                  >
                    <span>{item.q}</span>
                    <CiCircleChevDown className={styles.chevron} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={styles.answerWrap}
                  hidden={!isOpen}
                >
                  <div className={styles.answer}>
                    <p>{item.a}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
