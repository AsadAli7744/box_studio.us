'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { CiCircleChevDown } from 'react-icons/ci';
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa6';
import { site } from '../data/site';
import styles from './HomeFaq.module.css';

const FAQS = [
  {
    q: '1. How do I request a custom box quote?',
    a: (
      <>
        Open the{' '}
        <Link href="/quote">quote form</Link>, share box style, size, material, finish, and
        quantity, then attach artwork if you have it. You can also email{' '}
        <a href={`mailto:${site.email}`}>{site.email}</a> or message us on{' '}
        <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        .
      </>
    ),
  },
  {
    q: '2. What is your minimum order quantity?',
    a: (
      <>
        Standard production starts at <strong>1,000 pieces</strong>. Need a sample or prototype
        first? Note that on the quote form and we will confirm options with pricing.
      </>
    ),
  },
  {
    q: '3. Do I approve a proof before production?',
    a: (
      <>
        Yes. After specs and pricing are confirmed, we prepare a digital mockup/proof. Production
        starts only after you approve it — so artwork and structure stay locked before the press
        runs.
      </>
    ),
  },
  {
    q: '4. How long does production usually take?',
    a: (
      <>
        Many runs move in about <strong>8–12 business days</strong> after proof approval, depending
        on structure, quantity, and finishing. Delivery timing is confirmed with your quote.
      </>
    ),
  },
  {
    q: '5. What packaging styles can you produce?',
    a: (
      <>
        Folding cartons, rigid boxes, kraft formats, sleeves and trays, mailers, and gift packaging —
        with print finishes like foil, embossing, soft-touch, and windows when the structure allows.
      </>
    ),
  },
  {
    q: '6. Where are boxes manufactured and shipped?',
    a: (
      <>
        Manufacturing is based in {site.productionLocation}, with U.S. service support from{' '}
        {site.usPresence}. Finished orders ship to the confirmed delivery address on your quote.
      </>
    ),
  },
];

export default function HomeFaq() {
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
            Top <span>FAQs</span>
          </h2>
        </header>

        <div className={styles.list}>
          {FAQS.map((item, index) => {
            const isOpen = openIndexes.has(index);
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;

            return (
              <article
                key={item.q}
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

        <div className={styles.socialPill}>
          <a
            href={site.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Box Studio on Instagram"
          >
            <FaInstagram />
            <span>boxstudio.us</span>
          </a>
          <a
            href={site.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Box Studio on LinkedIn"
          >
            <FaLinkedinIn />
            <span>Box Studio</span>
          </a>
          <a
            href={site.social.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Box Studio on Facebook"
          >
            <FaFacebookF />
            <span>Facebook</span>
          </a>
        </div>
      </div>
    </section>
  );
}
