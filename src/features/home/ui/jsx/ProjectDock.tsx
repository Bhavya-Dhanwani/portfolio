'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { dock, flat, veilOf } from './flight';
import { jumpTo } from './SmoothScroll';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/** How far each film had got, so it plays on when its project's page takes over. */
const played = new Map<string, number>();

/**
 * Runs a project's page. It turns the scroll into the numbers its styles move by, plays the films, and
 * opens the next project once the page has been scrolled past its end. It also hands the page's pictures
 * (data-pic) and names (data-name) to the flight between pages (flight.ts).
 */
export default function ProjectDock({ slug }: { slug: string }) {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = mark.current!.closest('main')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = page.querySelector<HTMLElement>('[data-next]');
    const story = page.querySelector('[data-story]');
    const points = [...page.querySelectorAll<HTMLElement>('[data-point]')];
    const [film, after] = page.querySelectorAll('video');
    const mine = film?.dataset.slug === slug ? film : undefined;
    const theirs = mine ? after : film;
    const run = (v: HTMLVideoElement | undefined, on: boolean) => {
      if (!v || still || v.paused !== on) return;
      if (on) v.play().catch(() => {}); // a phone saving power may say no: the poster stays
      else v.pause();
    };

    let end = 0; // when the next project's page was fully in view
    const move = () => {
      if (!page.offsetHeight) return; // hidden: another page is shown
      const h = innerHeight;
      const set = (name: string, v: number) => page.style.setProperty(name, v.toFixed(4));
      set('--seen', clamp(scrollY / h));
      const s = story?.getBoundingClientRect();
      set('--read', s ? smooth(clamp((h * 0.8 - s.top) / (h * 0.3))) * smooth(clamp((s.bottom - h * 0.1) / (h * 0.3))) : 0);
      // the picture turns to face whichever point is passing
      let turn = 0;
      points.forEach((li, i) => {
        const b = li.getBoundingClientRect();
        turn += (i % 2 ? 1 : -1) * smooth(clamp(1 - Math.abs(b.top + b.height / 2 - h / 2) / (h * 0.5)));
      });
      set('--turn', turn);
      const b = next?.getBoundingClientRect();
      const q = b ? clamp((h * 0.6 - b.top) / (b.height - h * 0.4)) : 0;
      set('--rise', smooth(clamp(q / 0.55)));
      set('--wipe', smooth(clamp((q - 0.55) / 0.42)));
      page.toggleAttribute('data-opening', q > 0.55);
      if (q > 0.995) end ||= performance.now();
      else end = 0;
      run(theirs, q > 0);
      run(mine, q < 0.99);
    };
    move();
    if (mine) mine.currentTime = played.get(slug) ?? 0;

    // scrolled on past the end, for a moment and on purpose: that opens the next one
    const off = new AbortController();
    const on = { signal: off.signal, passive: true };
    let push = 0;
    const further = (by: number) => {
      if (by <= 0 || !end || performance.now() - end < 350) return void (push = 0);
      push += by;
      if (push < 240) return;
      push = -Infinity; // once
      next!.querySelector('a')!.click();
    };
    let finger = 0;
    addEventListener('scroll', move, on);
    addEventListener('resize', move, on);
    addEventListener('wheel', (e) => further(e.deltaY), on);
    addEventListener('touchstart', (e) => (finger = e.touches[0].clientY), on);
    addEventListener('touchmove', (e) => (further((finger - e.touches[0].clientY) * 2), (finger = e.touches[0].clientY)), on);

    return () => {
      off.abort();
      for (const v of [mine, theirs]) {
        if (v?.currentTime) played.set(v.dataset.slug!, v.currentTime);
        v?.pause();
      }
    };
  }, [slug]);

  useLayoutEffect(() => {
    const page = mark.current!.closest('main')!;
    return dock({
      place: `/work/${slug}`,
      pics: () =>
        [...page.querySelectorAll<HTMLImageElement>('img[data-pic]')].map((img) => {
          const name = page.querySelector<HTMLElement>(`[data-name="${img.dataset.pic}"]`)!;
          return {
            slug: img.dataset.pic!,
            text: name.dataset.text!,
            image: () => (img.naturalWidth ? img : undefined),
            pose: () => flat(img),
            name: () => {
              const { left, top } = name.getBoundingClientRect();
              return { x: left, y: top, size: parseFloat(getComputedStyle(name).fontSize) };
            },
            hide: (on, named) => {
              img.style.opacity = on ? '0' : '';
              name.style.opacity = on && named ? '0' : '';
            },
          };
        }),
      ready: (from) => from === '/' && jumpTo(0), // also when the browser goes forward to it
      copy: () => {
        const twin = page.cloneNode(true) as HTMLElement;
        // a copied film is blank: a picture of its current frame stands in
        const films = page.querySelectorAll('video');
        twin.querySelectorAll('video').forEach((v, i) => {
          const f = films[i];
          if (f.readyState < 2) return;
          const c = document.createElement('canvas');
          [c.width, c.height] = [f.videoWidth, f.videoHeight];
          c.getContext('2d')!.drawImage(f, 0, 0);
          v.replaceWith(c);
        });
        const veil = veilOf(twin, scrollY);
        veil.style.background = '#111';
        return veil;
      },
    });
  }, [slug]);

  return <span ref={mark} hidden />;
}
