import styles from './Logo.module.css';

export default function Logo({ className = '', light = false }) {
  return (
    <span
      className={`logo ${styles.mark} ${light ? styles.light : ''} ${className}`.trim()}
      role="img"
      aria-label="Box Studio, the next generation packaging"
    >
      <span className={styles.word}>Box Studio</span>
      <span className={styles.tag}>The next generation packaging</span>
    </span>
  );
}
