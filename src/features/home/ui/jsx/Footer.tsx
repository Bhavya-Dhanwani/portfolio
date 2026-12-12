'use client';

import { useEffect, useRef } from 'react';
import { SITE } from '../../content';
import { crowdScene } from './crowdScene';
import Roll from './Roll';
import styles from '../css/Footer.module.css';

const STOPS = ['Work', 'Skills', 'About', 'Contact'];

/**
 * The end of the page: me as an ink drawing, looking at you, standing still while a crowd rushes
 * past (crowdScene.ts). My shoes are the only colour in it.
 */
export default function Footer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => crowdScene(canvas.current!), []);

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <p className={styles.thanks}>
          Everyone&apos;s in a rush.
          <br />
          Thanks for stopping by.
        </p>
        <nav aria-label="Footer" className={styles.nav}>
          {STOPS.map((s) => (
            <a key={s} href={`#${s.toLowerCase()}`}>
              <Roll text={s} />
            </a>
          ))}
          <a href="#top" className={styles.up}>
            <Roll text="Back to top" /> ↑
          </a>
        </nav>
      </div>

      <canvas ref={canvas} className={styles.crowd} role="img" aria-label={`A sketch of ${SITE.name} standing still in a rushing crowd`} />

      <p className={styles.small}>
        <span>© 2026 {SITE.name}</span>
        <span>Building stuff that matters</span>
      </p>
    </footer>
  );
}
