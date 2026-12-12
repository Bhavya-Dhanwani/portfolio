'use client';

import { useEffect, useRef } from 'react';
import { CREATOR, EXPERIENCE, type Reel } from '../../content';
import ReelCard from './ReelCard';
import styles from '../css/Experience.module.css';

const HEAD = 0.62; // how far down the screen the tip of the line keeps

/**
 * What I have done, on one line. It starts under the headline, swings from one stop to the next as
 * the page scrolls, lighting each as it gets there, and ends over my reels.
 */
export default function Experience({ reels }: { reels: Reel[] }) {
  const road = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = road.current!;
    const svg = box.querySelector('svg')!;
    const [track, line] = svg.querySelectorAll('path');
    const tip = svg.querySelector('circle')!;
    const knots = [...box.querySelectorAll<HTMLElement>('[data-knot]')];
    let total = 0;

    // drawn from the tip down: wherever the line crosses HEAD, that is how much of it shows
    const draw = () => {
      const b = box.getBoundingClientRect();
      if (!total || !b.height) return; // scrolled before the line was laid, or the page is hidden
      const y = innerHeight * HEAD - b.top;
      let lo = 0;
      let hi = total;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        if (line.getPointAtLength(mid).y < y) lo = mid;
        else hi = mid;
      }
      line.style.strokeDashoffset = String(total - lo);
      const at = line.getPointAtLength(lo);
      tip.setAttribute('cx', String(at.x));
      tip.setAttribute('cy', String(at.y));
      for (const k of knots) k.closest('li')?.toggleAttribute('data-on', k.getBoundingClientRect().top - b.top <= y);
    };

    // through every knot, leaving and arriving straight down, so it only ever runs downwards
    const lay = () => {
      const b = box.getBoundingClientRect();
      const at = knots.map((k) => {
        const r = k.getBoundingClientRect();
        return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top];
      });
      let d = `M ${at[0][0]} 0`;
      let [x, y] = [at[0][0], 0];
      for (const [nx, ny] of at) {
        const mid = (y + ny) / 2;
        d += ` C ${x} ${mid}, ${nx} ${mid}, ${nx} ${ny}`;
        [x, y] = [nx, ny];
      }
      track.setAttribute('d', d);
      line.setAttribute('d', d);
      total = line.getTotalLength();
      line.style.strokeDasharray = String(total);
      draw();
    };

    const ro = new ResizeObserver(lay);
    ro.observe(box);
    addEventListener('scroll', draw, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener('scroll', draw);
    };
  }, []);

  return (
    <section id="experience" className={styles.experience} aria-label="Experience">
      <h2 className={styles.headline}>The story so far.</h2>
      <div ref={road} className={styles.road}>
        <svg className={styles.line} aria-hidden="true">
          <path />
          <path />
          <circle r="11" />
        </svg>
        <ol className={styles.stops}>
          {EXPERIENCE.map((s) => (
            <li key={s.title} className={styles.stop}>
              <i data-knot className={styles.knot} />
              <div className={styles.words}>
                <p className={styles.when}>{s.when}</p>
                <h3 className={styles.title}>{s.title}</h3>
                <p className={styles.text}>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <i data-knot className={styles.end} />
        <h3 className={styles.creator}>
          {CREATOR.lines.map((l) => (
            <span key={l}>{l} </span>
          ))}
        </h3>
        <p className={styles.creating}>{CREATOR.text}</p>
        <ul className={styles.reels} aria-label="My reels">
          {reels.map((r) => (
            <ReelCard key={r.href} reel={r} />
          ))}
        </ul>
      </div>
    </section>
  );
}
