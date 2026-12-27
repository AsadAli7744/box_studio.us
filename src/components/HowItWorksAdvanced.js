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
    title: 'Share Your Requirements',
    text: 'Tell us about your product, dimensions, preferred box style, order quantity, and intended use so we can assess your packaging needs.',
  },
  {
    icon: PiChatCircleDotsDuotone,
    title: 'Choose Box Specifications',
    text: 'Select suitable materials, box structures, dimensions, printing options, and finishes based on your product and brand requirements.',
  },
  {
    icon: PiCubeFocusDuotone,
    title: 'Review Your Quote',
    text: 'Receive pricing based on your selected specifications, order quantity, and customization requirements before you confirm the project.',
  },
  {
    icon: PiFactoryDuotone,
    title: 'Approve Your Artwork',
    text: 'Submit your design or discuss artwork support, then review the proposed layout and approve the final proof before production.',
  },
  {
    icon: PiSealCheckDuotone,
    title: 'Begin Box Production',
    text: 'Once you approve the artwork and order details, your custom boxes move into production according to the agreed project specifications.',
  },
  {
    icon: PiPackageDuotone,
    title: 'Receive Your Order',
    text: 'Your completed packaging goes through the required quality checks before dispatch, with delivery arrangements based on your confirmed order.',
  },
];

function pickTag(value, fallback) {
  return ['h1', 'h2', 'h3', 'h4', 'p'].includes(value) ? value : fallback;
}

function fontSizeStyle(size) {
  return { fontSize: size ? `${size}px` : undefined };
}

export default function HowItWorksAdvanced({ config } = {}) {
  const sectionRef = useRef(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const eyebrow = config?.eyebrow || 'How it works';
  const heading = config?.heading || 'From quote request to delivery';
  const lead = config && Object.prototype.hasOwnProperty.call(config, 'lead')
    ? config.lead
    : 'Watch each stage light up — from quote to proof to delivery — so the process stays clear before production starts.';
  const ctaLabel = config?.ctaLabel || 'Start with a quote';
  const ctaHref = config?.ctaHref || '/quote';
  const EyebrowTag = pickTag(config?.eyebrowTag, 'p');
  const HeadingTag = pickTag(config?.headingTag, 'h2');
  const LeadTag = pickTag(config?.leadTag, 'p');
  const steps =
    Array.isArray(config?.steps) && config.steps.length
      ? config.steps.map((item, index) => ({
          icon: STEPS[index % STEPS.length].icon,
          title: item.title,
          text: item.text,
          titleTag: pickTag(item.titleTag, 'h3'),
          textTag: pickTag(item.textTag, 'p'),
          titleFontSize: item.titleFontSize,
          textFontSize: item.textFontSize,
        }))
      : STEPS;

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
      setActive((current) => (current + 1) % steps.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [visible, steps.length]);

  if (!steps.length) return null;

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
          <EyebrowTag className={styles.eyebrow} style={fontSizeStyle(config?.eyebrowFontSize)}>
            {eyebrow}
          </EyebrowTag>
          <HeadingTag id="how-it-works-advanced-heading" style={fontSizeStyle(config?.headingFontSize)}>
            {heading}
          </HeadingTag>
          {lead ? (
            <LeadTag className={styles.lead} style={fontSizeStyle(config?.leadFontSize)}>
              {lead}
            </LeadTag>
          ) : null}
        </header>

        <div className={styles.stage}>
          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ '--progress': `${(active / Math.max(steps.length - 1, 1)) * 100}%` }}
            />
          </div>

          <ol className={styles.steps}>
            {steps.map(({ icon: Icon, title, text, titleTag, textTag, titleFontSize, textFontSize }, index) => {
              const isActive = index === active;
              const isDone = index < active;
              const StepTitle = titleTag || 'h3';
              const StepText = textTag || 'p';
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
                    <StepTitle style={fontSizeStyle(titleFontSize)}>{title}</StepTitle>
                    <StepText style={fontSizeStyle(textFontSize)}>{text}</StepText>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={styles.panel} aria-live="polite">
          <span className={styles.panelLabel}>Now</span>
          <strong>{steps[active]?.title}</strong>
          <p>{steps[active]?.text}</p>
          <Link href={ctaHref} className={styles.cta}>
            <span style={fontSizeStyle(config?.ctaLabelFontSize)}>{ctaLabel}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
