import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Cenas 3D dos simuladores e comparadores da Biblioteca.
 * Um palco pequeno (arraste para girar) que reconstrói a cena quando os valores mudam,
 * com animação de crescimento das peças.
 */
export interface Ctx {
  group: THREE.Group;
  /** chamada a cada quadro com o tempo desde a última reconstrução (s) */
  onFrame: (fn: (t: number) => void) => void;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();
export const m3 = (c: string, metal = 0.15, rough = 0.45) => {
  const k = `${c}|${metal}|${rough}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, metalness: metal, roughness: rough }));
  return matCache.get(k)!;
};

/** Texto em 3D (sprite sempre de frente para a câmera). */
export function label3(text: string, opts: { color?: string; bg?: string; size?: number } = {}) {
  const c = document.createElement('canvas');
  const fs = 44;
  const ctx = c.getContext('2d')!;
  ctx.font = `800 ${fs}px Nunito, Arial, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + 36;
  c.width = w;
  c.height = fs + 26;
  const g = c.getContext('2d')!;
  g.font = `800 ${fs}px Nunito, Arial, sans-serif`;
  if (opts.bg) {
    g.fillStyle = opts.bg;
    g.beginPath();
    g.roundRect(0, 0, w, c.height, 22);
    g.fill();
  }
  g.fillStyle = opts.color ?? '#0f172a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  const s = opts.size ?? 0.5;
  sp.scale.set((s * w) / c.height, s, 1);
  sp.renderOrder = 10;
  return sp;
}

const stripeCache = new Map<string, THREE.CanvasTexture>();
/** textura de listras horizontais (borda das moedas / das notas empilhadas) */
function stripes(base: string, line: string) {
  const k = base + line;
  if (!stripeCache.has(k)) {
    const c = document.createElement('canvas');
    c.width = 8;
    c.height = 32;
    const g = c.getContext('2d')!;
    g.fillStyle = base;
    g.fillRect(0, 0, 8, 32);
    g.fillStyle = line;
    g.fillRect(0, 26, 8, 6);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    stripeCache.set(k, t);
  }
  return stripeCache.get(k)!;
}
const capCache = new Map<string, THREE.CanvasTexture>();
function capTex(color: string, sym: string) {
  const k = color + sym;
  if (!capCache.has(k)) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(0,0,0,.25)';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(64, 64, 50, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.font = '900 64px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(sym, 64, 68);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    capCache.set(k, t);
  }
  return capCache.get(k)!;
}

/** Pilha de moedas com altura h (uma peça só, listrada como moedas empilhadas). */
export function coinStack(h: number, color = '#facc15', r = 0.32, sym = '$') {
  const hh = Math.max(0.1, h);
  const geo = new THREE.CylinderGeometry(r, r, hh, 26, 1);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const n = hh / 0.12;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * n);
  const side = new THREE.MeshStandardMaterial({ map: stripes(color, new THREE.Color(color).multiplyScalar(0.62).getStyle()), metalness: 0.6, roughness: 0.35 });
  const cap = new THREE.MeshStandardMaterial({ map: capTex(color, sym), metalness: 0.6, roughness: 0.35 });
  const mesh = new THREE.Mesh(geo, [side, cap, cap]);
  mesh.position.y = hh / 2;
  mesh.castShadow = true;
  const g = new THREE.Group();
  g.add(mesh);
  return g;
}

/** Maço de notas com altura h. */
export function billStack(h: number, color = '#22c55e', w = 1.3, d = 0.65, sym = '$') {
  const hh = Math.max(0.06, h);
  const geo = new THREE.BoxGeometry(w, hh, d);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  // faces laterais (0,1 = ±x; 4,5 = ±z): listras na vertical
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4);
    if (face !== 2 && face !== 3) uv.setY(i, uv.getY(i) * (hh / 0.07));
  }
  const side = new THREE.MeshStandardMaterial({ map: stripes(new THREE.Color(color).offsetHSL(0, 0, 0.12).getStyle(), new THREE.Color(color).multiplyScalar(0.7).getStyle()), roughness: 0.8 });
  const top = new THREE.MeshStandardMaterial({ map: capTex(color, sym), roughness: 0.7 });
  const mesh = new THREE.Mesh(geo, [side, side, top, side, side, side]);
  mesh.position.y = hh / 2;
  mesh.castShadow = true;
  const g = new THREE.Group();
  g.add(mesh);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.2, hh + 0.01, d + 0.02), m3('#fef3c7', 0, 0.8));
  band.position.y = hh / 2;
  g.add(band);
  return g;
}

/** Cresce do zero até o tamanho final (efeito de entrada). */
export const grow = (o: THREE.Object3D, t: number, delay = 0, dur = 0.7) => {
  const k = Math.min(1, Math.max(0, (t - delay) / dur));
  const e = 1 - Math.pow(1 - k, 3);
  o.scale.y = Math.max(0.001, e);
};

export default function Stage3D({ build, deps, height = 280, label, camera = [0, 5.5, 9], target = [0, 1.2, 0] }: { build: (c: Ctx) => void; deps: unknown[]; height?: number; label: string; camera?: [number, number, number]; target?: [number, number, number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<{ rebuild: () => void } | null>(null);
  const buildRef = useRef(build);
  buildRef.current = build;

  useEffect(() => {
    const host = ref.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      host.classList.add('s3-fail');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    cam.position.set(...camera);
    cam.lookAt(...target);
    scene.add(new THREE.HemisphereLight('#e0f2fe', '#334155', 1.4));
    const sun = new THREE.DirectionalLight('#fff7ed', 2.2);
    sun.position.set(5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera as THREE.OrthographicCamera;
    sc.left = sc.bottom = -10;
    sc.right = sc.top = 10;
    scene.add(sun);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(8.6, 9, 64), new THREE.MeshBasicMaterial({ color: '#93c5fd' }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);
    const root = new THREE.Group();
    scene.add(root);
    let content = new THREE.Group();
    root.add(content);
    let frames: ((t: number) => void)[] = [];
    let t0 = performance.now();
    const rebuild = () => {
      root.remove(content);
      content.traverse((o) => {
        const me = o as THREE.Mesh;
        if (me.geometry) me.geometry.dispose();
        if ((o as THREE.Sprite).isSprite) {
          const sm = (o as THREE.Sprite).material;
          sm.map?.dispose();
          sm.dispose();
        }
      });
      content = new THREE.Group();
      root.add(content);
      frames = [];
      t0 = performance.now();
      buildRef.current({ group: content, onFrame: (fn) => frames.push(fn) });
    };
    api.current = { rebuild };
    rebuild();
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / Math.max(1, h);
      // em telas estreitas, afasta a câmera para caber tudo
      const k = cam.aspect < 1.2 ? 1.2 / cam.aspect : 1;
      cam.position.set(camera[0] * k, camera[1] * k, camera[2] * k);
      cam.lookAt(...target);
      cam.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    // arrastar para girar
    let drag: number | null = null;
    let yaw = -0.35;
    let vel = 0;
    let idle = 0;
    const el = renderer.domElement;
    const down = (e: PointerEvent) => { drag = e.clientX; idle = 0; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; yaw += dx * 0.01; vel = dx * 0.01; };
    const up = () => { drag = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(host);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      if (drag === null) {
        vel *= 0.92;
        yaw += vel;
        idle += dt;
        if (idle > 2) yaw += Math.sin(now / 2600) * 0.0016; // balanço leve quando parado
      }
      root.rotation.y = yaw;
      const t = (now - t0) / 1000;
      frames.forEach((f) => f(t));
      renderer.render(scene, cam);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
      host.removeChild(el);
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api.current?.rebuild();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return (
    <div className="s3-stage" style={{ height }} role="img" aria-label={label}>
      <div ref={ref} className="s3-canvas" />
      <span className="s3-hint">↔ arraste para girar</span>
    </div>
  );
}
