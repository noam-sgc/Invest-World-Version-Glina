import * as THREE from 'three';
import { latticeTexture } from './monuments';
import { cobbleTexture, graffitiTexture } from './graffiti';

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

// ================================================================= Nova York, Paris e Cidade do México (os outros monumentos)
const shapeArch = (w: number, h: number) => { const p = new THREE.Path(); p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w / 2, h - w / 2); p.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); p.lineTo(-w / 2, 0); return p; };

// ------------------------------------------------ Nova York: Empire State Building (art déco com recuos e mastro)
export function empireState(): Monument {
  const g = new THREE.Group();
  const Z = -5;
  const lime = (rx: number, ry: number) => texMat(windowsTex('#d8d2c4', '#3b4252', 6, 10, '#fde68a'), rx, ry, { roughness: 0.75 });
  add(g, box(10, 4, 7, lime(3, 2)), 0, 2, Z);
  add(g, box(8, 3, 5.6, lime(3, 2)), 0, 5.5, Z);
  add(g, box(5.4, 13, 4, lime(2, 8)), 0, 13.5, Z);
  for (const x of [-2.75, 2.75]) add(g, box(0.4, 13, 4.2, M('#c9c1b0')), x, 13.5, Z); // pilastras verticais
  const steps: [number, number, number][] = [[4.4, 1.4, 3.3], [3.4, 1.2, 2.6], [2.4, 1.0, 1.9], [1.6, 0.9, 1.4]];
  let y = 20;
  for (const [w, h, d] of steps) { add(g, box(w, h, d, M('#d8d2c4')), 0, y + h / 2, Z); y += h; }
  add(g, cyl(0.55, 0.7, 2.4, M('#cbd5e1', { metalness: 0.6 }), 12), 0, y + 1.2, Z);
  add(g, cyl(0.06, 0.25, 4.5, M('#e2e8f0', { metalness: 0.7 }), 8), 0, y + 4.6, Z);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#ef4444', { emissive: '#ef4444', emissiveIntensity: 2 })), 0, y + 6.9, Z);
  add(g, box(4, 0.3, 1.6, M('#d4a017', { metalness: 0.6 })), 0, 3.2, Z + 3.6);
  return { g, doorZ: -1.4 };
}

// ------------------------------------------------ Nova York: Ponte do Brooklyn (torres góticas e cabos de suspensão)
export function brooklynBridge(): Monument {
  const g = new THREE.Group();
  const Z = -4;
  const stone = M('#a8977b', { roughness: 0.9 });
  const cable = M('#57534e', { metalness: 0.4 });
  add(g, box(20, 0.12, 9, M('#3b82f6', { roughness: 0.2 })), 0, 0.06, Z); // rio
  add(g, box(20, 0.6, 3, M('#78716c')), 0, 4.2, Z);
  for (const s of [-1, 1]) add(g, box(20, 0.5, 0.12, M('#44403c')), 0, 4.8, Z + s * 1.45);
  for (const x of [-5.5, 5.5]) {
    const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(1.6, 0); sh.lineTo(1.6, 11); sh.lineTo(-1.6, 11); sh.closePath();
    const p1 = new THREE.Path(); p1.moveTo(-0.95, 4.9); p1.lineTo(-0.15, 4.9); p1.lineTo(-0.15, 8.6); p1.absarc(-0.55, 8.6, 0.4, 0, Math.PI, false); p1.lineTo(-0.95, 4.9); sh.holes.push(p1);
    const p2 = new THREE.Path(); p2.moveTo(0.15, 4.9); p2.lineTo(0.95, 4.9); p2.lineTo(0.95, 8.6); p2.absarc(0.55, 8.6, 0.4, 0, Math.PI, false); p2.lineTo(0.15, 4.9); sh.holes.push(p2);
    const tg = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); tg.translate(0, 0, -1.8); tg.rotateY(Math.PI / 2);
    add(g, new THREE.Mesh(tg, stone), x, 0, Z);
    add(g, box(3.8, 0.5, 3.8, stone), x, 11.2, Z);
    // cabos principais em catenária e pendurais
    for (const s of [-1, 1]) {
      const zz = Z + s * 1.4;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20; const xx = -5.5 + t * 11; pts.push(new THREE.Vector3(xx, 5.3 + 5.6 * Math.pow((xx / 5.5), 2), zz)); }
      for (let i = 0; i < 20; i++) beam(g, pts[i], pts[i + 1], 0.12, cable);
      for (let i = 1; i < 20; i++) beam(g, pts[i], pts[i].clone().setY(4.6), 0.03, cable);
      for (const dir of [-1, 1]) beam(g, new THREE.Vector3(dir * 5.5, 10.9, zz), new THREE.Vector3(dir * 10, 4.6, zz), 0.12, cable);
      // cabos diagonais (estais) que dão o desenho de teia
      for (let k = 1; k <= 4; k++) for (const dir of [-1, 1]) beam(g, new THREE.Vector3(x, 10.5, zz), new THREE.Vector3(x + dir * k * 1.2, 4.6, zz), 0.03, cable);
    }
  }
  return { g, doorZ: -1.5 };
}

// ------------------------------------------------ Paris: Museu do Louvre (pirâmide de vidro e o palácio)
export function louvre(): Monument {
  const g = new THREE.Group();
  const stone = texMat(windowsTex('#e7dcc3', '#4b5563', 8, 3, '#4b5563'), 3, 1, { roughness: 0.8 });
  add(g, box(14, 5, 3, stone), 0, 2.5, -9);
  for (const x of [-7.5, 7.5]) add(g, box(3, 5, 8, stone), x, 2.5, -6);
  for (const x of [-7.5, 0, 7.5]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.2, 1.6, 4, 1), M('#475569')); r.rotation.y = Math.PI / 4; add(g, r, x, 5.8, x === 0 ? -9 : -6); }
  // pirâmide de vidro com a malha de metal
  const lat = latticeTexture('#94a3b8'); lat.repeat.set(6, 6);
  const glassM = new THREE.MeshStandardMaterial({ color: '#bae6fd', metalness: 0.6, roughness: 0.1, transparent: true, opacity: 0.55 });
  const pyr = (s: number, x: number, z: number) => {
    const h = s * 0.64;
    const a = new THREE.Mesh(new THREE.ConeGeometry(s / Math.SQRT2, h, 4), glassM); a.rotation.y = Math.PI / 4; add(g, a, x, h / 2, z);
    const b = new THREE.Mesh(new THREE.ConeGeometry(s / Math.SQRT2 + 0.01, h + 0.01, 4, 1, true), new THREE.MeshStandardMaterial({ map: lat, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, color: '#64748b' })); b.rotation.y = Math.PI / 4; add(g, b, x, h / 2, z);
  };
  pyr(6, 0, -4.2);
  for (const x of [-4.6, 4.6]) pyr(1.6, x, -3);
  add(g, box(11, 0.1, 6, M('#cbd5e1', { metalness: 0.4, roughness: 0.1 })), 0, 0.05, -4); // espelho d'água
  return { g, doorZ: -1.1 };
}

// ------------------------------------------------ Paris: Arco do Triunfo
export function arcTriomphe(): Monument {
  const g = new THREE.Group();
  const st = M('#e5dcc6', { roughness: 0.8 });
  const sh = new THREE.Shape(); sh.moveTo(-4.4, 0); sh.lineTo(4.4, 0); sh.lineTo(4.4, 9); sh.lineTo(-4.4, 9); sh.closePath();
  sh.holes.push(shapeArch(3.2, 6.4));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false, curveSegments: 16 }); geo.translate(0, 0, -4.4);
  add(g, new THREE.Mesh(geo, st), 0, 0, -2.6);
  // arcos laterais (atravessam de lado)
  const side = new THREE.Shape(); side.moveTo(-2.2, 0); side.lineTo(2.2, 0); side.lineTo(2.2, 5.6); side.lineTo(-2.2, 5.6); side.closePath(); side.holes.push(shapeArch(1.6, 3.8));
  for (const x of [-4.41, 4.41]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(side), M('#d8ceb5')); m.rotation.y = Math.PI / 2; add(g, m, x, 0, -4.8); }
  // frisos, cornija, ático e relevos
  add(g, box(9.2, 0.5, 4.8, M('#d8ceb5')), 0, 7.2, -4.8);
  add(g, box(9.4, 0.4, 5, st), 0, 9.2, -4.8);
  add(g, box(9, 1.4, 4.6, st), 0, 10.1, -4.8);
  for (const x of [-3.2, 3.2]) add(g, box(1.8, 2.4, 0.15, M('#c9bea3')), x, 3.6, -2.5);
  add(g, box(4, 0.08, 0.3, M('#f97316', { emissive: '#f97316', emissiveIntensity: 1.5 })), 0, 0.1, -4.8); // chama do soldado desconhecido
  return { g, doorZ: -2.4 };
}

// ------------------------------------------------ Paris: Catedral de Notre-Dame
export function notreDame(): Monument {
  const g = new THREE.Group();
  const st = M('#d6cfbf', { roughness: 0.85 });
  const st2 = M('#c3baa5', { roughness: 0.9 });
  const dark = M('#3f3a33');
  // fachada oeste: duas torres quadradas, galeria e rosácea
  add(g, box(9, 7, 2.4, st), 0, 3.5, -3.4);
  for (const x of [-3.1, 3.1]) {
    add(g, box(2.8, 5, 2.4, st), x, 9.5, -3.4);
    for (const o of [-0.6, 0.6]) add(g, box(0.45, 2.8, 0.06, dark), x + o, 9.8, -2.18);
    for (let i = 0; i < 4; i++) add(g, box(0.25, 0.35, 0.25, st2), x - 1.2 + i * 0.8, 12.15, -2.3);
  }
  for (let i = 0; i < 11; i++) add(g, box(0.18, 1, 0.1, st2), -3.6 + i * 0.72, 6.5, -2.15);
  const rose = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), M('#7c3aed', { emissive: '#4c1d95', emissiveIntensity: 0.5 })); add(g, rose, 0, 4.9, -2.17);
  add(g, new THREE.Mesh(new THREE.RingGeometry(1.25, 1.45, 24), st2), 0, 4.9, -2.16);
  // três portais góticos
  for (const x of [-2.8, 0, 2.8]) {
    const p = new THREE.Shape(); p.moveTo(-0.75, 0); p.lineTo(0.75, 0); p.lineTo(0.75, 1.7); p.quadraticCurveTo(0.7, 2.7, 0, 3); p.quadraticCurveTo(-0.7, 2.7, -0.75, 1.7); p.closePath();
    add(g, new THREE.Mesh(new THREE.ShapeGeometry(p), dark), x, 0, -2.17);
  }
  // nave, telhado de chumbo, contrafortes e a flecha
  add(g, box(5, 6, 9, st), 0, 3, -8.8);
  const roof = new THREE.Shape(); roof.moveTo(-2.7, 0); roof.lineTo(2.7, 0); roof.lineTo(0, 2.4); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 9, bevelEnabled: false }); rg.translate(0, 0, -9);
  add(g, new THREE.Mesh(rg, M('#64748b', { metalness: 0.4 })), 0, 6, -4.3);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) beam(g, new THREE.Vector3(s * 4.2, 0, -5.8 - i * 2), new THREE.Vector3(s * 2.5, 5.2, -5.8 - i * 2), 0.35, st2);
  add(g, cone(0.5, 5, M('#475569', { metalness: 0.5 }), 8), 0, 10.8, -8.4);
  return { g, doorZ: -1.9 };
}

// ------------------------------------------------ Paris: Basílica de Sacré-Cœur (branca, no alto de Montmartre)
export function sacreCoeur(): Monument {
  const g = new THREE.Group();
  const w = M('#f8f6ef', { roughness: 0.55 });
  // colina com escadaria
  const hill = new THREE.Mesh(new THREE.CylinderGeometry(7, 8.5, 2, 32), M('#65a30d', { roughness: 1 })); add(g, hill, 0, 1, -6);
  for (let i = 0; i < 5; i++) add(g, box(3.4, 0.4, 0.6, M('#e7e5e4')), 0, 0.2 + i * 0.4, -0.6 - i * 0.55);
  const B = 2;
  add(g, box(7, 4.5, 5, w), 0, B + 2.25, -6.4);
  // pórtico com 3 arcos
  add(g, box(5, 3.2, 1.2, w), 0, B + 1.6, -3.4);
  for (const x of [-1.5, 0, 1.5]) add(g, new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(shapeArch(1, 2.2).getPoints())), M('#57534e')), x, B, -2.79);
  // cúpula central alongada (estilo romano-bizantino) com tambor e lanterna
  add(g, cyl(1.8, 1.8, 2.2, w, 24), 0, B + 5.6, -6.4);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.9, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), w); dome.scale.y = 1.6; add(g, dome, 0, B + 6.7, -6.4);
  add(g, cyl(0.35, 0.4, 1.2, w, 12), 0, B + 10.3, -6.4);
  add(g, cone(0.3, 0.8, w, 12), 0, B + 11.3, -6.4);
  // cúpulas menores e o campanário atrás
  for (const [x, z] of [[-2.6, -4.4], [2.6, -4.4]] as [number, number][]) {
    add(g, cyl(0.7, 0.7, 1.2, w, 16), x, B + 5.1, z);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), w); d.scale.y = 1.5; add(g, d, x, B + 5.7, z);
  }
  add(g, box(1.8, 8, 1.8, w), 0, B + 4, -9.6);
  const bt = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), w); bt.scale.y = 1.6; add(g, bt, 0, B + 8, -9.6);
  return { g, doorZ: -0.4 };
}

// ------------------------------------------------ Cidade do México: Castelo de Chapultepec (no alto do morro)
export function chapultepec(): Monument {
  const g = new THREE.Group();
  const hill = new THREE.Mesh(new THREE.SphereGeometry(8, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#4d7c0f', { roughness: 1 })); hill.scale.set(1, 0.45, 0.8); add(g, hill, 0, 0, -6.5);
  for (let i = 0; i < 8; i++) add(g, new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), M(i % 2 ? '#166534' : '#15803d')), -6 + i * 1.7, 1.3 + Math.sin(i) * 0.3, -2.8 - (i % 3) * 0.6);
  const cream = texMat(windowsTex('#efe6d2', '#5b6b7a', 8, 2, '#fde68a'), 2, 1, { roughness: 0.7 });
  const Y = 3.4;
  add(g, box(11, 3.6, 4.5, cream), 0, Y + 1.8, -7);
  // terraço com balaustrada e arcos
  add(g, box(11.4, 0.25, 2, M('#e7e5e4')), 0, Y + 3.7, -4.5);
  for (let i = 0; i < 12; i++) add(g, box(0.12, 0.5, 0.12, M('#f8fafc')), -5.4 + i * 0.98, Y + 4.1, -3.6);
  for (let i = 0; i < 7; i++) add(g, cyl(0.15, 0.15, 3.4, M('#f8fafc'), 8), -4.8 + i * 1.6, Y + 1.7, -4.4);
  // torre do Caballero Alto
  add(g, cyl(1, 1.1, 4, cream, 16), 3.6, Y + 5.5, -7.5);
  add(g, cyl(1.2, 1.2, 0.3, M('#e7e5e4'), 16), 3.6, Y + 7.6, -7.5);
  for (let k = 0; k < 10; k += 2) { const a = (k / 10) * Math.PI * 2; add(g, box(0.35, 0.4, 0.35, M('#e7e5e4')), 3.6 + Math.sin(a) * 1.05, Y + 7.95, -7.5 + Math.cos(a) * 1.05); }
  // bandeira do México
  add(g, cyl(0.05, 0.05, 3.2, M('#e5e7eb'), 6), -3, Y + 5.4, -7.5);
  ['#006847', '#ffffff', '#ce1126'].forEach((c, k) => add(g, box(0.4, 0.9, 0.02, M(c)), -2.75 + k * 0.4, Y + 6.5, -7.5));
  // escadaria / rampa de subida
  for (let i = 0; i < 8; i++) add(g, box(2.2, 0.42, 0.5, M('#d6d3d1')), 0, 0.21 + i * 0.42, -0.4 - i * 0.45);
  return { g, doorZ: -0.2 };
}

// ------------------------------------------------ Cidade do México: Palácio de Belas Artes (mármore branco e cúpula laranja)
export function bellasArtes(): Monument {
  const g = new THREE.Group();
  const marble = texMat(windowsTex('#f5f2ea', '#64748b', 7, 2, '#94a3b8'), 2, 1, { roughness: 0.45 });
  const orange = M('#f59e0b', { metalness: 0.35, roughness: 0.4 });
  const gold = M('#d4a017', { metalness: 0.7 });
  add(g, box(12, 5, 7, marble), 0, 2.5, -6);
  for (let i = 0; i < 3; i++) add(g, box(13 - i * 0.4, 0.3, 1.6, M('#e7e5e4')), 0, 0.15 + i * 0.3, -1.9 - i * 0.2);
  // fachada central com arcos e colunas
  add(g, box(5.6, 6.2, 1.4, M('#f5f2ea', { roughness: 0.45 })), 0, 3.1, -2.4);
  for (const x of [-1.6, 0, 1.6]) add(g, new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(shapeArch(1.1, 2.8).getPoints())), M('#475569')), x, 0.9, -1.69);
  for (const x of [-2.5, -0.8, 0.8, 2.5]) add(g, cyl(0.17, 0.19, 3.2, M('#f8fafc'), 10), x, 2.5, -1.55);
  // cúpula principal laranja e dourada em gomos, com a lanterna
  add(g, cyl(2.2, 2.3, 1.4, M('#f5f2ea'), 24), 0, 5.7, -6);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), orange); dome.scale.y = 1.15; add(g, dome, 0, 6.4, -6);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const rib = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.06, 4, 16, Math.PI / 2), gold); rib.rotation.set(0, a, Math.PI / 2); rib.scale.set(1.15, 1, 1); add(g, rib, 0, 6.4, -6); }
  add(g, cyl(0.45, 0.55, 0.8, gold, 12), 0, 9.4, -6);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), gold), 0, 10.1, -6);
  // cúpulas laterais menores
  for (const x of [-4.6, 4.6]) { const d = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), orange); add(g, d, x, 5, -4.8); add(g, cyl(0.15, 0.2, 0.6, gold, 8), x, 6.3, -4.8); }
  return { g, doorZ: -1.65 };
}

// ------------------------------------------------ Frankfurt: Catedral (Kaiserdom São Bartolomeu), arenito vermelho, torre gótica com cúpula
export function kaiserdom(): Monument {
  const g = new THREE.Group();
  const red = M('#b4573f', { roughness: 0.85 });
  const red2 = M('#97452f', { roughness: 0.9 });
  const slate = M('#3d4450', { roughness: 0.7, metalness: 0.2 });
  const dark = M('#2b2622');
  const lancet = (w: number, h: number) => { const p = new THREE.Shape(); p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w / 2, h * 0.7); p.quadraticCurveTo(w / 2, h * 0.92, 0, h); p.quadraticCurveTo(-w / 2, h * 0.92, -w / 2, h * 0.7); p.closePath(); return new THREE.ShapeGeometry(p); };
  // torre oeste: base quadrada alta com janelas góticas e contrafortes
  const TZ = -3.6;
  add(g, box(4.4, 10, 4.4, red), 0, 5, TZ);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.6, 10.4, 0.6, red2), sx * 2.2, 5.2, TZ + sz * 2.2);
  for (const y of [4.6, 7.4]) for (const x of [-0.8, 0.8]) add(g, new THREE.Mesh(lancet(0.6, 2.1), dark), x, y, TZ + 2.21);
  for (const s of [-1, 1]) for (const y of [4.6, 7.4]) { const w = add(g, new THREE.Mesh(lancet(0.6, 2.1), dark), s * 2.21, y, TZ); w.rotation.y = s * Math.PI / 2; }
  // portal gótico na base da torre
  add(g, new THREE.Mesh(lancet(1.7, 3.1), dark), 0, 0, TZ + 2.22);
  add(g, box(4.6, 0.35, 4.6, red2), 0, 10.1, TZ);
  // andar de transição com pináculos nos cantos
  add(g, box(3.8, 2.4, 3.8, red), 0, 11.4, TZ);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { add(g, box(0.45, 2.6, 0.45, red2), sx * 1.9, 11.5, TZ + sz * 1.9); add(g, cone(0.32, 1.6, red2, 4), sx * 1.9, 13.6, TZ + sz * 1.9); }
  // octógono alto com janelas compridas
  add(g, cyl(1.85, 1.95, 5, red, 8), 0, 15.1, TZ);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const w = add(g, new THREE.Mesh(lancet(0.55, 3.2), dark), Math.sin(a) * 1.79, 13.3, TZ + Math.cos(a) * 1.79); w.rotation.y = a;
    add(g, cone(0.2, 1.2, red2, 4), Math.sin(a) * 1.95, 18.2, TZ + Math.cos(a) * 1.95);
  }
  add(g, cyl(2.05, 2.05, 0.3, red2, 8), 0, 17.6, TZ);
  // cúpula gótica pontuda (nervurada), lanterna e cruz
  const dome = add(g, new THREE.Mesh(new THREE.SphereGeometry(1.75, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2), red), 0, 17.75, TZ); dome.scale.y = 1.9;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; beam(g, new THREE.Vector3(Math.sin(a) * 1.78, 17.8, TZ + Math.cos(a) * 1.78), new THREE.Vector3(Math.sin(a) * 0.35, 21, TZ + Math.cos(a) * 0.35), 0.14, red2); }
  add(g, cyl(0.4, 0.45, 1.2, red2, 8), 0, 21.4, TZ);
  add(g, cone(0.42, 1.8, slate, 8), 0, 22.9, TZ);
  add(g, ball(0.18, M('#facc15', { metalness: 0.7, roughness: 0.3 })), 0, 23.9, TZ);
  // nave e transepto (igreja-salão) com telhados de ardósia íngremes
  add(g, box(6, 7, 8, red), 0, 3.5, -9.8);
  const tri = (w: number, h: number, d: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return geo; };
  add(g, new THREE.Mesh(tri(6.6, 4.4, 8.4), slate), 0, 7, -9.8);
  add(g, box(13, 6.4, 4.2, red), 0, 3.2, -10.6);
  const tr = add(g, new THREE.Mesh(tri(4.8, 3.8, 13.4), slate), 0, 6.4, -10.6); tr.rotation.y = Math.PI / 2;
  // empenas do transepto com janelões góticos
  for (const s of [-1, 1]) {
    const gable = add(g, new THREE.Mesh(new THREE.ShapeGeometry((() => { const p = new THREE.Shape(); p.moveTo(-2.1, 0); p.lineTo(2.1, 0); p.lineTo(0, 3.3); p.closePath(); return p; })()), red), s * 6.51, 6.4, -10.6); gable.rotation.y = s * Math.PI / 2;
    const w = add(g, new THREE.Mesh(lancet(1.6, 4.2), dark), s * 6.52, 1.2, -10.6); w.rotation.y = s * Math.PI / 2;
    for (const z of [-7.6, -13.2]) { const ww = add(g, new THREE.Mesh(lancet(0.9, 3), dark), s * 3.01, 1.8, z); ww.rotation.y = s * Math.PI / 2; }
  }
  return { g, doorZ: -1.2 };
}

/** vitral colorido (painéis com chumbo escuro), aceso por dentro */
function stainedTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 192;
  const x = c.getContext('2d')!;
  const cols = ['#f59e0b', '#fbbf24', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#fde68a', '#f97316'];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { x.fillStyle = cols[(i * 3 + j * 5 + ((i * j) % 3)) % cols.length]; x.fillRect(i * 21.3, j * 24, 21.3, 24); }
  x.strokeStyle = '#1f2937'; x.lineWidth = 3;
  for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(i * 21.3, 0); x.lineTo(i * 21.3, 192); x.stroke(); }
  for (let j = 0; j <= 8; j++) { x.beginPath(); x.moveTo(0, j * 24); x.lineTo(128, j * 24); x.stroke(); }
  x.lineWidth = 6; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 192); x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** janela em arco redondo (retângulo + meia-lua), com UV de 0..1 */
function roundArch(w: number, h: number) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
  const geo = new THREE.ShapeGeometry(s, 16);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + r) / w, uv.getY(i) / h);
  return geo;
}

/** Mercado Municipal de São Paulo (Mercadão): fachada neoclássica cor de areia com arcos e vitrais,
 *  pilastras, cornija, cúpulas escuras nos pavilhões das pontas e luzes quentes iluminando de baixo para cima */
export function mercadao(): Monument {
  const g = new THREE.Group();
  const stone = M('#e9d6ab', { roughness: 0.75, emissive: '#5a4320', emissiveIntensity: 0.12 });
  const stone2 = M('#d9c08c', { roughness: 0.8 });
  const trim = M('#f5ead0', { roughness: 0.6 });
  const darkDome = M('#2c3442', { metalness: 0.55, roughness: 0.35 });
  const glassM = new THREE.MeshStandardMaterial({ map: stainedTex(), emissive: '#ffffff', emissiveMap: stainedTex(), emissiveIntensity: 0.55, roughness: 0.3 });
  const frame = M('#3b2f22');
  const warm = M('#fff1c1', { emissive: '#ffd27a', emissiveIntensity: 1.4 });
  const FZ = -1.2; // plano da fachada
  // corpo comprido
  add(g, box(12, 0.5, 7.4, stone2), 0, 0.25, -4.7);
  add(g, box(11.6, 4.6, 7, stone), 0, 2.75, -4.7);
  add(g, box(12.2, 0.45, 7.6, trim), 0, 5.2, -4.7); // cornija
  add(g, box(11.6, 0.55, 7, stone2), 0, 5.7, -4.7); // platibanda
  for (let i = -11; i <= 11; i++) add(g, box(0.18, 0.45, 0.18, trim), i * 0.5, 6.15, FZ + 0.05); // balaústres
  add(g, box(11.6, 0.12, 0.25, trim), 0, 6.42, FZ + 0.05);
  // telhado (clarabóia longa)
  add(g, box(9, 0.8, 4.4, M('#94a3b8', { metalness: 0.4, roughness: 0.4 })), 0, 6.4, -5.2);
  // arcos: dois de cada lado do pavilhão central
  const bay = (x: number, w: number, h: number) => {
    add(g, new THREE.Mesh(roundArch(w + 0.36, h + 0.18), frame), x, 0.7, FZ + 0.03);
    add(g, new THREE.Mesh(roundArch(w, h), glassM), x, 0.79, FZ + 0.06);
    const ring = add(g, new THREE.Mesh(new THREE.TorusGeometry(w / 2 + 0.22, 0.13, 6, 20, Math.PI), trim), x, 0.79 + h - w / 2, FZ + 0.1);
    ring.castShadow = false;
    add(g, box(0.5, 0.42, 0.22, trim), x, 0.79 + h + 0.12, FZ + 0.14); // pedra-chave
  };
  for (const x of [-4.3, -2.25, 2.25, 4.3]) bay(x, 1.45, 3.4);
  // pilastras entre os arcos
  for (const x of [-5.55, -3.28, -1.3, 1.3, 3.28, 5.55]) { add(g, box(0.42, 4.6, 0.3, stone2), x, 2.75, FZ + 0.12); add(g, box(0.6, 0.3, 0.4, trim), x, 4.9, FZ + 0.14); }
  // pavilhão central: avança na frente, arco grande com vitral, frontão e a cúpula
  add(g, box(2.6, 6.2, 1.2, stone), 0, 3.1, FZ + 0.25);
  add(g, new THREE.Mesh(roundArch(1.9, 4.6), frame), 0, 0.6, FZ + 0.86);
  add(g, new THREE.Mesh(roundArch(1.7, 4.4), glassM), 0, 0.7, FZ + 0.88);
  add(g, new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.15, 6, 22, Math.PI), trim), 0, 0.7 + 4.4 - 0.85, FZ + 0.92);
  add(g, box(2.9, 0.4, 1.4, trim), 0, 6.35, FZ + 0.25);
  const ped = new THREE.Shape(); ped.moveTo(-1.45, 0); ped.lineTo(1.45, 0); ped.lineTo(0, 0.9); ped.closePath();
  add(g, new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.3, bevelEnabled: false }), trim), 0, 6.55, FZ + 0.7);
  for (const sx of [-1, 1]) add(g, box(0.36, 6.2, 0.4, stone2), sx * 1.25, 3.1, FZ + 0.85);
  // pavilhões das pontas (torres) com cúpula escura e mastro
  const pav = (x: number, z: number, s: number) => {
    add(g, box(2.4 * s, 6.6 * s, 2.4 * s, stone), x, 3.3 * s, z);
    add(g, box(2.6 * s, 0.35 * s, 2.6 * s, trim), x, 6.7 * s, z);
    add(g, cyl(1.0 * s, 1.05 * s, 0.6 * s, stone2, 16), x, 7.15 * s, z);
    const d = add(g, new THREE.Mesh(new THREE.SphereGeometry(1.0 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), darkDome), x, 7.45 * s, z);
    d.scale.y = 1.25;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(g, box(0.06 * s, 0.9 * s, 0.06 * s, M('#cbd5e1', { metalness: 0.6 })), x + Math.sin(a) * 0.8 * s, 7.85 * s, z + Math.cos(a) * 0.8 * s).rotation.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); }
    add(g, cyl(0.2 * s, 0.25 * s, 0.5 * s, trim, 10), x, 8.95 * s, z);
    add(g, cyl(0.03, 0.03, 1.6 * s, M('#475569'), 6), x, 9.9 * s, z);
    const flag = add(g, box(0.5, 0.3, 0.02, M('#f8fafc')), x + 0.26, 10.4 * s, z); flag.castShadow = false;
    add(g, new THREE.Mesh(roundArch(0.8 * s, 2.0 * s), glassM), x, 3.4 * s, z + 1.21 * s);
  };
  pav(-5.6, FZ - 1.0, 0.9);
  pav(5.6, FZ - 1.0, 0.9);
  pav(0, -7.2, 1.15); // cúpula maior ao fundo, sobre o salão
  // luzes quentes no chão iluminando a fachada (como à noite)
  for (const x of [-5.55, -3.28, -1.3, 1.3, 3.28, 5.55]) add(g, ball(0.12, warm, 8), x, 0.12, FZ + 0.45);
  const glow = new THREE.PointLight('#ffcf7a', 6, 9, 2); glow.position.set(0, 1.2, FZ + 2.2); g.add(glow);
  return { g, doorZ: FZ + 0.9 };
}

/** Beco do Batman (Vila Madalena): um beco estreito de paralelepípedo entre muros e casinhas
 *  totalmente cobertos de grafite colorido; a entrada do "lugar" fica no fundo do beco */
export function becoBatman(): Monument {
  const g = new THREE.Group();
  const gm = (seed: number, rx = 1, ry = 1) => { const t = graffitiTexture(seed).clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
  const plain = M('#e7e5e4', { roughness: 0.9 });
  // chão de paralelepípedo do beco, saindo da calçada
  const ct = cobbleTexture().clone(); ct.needsUpdate = true; ct.repeat.set(2, 5);
  const floor = add(g, new THREE.Mesh(new THREE.PlaneGeometry(3.6, 10), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.95 })), 0, 0.03, -4.8);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  // os dois lados do beco: blocos baixos com o grafite nas faces de dentro, de fora e da frente
  const side = (sx: number, z0: number, len: number, h: number, seed: number) => {
    const mats = [gm(seed, len / 6, 1), gm(seed + 1, len / 6, 1), plain, plain, gm(seed + 2, 0.45, 1), plain];
    // ordem das faces do BoxGeometry: +x, -x, +y, -y, +z, -z
    const b = add(g, new THREE.Mesh(new THREE.BoxGeometry(2.6, h, len), mats), sx * 3.1, h / 2, z0 - len / 2);
    // telhadinho/beiral e plantas em cima
    add(g, box(2.9, 0.18, len + 0.2, M('#7c2d12')), sx * 3.1, h + 0.09, z0 - len / 2);
    for (let k = 0; k < Math.floor(len / 2.2); k++) add(g, ball(0.45 + (k % 2) * 0.15, M(k % 2 ? '#16a34a' : '#22c55e'), 10), sx * (3.1 + (k % 2 ? 0.6 : -0.5)), h + 0.5, z0 - 1 - k * 2.2);
    return b;
  };
  side(-1, -0.4, 4.4, 3.4, 3);
  side(-1, -4.8, 4.6, 4.4, 7);
  side(1, -0.4, 5.2, 3.8, 11);
  side(1, -5.6, 3.8, 3.0, 17);
  // muro do fundo, grafitado, com a entrada pequena
  add(g, box(4.0, 3.6, 0.5, gm(23, 0.7, 1)), 0, 1.8, -9.6);
  add(g, box(4.2, 0.18, 0.7, M('#7c2d12')), 0, 3.66, -9.6);
  // árvore saindo por cima do muro e uma luminária pendurada
  add(g, cyl(0.12, 0.16, 3, M('#5b3a1f'), 8), 1.3, 3.9, -10.4);
  for (const [dx, dy, r] of [[0, 5.6, 1.1], [-0.7, 5.2, 0.8], [0.7, 5.3, 0.8]] as [number, number, number][]) add(g, ball(r, M('#15803d'), 12), 1.3 + dx, dy, -10.4);
  add(g, box(4.4, 0.05, 0.05, M('#111827')), 0, 3.4, -3.2);
  add(g, ball(0.18, M('#fff7d6', { emissive: '#fde68a', emissiveIntensity: 1.2 }), 8), 0, 3.15, -3.2);
  // placa azul de rua "Beco do Batman"
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d')!; x.fillStyle = '#1d4ed8'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(6, 6, 244, 84);
  x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BECO DO', 128, 34); x.fillText('BATMAN', 128, 68);
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace;
  add(g, cyl(0.05, 0.05, 2.8, M('#6b7280', { metalness: 0.6 }), 8), -1.95, 1.4, 0.3);
  add(g, new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.38), new THREE.MeshStandardMaterial({ map: st })), -1.95, 2.6, 0.36).castShadow = false;
  // latas de spray no chão
  for (const [px, pz, col] of [[-1.2, -2, '#ec4899'], [-1.0, -2.2, '#22d3ee'], [1.3, -6.5, '#facc15']] as [number, number, string][]) add(g, cyl(0.07, 0.07, 0.26, M(col, { metalness: 0.4 }), 10), px, 0.16, pz);
  return { g, doorZ: -9.3 };
}
