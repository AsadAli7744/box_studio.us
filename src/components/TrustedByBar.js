import styles from './TrustedByBar.module.css';

export default function TrustedByBar() {
  return (
    <section className={styles.bar} aria-label="Trusted by brands">
      <div className={styles.inner}>
        <p className={styles.label}>Trusted by</p>
        <div className={styles.logos}>
          <img
            src="/images/trusted-by/logos-row.webp"
            alt="Bloc, Soja, Kiki's Cocoa, Hardly Pilla, and Molo"
            width={678}
            height={89}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  );
}
