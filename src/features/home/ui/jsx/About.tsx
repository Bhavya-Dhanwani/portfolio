'use client';

import { useSyncExternalStore } from 'react';
import { ABOUT, SITE, ageOn } from '../../content';
import styles from '../css/About.module.css';

const noop = () => () => {};
const todayAge = () => String(ageOn(new Date()));

/**
 * Who I am, as one poster: me walking in down the middle, the headline split either side of me
 * (first half top left, second half bottom right) and a line of story in each empty corner.
 */
export default function About() {
  // worked out in the visitor's browser, so it turns over on my birthday without a rebuild
  // (the server leaves it blank; the loader covers the page until it is filled in)
  const age = useSyncExternalStore(noop, todayAge, () => '');
  const [left, right] = ABOUT.line;
  const [born, dreams] = ABOUT.body;
  return (
    <section id="about" className={styles.about} aria-label="About">
      <h2 className={styles.line}>
        <span className={styles.left}>{left}</span> <span className={styles.right}>{right}</span>
      </h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.me} src={ABOUT.image} width={460} height={1366} alt={`${SITE.name}, walking in with a coffee`} loading="lazy" />
      <p className={styles.born}>{born.replace('{age}', age)}</p>
      <p className={styles.dreams}>{dreams}</p>
    </section>
  );
}
