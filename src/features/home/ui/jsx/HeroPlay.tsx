'use client';

import { useEffect } from 'react';

/**
 * The hero's small reactions, as numbers its CSS moves things by: --mx / --my say where the cursor
 * or finger is (-1 to 1, eased), --sy how far the hero has scrolled away (0 to 1), and --bx / --by
 * pull the Contact button towards the cursor. All still for people who ask for reduced motion.
 */
export default function HeroPlay() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.getElementById('top')!;
    const button = hero.querySelector<HTMLElement>('[data-pull]')!;
    const off = new AbortController();
    const on = { signal: off.signal };
    const to = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };

    const point = (e: PointerEvent) => {
      to.x = (e.clientX / innerWidth) * 2 - 1;
      to.y = (e.clientY / innerHeight) * 2 - 1;
    };
    const rest = () => (to.x = to.y = 0);
    hero.addEventListener('pointermove', point, on);
    hero.addEventListener('pointerdown', point, on);
    hero.addEventListener('pointerleave', rest, on); // a lifted finger leaves too
    hero.addEventListener('pointercancel', rest, on);

    const pull = (x: number, y: number) => {
      button.style.setProperty('--bx', `${x}px`);
      button.style.setProperty('--by', `${y}px`);
    };
    button.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = button.parentElement!.getBoundingClientRect(); // the button's right end, unmoved
        pull((e.clientX - r.right + button.offsetWidth / 2) * 0.25, (e.clientY - r.top - r.height / 2) * 0.4);
      },
      on,
    );
    button.addEventListener('pointerleave', () => pull(0, 0), on);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const ease = 1 - Math.exp(-(now - last) / 160);
      last = now;
      if (scrollY < innerHeight) {
        at.x += (to.x - at.x) * ease;
        at.y += (to.y - at.y) * ease;
        hero.style.setProperty('--mx', at.x.toFixed(4));
        hero.style.setProperty('--my', at.y.toFixed(4));
        hero.style.setProperty('--sy', (scrollY / innerHeight).toFixed(4));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      off.abort();
    };
  }, []);
  return null;
}
