import {
  PiCoinsDuotone,
  PiHeadsetDuotone,
  PiMapPinAreaDuotone,
  PiShieldCheckDuotone,
} from 'react-icons/pi';
import styles from './HomeFeatures.module.css';

const FEATURES = [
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

export default function HomeFeatures() {
  return (
    <section className={styles.section} aria-labelledby="home-features-heading">
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Why Box Studio</p>
          <h2 id="home-features-heading">Custom packaging that supports the sale</h2>
          <p className={styles.lead}>
            From folding cartons to rigid formats, Box Studio helps brands choose a structure, refine
            print and finishing, and move into production with a clear proof step.
          </p>
        </header>

        <ul className={styles.grid}>
          {FEATURES.map(({ icon: Icon, title, text }, index) => (
            <li
              key={title}
              className={styles.item}
              style={{ '--feature-index': index }}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <span className={styles.iconRing} />
                <span className={styles.icon}>
                  <Icon />
                </span>
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
