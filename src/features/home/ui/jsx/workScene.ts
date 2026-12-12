import * as THREE from 'three';
import type { Project } from '../../content';

/**
 * The work as a curved gallery wall on the white page: one screenshot per project.
 * When the section is a third of the way up the screen they come in once, one after another from
 * the left: each is unveiled from the bottom up while it settles a little upward into place on a
 * wall that curves round towards you. No tilting, no flying in. Scrolling on slides the wall: the project in
 * the middle steps forward in colour, the rest stay grey. At the end nothing leaves; the wall
 * simply scrolls away with the page.
 *
 * The caller passes the scroll track; we report the project in the middle (-1 while the wall is
 * still forming), and a click on a picture asks to go to its project.
 */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const out = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)); // expo out: quick, then a long settle
/** each project dwells in the middle for half its stretch of scroll */
const dwell = (p: number) => {
  const k = Math.floor(p);
  return k + ease(clamp((p - k - 0.25) / 0.5, 0, 1));
};

const ASPECT = 1.6; // the screenshots are 16:10

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** rounded corners; grey and paler away from the middle */
const FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float uGray;
  uniform float uAlpha;
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(${ASPECT.toFixed(2)}, 1.0);
    vec2 q = abs(p) - vec2(${(ASPECT / 2).toFixed(2)}, 0.5) + 0.025;
    float d = length(max(q, 0.0)) - 0.025;
    float edge = 1.0 - smoothstep(-0.002, 0.002, d);
    edge *= 1.0 - smoothstep(uReveal - 0.004, uReveal, vUv.y); // unveiled from the bottom up
    vec3 c = texture2D(map, vUv).rgb;
    float g = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c, vec3(g), uGray);
    c = mix(c, vec3(1.0), uGray * 0.22);
    gl_FragColor = vec4(c, uAlpha * edge);
    #include <colorspace_fragment>
  }
`;

/** A soft blur, laid behind each picture as its shadow on the page. */
function blur() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 100;
  const g = c.getContext('2d')!;
  g.filter = 'blur(12px)';
  g.fillStyle = '#000';
  g.fillRect(26, 26, 108, 48);
  return new THREE.CanvasTexture(c);
}

export function mountWorkScene(
  canvas: HTMLCanvasElement,
  track: HTMLElement,
  projects: Project[],
  onActive: (i: number) => void,
  onPick: (i: number) => void,
) {
  const N = projects.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  const geo = new THREE.PlaneGeometry(1, 1);
  const shadowMap = blur();
  const loader = new THREE.TextureLoader();
  const tiles = projects.map((p, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      uniforms: { map: { value: new THREE.Texture() }, uGray: { value: 1 }, uAlpha: { value: 0 }, uReveal: { value: 0 } },
    });
    loader.load(p.image, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      mat.uniforms.map.value = t;
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.project = i;
    const shadow = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, opacity: 0, depthWrite: false }),
    );
    scene.add(shadow, mesh);
    return { mesh, shadow };
  });

  let narrow = false;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow = w / h < 0.9;
    camera.fov = narrow ? 50 : 34;
    camera.updateProjectionMatrix();
  };
  resize();

  // ---- input ----
  let tx = 0;
  let ty = 0;
  let mx = 0;
  let my = 0;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const found = ray.intersectObjects(tiles.map((t) => t.mesh).filter((m) => m.visible))[0];
    return found?.object.userData.project as number | undefined;
  };
  const move = (e: PointerEvent) => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    canvas.style.cursor = hit(e) === undefined ? '' : 'pointer';
  };
  const click = (e: PointerEvent) => {
    const i = hit(e);
    if (i !== undefined) onPick(i);
  };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', click);
  addEventListener('resize', resize);

  // ---- loop ----
  let arrive = still ? 1 : 0; // 0 to 1 over the entrance, once
  let started = false;
  let last = performance.now();
  let act = 0;
  let shown = -2;
  let raf = 0;
  const seat = new THREE.Vector3();
  const face = new THREE.Quaternion();
  const nudge = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  const frame = () => {
    const r = track.getBoundingClientRect();
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = still ? 1 : 0.075;
    // the entrance plays once, in time, as soon as the section is a third of the way up
    if (r.top < innerHeight * 0.66) started = true;
    if (started) arrive = Math.min(1, arrive + dt / 1.6);
    const t = clamp(-r.top / (r.height - innerHeight), 0, 1);
    act += (clamp(dwell(t * (N - 0.5) - 0.25), 0, N - 1) - act) * k;
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;

    const on = arrive < 0.92 ? -1 : Math.round(act);
    if (on !== shown) onActive((shown = on));

    const R = narrow ? 4.4 : 7.6;
    const h = narrow ? 1.55 : 2.15; // picture height
    const w = h * ASPECT;
    const step = (w * 1.12) / R;
    const lift = narrow ? 1.5 : 0.75;

    tiles.forEach(({ mesh, shadow }, i) => {
      const off = i - act;
      const near = ease(clamp(1 - Math.abs(off), 0, 1));
      const phi = off * step;
      seat.set(R * Math.sin(phi), lift, R * (1 - Math.cos(phi)) + near * 1.2);
      face.setFromAxisAngle(up, -phi);

      // one after another from the left: unveiled bottom up while settling a little upward
      const f = out(clamp((arrive - i * 0.08) / 0.62, 0, 1));
      mesh.position.set(seat.x, seat.y - (1 - f) * 0.45 * h, seat.z);
      mesh.quaternion.copy(face);
      const s = (1 + near * 0.3) * (0.96 + 0.04 * f);
      mesh.scale.set(w * s, h * s, 1);

      const u = mesh.material.uniforms;
      u.uGray.value = 1 - near;
      u.uAlpha.value = clamp(f * 3, 0, 1);
      u.uReveal.value = f * 1.01;
      mesh.visible = u.uAlpha.value > 0.01;

      nudge.set(0, -0.1 * h * s, -0.3).applyQuaternion(mesh.quaternion);
      shadow.position.copy(mesh.position).add(nudge);
      shadow.quaternion.copy(mesh.quaternion);
      shadow.scale.set(w * s * 1.25, h * s * 1.4, 1);
      shadow.material.opacity = f * f * (0.12 + near * 0.14);
      shadow.visible = mesh.visible;
    });

    camera.position.set(mx * 0.6, 2.2 - my * 0.4, 13);
    camera.lookAt(0, narrow ? 1.2 : 0.55, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  // run only while the work is on screen
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) raf = requestAnimationFrame(frame);
    if (!e.isIntersecting && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  io.observe(track);

  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', click);
    tiles.forEach(({ mesh, shadow }) => {
      mesh.material.uniforms.map.value.dispose();
      mesh.material.dispose();
      shadow.material.dispose();
    });
    shadowMap.dispose();
    geo.dispose();
    renderer.dispose();
  };
}
