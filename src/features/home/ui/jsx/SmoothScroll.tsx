'use client';

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';

/**
 * Lenis smooth scrolling for the whole page. In-page links (#about, #contact) glide too.
 * It pauses while something locks the page (the loader sets overflow: hidden on <html>),
 * and stays off for people who ask for reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    const root = document.documentElement;
    let raf = 0;
    const tick = (now: number) => {
      const locked = root.style.overflow === 'hidden';
      if (locked && !lenis.isStopped) lenis.stop();
      else if (!locked && lenis.isStopped) lenis.start();
      lenis.raf(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
