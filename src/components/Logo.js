import styles from './Logo.module.css';

/**
 * Brand lockup from the provided Box Studio mark.
 * Soft-square geometric wordmark + tracked tagline — exact artwork asset
 * (web fonts cannot reproduce these custom letterforms 1:1).
 */
export default function Logo({ className = '', light = false }) {
  return (
    <span
      className={`logo ${styles.mark} ${light ? styles.light : ''} ${className}`.trim()}
      role="img"
      aria-label="Box Studio, next generation packaging"
    >
      <img
        className={styles.image}
        src="/images/logo-box-studio.png"
        alt=""
        width={877}
        height={123}
        decoding="async"
      />
    </span>
  );
}
