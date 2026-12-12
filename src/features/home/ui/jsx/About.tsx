'use client';

import { useSyncExternalStore } from 'react';
import { ABOUT, SITE, ageOn } from '../../content';
import AboutPlay from './AboutPlay';
import styles from '../css/About.module.css';

const noop = () => () => {};
const todayAge = () => String(ageOn(new Date()));

/** A word in single letters, so each can stretch on its own (AboutPlay). */
const spell = (word: string) =>
  [...word].map((ch, i) => (
    <span key={i} data-letter className={styles.ch}>
      {ch === ' ' ? '\u00a0' : ch}
    </span>
  ));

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
      <AboutPlay />
      <h2 className={styles.line} aria-label={`${left} ${right}`}>
        <span className={styles.left} aria-hidden="true">
          {spell(left)}
        </span>
        <span className={styles.right} aria-hidden="true">
          {spell(right)}
        </span>
      </h2>
      <div className={styles.me}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ABOUT.image} width={460} height={1366} alt={`${SITE.name}, walking in with a coffee`} loading="lazy" />
        {/* the same picture in ink, seen only through the spotlight (AboutPlay) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-ink className={styles.ink} src={ABOUT.ink} width={460} height={1366} alt="" loading="lazy" />
      </div>
      <p className={styles.born}>{born.replace('{age}', age)}</p>
      <p className={styles.dreams}>{dreams}</p>
    </section>
  );
}
