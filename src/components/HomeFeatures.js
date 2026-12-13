import styles from './HomeFeatures.module.css';

const IMG = '/images/why us';

const DEFAULT_EYEBROW = 'Why BoxStudio';
const DEFAULT_HEADING = 'Why Choose BoxStudio?';
const DEFAULT_LEAD =
  'Design, production, and global delivery — a complete packaging partner for your brand.';

const DEFAULT_FEATURES = [
  {
    title: 'Design Comes Free',
    text: 'Custom, brand-focused packaging design at no extra cost.',
    image: `${IMG}/design.png`,
    imageAlt: 'Custom packaging design with dieline and foil-stamped box',
    icon: 'pen',
  },
  {
    title: 'In-House Production',
    text: 'Complete control for consistent quality and faster turnaround.',
    image: `${IMG}/manufacturing.png`,
    imageAlt: 'In-house packaging manufacturing equipment',
    icon: 'layers',
  },
  {
    title: 'Premium Packaging, Better Value',
    text: 'Global quality with competitive manufacturing costs.',
    image: `${IMG}/production_design.png`,
    imageAlt: 'BoxStudio branded custom packaging',
    icon: '',
  },
  {
    title: 'Global Order Support',
    text: 'Reliable shipping and export assistance to the US and worldwide.',
    image: `${IMG}/global.png`,
    imageAlt: 'Global shipping and order support',
    icon: 'globe',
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

function FeatureIcon({ name }) {
  if (!name) return null;
  if (name === 'pen') {
    return (
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M14.5 4.5l5 5M4 20l1.2-4.4L15.8 5l3.2 3.2L8.4 18.8 4 20z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (name === 'layers') {
    return (
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 4l8 4-8 4-8-4 8-4zm-8 8l8 4 8-4M4 16l8 4 8-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (name === 'globe') {
    return (
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M3.75 12h16.5M12 3.75c2.4 2.6 2.4 13.9 0 16.5M12 3.75c-2.4 2.6-2.4 13.9 0 16.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return null;
}

function FeatureBody({ text, tag = 'p', fontSize, className = '' }) {
  const lines = String(text || '')
    .split(/\n+/)
    .map((line) => line.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean);

  if (lines.length > 1) {
    return (
      <ul
        className={`${styles.bullets} ${className}`.trim()}
        style={fontSize ? { fontSize: `${fontSize}px` } : undefined}
      >
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    );
  }

  return (
    <TextTag tag={tag || 'p'} fontSize={fontSize} className={`${styles.cardText} ${className}`.trim()}>
      {lines[0] || text}
    </TextTag>
  );
}

function FeatureCard({ item, className = '' }) {
  const hasImage = Boolean(item.image);
  return (
    <article
      className={`${styles.card} ${hasImage ? styles.hasImage : ''} ${className}`.trim()}
    >
      {hasImage ? (
        <img
          className={styles.cardBg}
          src={item.image}
          alt={item.imageAlt || ''}
          loading="lazy"
          decoding="async"
        />
      ) : null}
      <div className={styles.cardShade} aria-hidden="true" />
      {item.icon ? (
        <span className={styles.iconWrap}>
          <FeatureIcon name={item.icon} />
        </span>
      ) : null}
      <TextTag
        tag={item.titleTag || 'h3'}
        className={styles.cardTitle}
        fontSize={item.titleFontSize}
      >
        {item.title}
      </TextTag>
      <FeatureBody
        text={item.text}
        tag={item.textTag || 'p'}
        fontSize={item.textFontSize}
      />
    </article>
  );
}

export default function HomeFeatures({ config } = {}) {
  const eyebrow = config?.eyebrow || DEFAULT_EYEBROW;
  const heading = config?.heading || DEFAULT_HEADING;
  const lead = config?.lead || DEFAULT_LEAD;
  const features =
    Array.isArray(config?.items) && config.items.length
      ? config.items.slice(0, 4).map((item, index) => {
          const fallback = DEFAULT_FEATURES[index] || {};
          return {
            title: item.title || fallback.title,
            text: item.text || fallback.text,
            image: item.image || fallback.image || '',
            imageAlt: item.imageAlt || fallback.imageAlt || '',
            icon: item.icon || fallback.icon || '',
            titleTag: item.titleTag || 'h3',
            textTag: item.textTag || 'p',
            titleFontSize: item.titleFontSize,
            textFontSize: item.textFontSize,
          };
        })
      : DEFAULT_FEATURES;

  const [first, second, third, fourth] = [
    features[0] || DEFAULT_FEATURES[0],
    features[1] || DEFAULT_FEATURES[1],
    features[2] || DEFAULT_FEATURES[2],
    features[3] || DEFAULT_FEATURES[3],
  ];

  return (
    <section className={styles.section} aria-labelledby="home-features-heading">
      <div className={styles.inner}>
        <div className={styles.bento}>
          <header className={styles.intro}>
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
              className={styles.heading}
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

          <FeatureCard item={first} className={styles.cardTopMid} />
          <FeatureCard item={second} className={styles.cardTopRight} />
          <FeatureCard item={third} className={styles.cardWide} />
          <FeatureCard item={fourth} className={styles.cardBottomRight} />
        </div>
      </div>
    </section>
  );
}
