import {
  PiCoinsDuotone,
  PiHeadsetDuotone,
  PiMapPinAreaDuotone,
  PiShieldCheckDuotone,
} from 'react-icons/pi';
import styles from './HomeFeatures.module.css';

const FEATURE_ICONS = [
  PiHeadsetDuotone,
  PiCoinsDuotone,
  PiMapPinAreaDuotone,
  PiShieldCheckDuotone,
];

const DEFAULT_FEATURES = [
  {
    icon: PiHeadsetDuotone,
    title: 'Packaging specialists on call',
    text: 'Talk through structure, board, and finish choices with a packaging specialist before you lock artwork or quantity.',
  },
  {
    icon: PiCoinsDuotone,
    title: 'Quotes that match the job',
    text: 'Share dimensions and volume to get a production quote sized to your run — no cookie-cutter pricing grids.',
  },
  {
    icon: PiMapPinAreaDuotone,
    title: 'One path from design to ship',
    text: 'Carton structure, print, finishing, proof approval, and delivery coordination stay in one workflow with Box Studio.',
  },
  {
    icon: PiShieldCheckDuotone,
    title: 'Proof before production',
    text: 'Review a digital proof, confirm details, then we start manufacturing — so quality checks happen before the press runs.',
  },
];

function TextTag({ tag = 'p', children, className, id, fontSize }) {
  const allowed = tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'p';
  const Tag = allowed ? tag : 'p';
  return (
    <Tag
      id={id}
      className={className}
      style={{ fontSize: fontSize ? `${fontSize}px` : undefined }}
    >
      {children}
    </Tag>
  );
}

export default function HomeFeatures({ config } = {}) {
  const eyebrow = config?.eyebrow || 'Why Box Studio';
  const heading = config?.heading || 'Custom packaging that supports the sale';
  const lead =
    config?.lead ||
    'From folding cartons to rigid formats, Box Studio helps brands choose a structure, refine print and finishing, and move into production with a clear proof step.';
  const features =
    Array.isArray(config?.items) && config.items.length
      ? config.items.map((item, index) => ({
          icon: FEATURE_ICONS[index % FEATURE_ICONS.length],
          title: item.title,
          text: item.text,
          titleTag: item.titleTag || 'h3',
          textTag: item.textTag || 'p',
          titleFontSize: item.titleFontSize,
          textFontSize: item.textFontSize,
        }))
      : DEFAULT_FEATURES;

  return (
    <section className={styles.section} aria-labelledby="home-features-heading">
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>
        <header className={styles.header}>
          <TextTag
            tag={config?.eyebrowTag || 'p'}
            className={styles.eyebrow}
            fontSize={config?.eyebrowFontSize}
          >
            {eyebrow}
          </TextTag>
          <TextTag
            tag={config?.headingTag || 'h2'}
            id="home-features-heading"
            fontSize={config?.headingFontSize}
          >
            {heading}
          </TextTag>
          <TextTag
            tag={config?.leadTag || 'p'}
            className={styles.lead}
            fontSize={config?.leadFontSize}
          >
            {lead}
          </TextTag>
        </header>

        <ul className={styles.grid}>
          {features.map(({ icon: Icon, title, text, titleTag, textTag, titleFontSize, textFontSize }, index) => (
            <li
              key={`${title}-${index}`}
              className={styles.item}
              style={{ '--feature-index': index }}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <span className={styles.iconRing} />
                <span className={styles.icon}>
                  <Icon />
                </span>
              </span>
              <TextTag tag={titleTag || 'h3'} fontSize={titleFontSize}>{title}</TextTag>
              <TextTag tag={textTag || 'p'} fontSize={textFontSize}>{text}</TextTag>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
