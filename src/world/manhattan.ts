import * as THREE from 'three';
import { Batch, BOX, CYL, piece } from './colonial';

/**
 * Nova York: arranha-céus coloridos e bem juntinhos (vidro azul, tijolo laranja e vermelho, amarelo, verde-água),
 * caixas-d'água nos telhados, letreiros, árvores na calçada e muitos táxis amarelos rodando pelas avenidas.
 * Tudo é agrupado por material em poucas malhas para rodar bem no celular.
 */
type Rnd = () => number;

const FACADES: { color: string; kind: 'glass' | 'brick' }[] = [
  { color: '#2f6fe0', kind: 'glass' },
  { color: '#1e40af', kind: 'glass' },
  { color: '#5fa8e8', kind: 'glass' },
  { color: '#e8642c', kind: 'brick' },
  { color: '#c0392b', kind: 'brick' },
  { color: '#f4c542', kind: 'brick' },
  { color: '#1fa39a', kind: 'glass' },
  { color: '#9aa7b8', kind: 'brick' },
  { color: '#e9d8b4', kind: 'brick' },
  { color: '#7c3aed', kind: 'glass' },
];

const texCache = new Map<string, THREE.CanvasTexture>();
/** Fachada com janelas (vidro em faixas ou janelas recortadas no tijolo), repetível. */
function facadeTex(color: string, kind: 'glass' | 'brick') {
  const k = color + kind;
  if (texCache.has(k)) return texCache.get(k)!;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const base = new THREE.Color(color);
  g.fillStyle = color;
  g.fillRect(0, 0, 128, 128);
  let s = color.length * 977;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  if (kind === 'glass') {
    // faixas de vidro com reflexo do céu e montantes
    for (let y = 0; y < 4; y++) {
      const grad = g.createLinearGradient(0, y * 32, 128, y * 32 + 26);
      grad.addColorStop(0, base.clone().offsetHSL(0, 0, 0.18).getStyle());
      grad.addColorStop(0.5, base.clone().offsetHSL(0, 0, -0.05).getStyle());
      grad.addColorStop(1, base.clone().offsetHSL(0, 0, 0.1).getStyle());
      g.fillStyle = grad;
      g.fillRect(0, y * 32 + 4, 128, 24);
    }
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 2, 128);
  } else {
    // janelas recortadas, algumas acesas
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        g.fillStyle = r() < 0.18 ? '#fde68a' : r() < 0.5 ? '#1e293b' : '#334a6b';
        g.fillRect(x * 32 + 7, y * 32 + 6, 18, 20);
        g.fillStyle = 'rgba(255,255,255,.25)';
        g.fillRect(x * 32 + 7, y * 32 + 6, 18, 3);
      }
    g.fillStyle = base.clone().multiplyScalar(0.8).getStyle();
    for (let y = 0; y < 4; y++) g.fillRect(0, y * 32 + 28, 128, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  texCache.set(k, t);
  return t;
}

/** Caixa com UV proporcional ao tamanho (as janelas não esticam). */
function texturedBox(w: number, h: number, d: number) {
  const geo = BOX.clone();
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4);
    const across = face === 0 || face === 1 ? d : w;
    if (face === 2 || face === 3) uv.setXY(i, 0.02, 0.02);
    else uv.setXY(i, uv.getX(i) * (across / 3), uv.getY(i) * (h / 3.2));
  }
  return geo;
}

function tower(b: Batch, base: THREE.Matrix4, w: number, h: number, d: number, rnd: Rnd) {
  const f = FACADES[Math.floor(rnd() * FACADES.length)];
  const key = `tex|${f.color}|${f.kind}`;
  piece(b, base, key, texturedBox(w, h, d), 0, h / 2, 0, w, h, d);
  // térreo com vitrine e toldo
  piece(b, base, '#0f172a', BOX, 0, 1.4, 0, w + 0.06, 2.8, d + 0.06);
  piece(b, base, ['#dc2626', '#16a34a', '#f59e0b', '#2563eb', '#db2777'][Math.floor(rnd() * 5)], BOX, 0, 3, d / 2 + 0.5, w * 0.8, 0.18, 1.1);
  let top = h;
  let tw = w;
  let td = d;
  // recuos (degraus) típicos de Nova York
  if (h > 22 && rnd() < 0.65) {
    piece(b, base, '#e2e8f0', BOX, 0, top + 0.15, 0, tw + 0.3, 0.3, td + 0.3);
    const h2 = h * (0.2 + rnd() * 0.3);
    tw *= 0.72;
    td *= 0.72;
    const f2 = rnd() < 0.5 ? f : FACADES[Math.floor(rnd() * FACADES.length)];
    piece(b, base, `tex|${f2.color}|${f2.kind}`, texturedBox(tw, h2, td), 0, top + h2 / 2 + 0.3, 0, tw, h2, td);
    top += h2 + 0.3;
  }
  piece(b, base, '#334155', BOX, 0, top + 0.2, 0, tw + 0.2, 0.4, td + 0.2);
  const roof = rnd();
  if (roof < 0.4 && h < 40) {
    // caixa-d'água de madeira
    piece(b, base, '#7c4a21', CYL, tw * 0.2, top + 2.2, 0, 1.8, 2.2, 1.8);
    piece(b, base, '#475569', BOX, tw * 0.2, top + 0.8, 0, 1.6, 0.9, 1.6);
    const cone = new THREE.ConeGeometry(0.5, 1, 12);
    piece(b, base, '#57351a', cone, tw * 0.2, top + 3.8, 0, 2, 1, 2);
  } else if (roof < 0.7) {
    // antena / torre de transmissão
    piece(b, base, '#cbd5e1', BOX, 0, top + 1.2, 0, tw * 0.35, 2, td * 0.35);
    piece(b, base, '#e5e7eb', CYL, 0, top + 4.5, 0, 0.18, 5, 0.18);
  }
  // letreiro colorido na fachada
  if (rnd() < 0.35) piece(b, base, ['#facc15', '#ec4899', '#22d3ee', '#f97316', '#ffffff'][Math.floor(rnd() * 5)], BOX, w * 0.25, 6 + rnd() * 6, d / 2 + 0.12, w * 0.35, 3, 0.15);
}

function taxi(color = '#facc15') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 2.4), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.2 }));
  body.position.y = 0.55;
  body.castShadow = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.42, 1.25), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.2 }));
  cab.position.set(0, 1.02, -0.1);
  const glassBand = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.24, 1.15), new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.1, metalness: 0.6 }));
  glassBand.position.set(0, 1.04, -0.1);
  g.add(glassBand);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: '#fff7ed', emissive: '#fde68a', emissiveIntensity: 0.6 }));
  sign.position.set(0, 1.4, -0.1);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 2.2), new THREE.MeshStandardMaterial({ color: '#111827' }));
  stripe.position.set(0, 0.62, 0);
  g.add(body, cab, stripe);
  if (color === '#facc15') g.add(sign);
  const wg = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 14);
  const wm = new THREE.MeshStandardMaterial({ color: '#0f172a' });
  for (const [x, z] of [[-0.55, 0.8], [0.55, 0.8], [-0.55, -0.8], [0.55, -0.8]]) {
    const w = new THREE.Mesh(wg, wm);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, 0.26, z);
    g.add(w);
  }
  return g;
}

export interface ManhattanResult {
  colliders: { pos: THREE.Vector2; rot: number; minX: number; maxX: number; minZ: number; maxZ: number }[];
}

export function buildManhattan(scene: THREE.Scene, animators: ((t: number, dt: number) => void)[], lean = false): ManhattanResult {
  let s = 1977;
  const rnd: Rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const colliders: ManhattanResult['colliders'] = [];
  const b = new Batch();
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const one = new THREE.Vector3(1, 1, 1);

  // avenida entre os quarteirões, com faixas amarelas
  const street = new THREE.Mesh(new THREE.RingGeometry(47.5, 54.5, 128), new THREE.MeshStandardMaterial({ color: '#3f4654', roughness: 0.7 }));
  street.rotation.x = -Math.PI / 2;
  street.position.y = 0.02;
  street.receiveShadow = true;
  scene.add(street);
  for (const r of [50.8, 51.2]) {
    const line = new THREE.Mesh(new THREE.RingGeometry(r - 0.07, r + 0.07, 128), new THREE.MeshBasicMaterial({ color: '#facc15' }));
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.03;
    scene.add(line);
  }
  for (const r of [47, 55]) {
    const curb = new THREE.Mesh(new THREE.RingGeometry(r - 0.6, r + 0.6, 128), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.8 }));
    curb.rotation.x = -Math.PI / 2;
    curb.position.y = 0.025;
    scene.add(curb);
  }

  const ring = (R: number, depth: number, minH: number, maxH: number, collide: boolean, gaps: boolean) => {
    let a = rnd() * 0.05;
    let n = 0;
    while (a < Math.PI * 2 - 0.03) {
      const w = 6 + rnd() * 4.5;
      const da = (w + 0.4) / R;
      const mid = a + da / 2;
      a += da;
      const h = minH + Math.pow(rnd(), 1.4) * (maxH - minH);
      if (gaps && n++ % 8 === 3) continue; // ruas transversais
      const x = Math.sin(mid) * R;
      const z = Math.cos(mid) * R;
      const base = new THREE.Matrix4().compose(v.set(x, 0, z), q.setFromEuler(e.set(0, mid + Math.PI, 0)), one);
      tower(b, base, w, h, depth, rnd);
      if (collide) colliders.push({ pos: new THREE.Vector2(x, z), rot: mid + Math.PI, minX: -w / 2, maxX: w / 2, minZ: -depth / 2 - 0.4, maxZ: depth / 2 + 1.2 });
    }
  };
  ring(42.5, 7, 7, 18, true, true);
  ring(59.5, 8, 11, 28, true, true);
  ring(76, 10, 16, 40, false, false);
  if (!lean) ring(96, 12, 22, 55, false, false);

  // árvores nas calçadas da avenida
  const crown = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2 + 0.03;
    const r = i % 2 ? 46.6 : 55.4;
    const base = new THREE.Matrix4().compose(v.set(Math.sin(a) * r, 0, Math.cos(a) * r), q.identity(), one);
    piece(b, base, '#7c4a21', CYL, 0, 1.2, 0, 0.3, 2.4, 0.3);
    piece(b, base, i % 3 ? '#16a34a' : '#22c55e', crown, 0, 3.1, 0, 1.4, 1.2, 1.4);
  }
  b.flush(scene, (key) => {
    if (key.startsWith('tex|')) {
      const [, c, kind] = key.split('|');
      return new THREE.MeshStandardMaterial({ map: facadeTex(c, kind as 'glass' | 'brick'), roughness: kind === 'glass' ? 0.25 : 0.8, metalness: kind === 'glass' ? 0.35 : 0 });
    }
    return new THREE.MeshStandardMaterial({ color: key, roughness: 0.7 });
  });

  // táxis amarelos (e alguns carros) rodando nas avenidas
  const cars: { g: THREE.Group; r: number; a: number; sp: number }[] = [];
  const lanes = [
    { r: 15, dir: 1, n: 3 },
    { r: 17, dir: -1, n: 3 },
    { r: 49.6, dir: 1, n: lean ? 6 : 8 },
    { r: 52.4, dir: -1, n: lean ? 6 : 8 },
  ];
  const others = ['#f8fafc', '#0f172a', '#dc2626', '#94a3b8'];
  lanes.forEach((ln) => {
    for (let i = 0; i < ln.n; i++) {
      const g = taxi(rnd() < 0.72 ? '#facc15' : others[Math.floor(rnd() * others.length)]);
      scene.add(g);
      cars.push({ g, r: ln.r, a: (i / ln.n) * Math.PI * 2 + rnd() * 0.3, sp: (ln.dir * 6) / ln.r /* mesma velocidade na faixa: ninguém atravessa o carro da frente */ });
    }
  });
  animators.push((_t, dt) => {
    for (const c of cars) {
      c.a += c.sp * dt;
      c.g.position.set(Math.sin(c.a) * c.r, 0, Math.cos(c.a) * c.r);
      c.g.rotation.y = c.a + (c.sp > 0 ? Math.PI / 2 : -Math.PI / 2);
    }
  });
  return { colliders };
}
