'use client';

import { useEffect } from 'react';

/**
 * The hero's small reactions, as numbers its CSS moves things by: --sy is how far the hero has
 * scrolled away (0 to 1), and --bx / --by pull the Contact button towards the cursor. All still for
 * people who ask for reduced motion.
 */
export default function HeroPlay() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.getElementById('top')!;
    const button = hero.querySelector<HTMLElement>('[data-pull]')!;
    const off = new AbortController();
    const on = { signal: off.signal };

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
    const frame = () => {
      if (scrollY < innerHeight) hero.style.setProperty('--sy', (scrollY / innerHeight).toFixed(4));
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
