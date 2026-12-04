import * as THREE from 'three';
import { latticeTexture } from './monuments';

/**
 * O monumento mais famoso de cada cidade, parecido com o original (estilizado, mas reconhecível).
 * Origem no chão, na frente; o corpo fica atrás (z negativo). Cada função devolve o grupo e onde fica a porta.
 */
type Anim = ((t: number, dt: number) => void)[];
export interface Monument { g: THREE.Group; doorZ: number }

const cache = new Map<string, THREE.Material>();
const M = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
  const k = color + JSON.stringify(o);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o }));
  return cache.get(k)!;
};
function add<T extends THREE.Object3D>(g: THREE.Object3D, o: T, x = 0, y = 0, z = 0): T {
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (rt: number, rb: number, h: number, m: THREE.Material, seg = 16, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m);
const ball = (r: number, m: THREE.Material, seg = 20) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m);
const cone = (r: number, h: number, m: THREE.Material, seg = 4) => new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
function beam(g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material) {
  const d = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w), m);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  mesh.castShadow = true;
  g.add(mesh);
  return mesh;
}
/** fachada com janelas (textura em canvas) */
function windowsTex(base: string, win: string, cols: number, rows: number, light = '#fde68a') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const x = c.getContext('2d')!;
  x.fillStyle = base;
  x.fillRect(0, 0, 128, 128);
  const cw = 128 / cols;
  const rh = 128 / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      x.fillStyle = (i * 7 + j * 13) % 11 === 0 ? light : win;
      x.fillRect(i * cw + cw * 0.15, j * rh + rh * 0.2, cw * 0.7, rh * 0.6);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const texMat = (t: THREE.Texture, rx: number, ry: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
  const tt = t.clone();
  tt.needsUpdate = true;
  tt.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: tt, roughness: 0.4, ...o });
};

// ------------------------------------------------ Toronto: CN Tower
export function cnTower(): Monument {
  const g = new THREE.Group();
  const Z = -4.5;
  const conc = M('#d6d3d1', { roughness: 0.75 });
  const dark = M('#334155', { roughness: 0.3, metalness: 0.4 });
  // fuste hexagonal com as três "asas" em Y que afinam para cima
  add(g, cyl(0.38, 0.75, 18.6, conc, 6), 0, 9.3, Z);
  const wing = new THREE.Shape();
  wing.moveTo(0, 0); wing.lineTo(1.8, 0); wing.lineTo(0.5, 6); wing.lineTo(0.15, 13.2); wing.lineTo(0, 13.2); wing.closePath();
  const wg = new THREE.ExtrudeGeometry(wing, { depth: 0.55, bevelEnabled: false });
  wg.translate(0, 0, -0.275);
  for (let k = 0; k < 3; k++) {
    const w = new THREE.Mesh(wg, conc);
    w.rotation.y = (k * Math.PI * 2) / 3 + Math.PI / 2;
    add(g, w, 0, 0, Z);
  }
  // pod principal (rosquinha com faixa de vidro) e o SkyPod
  add(g, cyl(1.5, 1.1, 0.5, conc, 32), 0, 13.6, Z);
  add(g, cyl(1.75, 1.75, 0.9, dark, 32), 0, 14.3, Z);
  add(g, cyl(1.55, 1.75, 0.5, conc, 32), 0, 15.0, Z);
  add(g, cyl(1.0, 1.4, 0.5, conc, 32), 0, 15.5, Z);
  add(g, cyl(0.55, 0.5, 0.5, dark, 24), 0, 18.6, Z);
  add(g, cyl(0.6, 0.6, 0.15, conc, 24), 0, 18.9, Z);
  // antena com faixas vermelhas e brancas
  for (let i = 0; i < 8; i++) add(g, cyl(0.16 - i * 0.015, 0.18 - i * 0.015, 0.9, M(i % 2 ? '#f8fafc' : '#dc2626'), 8), 0, 19.4 + i * 0.9, Z);
  add(g, ball(0.12, M('#ef4444', { emissive: '#ef4444', emissiveIntensity: 2 }), 8), 0, 26.7, Z);
  // pavilhão de entrada
  add(g, box(6, 1.6, 2.8, M('#94a3b8', { metalness: 0.3 })), 0, 0.8, -1.7);
  return { g, doorZ: -0.3 };
}

// ------------------------------------------------ São Paulo: MASP
export function masp(): Monument {
  const g = new THREE.Group();
  const red = M('#dc2626', { roughness: 0.45 });
  const glassT = windowsTex('#1f2937', '#64748b', 10, 3, '#94a3b8');
  // caixa de vidro suspensa pelos dois pórticos vermelhos (o "vão livre" embaixo)
  add(g, box(11.6, 2.8, 4.8, texMat(glassT, 3, 1, { metalness: 0.3 })), 0, 4.9, -4.2);
  add(g, box(11.8, 0.25, 5, M('#9ca3af')), 0, 3.4, -4.2);
  add(g, box(11.8, 0.25, 5, M('#9ca3af')), 0, 6.4, -4.2);
  for (const z of [-1.55, -6.85]) {
    for (const x of [-6.2, 6.2]) add(g, box(0.8, 7.6, 0.9, red), x, 3.8, z);
    add(g, box(13.2, 0.95, 0.9, red), 0, 7.95, z);
  }
  // ligação das vigas por cima
  for (const x of [-4, 0, 4]) add(g, box(0.5, 0.4, 5.6, red), x, 7.6, -4.2);
  // térreo: piso do belvedere e escada
  add(g, box(13.6, 0.15, 7, M('#e5e7eb')), 0, 0.08, -4.2);
  add(g, box(3.4, 1.4, 1.6, M('#475569')), -3.5, 0.7, -4.2);
  return { g, doorZ: -2.4 };
}

// ------------------------------------------------ Cairo: Pirâmides de Gizé
function pyramidTex() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const x = c.getContext('2d')!;
  x.fillStyle = '#d4a76a'; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#a97f48'; x.lineWidth = 2;
  for (let y = 4; y < 64; y += 8) { x.beginPath(); x.moveTo(0, y); x.lineTo(64, y); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export function giza(): Monument {
  const g = new THREE.Group();
  const tex = pyramidTex();
  const pyr = (s: number, h: number, x: number, z: number, cap = false) => {
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(4, Math.round(h * 2.2));
    const m = cone(s / Math.SQRT2, h, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, flatShading: true }), 4);
    m.rotation.y = Math.PI / 4;
    add(g, m, x, h / 2, z);
    if (cap) { const c = cone((s / Math.SQRT2) * 0.16, h * 0.16, M('#f1e4c4', { roughness: 0.5, flatShading: true }), 4); c.rotation.y = Math.PI / 4; add(g, c, x, h * 0.92, z); }
  };
  pyr(7.2, 4.8, -2.4, -5.6); // Quéops
  pyr(6.4, 4.5, 2.9, -7.4, true); // Quéfren (com o revestimento no topo)
  pyr(3.2, 2.1, 5.6, -3.4); // Miquerinos
  for (const x of [6.9, 7.8]) pyr(1.1, 0.75, x, -1.6); // pirâmides das rainhas
  add(g, box(14, 0.12, 9, M('#e3c08b', { roughness: 1 })), 1.6, 0.05, -5);
  // templo de entrada
  add(g, box(2.6, 1.6, 1.6, M('#c9a46a')), -2.4, 0.8, -1.4);
  return { g, doorZ: -0.6 };
}

// ------------------------------------------------ Santiago: Gran Torre Costanera
export function costanera(): Monument {
  const g = new THREE.Group();
  const Z = -4.6;
  const glassT = windowsTex('#0c4a6e', '#38bdf8', 4, 8, '#bae6fd');
  const geo = new THREE.CylinderGeometry(1.75, 2.15, 19, 4, 1);
  geo.rotateY(Math.PI / 4);
  add(g, new THREE.Mesh(geo, texMat(glassT, 3, 12, { metalness: 0.5, roughness: 0.15 })), 0, 9.5 + 1.5, Z);
  // cantos arredondados (pilares claros nas quinas)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = cyl(0.14, 0.17, 19, M('#e2e8f0', { metalness: 0.5 }), 8);
    p.rotation.z = -sx * 0.021; p.rotation.x = sz * 0.021;
    add(g, p, sx * 1.6, 11, Z + sz * 1.6);
  }
  // coroa aberta de vigas no topo
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) beam(g, new THREE.Vector3(sx * 1.55, 20.4, Z + sz * 1.55), new THREE.Vector3(sx * 1.25, 23.2, Z + sz * 1.25), 0.16, M('#f1f5f9', { metalness: 0.6 }));
  for (let i = 0; i < 6; i++) add(g, box(2.9 - i * 0.08, 0.06, 2.9 - i * 0.08, M('#e2e8f0', { metalness: 0.6 })), 0, 20.8 + i * 0.45, Z);
  // shopping na base
  add(g, box(9, 1.6, 5, texMat(windowsTex('#cbd5e1', '#334155', 8, 2), 2, 1)), 0, 0.8, Z + 0.6);
  return { g, doorZ: -1.8 };
}

// ------------------------------------------------ Buenos Aires: Obelisco
export function obelisco(): Monument {
  const g = new THREE.Group();
  const Z = -4.4;
  const white = M('#f5f5f4', { roughness: 0.7 });
  const geo = new THREE.CylinderGeometry(0.58, 1.05, 15, 4, 1);
  geo.rotateY(Math.PI / 4);
  add(g, new THREE.Mesh(geo, white), 0, 8.0, Z);
  const tip = cone(0.82, 1.5, white, 4); tip.rotation.y = Math.PI / 4; add(g, tip, 0, 16.25, Z);
  // janelinha perto do topo (em cada face)
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const w = box(0.22, 0.36, 0.04, M('#334155'));
    w.rotation.y = a;
    add(g, w, Math.sin(a) * 0.63, 14.6, Z + Math.cos(a) * 0.63);
  }
  // base com porta e o canteiro com grama
  add(g, box(2.4, 0.5, 2.4, M('#e7e5e4')), 0, 0.25, Z);
  add(g, box(0.6, 1.1, 0.06, M('#57534e')), 0, 1.05, Z + 1.06);
  add(g, cyl(4.2, 4.2, 0.12, M('#4ade80', { roughness: 0.9 }), 32), 0, 0.06, Z);
  return { g, doorZ: -1.4 };
}

// ------------------------------------------------ Londres: Big Ben (Torre Elizabeth) e o Parlamento
export function bigBen(anim: Anim): Monument {
  const g = new THREE.Group();
  const stone = M('#d8c38f', { roughness: 0.75 });
  const stone2 = M('#c7ae72', { roughness: 0.8 });
  const slate = M('#334155', { roughness: 0.6 });
  const gold = M('#d4a017', { metalness: 0.7, roughness: 0.3 });
  const T = new THREE.Group();
  T.position.set(3.2, 0, -4.2);
  g.add(T);
  // torre com nervuras verticais góticas
  add(T, box(2.6, 10.5, 2.6, stone), 0, 5.25, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(T, box(0.25, 10.5, 0.25, stone2), sx * 1.3, 5.25, sz * 1.3);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    for (const o of [-0.6, 0, 0.6]) { const r = box(0.08, 8.6, 0.06, stone2); r.rotation.y = a; add(T, r, Math.sin(a) * 1.31 + Math.cos(a) * o, 4.6, Math.cos(a) * 1.31 - Math.sin(a) * o); }
  }
  // relógio nas 4 faces
  add(T, box(3.0, 2.8, 3.0, stone), 0, 11.9, 0);
  const hands: THREE.Object3D[] = [];
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const face = new THREE.Group();
    face.rotation.y = a;
    face.position.set(Math.sin(a) * 1.52, 11.9, Math.cos(a) * 1.52);
    T.add(face);
    add(face, box(2.5, 2.5, 0.06, gold), 0, 0, 0);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), M('#fefce8', { emissive: '#fef3c7', emissiveIntensity: 0.5 }));
    add(face, dial, 0, 0, 0.04);
    add(face, new THREE.Mesh(new THREE.RingGeometry(0.95, 1.05, 32), M('#111827')), 0, 0, 0.05);
    const h1 = new THREE.Group(); add(h1, box(0.07, 0.55, 0.02, M('#111827')), 0, 0.27, 0); add(face, h1, 0, 0, 0.07);
    const h2 = new THREE.Group(); add(h2, box(0.05, 0.85, 0.02, M('#111827')), 0, 0.42, 0); add(face, h2, 0, 0, 0.08);
    hands.push(h1, h2);
  }
  // campanário com arcos, telhado pontudo de ardósia com pináculos dourados
  add(T, box(2.6, 1.6, 2.6, stone2), 0, 14.1, 0);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; for (const o of [-0.6, 0, 0.6]) { const w = box(0.38, 1.1, 0.06, slate); w.rotation.y = a; add(T, w, Math.sin(a) * 1.31 + Math.cos(a) * o, 14.1, Math.cos(a) * 1.31 - Math.sin(a) * o); } }
  const roof = cone(2.0, 3.6, slate, 4); roof.rotation.y = Math.PI / 4; add(T, roof, 0, 16.7, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(T, cone(0.16, 1.4, gold, 4), sx * 1.25, 15.6, sz * 1.25);
  add(T, cyl(0.25, 0.3, 0.8, gold, 8), 0, 18.6, 0);
  add(T, cone(0.12, 1.2, gold, 6), 0, 19.6, 0);
  // Palácio de Westminster (ala comprida com pináculos)
  add(g, box(8.4, 4.2, 4, stone), -2.2, 2.1, -4.6);
  for (let i = 0; i < 9; i++) {
    const x = -6 + i * 0.95;
    add(g, cone(0.14, 1.0, stone2, 4), x, 4.7, -2.65);
    add(g, box(0.4, 2.8, 0.06, slate), x, 2.2, -2.58);
  }
  add(g, box(8.4, 0.6, 3.4, slate), -2.2, 4.5, -4.6);
  anim.push((t) => { const m = t * 0.4; hands.forEach((h, i) => (h.rotation.z = -(i % 2 ? m * 12 : m))); });
  return { g, doorZ: -2.4 };
}

// ------------------------------------------------ Frankfurt: Römer (casas com frontões em degraus)
export function romer(): Monument {
  const g = new THREE.Group();
  const cols = ['#e7c8a6', '#d9a58a', '#e9d3b0', '#cf9c7c', '#e2bfa0'];
  const wins = windowsTex('#00000000', '#1e293b', 3, 4, '#fde68a');
  const W = 2.3;
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * W;
    const h = 5.2 + (i % 2) * 0.4;
    const m = M(cols[i], { roughness: 0.8 });
    add(g, box(W, h, 4, m), x, h / 2, -4.2);
    // janelas (vidraças) na frente
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.86, h * 0.62), new THREE.MeshStandardMaterial({ map: wins, transparent: true, roughness: 0.4 }));
    add(g, f, x, h * 0.58, -2.18);
    // frontão em degraus (Treppengiebel)
    for (let s = 0; s < 5; s++) add(g, box(W - s * 0.42, 0.55, 0.5, m), x, h + 0.27 + s * 0.55, -2.45);
    const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 2.9); tri.closePath();
    const rg = new THREE.ExtrudeGeometry(tri, { depth: 3.6, bevelEnabled: false }); rg.translate(0, 0, -3.6);
    add(g, new THREE.Mesh(rg, M('#7f1d1d', { roughness: 0.7 })), x, h, -2.6);
    // portas em arco no térreo
    add(g, box(0.9, 1.6, 0.08, M('#3b2a1a')), x, 0.8, -2.16);
    add(g, ball(0.45, M('#3b2a1a'), 12), x, 1.6, -2.18).scale.set(1, 0.6, 0.1);
  }
  // varanda com bandeiras (Alemanha e Frankfurt)
  add(g, box(5, 0.12, 0.7, M('#f8fafc')), 0, 2.4, -1.85);
  for (const [x, c] of [[-1.6, ['#111827', '#dc2626', '#facc15']], [1.6, ['#dc2626', '#f8fafc', '#dc2626']]] as [number, string[]][]) {
    add(g, box(0.05, 1.4, 0.05, M('#94a3b8')), x, 3.1, -1.6);
    c.forEach((col, k) => add(g, box(0.7, 0.15, 0.02, M(col)), x + 0.37, 3.6 - k * 0.15, -1.6));
  }
  // fonte da Justiça na frente
  add(g, cyl(0.9, 1.0, 0.4, M('#a8a29e'), 16), -4.3, 0.2, -0.9);
  add(g, cyl(0.12, 0.15, 1.6, M('#a8a29e'), 8), -4.3, 1.2, -0.9);
  add(g, ball(0.2, M('#d4a017', { metalness: 0.7 }), 10), -4.3, 2.1, -0.9);
  return { g, doorZ: -2.1 };
}

// ------------------------------------------------ Xangai: Torre Pérola Oriental
export function pearlTower(anim: Anim): Monument {
  const g = new THREE.Group();
  const Z = -4.5;
  const conc = M('#e5e7eb', { roughness: 0.5 });
  const pink = M('#e75a9a', { metalness: 0.5, roughness: 0.25 });
  // três colunas inclinadas e o tripé
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI * 2) / 3;
    const p = cyl(0.42, 0.42, 16.5, conc, 16);
    add(g, p, Math.cos(a) * 0.9, 8.25, Z + Math.sin(a) * 0.9);
    beam(g, new THREE.Vector3(Math.cos(a) * 3.6, 0, Z + Math.sin(a) * 3.6), new THREE.Vector3(Math.cos(a) * 0.9, 5.2, Z + Math.sin(a) * 0.9), 0.5, conc);
    add(g, ball(0.6, pink, 14), Math.cos(a) * 2.6, 1.6, Z + Math.sin(a) * 2.6);
  }
  // esfera grande, esferas pequenas, esfera de cima e a antena
  add(g, ball(2.3, pink, 28), 0, 5.6, Z);
  for (let i = 0; i < 5; i++) add(g, ball(0.48, pink, 12), 0, 8.8 + i * 1.0, Z);
  add(g, ball(1.45, pink, 24), 0, 14.6, Z);
  add(g, cyl(0.42, 0.55, 2.6, conc, 16), 0, 17.2, Z);
  add(g, ball(0.6, pink, 14), 0, 18.8, Z);
  add(g, cyl(0.1, 0.22, 5, M('#cbd5e1', { metalness: 0.7 }), 8), 0, 21.6, Z);
  const glow = M('#f9a8d4', { emissive: '#ec4899', emissiveIntensity: 0.6 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.07, 6, 40), glow);
  band.rotation.x = Math.PI / 2;
  add(g, band, 0, 5.6, Z);
  anim.push((t) => { (glow as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.3; });
  return { g, doorZ: -1.0 };
}

// ------------------------------------------------ Tóquio: Torre de Tóquio (laranja e branca)
export function tokyoTower(): Monument {
  const g = new THREE.Group();
  const Z = -5;
  const orange = '#f0592a';
  const latMat = (col: string, rx: number, ry: number) => {
    const t = latticeTexture(col); t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5 });
  };
  const half = (y: number) => 0.18 + 4.1 * Math.exp(-y / 4.3);
  const Y1 = 3.4;
  const legW = (y: number) => 1.3 - y * 0.12;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const N = 6;
    for (let i = 0; i < N; i++) {
      const y0 = (i / N) * (Y1 + 1.2); const y1 = ((i + 1) / N) * (Y1 + 1.2);
      const c0 = half(y0) - legW(y0) / 2; const c1 = half(y1) - legW(y1) / 2;
      const a = new THREE.Vector3(sx * c0, y0, Z + sz * c0); const b = new THREE.Vector3(sx * c1, y1, Z + sz * c1);
      const d = new THREE.Vector3().subVectors(b, a);
      const seg = new THREE.Mesh(new THREE.BoxGeometry((legW(y0) + legW(y1)) / 2, d.length(), (legW(y0) + legW(y1)) / 2), latMat(i % 2 ? '#f8fafc' : orange, 1, 1.4));
      seg.position.copy(a).addScaledVector(d, 0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      g.add(seg);
    }
  }
  const secs: [number, number][] = [[Y1, 6], [6, 8], [8, 10], [10, 12], [12, 14], [14, 16], [16, 18]];
  secs.forEach(([y0, y1], i) => {
    const geo = new THREE.CylinderGeometry(half(y1) * Math.SQRT2, half(y0) * Math.SQRT2, y1 - y0, 4, 1, true);
    geo.rotateY(Math.PI / 4);
    add(g, new THREE.Mesh(geo, latMat(i % 2 ? '#f8fafc' : orange, 2, 2)), 0, (y0 + y1) / 2, Z);
  });
  const core = new THREE.CylinderGeometry(half(18) * 0.8, half(Y1) * 0.5, 18 - Y1, 4, 1);
  core.rotateY(Math.PI / 4);
  add(g, new THREE.Mesh(core, M('#b4431f')), 0, (Y1 + 18) / 2, Z);
  // mirante principal (2 andares) e o mirante de cima
  const obs = M('#f8fafc', { roughness: 0.4 });
  const glass = M('#1e3a8a', { metalness: 0.4, roughness: 0.2 });
  add(g, cyl(2.1, 1.9, 0.5, obs, 8), 0, 8.6, Z);
  add(g, cyl(2.15, 2.15, 0.7, glass, 8), 0, 9.2, Z);
  add(g, cyl(1.9, 2.15, 0.4, obs, 8), 0, 9.75, Z);
  add(g, cyl(0.95, 0.95, 0.7, glass, 8), 0, 14.3, Z);
  add(g, cyl(1.0, 1.0, 0.18, obs, 8), 0, 14.75, Z);
  for (let i = 0; i < 6; i++) add(g, cyl(0.12, 0.14, 0.7, M(i % 2 ? '#f8fafc' : orange), 6), 0, 18.4 + i * 0.7, Z);
  // FootTown (prédio na base)
  add(g, box(9, 1.8, 6, texMat(windowsTex('#e2e8f0', '#334155', 8, 2), 2, 1)), 0, 0.9, Z);
  return { g, doorZ: -1.9 };
}

// ------------------------------------------------ Joanesburgo: Museu do Apartheid (os 7 pilares da Constituição)
export function apartheidMuseum(): Monument {
  const g = new THREE.Group();
  const conc = M('#9ca3af', { roughness: 0.95 });
  const brick = M('#9a3412', { roughness: 0.9 });
  add(g, box(10, 3.2, 5, conc), 0, 1.6, -5);
  add(g, box(3, 6.4, 3, brick), 3.6, 3.2, -5.6);
  add(g, box(10.4, 0.3, 5.4, M('#6b7280')), 0, 3.35, -5);
  // os sete pilares: Democracia, Igualdade, Reconciliação, Diversidade, Responsabilidade, Respeito e Liberdade
  const names = ['#f8fafc', '#e5e7eb', '#d1d5db', '#f3f4f6', '#e5e7eb', '#d1d5db', '#f8fafc'];
  names.forEach((c, i) => {
    add(g, box(0.55, 5.6, 0.55, M(c, { roughness: 0.9 })), -4.5 + i * 1.25, 2.8, -1.4);
    add(g, box(0.44, 0.9, 0.04, M('#b45309')), -4.5 + i * 1.25, 3.4, -1.11);
  });
  // as duas catracas de entrada ("brancos" e "não brancos")
  for (const x of [-1.2, 1.2]) {
    add(g, box(1.6, 2.4, 0.15, M('#1f2937', { metalness: 0.6 })), x, 1.2, -2.6);
    add(g, box(1.4, 0.4, 0.06, M(x < 0 ? '#f8fafc' : '#111827')), x, 2.7, -2.5);
  }
  return { g, doorZ: -2.45 };
}

// ------------------------------------------------ Lagos: Lekki Conservation Centre (passarela suspensa na copa)
export function lekki(anim: Anim): Monument {
  const g = new THREE.Group();
  const leaf = [M('#15803d'), M('#16a34a'), M('#166534')];
  const trunk = M('#78350f');
  const pts: [number, number][] = [[-5, -2.4], [-2.5, -5], [0.5, -3.2], [3, -6], [5.4, -3.4]];
  for (let i = 0; i < 16; i++) {
    const x = -6 + (i % 8) * 1.7 + (i > 7 ? 0.8 : 0);
    const z = i > 7 ? -7.4 : -1.6 - ((i * 37) % 5) * 0.9;
    const h = 4 + ((i * 13) % 5) * 0.6;
    add(g, cyl(0.15, 0.22, h, trunk, 6), x, h / 2, z);
    add(g, ball(1.3 + ((i * 7) % 3) * 0.25, leaf[i % 3], 10), x, h + 0.5, z);
  }
  // plataformas de madeira nas árvores e a passarela de cordas entre elas
  const wood = M('#a16207', { roughness: 0.9 });
  const rope = M('#fbbf24');
  pts.forEach(([x, z]) => {
    add(g, cyl(0.25, 0.3, 4.4, trunk, 6), x, 2.2, z);
    add(g, cyl(0.9, 0.9, 0.18, wood, 10), x, 4.4, z);
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i]; const [x1, z1] = pts[i + 1];
    const N = 10;
    for (let k = 1; k < N; k++) {
      const f = k / N;
      const sag = Math.sin(f * Math.PI) * 0.6;
      const p = add(g, box(0.75, 0.06, 0.3, wood), x0 + (x1 - x0) * f, 4.4 - sag, z0 + (z1 - z0) * f);
      p.rotation.y = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2;
    }
    for (const side of [-0.4, 0.4]) {
      const nx = -(z1 - z0); const nz = x1 - x0; const L = Math.hypot(nx, nz);
      beam(g, new THREE.Vector3(x0 + (nx / L) * side, 5.1, z0 + (nz / L) * side), new THREE.Vector3(x1 + (nx / L) * side, 5.1, z1 + (nz / L) * side), 0.04, rope);
    }
  }
  // portal de entrada
  add(g, box(0.4, 3, 0.4, wood), -1.4, 1.5, -0.6);
  add(g, box(0.4, 3, 0.4, wood), 1.4, 1.5, -0.6);
  add(g, box(3.6, 0.6, 0.5, M('#166534')), 0, 3.2, -0.6);
  void anim;
  return { g, doorZ: -0.4 };
}

// ------------------------------------------------ Sydney: Ópera (as conchas brancas)
export function operaHouse(): Monument {
  const g = new THREE.Group();
  const podium = M('#d6a77a', { roughness: 0.85 });
  const tile = M('#f8fafc', { roughness: 0.35, emissive: '#e2e8f0', emissiveIntensity: 0.25 });
  const tile2 = M('#e2e8f0', { roughness: 0.4 });
  add(g, box(12, 1.2, 8, podium), 0, 0.6, -5);
  // escadaria monumental na frente
  for (let i = 0; i < 4; i++) add(g, box(6, 0.3, 0.5, podium), 0, 0.15 + i * 0.3, -1.2 - i * 0.5);
  // conchas: "gomos" de esfera (pontudos no alto), abertos para a frente, inclinados, em fileiras
  const shell = (r: number, x: number, z: number, lean: number, back = false, wide = 1.15) => {
    const geo = new THREE.SphereGeometry(r, 20, 14, (back ? Math.PI / 2 : (3 * Math.PI) / 2) - wide / 2, wide, 0, Math.PI / 2);
    const m = new THREE.Mesh(geo, back ? tile2 : tile);
    (m.material as THREE.Material).side = THREE.DoubleSide;
    m.rotation.x = back ? lean : -lean;
    add(g, m, x, 1.2, z);
  };
  // sala principal (à esquerda) e sala de concertos (à direita): a maior na frente, as outras diminuindo
  for (const [x, s] of [[-2.7, 1], [2.7, 0.85]] as [number, number][]) {
    shell(4.6 * s, x, -1.6, 0.12);
    shell(3.8 * s, x, -2.6, 0.18);
    shell(3.0 * s, x, -3.4, 0.24);
  }
  // restaurante (conchas pequenas)
  shell(2.0, 5.5, -1.2, 0.1, false, 1.0);
  // vidros entre as conchas
  return { g, doorZ: -1.0 };
}

// ------------------------------------------------ Suva: Museu de Fiji com a drua (canoa dupla) e a bure
export function fijiMuseum(): Monument {
  const g = new THREE.Group();
  const white = M('#f8fafc', { roughness: 0.7 });
  const thatch = M('#a16207', { roughness: 1 });
  add(g, box(8, 3, 4.2, white), -1, 1.5, -5.4);
  // varanda com colunas e telhado verde
  add(g, box(8.4, 0.25, 1.6, M('#166534')), -1, 3.1, -2.6);
  for (let i = 0; i < 7; i++) add(g, cyl(0.1, 0.1, 3, white, 8), -4.8 + i * 1.27, 1.5, -1.95);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.4, 1.6, 4, 1), M('#166534'));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.7, 1, 0.9); add(g, roof, -1, 3.8, -5.4);
  // bure: casa tradicional de palha, telhado alto
  add(g, box(2.4, 1.6, 2.2, M('#d6b98c')), 4.6, 0.8, -5.6);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 2.0, 2.6, 4, 1), thatch); br.rotation.y = Math.PI / 4; br.scale.set(1, 1, 0.9);
  add(g, br, 4.6, 2.9, -5.6);
  add(g, box(3.0, 0.2, 0.2, M('#3b2a1a')), 4.6, 4.2, -5.6);
  // drua: canoa dupla com plataforma e vela em garra de caranguejo
  const D = new THREE.Group(); D.position.set(4.2, 0, -1.6); D.rotation.y = 0.3; g.add(D);
  const hull = M('#5b3a1e', { roughness: 0.8 });
  for (const z of [-0.6, 0.6]) { const h = cyl(0.28, 0.28, 3.6, hull, 10); h.rotation.z = Math.PI / 2; h.scale.set(1, 1, 0.7); add(D, h, 0, 0.35, z); }
  add(D, box(2.4, 0.12, 1.6, M('#a16207')), 0, 0.68, 0);
  add(D, cyl(0.05, 0.06, 2.6, hull, 6), 0, 2.0, 0);
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.quadraticCurveTo(1.4, 1.2, 0.9, 2.6); sail.quadraticCurveTo(0.3, 1.4, -0.9, 2.3); sail.closePath();
  add(D, new THREE.Mesh(new THREE.ShapeGeometry(sail), new THREE.MeshStandardMaterial({ color: '#f5e6c4', side: THREE.DoubleSide })), 0, 0.8, 0.02);
  return { g, doorZ: -1.7 };
}

// ------------------------------------------------ Mumbai: Portal da Índia (Gateway of India)
export function gatewayOfIndia(): Monument {
  const g = new THREE.Group();
  const basalt = M('#d9b77f', { roughness: 0.8 });
  const basalt2 = M('#c9a46a', { roughness: 0.85 });
  // corpo principal com o grande arco
  const s = new THREE.Shape();
  s.moveTo(-4.6, 0); s.lineTo(4.6, 0); s.lineTo(4.6, 8.2); s.lineTo(-4.6, 8.2); s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-1.7, 0); hole.lineTo(1.7, 0); hole.lineTo(1.7, 4.2); hole.absarc(0, 4.2, 1.7, 0, Math.PI, false); hole.lineTo(-1.7, 0);
  s.holes.push(hole);
  for (const sx of [-1, 1]) {
    const h2 = new THREE.Path();
    const cx = sx * 3.2;
    h2.moveTo(cx - 0.6, 1.2); h2.lineTo(cx + 0.6, 1.2); h2.lineTo(cx + 0.6, 3.6); h2.absarc(cx, 3.6, 0.6, 0, Math.PI, false); h2.lineTo(cx - 0.6, 1.2);
    s.holes.push(h2);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 3.6, bevelEnabled: false, curveSegments: 16 });
  geo.translate(0, 0, -3.6);
  add(g, new THREE.Mesh(geo, basalt), 0, 0, -2.4);
  // faixa e parapeito rendilhado
  add(g, box(9.6, 0.35, 4, basalt2), 0, 8.35, -4.2);
  for (let i = 0; i < 15; i++) add(g, box(0.18, 0.6, 0.18, basalt2), -4.4 + i * 0.63, 8.8, -2.3);
  add(g, box(9.4, 0.16, 0.25, basalt2), 0, 9.15, -2.3);
  // quatro torres de canto (octogonais) com cupulazinhas
  for (const sx of [-1, 1]) for (const sz of [0, -3.6]) {
    add(g, cyl(0.55, 0.6, 9.8, basalt, 8), sx * 4.6, 4.9, -2.4 + sz);
    add(g, cyl(0.7, 0.7, 0.3, basalt2, 8), sx * 4.6, 9.9, -2.4 + sz);
    add(g, ball(0.55, basalt, 12), sx * 4.6, 10.3, -2.4 + sz);
    add(g, cone(0.08, 0.6, basalt2, 6), sx * 4.6, 11.0, -2.4 + sz);
  }
  // cúpula central discreta
  add(g, ball(1.5, basalt, 16), 0, 8.4, -4.2).scale.set(1, 0.55, 1);
  return { g, doorZ: -2.2 };
}

// ------------------------------------------------ Wellington: Beehive (Parlamento em forma de colmeia)
export function beehive(): Monument {
  const g = new THREE.Group();
  const Z = -5;
  const band = M('#e7e5e4', { roughness: 0.7 });
  const win = M('#1f2937', { metalness: 0.3, roughness: 0.3 });
  const tiers = 9;
  for (let i = 0; i < tiers; i++) {
    const r = 3.9 - i * 0.22;
    const y = 0.9 + i * 1.05;
    add(g, cyl(r - 0.12, r - 0.08, 0.7, win, 40), 0, y, Z);
    add(g, cyl(r, r + 0.05, 0.35, band, 40), 0, y + 0.52, Z);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      add(g, box(0.1, 0.7, 0.1, band), Math.cos(a) * (r - 0.06), y, Z + Math.sin(a) * (r - 0.06));
    }
  }
  // cúpula de cobre
  add(g, ball(2.2, M('#9a6b3c', { metalness: 0.6, roughness: 0.4 }), 32), 0, 0.9 + tiers * 1.05 - 0.2, Z).scale.set(1, 0.42, 1);
  add(g, cyl(4.1, 4.1, 0.5, band, 40), 0, 0.25, Z);
  return { g, doorZ: -0.9 };
}

/** ameias (merlões) ao longo de um muro */
function crenels(g: THREE.Object3D, w: number, y: number, z: number, x0: number, m: THREE.Material, rotY = 0) {
  const n = Math.max(3, Math.round(w / 0.7));
  const grp = new THREE.Group();
  for (let i = 0; i < n; i += 2) add(grp, box(w / n, 0.45, 0.4, m), -w / 2 + (i + 0.5) * (w / n), 0, 0);
  grp.position.set(x0, y, z); grp.rotation.y = rotY;
  g.add(grp);
}

// ------------------------------------------------ Londres: Torre de Londres (White Tower e muralhas)
export function towerOfLondon(): Monument {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ map: (() => { const t = windowsTex('#d9c49a', '#2b2723', 4, 4, '#2b2723'); t.repeat.set(2, 2); return t; })(), roughness: 0.85 });
  const st = M('#d2bc8f', { roughness: 0.9 });
  const lead = M('#9ca3af', { metalness: 0.5, roughness: 0.35 });
  const gold = M('#d4a017', { metalness: 0.7 });
  // White Tower (torre de menagem quadrada)
  const K = -6.2;
  add(g, box(7, 7.5, 6, stone), 0, 3.75, K);
  for (const z of [K + 3.01]) crenels(g, 7, 7.7, z, 0, st);
  crenels(g, 7, 7.7, K - 3.01, 0, st);
  crenels(g, 6, 7.7, K, 3.51, st, Math.PI / 2); crenels(g, 6, 7.7, K, -3.51, st, Math.PI / 2);
  // 4 torres de canto: 3 quadradas e 1 redonda, com cúpulas de chumbo e cata-ventos dourados
  const corners: [number, number, boolean][] = [[-3.5, K + 3, false], [3.5, K + 3, false], [-3.5, K - 3, false], [3.5, K - 3, true]];
  for (const [x, z, round] of corners) {
    add(g, round ? cyl(0.95, 0.95, 9.4, st, 16) : box(1.6, 9.4, 1.6, st), x, 4.7, z);
    add(g, cyl(0.15, 0.95, 0.9, lead, 16), x, 9.85, z);
    add(g, new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lead), x, 9.4, z).scale.y = 1.2;
    add(g, cyl(0.05, 0.05, 1.2, gold, 6), x, 10.8, z);
    add(g, box(0.5, 0.04, 0.04, gold), x, 11.2, z);
  }
  // bandeira do Reino Unido no mastro
  add(g, cyl(0.06, 0.06, 4, M('#e5e7eb'), 6), 0, 9.5, K);
  const flag = (() => { const c = document.createElement('canvas'); c.width = 60; c.height = 30; const x = c.getContext('2d')!; x.fillStyle = '#1e3a8a'; x.fillRect(0, 0, 60, 30); x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(60, 30); x.moveTo(60, 0); x.lineTo(0, 30); x.stroke(); x.strokeStyle = '#dc2626'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#fff'; x.fillRect(25, 0, 10, 30); x.fillRect(0, 10, 60, 10); x.fillStyle = '#dc2626'; x.fillRect(27, 0, 6, 30); x.fillRect(0, 12, 60, 6); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  add(g, new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshStandardMaterial({ map: flag, side: THREE.DoubleSide })), 0.82, 11, K);
  // muralha da frente com torres redondas e portão
  add(g, box(12, 3.2, 1, st), 0, 1.6, -2.2);
  crenels(g, 12, 3.4, -1.75, 0, st);
  for (const x of [-6, -2.1, 2.1, 6]) {
    add(g, cyl(0.95, 1.05, 4, st, 16), x, 2, -2.2);
    for (let k = 0; k < 8; k += 2) { const a = (k / 8) * Math.PI * 2; add(g, box(0.4, 0.45, 0.4, st), x + Math.sin(a) * 0.85, 4.2, -2.2 + Math.cos(a) * 0.85); }
  }
  return { g, doorZ: -1.65 };
}

// ------------------------------------------------ Buenos Aires: Casa Rosada
export function casaRosada(): Monument {
  const g = new THREE.Group();
  const pinkT = windowsTex('#e79a9a', '#4b2a2a', 6, 3, '#fde68a');
  const pink = new THREE.MeshStandardMaterial({ map: (() => { const t = pinkT.clone(); t.needsUpdate = true; t.repeat.set(3, 1); return t; })(), roughness: 0.7 });
  const trim = M('#f3d0c8', { roughness: 0.7 });
  add(g, box(13, 6, 5.5, pink), 0, 3, -5);
  for (const y of [2.1, 4.1, 6]) add(g, box(13.3, 0.25, 5.8, trim), 0, y, -5);
  // corpo central com o grande arco de entrada e balcão
  add(g, box(4.4, 7.6, 1.2, M('#e79a9a', { roughness: 0.7 })), 0, 3.8, -2.0);
  const arch = new THREE.Shape(); arch.moveTo(-1, 0); arch.lineTo(1, 0); arch.lineTo(1, 2.2); arch.absarc(0, 2.2, 1, 0, Math.PI, false); arch.closePath();
  add(g, new THREE.Mesh(new THREE.ShapeGeometry(arch), M('#3b2a1a')), 0, 0, -1.38);
  add(g, box(3.2, 0.15, 0.8, trim), 0, 4.2, -1.1);
  for (let i = 0; i < 5; i++) add(g, box(0.08, 0.5, 0.08, trim), -1.4 + i * 0.7, 4.5, -0.75);
  for (const x of [-1.8, 1.8]) add(g, cyl(0.18, 0.2, 4, trim, 10), x, 5.4, -1.35);
  const ped = new THREE.Shape(); ped.moveTo(-2.4, 0); ped.lineTo(2.4, 0); ped.lineTo(0, 1.1); ped.closePath();
  add(g, new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.6, bevelEnabled: false }), trim), 0, 7.6, -2.0);
  // pavilhões laterais mais altos com telhado em mansarda
  for (const x of [-5.6, 5.6]) {
    add(g, box(2.4, 7.4, 5.8, M('#e79a9a', { roughness: 0.7 })), x, 3.7, -5);
    add(g, cyl(0.9, 1.6, 1.6, M('#475569'), 4), x, 8.2, -5).rotation.y = Math.PI / 4;
  }
  // bandeira da Argentina
  add(g, cyl(0.05, 0.05, 3, M('#e5e7eb'), 6), 0, 9.6, -4);
  ['#74acdf', '#ffffff', '#74acdf'].forEach((c, k) => add(g, box(1.4, 0.25, 0.02, M(c)), 0.75, 10.8 - k * 0.25, -4));
  return { g, doorZ: -1.3 };
}
