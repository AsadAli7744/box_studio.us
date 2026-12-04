'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  PiChatCircleDotsDuotone,
  PiClipboardTextDuotone,
  PiCubeFocusDuotone,
  PiFactoryDuotone,
  PiPackageDuotone,
  PiSealCheckDuotone,
} from 'react-icons/pi';
import styles from './HowItWorksAdvanced.module.css';

const STEPS = [
  {
    icon: PiClipboardTextDuotone,
    title: 'Submit quote request',
    text: 'Share your requirements, box style, dimensions, and quantity.',
  },
  {
    icon: PiChatCircleDotsDuotone,
    title: 'We reach out & finalize pricing',
    text: 'Our team connects with you, understands your needs, and finalizes the best pricing.',
  },
  {
    icon: PiCubeFocusDuotone,
    title: 'Box mockup is prepared',
    text: 'We create a digital or physical mockup for your approval.',
  },
  {
    icon: PiFactoryDuotone,
    title: 'Order preparation',
    text: 'Once approved, we begin production with premium materials and precision.',
  },
  {
    icon: PiSealCheckDuotone,
    title: 'Quality check',
    text: 'Every box goes through a strict quality check to ensure it meets our high standards.',
  },
  {
    icon: PiPackageDuotone,
    title: 'Delivered to client',
    text: 'Your custom packaging is safely packed and delivered on time, every time.',
  },
];

export default function HowItWorksAdvanced() {
  const sectionRef = useRef(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % STEPS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [visible]);

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${visible ? styles.visible : ''}`}
      aria-labelledby="how-it-works-advanced-heading"
    >
      <div className={styles.glowA} aria-hidden="true" />
      <div className={styles.glowB} aria-hidden="true" />
      <div className={styles.gridBg} aria-hidden="true" />

      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 id="how-it-works-advanced-heading">From quote request to delivery</h2>
          <p className={styles.lead}>
            Watch each stage light up — from quote to proof to delivery — so the process stays clear
            before production starts.
          </p>
        </header>

        <div className={styles.stage}>
          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ '--progress': `${(active / (STEPS.length - 1)) * 100}%` }}
            />
          </div>

          <ol className={styles.steps}>
            {STEPS.map(({ icon: Icon, title, text }, index) => {
              const isActive = index === active;
              const isDone = index < active;
              return (
                <li
                  key={title}
                  className={[
                    styles.step,
                    isActive ? styles.stepActive : '',
                    isDone ? styles.stepDone : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{ '--step-index': index }}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <button
                    type="button"
                    className={styles.nodeBtn}
                    aria-current={isActive ? 'step' : undefined}
                    aria-label={`Step ${index + 1}: ${title}`}
                    onClick={() => setActive(index)}
                  >
                    <span className={styles.nodeRing} aria-hidden="true" />
                    <span className={styles.node}>
                      <Icon />
                    </span>
                    <span className={styles.stepIndex}>{String(index + 1).padStart(2, '0')}</span>
                  </button>

                  <div className={styles.copy}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={styles.panel} aria-live="polite">
          <span className={styles.panelLabel}>Now</span>
          <strong>{STEPS[active].title}</strong>
          <p>{STEPS[active].text}</p>
          <Link href="/quote" className={styles.cta}>
            Start with a quote
          </Link>
        </div>
      </div>
    </section>
  );
}
