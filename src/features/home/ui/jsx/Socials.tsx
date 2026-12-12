'use client';

import { useEffect, useRef } from 'react';
import { SITE, SOCIALS } from '../../content';
import Roll from './Roll';
import { socialsScene } from './socialsScene';
import styles from '../css/Socials.module.css';

/**
 * Where to find me, closing the page (the hero's Contact button lands here): the headline, then
 * each place as its own logo, solid and big, over its name. They watch the
 * cursor, and the hovered one comes forward. Only the logo and its text can be clicked. The links are plain links, so they work with or without the 3D.
 */
export default function Socials() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => socialsScene(canvas.current!, [...list.current!.querySelectorAll('a')]), []);

  return (
    <section id="contact" className={styles.socials} aria-label="Socials">
      <h2 className={styles.title}>Let&apos;s work together.</h2>

      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <ul ref={list} className={styles.list}>
          {SOCIALS.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className={styles.link} data-mark={s.name}>
                <span className={styles.slot}>
                  <span className={styles.logo} data-logo />
                </span>
                <span className={styles.name}>
                  <Roll text={s.name} />
                </span>
                <span className={styles.handle}>{s.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className={styles.foot}>
        <span>© 2026 {SITE.name}</span>
        <span>Building stuff that matters</span>
      </footer>
    </section>
  );
}
