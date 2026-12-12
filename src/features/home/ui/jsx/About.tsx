import { ABOUT } from '../../content';
import styles from '../css/About.module.css';

/**
 * Who I am, on the same white page: the label up top like the other sections, one big line in
 * the wide type, then two short lines and my name as a sign-off, set to the right.
 */
export default function About() {
  return (
    <section id="about" className={styles.about} aria-label="About">
      <p className={styles.label}>
        <span className={styles.dot} aria-hidden="true" />
        Who am I
      </p>
      <h2 className={styles.line}>{ABOUT.line}</h2>
      <div className={styles.body}>
        {ABOUT.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className={styles.sign}>{ABOUT.sign}</p>
      </div>
    </section>
  );
}
