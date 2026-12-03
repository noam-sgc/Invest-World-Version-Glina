import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Cidade colonial mexicana (Cidade do México): casinhas coloridas com janelas em arco e sacadas de ferro,
 * ruas de pedra, varais de papel picado, arco amarelo com campanário, igrejas com cúpulas e montanhas ao fundo.
 * Tudo é juntado por cor em poucas malhas para rodar bem no celular.
 */

type Rnd = () => number;

export const COLONIAL_FACADES = ['#f6c445', '#f08a24', '#2f6fd6', '#d6402f', '#e8578f', '#1fa39a', '#9bc53d', '#8a5cd0', '#c8553d', '#f3e2b3', '#4fb3e8', '#ff7a59'];

/** Junta geometrias por cor (uma malha por cor). */
export class Batch {
  private buckets = new Map<string, THREE.BufferGeometry[]>();
  add(color: string, geo: THREE.BufferGeometry, m: THREE.Matrix4) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!this.buckets.has(color)) this.buckets.set(color, []);
    this.buckets.get(color)!.push(g);
  }
  flush(scene: THREE.Object3D, mat: (c: string) => THREE.Material, shadows = true) {
    for (const [c, list] of this.buckets) {
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat(c));
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
    this.buckets.clear();
  }
}

export const BOX = new THREE.BoxGeometry(1, 1, 1);
const extrude = (shape: THREE.Shape) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 12 });
  g.translate(0, 0, -0.5);
  return g;
};
/** prisma triangular (telhado de duas águas): cumeeira ao longo de x, base em y=0, altura 1, largura 1 */
const PRISM = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(-0.5, 0);
  sh.lineTo(0.5, 0);
  sh.lineTo(0, 1);
  sh.closePath();
  return extrude(sh).rotateY(Math.PI / 2);
})();
/** meio disco (topo em arco): largura 1, altura 0,5, base em y=0, espessura 1 em z */
const HALF_DISC = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(0.5, 0);
  sh.absarc(0, 0, 0.5, 0, Math.PI, false);
  sh.closePath();
  return extrude(sh);
})();
const CLOCK = new THREE.CylinderGeometry(0.5, 0.5, 1, 20).rotateX(Math.PI / 2);
const DOME = new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
export const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const v = new THREE.Vector3();
const sc = new THREE.Vector3();

/** Soma uma peça na casa (coordenadas locais) já aplicando a posição/rotação da casa. */
export function piece(b: Batch, base: THREE.Matrix4, color: string, geo: THREE.BufferGeometry, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) {
  tmpQ.setFromEuler(tmpE.set(0, ry, 0));
  tmpM.compose(v.set(x, y, z), tmpQ, sc.set(sx, sy, sz));
  b.add(color, geo, new THREE.Matrix4().multiplyMatrices(base, tmpM));
}

const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  if (k < 0) c.multiplyScalar(1 + k);
  else c.lerp(new THREE.Color('#ffffff'), k);
  return '#' + c.getHexString();
};

/** Uma casa colonial; frente e fundos com portas/janelas (+z e -z locais). */
function house(b: Batch, base: THREE.Matrix4, w: number, h: number, d: number, color: string, rnd: Rnd) {
  const floors = h > 5 ? 2 : 1;
  piece(b, base, color, BOX, 0, h / 2, 0, w, h, d);
  piece(b, base, shade(color, -0.25), BOX, 0, 0.35, 0, w + 0.06, 0.7, d + 0.06); // rodapé
  piece(b, base, '#fbf3e4', BOX, 0, h + 0.12, 0, w + 0.3, 0.24, d + 0.3); // cornija
  if (floors === 2) piece(b, base, '#fbf3e4', BOX, 0, h * 0.52, 0, w + 0.1, 0.14, d + 0.1);
  const roof = rnd();
  if (roof < 0.45) piece(b, base, '#b5452a', PRISM, 0, h + 0.24, 0, w + 0.5, 1.3, d + 0.5);
  else if (roof < 0.75) {
    // platibanda com ondinhas
    piece(b, base, color, BOX, 0, h + 0.55, d / 2 - 0.1, w, 0.6, 0.2);
    piece(b, base, color, HALF_DISC, 0, h + 0.85, d / 2 - 0.1, 1.6, 1.1, 0.2);
  } else piece(b, base, '#9bc53d', BOX, 0, h + 0.5, 0, w * 0.6, 0.5, d * 0.5); // jardim no terraço
  const cols = Math.max(1, Math.round(w / 2.2));
  for (const side of [1, -1]) {
    const z = side * (d / 2 + 0.04);
    const ry = side === 1 ? 0 : Math.PI;
    const doorAt = Math.floor(rnd() * cols);
    for (let i = 0; i < cols; i++) {
      const x = -w / 2 + (i + 0.5) * (w / cols);
      if (i === doorAt) {
        piece(b, base, '#fbf3e4', BOX, x, 1.25, z, 1.4, 2.6, 0.08, ry);
        piece(b, base, '#5a3416', BOX, x, 1.1, z + side * 0.03, 1.05, 2.2, 0.08, ry);
        piece(b, base, '#5a3416', HALF_DISC, x, 2.2, z + side * 0.03, 1.05, 0.55, 0.08, ry);
      } else {
        piece(b, base, '#fbf3e4', BOX, x, 1.7, z, 0.95, 1.4, 0.06, ry);
        piece(b, base, '#1f3550', BOX, x, 1.65, z + side * 0.02, 0.7, 1.15, 0.06, ry);
        piece(b, base, '#1f3550', HALF_DISC, x, 2.22, z + side * 0.02, 0.7, 0.35, 0.06, ry);
      }
      if (floors === 2) {
        const y = h * 0.52 + 1.3;
        piece(b, base, '#fbf3e4', BOX, x, y, z, 0.95, 1.5, 0.06, ry);
        piece(b, base, '#1f3550', BOX, x, y - 0.05, z + side * 0.02, 0.7, 1.25, 0.06, ry);
        // sacada de ferro com vaso de flor
        piece(b, base, '#3a3a3a', BOX, x, y - 0.8, z + side * 0.3, 1.25, 0.1, 0.6, ry);
        piece(b, base, '#1c1c1c', BOX, x, y - 0.5, z + side * 0.58, 1.25, 0.5, 0.04, ry);
        if (rnd() < 0.6) piece(b, base, ['#e11d48', '#f472b6', '#facc15', '#f97316'][Math.floor(rnd() * 4)], CYL, x + 0.4, y - 0.6, z + side * 0.35, 0.3, 0.3, 0.3);
      }
    }
  }
}

/** Igreja com duas torres e cúpula. */
function church(b: Batch, base: THREE.Matrix4, color: string, s: number) {
  piece(b, base, color, BOX, 0, 4 * s, 0, 8 * s, 8 * s, 12 * s);
  piece(b, base, '#fbf3e4', BOX, 0, 8.2 * s, 0, 8.4 * s, 0.4 * s, 12.4 * s);
  for (const x of [-3.2, 3.2]) {
    piece(b, base, color, BOX, x * s, 6.5 * s, 6 * s, 2.4 * s, 13 * s, 2.4 * s);
    piece(b, base, '#fbf3e4', BOX, x * s, 13.1 * s, 6 * s, 2.7 * s, 0.35 * s, 2.7 * s);
    piece(b, base, color, BOX, x * s, 14.3 * s, 6 * s, 1.8 * s, 2.2 * s, 1.8 * s);
    piece(b, base, '#2b2116', BOX, x * s, 14.2 * s, 6 * s, 1.85 * s, 1.2 * s, 0.9 * s);
    piece(b, base, '#e7a83b', DOME, x * s, 15.4 * s, 6 * s, 1.9 * s, 1.9 * s, 1.9 * s);
  }
  piece(b, base, color, CYL, 0, 9.2 * s, -1.5 * s, 4.4 * s, 2 * s, 4.4 * s);
  piece(b, base, '#e7a83b', DOME, 0, 10.2 * s, -1.5 * s, 4.6 * s, 4.6 * s, 4.6 * s);
  piece(b, base, '#fbf3e4', CYL, 0, 12.8 * s, -1.5 * s, 0.9 * s, 1.2 * s, 0.9 * s);
  piece(b, base, '#5a3416', BOX, 0, 2 * s, 6.05 * s, 2.2 * s, 4 * s, 0.1 * s);
  piece(b, base, '#5a3416', HALF_DISC, 0, 4 * s, 6.05 * s, 2.2 * s, 1.1 * s, 0.1 * s);
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();
const plainMat = (c: string) => {
  if (!matCache.has(c)) matCache.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0 }));
  return matCache.get(c)!;
};

/** Textura de pedras arredondadas (paralelepípedo colonial). */
export function cobbleTexture(base = '#b9a382', stones = ['#cdb99a', '#bfa886', '#d8c7a8', '#a8916f', '#c4ad8b'], repeat = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 512; y += 30) {
    const off = (y / 30) % 2 ? 18 : 0;
    for (let x = -36; x < 548; x += 36) {
      ctx.fillStyle = stones[Math.floor(r() * stones.length)];
      ctx.beginPath();
      ctx.roundRect(x + off + 2 + r() * 3, y + 2 + r() * 2, 30 + r() * 3, 25, 9);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.ellipse(x + off + 14, y + 9, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
}

/** Bandeirinha de papel picado (recorte com furinhos e barra ondulada). */
function papelTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 84;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 64, 76);
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(4 + i * 8, 76, 4, 0, Math.PI);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'destination-out';
  // flor no meio e furinhos
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(32 + Math.cos(a) * 9, 38 + Math.sin(a) * 9, 5, 3, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(32, 38, 3, 0, Math.PI * 2);
  ctx.fill();
  for (const [x, y] of [[12, 14], [52, 14], [12, 62], [52, 62], [32, 12], [32, 64]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 4, y);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x - 4, y);
    ctx.fill();
  }
  ctx.fillRect(0, 0, 64, 4); // dobra no barbante
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const PAPEL = ['#e11d48', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899', '#ffffff'];

/** Varais de papel picado entre pares de pontos [x, y, z]. */
function papelPicado(scene: THREE.Object3D, lines: [THREE.Vector3, THREE.Vector3][], animators: ((t: number, dt: number) => void)[]) {
  const tex = papelTexture();
  const plane = new THREE.PlaneGeometry(0.55, 0.72);
  const b = new Batch();
  const strings: THREE.Vector3[] = [];
  let k = 0;
  for (const [A, B] of lines) {
    const len = A.distanceTo(B);
    const n = Math.max(3, Math.floor(len / 0.68));
    const dx = B.x - A.x;
    const dz = B.z - A.z;
    const ry = Math.atan2(-dz, dx);
    const sag = Math.min(1.4, len * 0.07);
    const P = (t: number) => new THREE.Vector3(A.x + dx * t, A.y + (B.y - A.y) * t - sag * 4 * t * (1 - t), A.z + dz * t);
    for (let i = 0; i <= 24; i++) {
      strings.push(P(i / 24));
      if (i > 0 && i < 24) strings.push(P(i / 24));
    }
    for (let i = 1; i < n; i++) {
      const p = P(i / n);
      tmpQ.setFromEuler(tmpE.set(0, ry, (k % 3 - 1) * 0.06));
      tmpM.compose(v.set(p.x, p.y - 0.38, p.z), tmpQ, sc.set(1, 1, 1));
      b.add(PAPEL[k++ % PAPEL.length], plane, tmpM.clone());
    }
  }
  const group = new THREE.Group();
  b.flush(group, (c) => new THREE.MeshStandardMaterial({ color: c, map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, emissive: c, emissiveIntensity: 0.12 }), false);
  const lg = new THREE.BufferGeometry().setFromPoints(strings);
  group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#f8fafc' })));
  scene.add(group);
  // balanço leve com o vento
  const meshes = group.children.filter((o) => (o as THREE.Mesh).isMesh);
  animators.push((t) => meshes.forEach((m, i) => (m.position.y = Math.sin(t * 1.6 + i) * 0.04)));
}

/** Arco amarelo com campanário e relógio (inspirado nos arcos coloniais). Origem no chão, vão ao longo de x. */
export function yellowArch(): THREE.Group {
  const g = new THREE.Group();
  const b = new Batch();
  const I = new THREE.Matrix4();
  const Y = '#f2b632';
  const W = '#fbf3e4';
  for (const sg of [-1, 1]) {
    piece(b, I, Y, BOX, sg * 4.4, 2.6, 0, 2.2, 5.2, 2.6);
    piece(b, I, W, BOX, sg * 4.4, 0.3, 0, 2.5, 0.6, 2.9);
    piece(b, I, W, BOX, sg * 4.4, 5.2, 0, 2.5, 0.25, 2.9);
    piece(b, I, Y, BOX, sg * 4.4, 6.8, 0, 2.2, 3.1, 2.6);
    piece(b, I, Y, BOX, sg * 2.95, 7.65, 0, 0.75, 1.5, 2.6);
    piece(b, I, Y, BOX, sg * 2.1, 8.15, 0, 1.1, 0.5, 2.6);
  }
  piece(b, I, Y, BOX, 0, 9.8, 0, 11, 3, 2.6);
  piece(b, I, W, BOX, 0, 11.4, 0, 11.5, 0.3, 3);
  piece(b, I, W, BOX, 0, 8.35, 0, 11.2, 0.2, 2.8);
  const arcGeo = new THREE.TorusGeometry(3.3, 0.38, 8, 24, Math.PI);
  for (const z of [1.15, -1.15]) piece(b, I, W, arcGeo, 0, 5.2, z, 1, 1, 1);
  // campanário
  piece(b, I, Y, BOX, 0, 13, 0, 3.4, 3.4, 2.2);
  piece(b, I, '#2b2116', BOX, 0, 12.9, 0, 1.5, 2.2, 2.3);
  piece(b, I, '#2b2116', HALF_DISC, 0, 14, 0, 1.5, 0.75, 2.3);
  piece(b, I, W, BOX, 0, 14.8, 0, 3.8, 0.3, 2.6);
  piece(b, I, '#e7a83b', DOME, 0, 14.9, 0, 2.4, 2.4, 2.4);
  piece(b, I, W, BOX, 0, 16.7, 0, 0.16, 1.3, 0.16);
  piece(b, I, W, BOX, 0, 16.95, 0, 0.75, 0.16, 0.16);
  for (const x of [-5.2, -3.6, 3.6, 5.2]) piece(b, I, W, CYL, x, 11.95, 0, 0.4, 0.8, 0.4);
  for (const sg of [1, -1]) {
    const z = sg * 1.33;
    piece(b, I, '#ffffff', CLOCK, 0, 9.8, z, 1.9, 1.9, 0.1);
    piece(b, I, '#1f2937', BOX, 0.35, 9.8, z + sg * 0.06, 0.75, 0.12, 0.04);
    piece(b, I, '#1f2937', BOX, 0, 10.1, z + sg * 0.06, 0.1, 0.65, 0.04);
  }
  b.flush(g, plainMat);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: '#d4a017', metalness: 0.7, roughness: 0.3 }));
  bell.position.set(0, 13.2, 0);
  g.add(bell);
  return g;
}

/** Montanhas e vulcões nevados no horizonte. */
function mountains(scene: THREE.Object3D, rnd: Rnd) {
  const b = new Batch();
  const cone = new THREE.ConeGeometry(1, 1, 7, 1);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rnd() * 0.2;
    const r = 205 + rnd() * 30;
    const h = 30 + rnd() * 35;
    const w = 40 + rnd() * 30;
    const m = new THREE.Matrix4().compose(v.set(Math.sin(a) * r, h / 2 - 2, Math.cos(a) * r), tmpQ.setFromEuler(tmpE.set(0, rnd() * 3, 0)), sc.set(w, h, w * 0.8));
    b.add(i % 2 ? '#7f8f6a' : '#6d7c5c', cone, m);
    if (h > 52) {
      const cap = new THREE.Matrix4().compose(v.set(Math.sin(a) * r, h - 2 - h * 0.11, Math.cos(a) * r), tmpQ, sc.set(w * 0.22, h * 0.22, w * 0.18));
      b.add('#f8fafc', cone, cap);
    }
  }
  b.flush(scene, (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }), false);
}

export interface ColonialResult {
  colliders: { pos: THREE.Vector2; rot: number; minX: number; maxX: number; minZ: number; maxZ: number }[];
}

/**
 * Monta o bairro colonial em volta da praça: anel de casas (r≈44), rua de pedra com papel picado (r≈50),
 * segundo anel de casas (r≈57), casario e igrejas ao fundo e as montanhas.
 */
export function buildColonial(scene: THREE.Scene, animators: ((t: number, dt: number) => void)[], lean = false): ColonialResult {
  let s = 2024;
  const rnd: Rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const colliders: ColonialResult['colliders'] = [];
  const b = new Batch();

  // rua de pedra entre os dois anéis de casas
  const street = new THREE.Mesh(new THREE.RingGeometry(46.4, 53.6, 128), new THREE.MeshStandardMaterial({ map: cobbleTexture('#9c8668', ['#b3a080', '#a8936f', '#c0ad8c', '#97805f'], 26), roughness: 0.9 }));
  street.rotation.x = -Math.PI / 2;
  street.position.y = 0.02;
  street.receiveShadow = true;
  scene.add(street);

  const S = 1.5; // casas na escala das pessoas (porta mais alta que o morador)
  const ring = (R: number, depth: number, minH: number, maxH: number, collide: boolean) => {
    let a = rnd() * 0.05;
    let n = 0;
    while (a < Math.PI * 2 - 0.02) {
      const w = (3.8 + rnd() * 2.6) * S;
      const da = w / R;
      const mid = a + da / 2;
      const h = minH + rnd() * (maxH - minH);
      const color = COLONIAL_FACADES[Math.floor(rnd() * COLONIAL_FACADES.length)];
      const x = Math.sin(mid) * R;
      const z = Math.cos(mid) * R;
      a += da;
      // vielas entre as casas para chegar à rua de trás
      if (collide && n++ % 9 === 4) continue;
      const base = new THREE.Matrix4().compose(v.set(x, 0, z), tmpQ.setFromEuler(tmpE.set(0, mid, 0)), sc.set(S, S, S));
      house(b, base, (w - 0.06) / S, h, depth / S, color, rnd);
      if (collide) colliders.push({ pos: new THREE.Vector2(x, z), rot: mid, minX: -w / 2, maxX: w / 2, minZ: -depth / 2 - 0.3, maxZ: depth / 2 + 0.3 });
    }
  };
  ring(44, 4, 3.6, 7.2, true);
  ring(56.5, 5, 4, 8, true);
  // casario ao fundo (sem colisão), com igrejas no meio
  ring(72, 7, 5, 9, false);
  if (!lean) ring(86, 8, 5, 10, false);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const r = 100 + rnd() * 30;
    const base = new THREE.Matrix4().compose(v.set(Math.sin(a) * r, 0, Math.cos(a) * r), tmpQ.setFromEuler(tmpE.set(0, a + Math.PI, 0)), sc.set(1, 1, 1));
    church(b, base, ['#f2b632', '#f3e2b3', '#e8578f', '#c8553d'][i % 4], 1.3 + rnd() * 0.5);
  }
  b.flush(scene, plainMat);

  // papel picado: atravessando a rua e em estrela sobre a praça
  const lines: [THREE.Vector3, THREE.Vector3][] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    lines.push([new THREE.Vector3(Math.sin(a) * 46.1, 5.0, Math.cos(a) * 46.1), new THREE.Vector3(Math.sin(a + 0.05) * 54, 5.6, Math.cos(a + 0.05) * 54)]);
  }
  const P = 6;
  for (let i = 0; i < P; i++) {
    const a0 = (i / P) * Math.PI * 2 + 0.13;
    const a1 = ((i + 2) / P) * Math.PI * 2 + 0.13;
    lines.push([new THREE.Vector3(Math.sin(a0) * 12.8, 5.6, Math.cos(a0) * 12.8), new THREE.Vector3(Math.sin(a1) * 12.8, 5.6, Math.cos(a1) * 12.8)]);
  }
  papelPicado(scene, lines, animators);
  mountains(scene, rnd);
  return { colliders };
}
