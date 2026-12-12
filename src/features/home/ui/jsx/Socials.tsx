import { SITE, SOCIALS } from '../../content';
import Roll from './Roll';
import styles from '../css/Socials.module.css';

/**
 * Where to find me, closing the page (the hero's Contact button lands here): the label, a big
 * "Let's work together", then one row per place, its name huge in the wide type and its handle
 * and an arrow on the right. Hovered, the name rolls and the row fills with ink from below.
 */
export default function Socials() {
  return (
    <section id="contact" className={styles.socials} aria-label="Socials">
      <p className={styles.label}>
        <span className={styles.dot} aria-hidden="true" />
        Socials
      </p>
      <h2 className={styles.title}>Let&apos;s work together.</h2>

      <ul className={styles.list}>
        {SOCIALS.map((s) => (
          <li key={s.name}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" className={styles.row}>
              <span className={styles.name}>
                <Roll text={s.name} />
              </span>
              <span className={styles.handle}>{s.handle}</span>
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>

      <footer className={styles.foot}>
        <span>© 2026 {SITE.name}</span>
        <span>Building stuff that matters</span>
      </footer>
    </section>
  );
}
