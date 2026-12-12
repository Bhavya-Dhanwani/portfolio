'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

let lenis: Lenis | null = null;

/** Scrolls the page to `top`, gliding when Lenis is on. */
export function glideTo(top: number) {
  if (lenis) lenis.scrollTo(top, GLIDE);
  else window.scrollTo(0, top);
}

/** Every jump takes the same time and eases in and out, however far it goes. */
const GLIDE = { duration: 1.3, easing: (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2) };

/**
 * Lenis smooth scrolling for the whole page. In-page links (#about, #contact) glide too.
 * It pauses while something locks the page (the loader sets overflow: hidden on <html>),
 * and stays off for people who ask for reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = (lenis = new Lenis({ lerp: 0.11, anchors: GLIDE }));
    const root = document.documentElement;
    let raf = 0;
    const tick = (now: number) => {
      const locked = root.style.overflow === 'hidden';
      if (locked && !l.isStopped) l.stop();
      else if (!locked && l.isStopped) l.start();
      l.raf(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
