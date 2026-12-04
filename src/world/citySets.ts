import * as THREE from 'three';
import { holoSign, tickerBand } from './builders';

/**
 * Cenário de cada cidade inspirado nas fotos de referência:
 * - a Bolsa de Valores de cada cidade com a arquitetura parecida com a real (palácio clássico, torres de vidro, torre BSE...)
 * - peças marcantes do horizonte (Andes, Monte Fuji, pontes estaiadas, Rogers Centre, bondinho de Wellington, torre do relógio de Suva...)
 * Nova York, Paris e Cidade do México não mudam (já têm o cenário próprio).
 */
type Anim = ((t: number, dt: number) => void)[];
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
const cyl = (rt: number, rb: number, h: number, m: THREE.Material, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
function beam(g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material) {
  const d = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w), m);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.add(mesh);
  return mesh;
}
function winTex(base: string, win: string, cols: number, rows: number, arch = false) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const x = c.getContext('2d')!;
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  const cw = 128 / cols, rh = 128 / rows;
  x.fillStyle = win;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const px = i * cw + cw * 0.25, py = j * rh + rh * 0.22, w = cw * 0.5, h = rh * 0.58;
    x.fillRect(px, py + (arch ? w / 2 : 0), w, h - (arch ? w / 2 : 0));
    if (arch) { x.beginPath(); x.arc(px + w / 2, py + w / 2, w / 2, Math.PI, 0); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const texM = (t: THREE.Texture, rx: number, ry: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
  const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: tt, roughness: 0.45, ...o });
};

// ============================================================ Bolsas de Valores
/** palácio clássico: escadaria, colunas, frontão (Buenos Aires, Londres, Cairo) */
function palace(stone: string, opts: { dome?: string; cols?: number; floors?: number } = {}) {
  const g = new THREE.Group();
  const s = M(stone, { roughness: 0.8 });
  const dark = M('#3f3a33');
  const W = 11, D = 6.5, H = 2.6 * (opts.floors ?? 2) + 0.6;
  for (let i = 0; i < 3; i++) add(g, box(W + 1.4 - i * 0.4, 0.3, 1.6 - i * 0.3, s), 0, 0.15 + i * 0.3, -0.6 - i * 0.15);
  add(g, box(W, H, D, texM(winTex(stone, '#2b2723', 7, opts.floors ?? 2, true), 3, 1, { roughness: 0.8 })), 0, 0.9 + H / 2, -1.4 - D / 2);
  const cols = opts.cols ?? 8;
  for (let i = 0; i < cols; i++) {
    const x = -W / 2 + 0.9 + (i * (W - 1.8)) / (cols - 1);
    add(g, cyl(0.3, 0.34, H - 0.4, s, 14), x, 0.9 + (H - 0.4) / 2, -1.1);
    add(g, box(0.8, 0.25, 0.8, s), x, 0.9 + H - 0.3, -1.1);
  }
  add(g, box(W + 0.4, 0.5, 1.6, s), 0, 0.9 + H + 0.05, -1.5);
  const tri = new THREE.Shape(); tri.moveTo(-W / 2 + 0.6, 0); tri.lineTo(W / 2 - 0.6, 0); tri.lineTo(0, 1.6); tri.closePath();
  const pg = new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }); pg.translate(0, 0, -1.2);
  add(g, new THREE.Mesh(pg, s), 0, 0.9 + H + 0.3, -0.9);
  add(g, box(2, 2.4, 0.2, dark), 0, 2.1, -1.65);
  if (opts.dome) {
    add(g, cyl(1.6, 1.6, 1.2, s, 24), 0, 0.9 + H + 0.9, -4.6);
    const d = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(opts.dome, { metalness: 0.4 }));
    add(g, d, 0, 0.9 + H + 1.5, -4.6);
  }
  return g;
}
/** torres de vidro com lobby (Toronto, Santiago, Joanesburgo, Lagos, Sydney, Wellington, Frankfurt, Xangai) */
function glassTowers(tints: string[], heights: number[], base = '#e2e8f0') {
  const g = new THREE.Group();
  add(g, box(11, 3, 5, texM(winTex(base, '#1e293b', 8, 2), 2, 1)), 0, 1.5, -3.2);
  const n = heights.length;
  heights.forEach((h, i) => {
    const x = n === 1 ? 0 : -3.6 + (i * 7.2) / (n - 1);
    const w = 3.6 - (i % 2) * 0.5;
    add(g, box(w, h, 3.6, texM(winTex(tints[i % tints.length], '#0f172a', 4, 10), 1, Math.round(h / 3), { metalness: 0.5, roughness: 0.2 })), x, h / 2, -6.2 - (i % 2) * 0.6);
    add(g, box(w + 0.2, 0.3, 3.8, M('#cbd5e1', { metalness: 0.6 })), x, h + 0.15, -6.2 - (i % 2) * 0.6);
  });
  return g;
}
/** São Paulo (B3): prédio de pedra clara com vidro e as letras grandes */
function b3() {
  const g = new THREE.Group();
  add(g, box(7, 9, 6, texM(winTex('#e7e0d2', '#334155', 5, 6), 1, 1, { roughness: 0.8 })), -2, 4.5, -4.5);
  add(g, box(5, 12, 5, texM(winTex('#1e3a8a', '#93c5fd', 4, 10), 1, 1, { metalness: 0.5, roughness: 0.2 })), 3.5, 6, -5);
  add(g, box(11.5, 3, 2, M('#f1f5f9')), 0, 1.5, -1.6);
  const s = holoSign('B3', '#0f172a', 2.6, 2.2); add(g, s, -2, 7, -1.45);
  return g;
}
/** Mumbai (BSE): a torre alta e fina (Phiroze Jeejeebhoy) com base curva */
function bse() {
  const g = new THREE.Group();
  add(g, box(5, 22, 5, texM(winTex('#e5e7eb', '#334155', 4, 18), 1, 1)), 0, 11, -5.5);
  add(g, box(5.6, 0.6, 5.6, M('#94a3b8')), 0, 22.3, -5.5);
  add(g, box(1.4, 2.4, 1.4, M('#cbd5e1')), 0, 23.8, -5.5);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 3.2, 32, 1, false, -Math.PI / 2, Math.PI), M('#f1f5f9'));
  add(g, base, 0, 1.6, -3.2);
  return g;
}
/** Tóquio (JPX): prédio bege com faixas de janelas escuras */
function jpx() {
  const g = new THREE.Group();
  add(g, box(10, 8, 6, texM(winTex('#e8dcc4', '#1f2937', 6, 6), 1, 1, { roughness: 0.8 })), 0, 4, -4.5);
  add(g, box(4, 4, 4, texM(winTex('#d6c7a8', '#1f2937', 3, 3), 1, 1)), 3, 10, -5);
  add(g, box(10.5, 0.4, 6.5, M('#a8a29e')), 0, 8.2, -4.5);
  return g;
}
/** Suva (Fiji): prédio colonial branco com arcos e telhado vermelho */
function colonialFiji() {
  const g = new THREE.Group();
  add(g, box(11, 5.6, 6, texM(winTex('#f8fafc', '#475569', 7, 2, true), 2, 1)), 0, 2.8, -4.4);
  for (let i = 0; i < 7; i++) add(g, cyl(0.2, 0.2, 2.6, M('#f8fafc'), 10), -4.8 + i * 1.6, 1.3, -1.2);
  add(g, box(11.4, 0.3, 1.8, M('#f8fafc')), 0, 2.75, -1.6);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.8, 2.2, 4, 1), M('#b91c1c')); roof.rotation.y = Math.PI / 4; roof.scale.set(1.6, 1, 0.9);
  add(g, roof, 0, 6.7, -4.4);
  return g;
}
const EXCHANGES: Record<string, () => THREE.Group> = {
  torontal: () => glassTowers(['#1e3a8a', '#0f766e', '#334155'], [11, 15, 9]),
  'porto-solar': b3,
  andelino: () => glassTowers(['#0369a1', '#94a3b8'], [10, 14]),
  'porto-prata': () => palace('#e9dcc0', { dome: '#64748b', cols: 8 }),
  fiordelux: () => palace('#e7e2d6', { cols: 6, floors: 3 }),
  ferroburgo: () => glassTowers(['#1e40af', '#0ea5e9', '#334155'], [16, 21, 13], '#cbd5e1'),
  'neo-zefiro': jpx,
  xangal: () => glassTowers(['#0e7490', '#475569', '#1e3a8a'], [14, 19, 11]),
  mombaia: bse,
  ferrovale: () => glassTowers(['#a16207', '#1e3a8a'], [9, 12], '#e7d8bf'),
  lagosul: () => glassTowers(['#0e7490', '#64748b', '#1d4ed8'], [10, 13, 8]),
  nilopolis: () => palace('#e2cfa6', { cols: 8, dome: '#a8a29e' }),
  'baia-azul': () => glassTowers(['#0369a1', '#64748b'], [12, 9]),
  ventoria: () => glassTowers(['#475569', '#1e3a8a', '#0f766e'], [8, 10, 7]),
  suvana: colonialFiji,
};
/** a Bolsa de Valores da cidade parecida com a real (ou null para manter o prédio padrão) */
export function makeExchange(city: string, name: string, ticker: string | undefined, anim: Anim): THREE.Group | null {
  const f = EXCHANGES[city];
  if (!f) return null;
  const g = f();
  const { mesh, tex } = tickerBand(ticker ?? 'IW-500 ▲ 0,7%  TECH3 ▲ 2,1%  IW-225 ▲ 0,6%', 9, 0.45);
  add(g, mesh, 0, 4.6, -0.5);
  anim.push((_, dt) => (tex.offset.x += dt * 0.05));
  const sign = holoSign(name.toUpperCase(), '#0f172a', 8.5, 0.9); add(g, sign, 0, 5.4, -0.45);
  return g;
}

// ============================================================ Peças do horizonte
function andes(g: THREE.Group) {
  for (let i = 0; i < 9; i++) {
    const h = 34 + ((i * 37) % 5) * 7, w = 30 + ((i * 13) % 4) * 6;
    const x = (i - 4) * 26;
    add(g, new THREE.Mesh(new THREE.ConeGeometry(w, h, 6), M('#6b7280', { flatShading: true, roughness: 1 })), x, h / 2 - 1, -((i * 17) % 3) * 8);
    add(g, new THREE.Mesh(new THREE.ConeGeometry(w * 0.36, h * 0.36, 6), M('#f8fafc', { flatShading: true })), x, h - h * 0.18 - 1, -((i * 17) % 3) * 8);
  }
}
function fuji(g: THREE.Group) {
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(8, 60, 46, 32), M('#475569', { roughness: 1 })), 0, 22, 0);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(8, 24, 18, 32), M('#f8fafc', { roughness: 0.8 })), 0, 36.5, 0);
}
/** ponte estaiada: mastro(s) e cabos em leque, tabuleiro curvo (São Paulo, Joanesburgo, Lagos) */
function cableBridge(g: THREE.Group, kind: 'x' | 'twin' | 'single', color = '#f8fafc') {
  const L = 60;
  add(g, box(L, 0.8, 5, M('#9ca3af')), 0, 6, 0);
  for (const s of [-1, 1]) add(g, box(L, 0.6, 0.15, M('#e5e7eb')), 0, 6.7, s * 2.4);
  for (let i = -2; i <= 2; i++) add(g, cyl(0.6, 0.8, 6, M('#9ca3af'), 10), i * 13, 3, 0);
  const pyl = M(color, { roughness: 0.5 });
  const cable = M('#e2e8f0', { metalness: 0.6 });
  const mast = (mx: number, h: number) => {
    let top: THREE.Vector3;
    if (kind === 'x') {
      // Ponte Estaiada (SP): mastro em "X"
      beam(g, new THREE.Vector3(mx - 6, 0, -3), new THREE.Vector3(mx + 3, h, 0), 1.3, pyl);
      beam(g, new THREE.Vector3(mx - 6, 0, 3), new THREE.Vector3(mx + 3, h, 0), 1.3, pyl);
      top = new THREE.Vector3(mx + 3, h, 0);
    } else {
      beam(g, new THREE.Vector3(mx, 0, 0), new THREE.Vector3(mx, h, 0), 1.2, pyl);
      top = new THREE.Vector3(mx, h, 0);
    }
    for (let k = 1; k <= 8; k++) for (const sd of [-1, 1]) for (const s of [-1, 1]) {
      beam(g, top.clone().setY(h - k * 0.9), new THREE.Vector3(mx + sd * k * 3.2, 6.4, s * 2.3), 0.08, cable);
    }
  };
  if (kind === 'twin') { mast(-12, 26); mast(14, 20); } else mast(0, kind === 'x' ? 32 : 30);
}
function rogersDome(g: THREE.Group) {
  add(g, cyl(16, 17, 6, M('#cbd5e1'), 40), 0, 3, 0);
  const d = new THREE.Mesh(new THREE.SphereGeometry(16.5, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#f1f5f9', { metalness: 0.3 }));
  d.scale.y = 0.42; add(g, d, 0, 6, 0);
  for (let i = 0; i < 4; i++) { const r = box(0.3, 0.2, 33, M('#94a3b8')); r.rotation.y = (i * Math.PI) / 4; add(g, r, 0, 12.6, 0); }
}
function ironFootbridge(g: THREE.Group) {
  // Eiserner Steg (Frankfurt): ponte de ferro em arcos sobre o rio
  add(g, box(70, 0.2, 18, M('#3b82f6', { roughness: 0.2, metalness: 0.2 })), 0, 0.12, 0);
  add(g, box(60, 0.5, 3, M('#475569')), 0, 3.2, 0);
  for (const s of [-1, 1]) for (const cx of [-15, 15]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(cx - 14 + t * 28, 3.4 + Math.sin(t * Math.PI) * 4.5, s * 1.4)); }
    for (let i = 0; i < 16; i++) beam(g, pts[i], pts[i + 1], 0.35, M('#334155', { metalness: 0.6 }));
    for (let i = 2; i < 16; i += 2) beam(g, pts[i], pts[i].clone().setY(3.4), 0.12, M('#334155', { metalness: 0.6 }));
  }
  for (const x of [-30, 0, 30]) add(g, box(2.4, 3.2, 4, M('#a8a29e')), x, 1.6, 0);
}
function cableCar(g: THREE.Group, anim: Anim) {
  // bondinho vermelho de Wellington subindo o morro
  const slope = new THREE.Mesh(new THREE.SphereGeometry(28, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#4d7c0f', { roughness: 1 })); slope.scale.y = 0.65; add(g, slope, 0, 0, -8);
  const a = new THREE.Vector3(-22, 0.5, 6), b = new THREE.Vector3(0, 17.5, -6);
  beam(g, a, b, 0.3, M('#64748b'));
  beam(g, a.clone().setX(a.x + 1.6), b.clone().setX(1.6), 0.3, M('#64748b'));
  const car = new THREE.Group();
  add(car, box(4, 2.2, 2.2, M('#dc2626')), 0, 1.4, 0);
  add(car, box(3.6, 0.8, 2.25, M('#bfdbfe', { metalness: 0.3 })), 0, 1.8, 0);
  add(car, box(4.2, 0.2, 2.4, M('#f8fafc')), 0, 2.6, 0);
  car.rotation.z = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z));
  car.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
  g.add(car);
  anim.push((t) => { const f = (Math.sin(t * 0.15) + 1) / 2; car.position.lerpVectors(a, b, f); car.position.x += 0.8; });
}
function clockTower(g: THREE.Group) {
  // torre do relógio colonial de Suva
  add(g, box(14, 6, 8, texM(winTex('#f8fafc', '#475569', 8, 2, true), 2, 1)), 0, 3, 0);
  add(g, box(3.4, 14, 3.4, M('#f8fafc')), 0, 7, 4.2);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const c = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), M('#fefce8', { emissive: '#fef3c7', emissiveIntensity: 0.4 }));
    c.rotation.y = a; add(g, c, Math.sin(a) * 1.72, 11.5, 4.2 + Math.cos(a) * 1.72);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.2, 4), M('#334155')); roof.rotation.y = Math.PI / 4; add(g, roof, 0, 15.6, 4.2);
}
function doubleDecker(g: THREE.Group, anim: Anim) {
  const bus = new THREE.Group();
  add(bus, box(7, 2, 2.4, M('#dc2626')), 0, 1.4, 0);
  add(bus, box(7, 1.9, 2.4, M('#dc2626')), 0, 3.4, 0);
  for (const y of [1.8, 3.6]) add(bus, box(7.05, 0.8, 2.45, M('#1e293b', { metalness: 0.3 })), 0, y, 0);
  for (const x of [-2.4, 2.4]) for (const z of [-1.2, 1.2]) { const w = cyl(0.5, 0.5, 0.3, M('#111827'), 12); w.rotation.x = Math.PI / 2; add(bus, w, x, 0.5, z); }
  g.add(bus);
  anim.push((t) => { bus.position.x = ((t * 3) % 80) - 40; });
}

/** Coloca as peças de cenário de cada cidade (longe da praça), com o ângulo `a0` voltado para longe do bairro. */
export function addCitySet(city: string, scene: THREE.Scene, a0: number, anim: Anim): number[] {
  const used: number[] = [];
  const put = (g: THREE.Group, r: number, da: number, s = 1) => {
    const a = a0 + da;
    used.push(a);
    g.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
    g.rotation.y = a + Math.PI; // de frente para o centro
    g.scale.setScalar(s);
    g.traverse((o) => { o.castShadow = false; });
    scene.add(g);
  };
  const G = () => new THREE.Group();
  switch (city) {
    case 'andelino': { const g = G(); andes(g); put(g, 200, 0, 1.2); break; }
    case 'neo-zefiro': { const g = G(); fuji(g); put(g, 205, 0.3, 1.4); break; }
    case 'porto-solar': { const g = G(); cableBridge(g, 'x'); put(g, 125, 0.5); break; }
    case 'ferrovale': { const g = G(); cableBridge(g, 'twin', '#f8fafc'); put(g, 125, -0.4); break; }
    case 'lagosul': { const g = G(); cableBridge(g, 'single', '#e2e8f0'); put(g, 125, 0.4); break; }
    case 'torontal': { const g = G(); rogersDome(g); put(g, 120, 0.35); break; }
    case 'ferroburgo': { const g = G(); ironFootbridge(g); put(g, 125, -0.3); break; }
    case 'ventoria': { const g = G(); cableCar(g, anim); put(g, 120, 0.4); break; }
    case 'suvana': { const g = G(); clockTower(g); put(g, 118, -0.4); break; }
    case 'fiordelux': { const g = G(); doubleDecker(g, anim); put(g, 112, 0.6); break; }
  }
  return used;
}
