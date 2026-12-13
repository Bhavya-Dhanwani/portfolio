// helpers for the films. A film is one paused timeline; everything is placed with at(), drawn once, then moved.
window.__timelines = window.__timelines || {};
const root = document.getElementById('root');
const W = +root.dataset.width, H = +root.dataset.height, tall = H > W, u = Math.min(W, H) / 100;
root.style.setProperty('--u', u + 'px');
const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out', duration: 0.7 } });
let seed = 7;
const rnd = (a = 1, b) => ((seed = (seed * 16807) % 2147483647), b === undefined ? (seed / 2147483647) * a : a + (seed / 2147483647) * (b - a));
const px = (v, side) => (typeof v === 'string' ? (parseFloat(v) / 100) * side : v * u); // '50%' of the frame, or units
/** Adds a thing to a scene, centred at x, y (wide) or tx, ty (tall): '50%' of the frame or a number of units. */
const at = (into, { x = '50%', y = '50%', tx = x, ty = y, w, h, cls = '', css = '', html = '' }) => {
  const d = document.createElement('div');
  d.className = 'a ' + cls;
  d.innerHTML = html;
  (typeof into === 'string' ? document.querySelector(into) : into).append(d);
  d.style.cssText = css;
  if (w) d.style.width = px(w, W) + 'px';
  if (h) d.style.height = px(h, H) + 'px';
  d.style.left = px(tall ? tx : x, W) + 'px';
  d.style.top = px(tall ? ty : y, H) + 'px';
  gsap.set(d, { xPercent: -50, yPercent: -50 });
  return d;
};
/** Nothing to see of it before t. */
const show = (els, t) => (gsap.set(els, { opacity: 0 }), tl.set(els, { opacity: 1 }, t));
/** A condensed capital word stretched to fill a width and height: the size to set it in, and how tall to pull it. */
const fill = (word, wide, high, k = 0.39) => { const size = (wide * W) / (word.length * k); return { size, scaleY: (high * u) / (size * 0.73) }; };
/** A word stretched to `wide` of the frame and `high` units, its letters ready to move. k: how wide a letter of the font is. */
const big = (into, word, o, wide, high, color, k) => {
  const { size, scaleY } = fill(word, wide, high, k);
  const el = at(into, { ...o, css: `font-size:${size}px;line-height:0.8;white-space:nowrap;color:${color};${o.css || ''}`, html: letters(word) });
  gsap.set(el, { scaleY });
  return el;
};
const L = (el) => el.querySelectorAll('.l');
const img = (n) => `<img src="assets/${n}.webp" style="width:100%">`;
const I = (n) => `#s${n} .in`; // scene n
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const letters = (s, cls = 'l') => [...s].map((c) => `<span class="${cls}" style="display:inline-block">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
/** Opens a scene over the one before. */
const open = (id, t, how, duration = 0.75) => {
  const [a, b] = {
    up: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'], down: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'],
    left: ['inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)'], right: ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'],
    slant: ['polygon(0% 100%, 100% 130%, 100% 130%, 0% 100%)', 'polygon(0% -30%, 100% 0%, 100% 130%, 0% 100%)'],
  }[how] || [`circle(0% at ${how})`, `circle(125% at ${how})`];
  tl.fromTo(`#${id} .in`, { clipPath: a }, { clipPath: b, duration, ease: 'power3.inOut' }, t);
};
/** Counts a number up (or down) inside an element. */
const count = (el, from, to, t, duration, show = (v) => Math.round(v).toLocaleString('en-US'), ease = 'power2.out') => {
  const o = { v: from };
  el.textContent = show(from);
  tl.fromTo(o, { v: from }, { v: to, duration, ease, onUpdate: () => (el.textContent = show(o.v)) }, t);
};
/** Types text, one letter after the other. */
const type = (el, text, t, duration) => count(el, 0, text.length, t, duration, (v) => text.slice(0, Math.round(v)), 'none');
/** An svg path that draws itself. */
const draw = (path, t, duration = 0.8, ease = 'power2.inOut') => tl.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration, ease }, t);
const done = () => { window.__timelines[root.dataset.compositionId] = tl; tl.seek(0); };
