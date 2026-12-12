'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Project } from '../../content';
import Roll from './Roll';
import { glideTo } from './SmoothScroll';
import { mountWorkScene } from './workScene';
import styles from '../css/Work.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

/** Scrolls project i of n to the middle of the wall. */
function glideToProject(track: HTMLElement, i: number, n: number) {
  const t = (i + 0.25) / (n - 0.5); // where the scene's dwell() lands exactly on i
  glideTo(track.getBoundingClientRect().top + scrollY + t * (track.offsetHeight - innerHeight));
}

/**
 * Selected work, on the same white page as the hero. One screenshot per project rises in as the
 * section comes up and hangs on a curved wall (workScene.ts); scrolling slides the wall so each
 * project comes to the middle. Under the wall, the one in the middle: number and name on the left; what it is,
 * what it is built with and where to see it on the right.
 */
export default function Work({ projects }: { projects: Project[] }) {
  const N = projects.length;
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const peek = useRef({ i: -1 }); // the project whose name is hovered in the list
  const [active, setActive] = useState(-1); // -1: none in the middle yet

  // the wall; its typeset covers need the fonts first
  useEffect(() => {
    let stop: (() => void) | undefined;
    let dead = false;
    document.fonts.ready.then(() => {
      if (dead || !canvas.current || !track.current) return;
      const el = track.current;
      const go = (i: number) => glideToProject(el, i, projects.length);
      stop = mountWorkScene(canvas.current, el, projects, setActive, go, peek.current, pill.current!);
    });
    return () => {
      dead = true;
      stop?.();
    };
  }, [projects]);

  const on = active >= 0;
  const at = Math.max(active, 0);
  const p = projects[at];

  return (
    <section id="work" className={styles.work} aria-label="Selected work">
      <div ref={track} className={styles.track} style={{ '--n': N } as CSSProperties}>
        <div className={styles.stage}>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
          <span ref={pill} className={styles.pill} aria-hidden="true" />

          <p className={styles.label}>
            <span className={styles.dot} aria-hidden="true" />
            Selected work
          </p>
          <p className={styles.count}>
            <span key={at} className={styles.up}>
              {on ? pad(at + 1) : '00'}
            </span>
            &nbsp;/ {pad(N)}
          </p>

          <article key={at} className={styles.panel} data-hidden={!on || undefined} aria-live="polite">
            <div className={styles.side}>
              <p className={styles.kicker}>Project {pad(at + 1)}</p>
              <h3 className={styles.name}>{p.name}</h3>
            </div>
            <div className={styles.body}>
              <p className={styles.what}>{p.what}</p>
              <p className={styles.stack}>{p.stack.join('  /  ')}</p>
              <p className={styles.links}>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className={styles.code}>
                  <Roll text="GitHub" /> ↗
                </a>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noopener noreferrer" className={styles.live}>
                    <span className={styles.ping} aria-hidden="true" />
                    <Roll text="Live site" /> ↗
                  </a>
                )}
              </p>
            </div>
          </article>

          <nav className={styles.nav} aria-label="Projects">
            {projects.map((q, i) => (
              <button
                key={q.name}
                type="button"
                onClick={() => glideToProject(track.current!, i, N)}
                onPointerEnter={() => (peek.current.i = i)}
                onPointerLeave={() => (peek.current.i = -1)}
                aria-current={i === active || undefined}
              >
                <span>{pad(i + 1)}</span> {q.name}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
