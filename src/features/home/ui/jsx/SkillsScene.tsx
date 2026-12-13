'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { scene3d } from './scene3d';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  siApachekafka, siArduino, siCplusplus, siCss, siDocker, siExpress, siGit, siGraphql, siGreensock,
  siHtml5, siJavascript, siJsonwebtokens, siKubernetes, siLinux,
  siMongodb, siMysql, siNextdotjs, siNginx, siNodedotjs, siPhp, siPostgresql, siPython,
  siRabbitmq, siReact, siRedis, siTailwindcss, siThreedotjs, siTypescript,
} from 'simple-icons';
import { CONCEPT_ICONS } from '../../conceptIcons';
import type { Skill } from '../../content';
import type { Icon } from '../../icons';
import { jumpTo } from './SmoothScroll';
import styles from '../css/Skills.module.css';

/** Real brand marks (Simple Icons, CC0). Ideas with no brand mark get a Tabler outline icon. */
const LOGOS: Record<string, Icon> = {
  JavaScript: siJavascript, TypeScript: siTypescript, Python: siPython, 'C / C++': siCplusplus,
  PHP: siPhp, React: siReact, 'Next.js': siNextdotjs, HTML5: siHtml5, CSS: siCss, 'Tailwind CSS': siTailwindcss, GSAP: siGreensock,
  'Three.js': siThreedotjs, 'Node.js': siNodedotjs, Express: siExpress, GraphQL: siGraphql,
  Kafka: siApachekafka, RabbitMQ: siRabbitmq, 'JWT / OAuth': siJsonwebtokens,
  MongoDB: siMongodb, MySQL: siMysql,
  PostgreSQL: siPostgresql, Redis: siRedis, Docker: siDocker, Kubernetes: siKubernetes,
  Nginx: siNginx, Linux: siLinux, Git: siGit, Arduino: siArduino,
};
// AWS has no free brand mark: its cards use AWS's own colours (squid ink, and the orange and
// green of its compute and storage service icons)
const AWS_BG: Record<string, string> = { AWS: '#232f3e', EC2: '#ed7100', EKS: '#ed7100', Lambda: '#ed7100', S3: '#7aa116' };

const FIGURE = '/me/me.glb?v=21'; // bump when the model changes so browsers drop the cached one

const CARD_W = 300;
const CARD_H = 370;
const ICON = 150; // every icon fills the same square
const light = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 160;
};
// marks copied from the brand's own SVG (jwt.io, and LangChain's GitHub repos): their real colours,
// on their own card colour. A part is [path, fill (null: the card's text colour), stroke width]
type Mark = { grid: number; at?: number; bg?: string; parts: [string, string | null, number?][] };
const MULTI: Record<string, Mark> = {
  LangChain: {
    grid: 62,
    at: 19,
    bg: '#161f34',
    parts: [
      ['M54.2612 54.2583L63.1942 45.3253C67.8979 40.6215 67.8979 32.9952 63.1942 28.2914C58.4904 23.5877 50.8641 23.5877 46.1603 28.2914L37.2273 37.2244', '#7fc8ff', 12.0389],
      ['M45.7427 45.7411L36.8098 54.6741C32.106 59.3779 32.106 67.0042 36.8098 71.7079C41.5135 76.4117 49.1398 76.4117 53.8436 71.7079L62.7766 62.775', '#7fc8ff', 12.0389],
    ],
  },
  LangGraph: {
    grid: 62,
    at: 19,
    bg: '#161f34',
    parts: [
      ['M32.1494 67.8578H45.2266C45.2246 75.0776 39.3716 80.9299 32.1514 80.9301C24.9301 80.9299 19.0756 75.0761 19.0752 67.8549C19.0752 60.634 24.9288 54.7799 32.1494 54.7787V67.8578ZM67.8691 54.7787C75.0906 54.7789 80.9443 60.6334 80.9443 67.8549C80.944 75.076 75.0904 80.9299 67.8691 80.9301C60.6488 80.9299 54.7949 75.0777 54.793 67.8578H67.8594V54.7787C67.8626 54.7787 67.8659 54.7787 67.8691 54.7787ZM67.8691 19.0756C75.0906 19.0758 80.9443 24.9303 80.9443 32.1517C80.944 39.373 75.0904 45.2267 67.8691 45.2269C67.8659 45.2269 67.8626 45.226 67.8594 45.226V32.1478H54.793C54.795 24.928 60.6489 19.0757 67.8691 19.0756ZM32.1514 19.0756C39.3716 19.0757 45.2246 24.928 45.2266 32.1478H32.1494V45.226C24.929 45.2248 19.0755 39.3724 19.0752 32.1517C19.0752 24.9302 24.9299 19.0757 32.1514 19.0756Z', '#7fc8ff'],
    ],
  },
  'JWT / OAuth': {
    grid: 32,
    parts: [
      ['M18.3683 8.60806V0H13.5682V8.60806L15.9683 11.9041L18.3683 8.60806Z', null],
      ['M13.5682 23.3919V32H18.3683V23.3919L15.9683 20.0959L13.5682 23.3919Z', null],
      ['M18.3684 23.3928L23.4244 30.3689L27.3285 27.5208L22.2404 20.5768L18.3684 19.2968V23.3928Z', '#3ec6eb'],
      ['M13.5682 8.60823L8.51218 1.63218L4.60815 4.4802L9.69619 11.4243L13.5682 12.7043V8.60823Z', '#3ec6eb'],
      ['M9.69607 11.4244L1.50401 8.76841L0 13.3444L8.19206 16.0005L12.0961 14.7525L9.69607 11.4244Z', '#ff44dd'],
      ['M19.8402 17.2478L22.2402 20.5758L30.4323 23.2319L31.9363 18.6558L23.7442 15.9998L19.8402 17.2478Z', '#ff44dd'],
      ['M23.7442 16.0005L31.9363 13.3444L30.4323 8.76841L22.2402 11.4244L19.8402 14.7525L23.7442 16.0005Z', '#635dff'],
      ['M8.19206 15.9998L0 18.6558L1.50401 23.2319L9.69607 20.5758L12.0961 17.2478L8.19206 15.9998Z', '#635dff'],
      ['M9.69619 20.5768L4.60815 27.5208L8.51218 30.3689L13.5682 23.3928V19.2968L9.69619 20.5768Z', '#ff4f40'],
      ['M22.2404 11.4243L27.3285 4.4802L23.4244 1.63218L18.3684 8.60823V12.7043L22.2404 11.4243Z', '#ff4f40'],
    ],
  },
};

/** The card's solid colour: the brand's own, near black for black brands. */
function cardBg(name: string, brand?: Icon) {
  let bg = brand ? `#${brand.hex}` : (AWS_BG[name] ?? '#151515');
  if (name === 'Python') bg = '#1e415e';
  if (MULTI[name]?.bg) return MULTI[name].bg!;
  if (MULTI[name] || (!light(bg) && parseInt(bg.slice(1), 16) < 0x202020)) bg = '#151515';
  return bg;
}

/** Split a name over two lines at the space nearest its middle, if it is too wide for one. */
function lines(x: CanvasRenderingContext2D, name: string, max: number) {
  if (x.measureText(name).width <= max || !name.includes(' ')) return [name];
  const words = name.split(' ');
  let best = 1;
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(x.measureText(words.slice(0, i).join(' ')).width - x.measureText(words.slice(i).join(' ')).width);
    if (d < gap) [gap, best] = [d, i];
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

/**
 * Every card is drawn the same way: a solid card in the technology's own colour, its icon in
 * the same square in the middle, its name in the same type under it. Python and JWT keep their
 * real colours.
 */
function logo(name: string, font: string, brand?: Icon) {
  const c = document.createElement('canvas');
  c.width = CARD_W;
  c.height = CARD_H;
  const x = c.getContext('2d')!;
  const bg = cardBg(name, brand);
  const fg = light(bg) ? '#111111' : '#ffffff';
  x.fillStyle = bg;
  x.beginPath();
  x.roundRect(0, 0, CARD_W, CARD_H, 30);
  x.fill();

  const ix = (CARD_W - ICON) / 2;
  const iy = 70;
  const multi = MULTI[name];
  x.save();
  x.translate(ix, iy);
  if (name === 'Python') {
    x.drawImage(python(brand!.path, ICON), 0, 0);
  } else if (multi) {
    x.scale(ICON / multi.grid, ICON / multi.grid);
    x.translate(-(multi.at ?? 0), -(multi.at ?? 0));
    for (const [d, col, w] of multi.parts) {
      if (w) {
        x.strokeStyle = col ?? fg;
        x.lineWidth = w;
        x.stroke(new Path2D(d));
      } else {
        x.fillStyle = col ?? fg;
        x.fill(new Path2D(d));
      }
    }
  } else if (brand) {
    x.scale(ICON / 24, ICON / 24);
    x.fillStyle = fg;
    x.fill(new Path2D(brand.path));
  } else {
    x.scale(ICON / 24, ICON / 24);
    x.strokeStyle = name === 'AWS' ? '#ff9900' : fg;
    x.lineWidth = 1.6;
    x.lineCap = x.lineJoin = 'round';
    (CONCEPT_ICONS[name] ?? ['M7 8l-4 4l4 4', 'M17 8l4 4l-4 4', 'M14 4l-4 16']).forEach((d) => x.stroke(new Path2D(d)));
  }
  x.restore();

  x.fillStyle = fg;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `600 28px ${font}`;
  const rows = lines(x, name, CARD_W - 48);
  rows.forEach((r, i) => x.fillText(r, CARD_W / 2, CARD_H - 66 + (i - (rows.length - 1) / 2) * 32, CARD_W - 40));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The Python mark in its real colours: blue, with the lower snake flood filled yellow. */
function python(path: string, size: number) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  x.scale(size / 24, size / 24);
  x.fillStyle = '#4b8bbe';
  x.fill(new Path2D(path));
  const img = x.getImageData(0, 0, size, size);
  const d = img.data;
  const stack = [[Math.round(size * 0.42), Math.round(size * 0.85)]];
  while (stack.length) {
    const [px, py] = stack.pop()!;
    if (px < 0 || py < 0 || px >= size || py >= size) continue;
    const i = (py * size + px) * 4;
    if (d[i + 3] < 40 || d[i] === 0xff) continue;
    d[i] = 0xff;
    d[i + 1] = 0xd4;
    d[i + 2] = 0x3b;
    stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }
  x.putImageData(img, 0, 0);
  return c;
}

/** Logos read the right way round from both sides, and only the mark itself is drawn. */
/**
 * The cards, as 6G Studio shades theirs (ported from their site): cards further back go a touch
 * greyer and paler, cards turned away a touch darker. Coming in and going out, a card shows its
 * own colour with a band of light crossing it on the slant every 1.6 s, and the logo fades in
 * over it (uLoad); going out it also washes into the white page (uHide). Both sides read right.
 */
const VERT = `varying vec2 vUv; varying float vBack; varying float vFacing;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vBack = clamp((-mv.z - 14.0) / 3.0, 0.0, 1.0);
  vFacing = abs(dot(normalize(normalMatrix * vec3(0.0, 0.0, 1.0)), normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `uniform sampler2D map; uniform float uAlpha; uniform float uLoad; uniform float uHide;
uniform float uClock; uniform vec3 uTint; uniform float uHover;
varying vec2 vUv; varying float vBack; varying float vFacing;
void main(){
  vec2 uv = vUv;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
  vec4 c = texture2D(map, uv);
  vec3 col = c.rgb;
  if (uLoad > 0.0) {
    float at = fract(uClock / 1.6) * 2.2 - 0.6;
    float band = exp(-pow((vUv.x * 0.8 + vUv.y * 0.2 - at) * 3.5, 2.0));
    vec3 lit = pow(mix(pow(uTint, vec3(1.0 / 2.2)), vec3(1.0), band * 0.3), vec3(2.2));
    col = mix(col, lit, uLoad);
  }
  float back = vBack * (1.0 - uHover);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), back * 0.15);
  col *= mix(0.9, 1.0, vFacing);
  col = mix(col, vec3(1.0), back * 0.15 + uHide);
  float a = c.a * uAlpha;
  if (a < 0.02) discard;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

/**
 * The wormhole: a clear, straight glass tube down the middle of the screen with me falling inside
 * it. It is fixed in the world the cards hang in, so its marks run up past me as I fall (uTravel). Glass on
 * a white page is its edges: they darken where the wall turns away, two long highlights run down the
 * front, and dashes of ink race along the wall with the fall.
 */
const TUBE_VERT = `uniform float uR; uniform float uTall; uniform float uTravel;
varying vec3 vN; varying vec3 vP; varying vec2 vAt;
void main(){
  vec4 mv = modelViewMatrix * vec4(position * vec3(uR, uTall, uR), 1.0);
  vN = normalMatrix * vec3(position.x, 0.0, position.z);
  vP = mv.xyz;
  vAt = vec2(uv.x, position.y * uTall - uTravel);
  gl_Position = projectionMatrix * mv;
}`;
const TUBE_FRAG = `uniform float uClock; uniform float uFront;
varying vec3 vN; varying vec3 vP; varying vec2 vAt;
float hash(float n){ return fract(sin(n * 91.7) * 4375.5); }
void main(){
  vec3 n = normalize(vN);
  float turned = 1.0 - abs(dot(n, normalize(-vP)));
  vec3 col = mix(vec3(0.45, 0.6, 0.7), vec3(0.03, 0.05, 0.08), smoothstep(0.75, 1.0, turned));
  float a = 0.04 + 0.26 * pow(turned, 2.2) + 0.6 * pow(turned, 9.0);
  // the dashes: each lane its own length and speed, thin, tapering at the tail
  float lanes = vAt.x * 34.0;
  float id = floor(lanes) + uFront * 50.0;
  float run = fract(vAt.y * (0.1 + 0.08 * hash(id)) - uClock * (0.12 + 0.2 * hash(id + 7.0)) + hash(id + 3.0));
  float len = 0.12 + 0.3 * hash(id + 11.0);
  float dash = smoothstep(0.0, len, run) * step(run, len);
  float thin = 1.0 - smoothstep(0.02, 0.02 + fwidth(lanes) * 1.2, abs(fract(lanes) - 0.5));
  float ink = dash * thin * step(hash(id + 5.0), mix(0.75, 0.3, uFront)) * mix(0.5, 0.35, uFront);
  col = mix(col, vec3(0.006), ink);
  a = max(a, ink);
  // light along the front wall
  float shine = uFront * (0.75 * exp(-pow((n.x + 0.74) * 16.0, 2.0)) + 0.4 * exp(-pow((n.x - 0.82) * 30.0, 2.0)));
  col = mix(col, vec3(1.0), shine);
  a = max(a, shine);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

/**
 * The final picture: the cards behind me, then me with 6G's hover trail, then the cards in front.
 */
const GLASS = `uniform sampler2D scene; uniform sampler2D avatar; uniform sampler2D ahead; uniform float time; varying vec2 vUv;
uniform float uBand;
// 6G's lens at the top and bottom of the screen, where the cards come in and go out: in a band
// there the picture widens about the middle and is pulled along to the edge, stretched
vec2 lens(vec2 uv, float spread) {
  float d = min(uv.y, 1.0 - uv.y);
  float t = clamp(1.0 - d / uBand, 0.0, 1.0);
  float k = t * t * (3.0 - 2.0 * t) * spread;
  float x = 0.5 + (uv.x - 0.5) / (1.0 + 0.3 * k);
  float ds = uBand - max(uBand - d, 0.0) / (1.0 + 0.9 * k);
  ds = d < uBand ? ds : d;
  return vec2(x, uv.y < 0.5 ? ds : 1.0 - ds);
}
// read through the lens, red and blue a touch apart
vec4 seen(sampler2D tex, vec2 uv) {
  vec4 c = texture2D(tex, uv);
  if (min(uv.y, 1.0 - uv.y) < uBand) {
    c = texture2D(tex, lens(uv, 1.0));
    c.r = texture2D(tex, lens(uv, 1.1)).r;
    c.b = texture2D(tex, lens(uv, 0.9)).b;
  }
  return c;
}
uniform sampler2D uTrail; uniform float uTrailOn; uniform float uTrailBlur; uniform float uTrailWarp;
uniform vec3 uTrailLow; uniform vec3 uTrailMid; uniform vec3 uTrailHigh; uniform vec2 uTrailGlow;
// the trail field, blurred on the way out (9 taps, 1 2 1): the grid itself stays crisp
vec4 trailField(vec2 uv) {
  float r = uTrailBlur;
  return (
    texture2D(uTrail, uv + vec2(-r, -r)) + texture2D(uTrail, uv + vec2(r, -r)) +
    texture2D(uTrail, uv + vec2(-r, r)) + texture2D(uTrail, uv + vec2(r, r)) +
    2.0 * (texture2D(uTrail, uv + vec2(0.0, -r)) + texture2D(uTrail, uv + vec2(-r, 0.0)) +
           texture2D(uTrail, uv + vec2(r, 0.0)) + texture2D(uTrail, uv + vec2(0.0, r))) +
    4.0 * texture2D(uTrail, uv)
  ) / 16.0;
}
// red, then pink, then hot by the cursor's speed, with a bloom where it is strongest
vec3 trailColor(float b) {
  float speed = clamp(b, 0.0, 1.0);
  vec3 ramp = mix(mix(uTrailLow, uTrailMid, smoothstep(0.0, 0.5, speed)), uTrailHigh, smoothstep(0.5, 1.0, speed));
  float glow = clamp(pow(uTrailGlow.y / max(1.0 - speed, 0.001), 1.4), 0.0, 4.0);
  return ramp * speed * (1.0 + glow) * uTrailGlow.x;
}
// added on display values (linear in, linear out), so strong strokes burn through to white
vec3 withTrail(vec3 linear, vec3 trail) {
  vec3 shown = clamp(sRGBTransferOETF(vec4(linear, 1.0)).rgb + trail, 0.0, 1.0);
  return sRGBTransferEOTF(vec4(shown, 1.0)).rgb;
}
// the wormholes at the top and bottom of the screen, where the logos come and go, and how strongly
// they take me (only while I'm coming in or going out)
uniform float uGate; uniform float uGateOn;
void main(){
  vec3 col = seen(scene, vUv).rgb;
  // me, drawn on my own: where the trail runs, my pixels are pushed along the stroke and lit up
  bool on = uTrailOn > 0.5;
  vec4 field = on ? trailField(vUv) : vec4(0.0);
  // in a wormhole I'm on the hover trail's own grid of pixels, pulled to the edge, red and blue
  // split, lit red, pink and white like a fast stroke; the nearer the edge the more, until I'm gone
  float d = min(vUv.y, 1.0 - vUv.y);
  float k = uGateOn * (1.0 - smoothstep(0.0, uGate, d));
  vec2 su = vUv + field.rg * uTrailWarp;
  vec4 av;
  if (k > 0.001) {
    // stretched like the logos in their lens: widened about the middle and pulled out to the edge
    float ds = uGate - (uGate - d) / (1.0 + 1.6 * k);
    su.x = 0.5 + (su.x - 0.5) / (1.0 + 0.35 * k);
    su.y = vUv.y < 0.5 ? ds : 1.0 - ds;
    su += field.rg * uTrailWarp;
    // the trail's pixels, drawn out into tall streaks the nearer the edge
    vec2 grid = vec2(240.0, 240.0 / (1.0 + 5.0 * k));
    vec2 px = (floor(su * grid) + 0.5) / grid;
    su = mix(su, px, smoothstep(0.0, 0.3, k));
    av = texture2D(avatar, su);
    av.r = texture2D(avatar, su + vec2(0.006 * k, 0.0)).r;
    av.b = texture2D(avatar, su - vec2(0.006 * k, 0.0)).b;
    av *= 1.0 - smoothstep(0.55, 1.0, k);
  } else {
    av = texture2D(avatar, su);
  }
  if (av.a > 0.002) {
    vec3 lin = av.rgb / av.a;
    float burn = max(on ? field.b : 0.0, k * 1.1);
    vec3 him = burn > 0.0 ? withTrail(lin, trailColor(burn)) : lin;
    col = col * (1.0 - av.a) + him * av.a;
  }
  // logos passing in front of me
  vec4 fr = seen(ahead, vUv);
  col = col * (1.0 - fr.a) + fr.rgb;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/**
 * I fall down a glass tube while my skills rise past it in a zigzag, one to the left, one to
 * the right, each once. Scrolling moves them, dragging me turns me, hovering a card lifts it.
 * Paused while off screen.
 */
export default function SkillsScene({ group, skills, icons }: { group: string; skills: Skill[]; icons: Record<string, Icon> }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef(group);
  useEffect(() => {
    want.current = group;
  }, [group]);
  const tip = useRef<HTMLSpanElement>(null);

  useEffect(() => scene3d(canvas, (surface) => {
    const el = host.current!;
    const pill = tip.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ canvas: surface, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0xffffff, 1);
    const off = new AbortController(); // takes the listeners off again
    const { signal } = off;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const world = new THREE.Group();
    scene.add(world);

    // the scene renders into a target and I render into my own; the glass lays me over it
    // 6G Studio's pixel trail, ported from their site: the cursor stamps a 240x240 field (x, y =
    // which way it went, z = how hard), it decays every frame, and the glass pushes my pixels
    // along it and lights them red to pink to white. Their settings, kept as they are
    const CR = 0.6;
    const LR = 202;
    const UR = { size: 1.4, brush: 0.05, strength: 0.7, decay: 0.83, warp: 0.5, blur: 0.02, intensity: 5.5, bloom: 0.05 };
    const GRID = Math.max(8, Math.round(LR / (CR * UR.size)));
    const BRUSH = UR.brush * CR;
    const field = new Float32Array(4 * GRID * GRID);
    const fieldTex = new THREE.DataTexture(field, GRID, GRID, THREE.RGBAFormat, THREE.FloatType);
    fieldTex.minFilter = fieldTex.magFilter = THREE.NearestFilter;
    fieldTex.needsUpdate = true;
    let mouse: { x: number; y: number } | null = null; // 0..2 across and down the canvas
    let prev: { x: number; y: number } | null = null;
    let fieldOn = false;
    // the brush's shape: a soft dot with a cross cut out of it, the diagonals left in
    const shape = (x: number, y: number) => {
      const n = +(Math.abs(x) <= 0.1 || Math.abs(y) <= 0.1);
      const r = +(1 - Math.abs((x - y) * Math.SQRT1_2) >= 0.92);
      const i = +(1 - Math.abs((x + y) * Math.SQRT1_2) >= 0.92);
      return Math.min(1, 1 - n + Math.min(1, r + i));
    };
    const stamp = (px: number, py: number, vx: number, vy: number, frames: number, w: number) => {
      const s = GRID * BRUSH;
      const cx = px * 0.5 * GRID - s * 0.5;
      const cy = (2 - py) * 0.5 * GRID + s * 0.5;
      const u = (LR / 2) * vx;
      const d = -vy * (LR / 2);
      const f = Math.hypot(u, d) ** 0.9;
      const pu = Math.sign(u) * Math.abs(u) ** 0.9;
      const pd = Math.sign(d) * Math.abs(d) ** 0.9;
      const h = Math.hypot(pu, pd) || 1;
      const gx = pu / h;
      const gy = pd / h;
      for (let x = Math.max(0, Math.floor(cx - s)); x <= Math.min(GRID - 1, Math.ceil(cx + s)); x++) {
        for (let y = Math.max(0, Math.floor(cy - s)); y <= Math.min(GRID - 1, Math.ceil(cy + s)); y++) {
          const nx = x + 0.5 - cx;
          const ny = y + 0.5 - cy;
          const r2 = nx * nx + ny * ny;
          if (r2 >= s * s || r2 <= 0) continue;
          const k = shape(nx / s, ny / s) * (1 - Math.sqrt(r2) / s) ** 2.6 * 2;
          if (k <= 0) continue;
          const pw = 0.3 * UR.strength * k * f * frames * w;
          const m = 4 * (x + GRID * y);
          field[m] += pw * -gx;
          field[m + 1] += pw * gy;
          field[m + 2] = Math.min(1, field[m + 2] + pw);
        }
      }
      fieldOn = true;
    };
    const stepField = (dt: number) => {
      const frames = dt * 60;
      if (frames <= 0) return;
      const r = mouse;
      if (r && !prev) prev = { ...r };
      const vx = r && prev ? (r.x - prev.x) / frames : 0;
      const vy = r && prev ? (r.y - prev.y) / frames : 0;
      if (r) prev = { ...r };
      const moving = !!r && (vx !== 0 || vy !== 0);
      if (!moving && !fieldOn) return;
      const fade = UR.decay ** frames;
      let most = 0;
      for (let i = 0; i < field.length; i++) {
        field[i] *= fade;
        const a = Math.abs(field[i]);
        if (a > most) most = a;
      }
      if (moving && r) {
        const n = Math.round(1 / CR);
        for (let i = 1; i <= n; i++) stamp(r.x - vx * frames * (1 - i / n), r.y - vy * frames * (1 - i / n), vx, vy, frames, 1 / (CR * n));
      } else if (most < 0.001) {
        field.fill(0);
        fieldOn = false;
      }
      fieldTex.needsUpdate = true;
    };
    const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
    const mine = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
    const front = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
    // raw display values, like theirs: the trail is added on top of the shown colours
    const hex = (c: string) => {
      const n = parseInt(c.slice(1), 16);
      return new THREE.Color(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    };
    const glass = new THREE.ShaderMaterial({
      uniforms: {
        scene: { value: target.texture },
        avatar: { value: mine.texture },
        ahead: { value: front.texture },
        uBand: { value: 0.12 },
        time: { value: 0 },
        uTrail: { value: fieldTex },
        uTrailOn: { value: 0 },
        uTrailBlur: { value: UR.blur * CR },
        uTrailWarp: { value: UR.warp * CR },
        uTrailLow: { value: hex('#ff4242') },
        uTrailMid: { value: hex('#ff429e') },
        uTrailHigh: { value: hex('#ff295e') },
        uTrailGlow: { value: new THREE.Vector2(UR.intensity, UR.bloom) },
        uGate: { value: 0.24 },
        uGateOn: { value: 0 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: GLASS,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glass);
    const screen = new THREE.Scene();
    screen.add(quad);
    const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // the cards, each shown once, taking turns left and right of the tube. Each is one card height
    // (rise) below the last, so on either side the gap between two is the size of the one opposite.
    // The scroll alone moves them, from the first at `first` to the last level with me, and the
    // section is as tall as that takes (Skills.module.css). These meshes are reused down the list
    const SLOTS = 12;
    const tick = { value: 0 };
    const FLOW = 0.9; // how fast the tube runs past on its own, a second
    let card = 1.6; // its height
    let rise = 1.6; // from the CSS, which needs it too
    let out = 3; // from the middle of the tube to the middle of a card
    const zigzag = new THREE.Group();
    world.add(zigzag);
    const geom = new THREE.PlaneGeometry(CARD_W / CARD_H, 1);
    type Card = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
    const font = getComputedStyle(document.body).getPropertyValue('--font-body') || 'sans-serif';
    let dead = false;
    const brandOf = (name: string) => LOGOS[name] ?? icons[name];
    const art = new Map<string, THREE.Texture>();
    const artFor = (name: string) => {
      let tx = art.get(name);
      if (!tx) art.set(name, (tx = logo(name, font, brandOf(name))));
      return tx;
    };
    const cards: Card[] = Array.from({ length: SLOTS }, (_, s) => {
      const m = new THREE.Mesh(
        geom,
        new THREE.ShaderMaterial({
          uniforms: { map: { value: null }, uAlpha: { value: 0 }, uLoad: { value: 1 }, uHide: { value: 0 }, uClock: tick, uTint: { value: new THREE.Color() }, uHover: { value: 0 } },
          vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false,
        }),
      );
      m.rotation.order = 'YXZ';
      m.userData = { s, v: NaN, name: '', on: false, delay: Math.random(), seed: [0, 1, 2, 3, 4].map(() => Math.random() * Math.PI * 2) };
      zigzag.add(m);
      return m;
    });
    const mod = (a: number, n: number) => ((a % n) + n) % n;

    const tube = { uR: { value: 1.75 }, uTall: { value: 13 }, uTravel: { value: 0 }, uClock: tick };
    const wallGeom = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true);
    const [wallBack, wallFront] = [0, 1].map((f) => {
      const m = new THREE.Mesh(
        wallGeom,
        new THREE.ShaderMaterial({
          uniforms: { ...tube, uFront: { value: f } },
          vertexShader: TUBE_VERT, fragmentShader: TUBE_FRAG, side: f ? THREE.FrontSide : THREE.BackSide, transparent: true, depthWrite: false,
        }),
      );
      m.frustumCulled = false;
      m.renderOrder = -1; // the cards beside it hang in front of the glass
      world.add(m);
      return m;
    });
    // the chosen group: the cards go back, the new list is dealt from its start, they come forward again
    let names: string[] = [];
    let pending: string[] | null = null;
    let hide = 0; // 6G's exit: 0 shown, 1 every card gone back into the distance
    let since = 99; // seconds since the current group was dealt (the first is simply there)
    let shownGroup = '';
    const section = el.closest('section')!;
    const deal = (list: string[]) => {
      names = list;
      section.style.setProperty('--n', String(list.length));
      cards.forEach((c) => (c.userData.v = NaN));
    };
    const choose = (g: string) => {
      if (g === shownGroup) return;
      shownGroup = g;
      pending = skills.find((s) => s.group === g)?.items ?? skills.flatMap((s) => s.items);
      if (!names.length) {
        deal(pending);
        pending = null;
      }
      pill.dataset.on = '';
    };
    choose(want.current);

    // me, a real 3D model floating in the middle. Its texture holds flat colours only; these
    // soft lights shade it live, bright enough underneath that nothing goes black
    const me = new THREE.Group();
    const body = new THREE.Group();
    // my pose for coming and going (on my back, upright, on my face), between me and my body
    const pose = new THREE.Group();
    pose.add(body);
    me.add(pose);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc8c8d0, 3.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(3, 5, 6);
    scene.add(key);
    const back = new THREE.DirectionalLight(0xffffff, 0.9);
    back.position.set(-4, 2, -5);
    scene.add(back);
    // a soft glow round my edges, like Blender's preview
    const wall = { value: 1 }; // the tube's edge as the camera sees it: sideways per unit away
    const rim = { value: new THREE.Color(0xe4ecff).multiplyScalar(0.35) };
    // my limbs and clothes drift on their own, like 6G's: each bone wobbles round its pose on a
    // few slow sine waves; the cloth bones (sleeves, hems, cuffs) swell faster and lift when scrolling
    type Float = { bone: THREE.Bone; rest: THREE.Quaternion; amp: number; speed: number; ph: number[]; cloth: boolean };
    const floats: Float[] = [];
    const AMP: [RegExp, number][] = [
      [/^(sleeve|hem|cuff|legUp)/, 0.1], [/^hand/, 0.22], [/^forearm/, 0.16], [/^upperarm/, 0.13],
      [/^foot/, 0.16], [/^shin/, 0.12], [/^thigh/, 0.08], [/^head/, 0.07], [/^neck/, 0.04],
      [/^clavicle/, 0.04], [/^(spine|chest)/, 0.035], [/^hips/, 0.03],
    ];
    const wob = new THREE.Euler();
    const q = new THREE.Quaternion();
    let lift = 0;
    new GLTFLoader().load(FIGURE, (g) => {
      if (dead) return;
      g.scene.traverse((o) => {
        if (o instanceof THREE.Bone) {
          const amp = AMP.find(([re]) => re.test(o.name))?.[1];
          if (amp) {
            const cloth = /^(sleeve|hem|cuff|legUp)/.test(o.name);
            floats.push({ bone: o, rest: o.quaternion.clone(), amp, cloth, speed: (cloth ? 2.6 : 0.7) * (0.8 + Math.random() * 0.4), ph: [0, 1, 2].map(() => Math.random() * 6.28) });
          }
        }
        if (!(o instanceof THREE.Mesh)) return;
        o.frustumCulled = false;
        o.material.onBeforeCompile = (s: THREE.WebGLProgramParametersWithUniforms) => {
          s.uniforms.rim = rim;
          // I stay inside the glass however I'm turned: towards the tube's edge, as seen from the
          // camera, my reach eases off and stops just short of it
          s.uniforms.uWall = wall;
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWall;').replace(
            '#include <project_vertex>',
            `#include <project_vertex>
            float most = -mvPosition.z * uWall * 0.93;
            float over = abs(mvPosition.x) / most - 0.78;
            if (over > 0.0) {
              mvPosition.x = sign(mvPosition.x) * most * (0.78 + 0.22 * (1.0 - exp(-over / 0.22)));
              gl_Position = projectionMatrix * mvPosition;
            }`,
          );
          s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform vec3 rim;')
            // the pink shoes are glossy patent
            .replace(
              '#include <roughnessmap_fragment>',
              '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, smoothstep(0.7, 0.85, diffuseColor.r - diffuseColor.g));',
            )
            .replace(
              '#include <emissivemap_fragment>',
              '#include <emissivemap_fragment>\ntotalEmissiveRadiance += rim * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.5);',
            );
        };
      });
      // turned to a three-quarter view of the face, centred, one unit tall; scaled to `tall` each frame
      g.scene.rotation.set(0, -0.81, 0, 'ZYX');
      g.scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(g.scene);
      const k = 1 / box.getSize(new THREE.Vector3()).y;
      g.scene.scale.setScalar(k);
      g.scene.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-k));
      body.add(g.scene);
    });
    scene.add(me);
    let tall = 5.4;

    function size() {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const narrow = w < 700;
      renderer.setSize(w, h, false);
      const dpr = renderer.getPixelRatio();
      target.setSize(w * dpr, h * dpr);
      mine.setSize(w * dpr, h * dpr);
      camera.aspect = w / h;
      front.setSize(w * dpr, h * dpr);
      // the lens band: as tall as 6G's (their formula, in pixels of the screen's height)
      glass.uniforms.uBand.value = (Math.min(Math.max(44, h * 0.065), 76) * 1.2) / h;
      // 6G's camera: 30 degrees, 14 away
      camera.position.set(0, 0, 14);
      camera.fov = 30;
      camera.updateProjectionMatrix();
      tall = narrow ? 2.7 : 4.7;
      tube.uR.value = narrow ? 0.9 : 1.9;
      wall.value = Math.tan(Math.asin(tube.uR.value / 14));
      rise = parseFloat(getComputedStyle(section).getPropertyValue('--rise'));
      card = rise / 1.04;
      const half = (card * CARD_W) / CARD_H / 2;
      out = Math.min(tube.uR.value + half + 1, 14 * Math.tan(Math.PI / 12) * camera.aspect - half - 0.08);
    }
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    // redraw the cards once the site font has loaded, so their names use it
    document.fonts.load(`600 28px ${font}`).then(() => {
      if (dead) return;
      art.forEach((tx) => tx.dispose());
      art.clear();
      cards.forEach((c) => c.userData.name && (c.material.uniforms.map.value = artFor(c.userData.name)));
    });

    // input: dragging me turns me round my own axis, with a little throw; dragging the logos or
    // the empty space does nothing. Hovering a card lifts it
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2(9, 9);
    let turn = 0;
    let turnVel = 0;
    let tilt = 0;
    let grabbed = false;
    let drag: number | null = null;
    let dragY = 0;
    let hovered: THREE.Object3D | null = null;
    const label = (text: string | null, x = 0, y = 0) => {
      pill.textContent = text ?? '';
      pill.dataset.on = text ? '1' : '';
      pill.style.translate = `${x + 16}px ${y + 16}px`;
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      if (drag !== null && grabbed) {
        turnVel = THREE.MathUtils.clamp((e.clientX - drag) * 0.012, -0.25, 0.25);
        turn += turnVel;
        tilt = THREE.MathUtils.clamp(tilt + ((e.clientY - dragY) / b.height) * 3, -0.6, 0.6);
      }
      if (drag !== null) {
        drag = e.clientX;
        dragY = e.clientY;
      }
      ray.setFromCamera(ptr, camera);
      const obj = ray.intersectObjects([me, ...cards.filter((c) => c.userData.on && c.material.uniforms.uAlpha.value > 0.5)], true)[0]?.object ?? null;
      const hit = obj && !cards.includes(obj as Card) ? me : obj;
      hovered = hit;
      // the trail follows the cursor (it only ever shows on me)
      if (!still) mouse = { x: ((e.clientX - b.left) / b.width) * 2, y: ((e.clientY - b.top) / b.height) * 2 };
      el.style.cursor = grabbed ? 'grabbing' : hit === me ? 'grab' : hit ? 'pointer' : 'default';
      label(hit === me && drag === null ? 'Drag me' : null, e.clientX - b.left, e.clientY - b.top);
    };
    const down = (e: PointerEvent) => {
      drag = e.clientX;
      dragY = e.clientY;
      move(e);
      grabbed = hovered === me;
    };
    const up = () => {
      drag = null;
      grabbed = false;
    };
    const leave = () => {
      drag = null;
      grabbed = false;
      hovered = null;
      mouse = null;
      prev = null;
      ptr.set(9, 9);
      label(null);
    };
    el.addEventListener('pointermove', move, { signal });
    el.addEventListener('pointerdown', down, { signal });
    addEventListener('pointerup', up, { signal });
    el.addEventListener('pointerleave', leave, { signal });

    // scroll progress through the tall section
    const progress = () => {
      const b = section.getBoundingClientRect();
      return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight)));
    };

    let on = false;
    const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
    io.observe(el);

    let last = performance.now();
    let t = 0;
    let moved = NaN; // how far the scroll has brought the cards up
    let held = false; // a new list starts from the top of the section: I stay where I am, not fall in again
    const eye = new THREE.Vector2();
    let pPrev = 0;
    let arrive = still ? 1 : 0; // the entrance, over the first stretch of the section's scroll
    let away = 0; // the exit, over the last stretch
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!on) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = progress();
      if (!still) t += dt;
      tick.value = t;
      if (!pending && hide < 1) since += dt;
      const ease = (a: number, b: number, r: number) => a + (b - a) * (1 - Math.exp(-r * dt));
      // lightly eased, as Lenis already smooths the scroll
      const first = Math.min(1.9, ((names.length - 1) * rise) / 2); // a short list starts centred
      const goal = p * ((names.length - 1) * rise - first);
      const was = moved;
      moved = Number.isNaN(moved) ? goal : ease(moved, goal, 14);
      tube.uTravel.value += (still ? 0 : FLOW * dt) + (Number.isNaN(was) ? 0 : moved - was);
      const scroll = (first + moved) / rise; // the place in the list that is level with me
      if (!grabbed) {
        turnVel *= 0.93;
        turn += turnVel;
      }
      // scrolling fast lifts the clothes, which then settle
      lift += (Math.min(1, Math.abs(p - pPrev) * 300) - lift) * 0.08;
      pPrev = p;
      if (!still) {
        for (const f of floats) {
          const s = t * f.speed;
          const a = f.amp * (f.cloth ? 1 + lift : 1);
          wob.set(a * Math.sin(s + f.ph[0]), a * 0.6 * Math.sin(s * 0.83 + f.ph[1]), a * Math.sin(s * 1.17 + f.ph[2]));
          f.bone.quaternion.copy(f.rest).multiply(q.setFromEuler(wob));
        }
      }
      choose(want.current);
      // changing group: the cards go back into the distance one after another, the new group
      // is dealt from the top of the section, and they come forward again
      if (pending) {
        hide = Math.min(1, hide + dt / 0.7);
        if (hide === 1) {
          deal(pending);
          pending = null;
          held = true;
          jumpTo(section.getBoundingClientRect().top + scrollY);
          pPrev = 0;
          moved = NaN;
          since = 0;
        }
      } else hide = Math.max(0, hide - dt / 0.9);
      for (const c of cards) {
        const u = c.userData;
        const s = u.seed as number[];
        const ts = mod(u.s - scroll + SLOTS / 2, SLOTS) - SLOTS / 2;
        const v = Math.round(scroll + ts);
        u.on = v >= 0 && v < names.length;
        if (!u.on) continue;
        if (v !== u.v) {
          u.v = v;
          u.name = names[v];
          c.material.uniforms.uTint.value.set(cardBg(u.name, brandOf(u.name))).convertSRGBToLinear();
          c.material.uniforms.map.value = artFor(u.name);
        }
        const side = mod(v, 2) ? 1 : -1;
        const go = THREE.MathUtils.clamp(hide * 1.7 - u.delay * 0.7, 0, 1);
        const g2 = go * go;
        c.position.set(side * out, -ts * rise + g2 * (u.delay - 0.5) * 2, 0.3 - g2 * 2.6);
        c.rotation.set((s[3] / Math.PI - 1) * 0.1, -side * 0.32 + Math.sin(t * 0.5 + s[0]) * 0.08, (s[4] / Math.PI - 1) * 0.13);
        c.scale.setScalar(card * (1 - g2 * 0.1) * (1 + c.material.uniforms.uHover.value * 0.08));
        // 6G's glow: each card comes in as its colour with light sweeping across, then its
        // logo fades in, one after another; going out the light comes back and it washes away
        const un = c.material.uniforms;
        const melt = THREE.MathUtils.smoothstep(go, 0, 0.75);
        un.uLoad.value = Math.max(
          THREE.MathUtils.clamp(1 - (since - u.delay * 0.6) / 0.45, 0, 1),
          THREE.MathUtils.smoothstep(go, 0, 0.4),
        );
        un.uHide.value = melt;
        un.uHover.value += ((hovered === c ? 1 : 0) - un.uHover.value) * (1 - Math.exp(-9 * dt));
        un.uAlpha.value = (1 - THREE.MathUtils.smoothstep(melt, 0.6, 1));
      }
      // only I lean a touch after the cursor; the camera and the cards stay put
      eye.lerp(ptr.x === 9 ? new THREE.Vector2() : ptr, 1 - Math.exp(-3 * dt));

      // Both on the scroll. Coming in (about the first screen of scroll) I fall out of the wormhole at
      // the top, asleep on my back, formed of its pixels as I come through, turning
      // upright as I fall into my place. In the middle I float among the logos. Going out (the
      // last stretch) I fall forward onto my face and sink down into the wormhole at the bottom
      if (!still) {
        // the section's progress past its pinned stretch too, so I start falling in as it settles
        // and am still sinking out as it leaves: no empty stretch either side
        const sb = section.getBoundingClientRect();
        const v = -sb.top / innerHeight; // in screens
        const long = sb.height / innerHeight - 1;
        const arrived = THREE.MathUtils.clamp((v + 0.2) / Math.min(0.95, long * 0.55), 0, 1);
        if (arrived === 1 || v < -0.3) held = false;
        arrive = ease(arrive, held ? 1 : arrived, 10);
        away = ease(away, THREE.MathUtils.clamp((v - long + Math.min(0.68, long * 0.35)) / 0.95, 0, 1), 10);
      }
      const a = arrive;
      // one free fall: I drop out of the top, quick at first and slowing as I come to my place,
      // turning over from asleep on my back to upright the whole way down, evenly, no snap
      const fall = 1 - (1 - a) ** 2.2;
      const stand = THREE.MathUtils.smoothstep(a, 0.12, 0.96);
      const comeY = (1 - fall) * 6.6; // from just past the top edge, so I'm in sight at once
      const sinkY = -(THREE.MathUtils.smoothstep(away, 0.1, 1) ** 1.4) * 6.8; // just past the bottom edge
      glass.uniforms.uGateOn.value = Math.max(
        1 - THREE.MathUtils.smoothstep(a, 0.6, 0.9),
        THREE.MathUtils.smoothstep(away, 0.05, 0.3),
      );
      // turning over as I fall: from asleep on my back to upright; leaving, I fall forward onto my
      // face. Both towards and away from you, never across, or I would stick out of the tube
      pose.rotation.x = (THREE.MathUtils.smoothstep(away, 0, 0.4) - (1 - stand)) * Math.PI * 0.45;

      // I sway on my own; only dragging me turns me
      me.scale.setScalar(tall);
      me.position.set(eye.x * 0.08, Math.sin(t * 0.8) * 0.15 + eye.y * 0.08 + comeY + sinkY, 0);
      const settled = Math.min(THREE.MathUtils.smoothstep(a, 0.85, 1), 1 - THREE.MathUtils.smoothstep(away, 0, 0.2));
      me.rotation.z = Math.sin(t * 0.6) * 0.05 * settled;
      me.rotation.y = eye.x * 0.08;
      me.rotation.x += (Math.sin(t * 0.5) * 0.06 * settled + tilt - me.rotation.x) * 0.15;
      body.rotation.y += (turn - body.rotation.y) * 0.15;

      stepField(dt);
      glass.uniforms.uTrailOn.value = fieldOn ? 1 : 0;
      glass.uniforms.time.value = t;
      // what is behind me (the tube's back wall, cards gone back on a change of group), then what is in front (its front wall,
      // the cards), then me alone, each on its own target
      const isAhead = cards.map((c) => c.position.z > 0);
      const show = (ahead: boolean) => {
        cards.forEach((c, i) => (c.visible = c.userData.on && isAhead[i] === ahead));
        wallFront.visible = ahead;
        wallBack.visible = !ahead;
      };
      me.visible = false;
      show(false);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setClearColor(0x000000, 0);
      show(true);
      renderer.setRenderTarget(front);
      renderer.render(scene, camera);
      me.visible = true;
      world.visible = false;
      renderer.setRenderTarget(mine);
      renderer.render(scene, camera);
      renderer.setClearColor(0xffffff, 1);
      world.visible = true;
      cards.forEach((c) => (c.visible = c.userData.on));
      renderer.setRenderTarget(null);
      renderer.render(screen, flat);
    };
    loop();

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      off.abort();
      [...cards, wallBack, wallFront].forEach((c) => c.material.dispose());
      art.forEach((tx) => tx.dispose());
      [geom, wallGeom, quad.geometry].forEach((g) => g.dispose());
      me.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      });
      glass.dispose();
      fieldTex.dispose();
      mine.dispose();
      front.dispose();
      target.dispose();
      renderer.resetState(); // the next run gets the same canvas
      renderer.dispose();
    };
  }), [skills, icons]);

  return (
    <div ref={host} className={styles.scene}>
      <span ref={tip} className={styles.tip} aria-hidden />
      <canvas ref={canvas} />
    </div>
  );
}
