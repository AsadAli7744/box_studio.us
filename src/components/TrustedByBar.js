import styles from './TrustedByBar.module.css';

const CLIENTS = [
  { src: '/images/trusted-by/red-bull.svg', alt: 'Red Bull' },
  { src: '/images/trusted-by/mazda.svg', alt: 'Mazda' },
  { src: '/images/trusted-by/disneyland.svg', alt: 'Disneyland' },
  { src: '/images/trusted-by/samsung.svg', alt: 'Samsung' },
  { src: '/images/trusted-by/jpmorgan-chase.svg', alt: 'JPMorgan Chase' },
  { src: '/images/trusted-by/marc-jacobs.svg', alt: 'Marc Jacobs' },
  { src: '/images/trusted-by/levis.svg', alt: "Levi's" },
];

function LogoTrack({ ariaHidden = false }) {
  return (
    <ul className={styles.track} aria-hidden={ariaHidden ? 'true' : undefined}>
      {CLIENTS.map((client) => (
        <li key={`${ariaHidden ? 'dup-' : ''}${client.alt}`} className={styles.logoItem}>
          <img
            src={client.src}
            alt={ariaHidden ? '' : client.alt}
            className={styles.logo}
            loading="lazy"
            decoding="async"
          />
        </li>
      ))}
    </ul>
  );
}

export default function TrustedByBar() {
  return (
    <section className={styles.bar} aria-label="Our clients">
      <div className={styles.inner}>
        <p className={styles.label}>Our Clients</p>
        <div className={styles.divider} aria-hidden="true" />
        <div className={styles.viewport}>
          <div className={styles.marquee}>
            <LogoTrack />
            <LogoTrack ariaHidden />
          </div>
        </div>
      </div>
    </section>
  );
}
