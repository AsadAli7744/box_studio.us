import { Outfit } from 'next/font/google';
import styles from './Logo.module.css';

const logoFont = Outfit({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  display: 'swap',
});

export default function Logo({ className = '', light = false }) {
  return (
    <span
      className={`logo ${logoFont.className} ${styles.mark} ${light ? styles.light : ''} ${className}`.trim()}
      role="img"
      aria-label="Box Studio, the next generation packaging"
    >
      <span className={styles.word}>Box Studio</span>
      <span className={styles.tag}>The next generation packaging</span>
    </span>
  );
}
