'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CtaArrow from '../components/CtaArrow';
import { trackEvent } from '../components/Analytics';
import { absoluteUrl, site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { downloadTextFile } from '../services/submissions';
import { firstNameFrom, readQuoteThanks } from '../utils/quoteThanks';
import styles from './QuoteThanksPage.module.css';

const WHATSAPP_HREF = 'https://wa.me/12254835392';

const NEXT_STEPS = [
  {
    title: 'We review your request',
    text: 'Our team reads the product, quantity, board, finish, and any artwork you shared.',
  },
  {
    title: 'We confirm the packaging',
    text: 'We follow up with structure, material, finish, and production timing for your order.',
  },
  {
    title: 'Proof before production',
    text: 'Artwork is approved before production begins. Indicative pricing is confirmed after that proof.',
  },
];

function CheckMark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      <svg viewBox="0 0 72 72" width="72" height="72">
        <circle className={styles.markRing} cx="36" cy="36" r="30" />
        <path className={styles.markCheck} d="M22 37.5 31.2 46.5 50.5 26" />
      </svg>
    </span>
  );
}

export default function QuoteThanksPage() {
  const [receipt, setReceipt] = useState(null);
  const [ready, setReady] = useState(false);

  usePageMeta({
    title: 'Thank you for your quote request | Box Studio',
    description:
      'Your Box Studio quote request was received. Our team will review the details and follow up to confirm packaging, proof, and production timing.',
    path: '/quote/thanks',
    image: absoluteUrl('/images/hero-smooth.png'),
    noIndex: true,
    omitCanonical: true,
    omitOgUrl: true,
  });

  useEffect(() => {
    const next = readQuoteThanks();
    setReceipt(next);
    setReady(true);
    if (next) {
      trackEvent('quote_thanks_view', {
        product_name: next.productName || 'custom',
        quantity: next.quantity || '',
      });
    }
  }, []);

  const firstName = firstNameFrom(receipt?.name);
  const contact = receipt?.email || receipt?.phone || '';
  const submitted = ready && Boolean(receipt);

  return (
    <section className={styles.page} aria-labelledby="quote-thanks-heading">
      <div className={styles.orb} aria-hidden="true" />
      <div className={styles.orbSoft} aria-hidden="true" />

      <div className={styles.frame}>
        <div className={styles.hero}>
          <p className={styles.heroEyebrow}>Box Studio</p>
          <CheckMark />
          <h1 id="quote-thanks-heading" className={styles.heroTitle}>
            {submitted && firstName ? `Thank you, ${firstName}` : 'Thank you'}
          </h1>
          <p className={styles.heroCopy}>
            {submitted
              ? 'Your quote request is with our team. We will review the details and follow up.'
              : 'If you just sent a quote request, it is with our team. You can also start a new request at any time.'}
          </p>
          <div className={styles.boxArt} aria-hidden="true">
            <span className={styles.boxShadow} />
            <span className={styles.boxBody} />
            <span className={styles.boxLid} />
            <span className={styles.boxRibbon} />
          </div>
        </div>

        <div className={styles.panel}>
          <p className={styles.panelEyebrow}>What happens next</p>
          <h2 className={styles.panelTitle}>Your packaging request is in good hands</h2>
          <p className={styles.panelLead}>
            Minimum order quantity is 1,000 pcs. Production often runs in an 8–12 business-day
            window after the artwork proof is signed off.
          </p>

          {submitted ? (
            <dl className={styles.receipt}>
              {receipt.productName ? (
                <div>
                  <dt>Packaging</dt>
                  <dd>{receipt.productName}</dd>
                </div>
              ) : null}
              {receipt.quantity ? (
                <div>
                  <dt>Quantity</dt>
                  <dd>
                    {Number.isFinite(Number(receipt.quantity))
                      ? `${Number(receipt.quantity).toLocaleString('en-US')} pcs`
                      : receipt.quantity}
                  </dd>
                </div>
              ) : null}
              {contact ? (
                <div>
                  <dt>We will reply to</dt>
                  <dd>{contact}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          <ol className={styles.steps}>
            {NEXT_STEPS.map((step, index) => (
              <li key={step.title}>
                <span className={styles.stepIndex}>{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className={styles.actions}>
            <Link href="/industries" className={styles.primary}>
              Explore industries
              <CtaArrow />
            </Link>
            <Link href="/" className={styles.secondary}>
              Back to home
            </Link>
            {submitted && receipt.summary ? (
              <button
                type="button"
                className={styles.textButton}
                onClick={() => downloadTextFile('box-studio-quote-request.txt', receipt.summary)}
              >
                Download a copy
              </button>
            ) : null}
            {!submitted && ready ? (
              <Link href="/quote" className={styles.textButton}>
                Request a quote
              </Link>
            ) : null}
          </div>

          <div className={styles.contact}>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href="tel:+12254835392">{site.phone}</a>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
