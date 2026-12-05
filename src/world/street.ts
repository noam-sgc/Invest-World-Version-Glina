import * as THREE from 'three';
import { Batch, BOX, CYL, piece } from './colonial';
import { makeLamp, makeTree } from './builders';
import type { WalkGraph } from './npcs';
import { lineLength, pointAt, ROAD_HALF, WALK_EDGE, type P2, type StreetPlan } from './streetPlan';

/**
 * Cidade em rua (em vez de praça redonda): asfalto, calçadas, faixas de pedestres, fachadas
 * contínuas entre os pontos turísticos, postes, árvores, carros e o toque de cada cidade
 * (Xangai: rio e lanternas vermelhas; Joanesburgo: jacarandás, vans-táxi e murais;
 * Londres: fachadas claras, ônibus vermelho de dois andares, cabines vermelhas e bandeirinhas).
 */
type Collider = { pos: THREE.Vector2; rot: number; minX: number; maxX: number; minZ: number; maxZ: number };
export interface StreetResult {
  colliders: Collider[];
  graph: WalkGraph;
  /** perto da rua ou das fachadas (não plantar árvores soltas ali) */
  inside: (x: number, z: number) => boolean;
  /** caminho pelas calçadas até um ponto (para o "me leve até lá") */
  route: (px: number, pz: number, final: THREE.Vector3) => THREE.Vector3[];
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Faixa (ribbon) que acompanha a polilinha entre os afastamentos o0 e o1 do eixo. */
function ribbon(pts: P2[], o0: number, o1: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1];
    const l = Math.hypot(tx, tz) || 1;
    tx /= l; tz /= l;
    const nx = -tz, nz = tx;
    if (i > 0) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    pos.push(pts[i][0] + nx * o0, 0, pts[i][1] + nz * o0, pts[i][0] + nx * o1, 0, pts[i][1] + nz * o1);
    uv.push(0, s / 4, 1, s / 4);
    if (i > 0) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // garante a face virada para cima
  const n = g.getAttribute('normal');
  if (n.count && n.getY(0) < 0) { idx.reverse(); g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

/** Textura de janelas para as fachadas (gerada uma vez por cidade). */
function windowTexture(kind: StreetPlan['kind']): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 256;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 128; x += 32) {
      if (kind === 'crescent') { c.fillStyle = '#1f2937'; c.fillRect(x + 9, y + 5, 14, 22); c.fillStyle = '#e5e7eb'; c.fillRect(x + 15, y + 5, 2, 22); c.fillRect(x + 9, y + 15, 14, 2); c.fillStyle = '#111827'; c.fillRect(x + 7, y + 27, 18, 2); }
      else if (kind === 'bund') { c.fillStyle = '#334155'; c.beginPath(); c.moveTo(x + 9, y + 28); c.lineTo(x + 9, y + 10); c.arc(x + 16, y + 10, 7, Math.PI, 0); c.lineTo(x + 23, y + 28); c.fill(); c.fillStyle = 'rgba(253,230,138,.55)'; if ((x + y) % 96 === 0) c.fillRect(x + 11, y + 12, 10, 14); }
      else if (kind === 'ell') { c.fillStyle = '#1e3a5f'; c.fillRect(x + 3, y + 4, 12, 10); c.fillRect(x + 18, y + 4, 12, 10); c.fillRect(x + 3, y + 19, 12, 10); c.fillRect(x + 18, y + 19, 12, 10); c.fillStyle = 'rgba(186,230,253,.35)'; c.fillRect(x + 3, y + 4, 12, 3); c.fillRect(x + 18, y + 19, 12, 3); }
      else { c.fillStyle = '#334155'; c.fillRect(x + 7, y + 7, 18, 16); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 7, y + 7, 18, 4); }
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function car(color: string, glassC = '#1e293b') {
  const g = new THREE.Group();
  const m = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.3, ...o });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 3.9), m(color)); body.position.y = 0.6; g.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2.1), m(glassC, { metalness: 0.6, roughness: 0.15 })); cab.position.set(0, 1.2, -0.2); g.add(cab);
  for (const [x, z] of [[-0.85, 1.25], [0.85, 1.25], [-0.85, -1.25], [0.85, -1.25]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 12), m('#111827')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); g.add(w); }
  const hl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: '#fef9c3' })); hl.position.set(0, 0.7, 1.96); g.add(hl);
  return g;
}
function bus() {
  // ônibus vermelho de dois andares
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.2, metalness: 0.5 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4, 8.4), red); b.position.y = 2.4; g.add(b);
  for (const y of [1.9, 3.6]) { const w = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.8, 7.6), dark); w.position.y = y; g.add(w); }
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.25, 8.42), new THREE.MeshStandardMaterial({ color: '#fde68a' })); band.position.y = 2.75; g.add(band);
  for (const [x, z] of [[-1.1, 2.8], [1.1, 2.8], [-1.1, -2.8], [1.1, -2.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.5, z); g.add(w); }
  return g;
}
function minibus() {
  // van-táxi branca com faixa colorida (Joanesburgo)
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2, 1.9, 4.8), white); b.position.y = 1.3; g.add(b);
  const w = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.6, 3.6), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5, roughness: 0.2 })); w.position.set(0, 1.75, -0.3); g.add(w);
  for (const [c, y] of [['#16a34a', 0.75], ['#facc15', 0.95]] as const) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.18, 4.82), new THREE.MeshStandardMaterial({ color: c })); s.position.y = y; g.add(s); }
  for (const [x, z] of [[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.5], [0.95, -1.5]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12), new THREE.MeshStandardMaterial({ color: '#111827' })); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.38, z); g.add(wh); }
  return g;
}

/** Distância de um ponto até a polilinha. */
function distToLine(pts: P2[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
    const vx = bx - ax, vz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1)));
    best = Math.min(best, Math.hypot(x - (ax + vx * t), z - (az + vz * t)));
  }
  return best;
}

export function buildStreet(plan: StreetPlan, scene: THREE.Scene, animators: ((t: number, dt: number) => void)[], lean: boolean): StreetResult {
  const kind = plan.kind;
  const rnd = mulberry(kind === 'bund' ? 11 : kind === 'cross' ? 23 : 37);
  const colliders: Collider[] = [];
  const batch = new Batch();
  const doors = Object.values(plan.doors);

  // ---------- asfalto, calçadas e faixas ----------
  const asphalt = new THREE.MeshStandardMaterial({ color: '#3f4654', roughness: 0.75 });
  const walkCol = kind === 'crescent' ? '#d6d3cb' : kind === 'bund' ? '#cbbfa8' : kind === 'ell' ? '#d4d0c8' : '#c9c1b2';
  const walkMat = new THREE.MeshStandardMaterial({ color: walkCol, roughness: 0.85 });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.7 });
  const white = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
  const yellow = new THREE.MeshBasicMaterial({ color: kind === 'crescent' ? '#f8fafc' : '#facc15' });
  const addFlat = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.receiveShadow = true; scene.add(m); return m; };
  for (const L of plan.lines) {
    addFlat(ribbon(L, -ROAD_HALF, ROAD_HALF), asphalt, 0.03);
    for (const sg of [-1, 1]) {
      addFlat(ribbon(L, sg * ROAD_HALF, sg * (ROAD_HALF + 0.3)), curbMat, 0.075);
      addFlat(ribbon(L, sg * (ROAD_HALF + 0.3), sg * WALK_EDGE), walkMat, 0.06);
      addFlat(ribbon(L, sg * (ROAD_HALF - 0.45), sg * (ROAD_HALF - 0.3)), white, 0.04);
    }
    // faixa central tracejada
    const len = lineLength(L);
    for (let s = 2; s < len - 1; s += 4.5) {
      const p = pointAt(L, s);
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.2), yellow);
      d.rotation.x = -Math.PI / 2;
      d.rotation.z = -Math.atan2(p.tx, p.tz) + Math.PI;
      d.position.set(p.x, 0.045, p.z);
      scene.add(d);
    }
  }
  if (plan.crossing) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), asphalt);
    c.rotation.x = -Math.PI / 2; c.position.y = 0.031; scene.add(c);
    for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
      const k = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), walkMat);
      k.rotation.x = -Math.PI / 2; k.position.set(x, 0.06, z); scene.add(k);
    }
  }
  // faixas de pedestres (zebra): onde a rua começa no cruzamento, ou em três pontos da rua
  const zebras: { L: P2[]; s: number }[] = [];
  for (const L of plan.lines) {
    const len = lineLength(L);
    if (plan.crossing) zebras.push({ L, s: 2 });
    else [0.27, 0.5, 0.73].forEach((f) => zebras.push({ L, s: len * f }));
  }
  for (const zb of zebras) {
    const p = pointAt(zb.L, zb.s);
    const nx = -p.tz, nz = p.tx;
    for (let o = -3.3; o <= 3.3; o += 1.1) {
      const st = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.6), white);
      st.rotation.x = -Math.PI / 2;
      st.rotation.z = -Math.atan2(p.tx, p.tz);
      st.position.set(p.x + nx * o, 0.046, p.z + nz * o);
      scene.add(st);
    }
  }

  // ---------- fachadas contínuas entre os pontos turísticos ----------
  const winTex = windowTexture(kind);
  const palette = kind === 'crescent' ? ['#f5f0e1', '#efe8d6', '#f8f4ea', '#e9e2cf']
    : kind === 'bund' ? ['#d6c7a8', '#c9b48e', '#e2d6bc', '#b8a17a', '#cfc2a4']
    : kind === 'ell' ? ['#cbd5e1', '#94a3b8', '#e2e8f0', '#a8a29e', '#7fb3d5', '#d6d3d1', '#8a9bb0', '#bfa98a']
    : ['#b45309', '#c2410c', '#e7c9a0', '#d97706', '#a8a29e', '#fde68a', '#94a3b8'];
  const facadeMats = new Map<string, THREE.MeshStandardMaterial>();
  const facadeMat = (c: string) => { if (!facadeMats.has(c)) facadeMats.set(c, new THREE.MeshStandardMaterial({ color: c, map: winTex, roughness: 0.8 })); return facadeMats.get(c)!; };
  const muralCols = ['#ec4899', '#22d3ee', '#a3e635', '#f97316', '#8b5cf6', '#facc15'];
  const nearDoor = (x: number, z: number, r: number) => doors.some((d) => Math.hypot(d.x - d.dx * 5 - x, d.z - d.dz * 5 - z) < r);
  const STEP = kind === 'crescent' ? 8.5 : 9;
  for (const L of plan.lines) {
    const len = lineLength(L);
    for (const side of [-1, 1] as const) {
      for (let s = 5; s < len - 3; s += STEP) {
        const p = pointAt(L, s);
        const nx = -p.tz * side, nz = p.tx * side;
        const fx = p.x + nx * (WALK_EDGE + 0.6), fz = p.z + nz * (WALK_EDGE + 0.6); // frente da fachada
        const depth = 9;
        const cx = fx + nx * depth / 2, cz = fz + nz * depth / 2;
        if (nearDoor(cx, cz, 11.5)) continue;
        if (plan.crossing && Math.abs(cx) < 13 && Math.abs(cz) < 13) continue;
        const w = STEP - 0.4;
        // a câmera olha sempre do mesmo lado (sudeste): ali as fachadas são lojas baixas, para não tapar a rua
        const camSide = nx * 0.506 + nz * 0.863 > 0.25;
        const h = camSide ? 3.4 + rnd() * 1.4 : kind === 'ell' ? 24 + rnd() * 22 : kind === 'crescent' ? 11 + (Math.floor(s / STEP) % 3 === 0 ? 1.5 : 0) : kind === 'bund' ? 12 + rnd() * 9 : 6 + rnd() * 7;
        const rot = Math.atan2(-nx, -nz); // fachada olhando para a rua
        const col = palette[Math.floor(rnd() * palette.length)];
        const g = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), facadeMat(col));
        (box.material as THREE.MeshStandardMaterial).map!.repeat.set(1, 1);
        box.position.set(0, h / 2, -depth / 2);
        box.castShadow = true;
        box.receiveShadow = true;
        g.add(box);
        g.position.set(fx, 0, fz);
        g.rotation.y = rot;
        g.updateMatrixWorld();
        const base = g.matrixWorld.clone();
        // cornija, térreo com vitrine e toques de cada cidade
        piece(batch, base, kind === 'crescent' ? '#ffffff' : '#78716c', BOX, 0, h + 0.2, -depth / 2 + 0.2, w + 0.4, 0.4, depth + 0.4);
        piece(batch, base, kind === 'crescent' ? '#1f2937' : kind === 'bund' ? '#7f1d1d' : '#334155', BOX, 0, 1.4, 0.06, w * 0.8, 2.4, 0.1);
        piece(batch, base, '#bae6fd', BOX, 0, 1.5, 0.12, w * 0.7, 1.9, 0.05);
        if (camSide) {
          // toldo listrado das lojas
          piece(batch, base, ['#dc2626', '#16a34a', '#1d4ed8', '#f59e0b'][Math.floor(rnd() * 4)], BOX, 0, 2.9, 0.6, w * 0.85, 0.12, 1.2);
          if (kind === 'ell' && rnd() < 0.6) { piece(batch, base, muralCols[Math.floor(rnd() * muralCols.length)], BOX, -w * 0.2, h - 0.9, 0.07, w * 0.5, 1.1, 0.05); piece(batch, base, muralCols[Math.floor(rnd() * muralCols.length)], CYL, w * 0.25, h - 0.9, 0.1, 1.2, 0.05, 1.2); }
        } else if (kind === 'crescent') {
          // grade preta e colunas brancas na porta (casas georgianas)
          piece(batch, base, '#111827', BOX, 0, 0.6, 0.9, w, 0.08, 0.06);
          for (let k = -w / 2 + 0.3; k <= w / 2; k += 0.5) piece(batch, base, '#111827', BOX, k, 0.35, 0.9, 0.05, 0.7, 0.05);
          piece(batch, base, '#ffffff', BOX, -w * 0.32, 1.6, 0.25, 0.35, 3.2, 0.35);
          piece(batch, base, '#ffffff', BOX, w * 0.32, 1.6, 0.25, 0.35, 3.2, 0.35);
          for (let k = -w / 2 + 1; k < w / 2; k += 1.6) piece(batch, base, '#7c2d12', CYL, k, h + 0.9, -depth / 2, 0.35, 1.2, 0.35); // chaminés
        } else if (kind === 'ell') {
          // arranha-céus de São Paulo: coroa com recuo, heliponto, antenas ou agulha art déco
          const v = Math.floor(rnd() * 4);
          if (v === 0) { piece(batch, base, col, BOX, 0, h + 2, -depth / 2, w * 0.7, 4, depth * 0.7); piece(batch, base, '#e2e8f0', CYL, 0, h + 4.1, -depth / 2, w * 0.55, 0.15, w * 0.55); piece(batch, base, '#facc15', BOX, 0, h + 4.2, -depth / 2, 1.6, 0.05, 0.3); piece(batch, base, '#facc15', BOX, -0.6, h + 4.2, -depth / 2, 0.3, 0.05, 1.6); piece(batch, base, '#facc15', BOX, 0.6, h + 4.2, -depth / 2, 0.3, 0.05, 1.6); }
          else if (v === 1) { piece(batch, base, '#cbd5e1', CYL, -w * 0.25, h + 4, -depth / 2, 0.2, 8, 0.2); piece(batch, base, '#cbd5e1', CYL, w * 0.2, h + 3, -depth / 3, 0.2, 6, 0.2); piece(batch, base, '#ef4444', CYL, -w * 0.25, h + 8.1, -depth / 2, 0.4, 0.4, 0.4); }
          else if (v === 2) { piece(batch, base, col, BOX, 0, h + 3, -depth / 2, w * 0.65, 6, depth * 0.65); piece(batch, base, col, BOX, 0, h + 7.5, -depth / 2, w * 0.4, 3, depth * 0.4); piece(batch, base, '#e2e8f0', CYL, 0, h + 13, -depth / 2, 0.35, 8, 0.35); }
          else piece(batch, base, '#7fb3d5', BOX, 0, h / 2, 0.06, w * 0.9, h * 0.96, 0.08); // fachada toda de vidro
        } else if (kind === 'bund') {
          piece(batch, base, '#e7dcc6', BOX, -w / 2 + 0.2, h / 2, 0.1, 0.4, h, 0.3);
          piece(batch, base, '#e7dcc6', BOX, w / 2 - 0.2, h / 2, 0.1, 0.4, h, 0.3);
          if (rnd() < 0.5) { const nc = ['#ef4444', '#f97316', '#22d3ee', '#facc15'][Math.floor(rnd() * 4)]; piece(batch, base, nc, BOX, w / 2 - 0.4, h * 0.55, 0.5, 0.25, h * 0.45, 0.9); }
        } else if (rnd() < 0.55) {
          // mural colorido (Maboneng)
          piece(batch, base, muralCols[Math.floor(rnd() * muralCols.length)], BOX, 0, h * 0.62, 0.07, w * 0.8, h * 0.45, 0.06);
          piece(batch, base, muralCols[Math.floor(rnd() * muralCols.length)], CYL, -w * 0.15, h * 0.62, 0.11, 2.2, 0.05, 2.2);
        }
        scene.add(g);
        colliders.push({ pos: new THREE.Vector2(fx, fz), rot, minX: -w / 2, maxX: w / 2, minZ: -depth, maxZ: 0.1 });
      }
    }
  }

  // São Paulo: segunda fileira de arranha-céus bem altos atrás dos pontos turísticos (o "paredão" da cidade)
  if (kind === 'ell') {
    const L = plan.lines[0];
    const len = lineLength(L);
    for (let s = 2; s < len; s += 11) {
      const p = pointAt(L, s);
      const nx = p.tz, nz = -p.tx; // lado de dentro do L
      const fx = p.x + nx * 22, fz = p.z + nz * 22;
      if (fz < -60) continue; // rio e marginais
      if (fx > -20 && fz > -20) continue; // miolo da curva
      // não tapar os pontos turísticos baixos (Mercadão, Beco do Batman): nada de torre em cima deles
      if (doors.some((d) => { const bx = d.x - d.dx * 8, bz = d.z - d.dz * 8; const tx = fx + nx * 5, tz = fz + nz * 5; return Math.hypot(bx - tx, bz - tz) < 14; })) continue;
      const w = 9.5, depth = 10, h = 34 + rnd() * 26;
      const rot = Math.atan2(-nx, -nz);
      const col = palette[Math.floor(rnd() * palette.length)];
      const g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), facadeMat(col));
      box.position.set(0, h / 2, -depth / 2);
      box.castShadow = true;
      g.add(box);
      g.position.set(fx, 0, fz);
      g.rotation.y = rot;
      g.updateMatrixWorld();
      const base = g.matrixWorld.clone();
      const v = Math.floor(rnd() * 3);
      if (v === 0) { piece(batch, base, col, BOX, 0, h + 3, -depth / 2, w * 0.6, 6, depth * 0.6); piece(batch, base, '#e2e8f0', CYL, 0, h + 10, -depth / 2, 0.35, 8, 0.35); piece(batch, base, '#ef4444', CYL, 0, h + 14.2, -depth / 2, 0.5, 0.5, 0.5); }
      else if (v === 1) { piece(batch, base, '#e2e8f0', CYL, 0, h + 0.2, -depth / 2, w * 0.6, 0.3, w * 0.6); piece(batch, base, '#facc15', BOX, 0, h + 0.4, -depth / 2, 2, 0.05, 0.4); }
      else piece(batch, base, '#7fb3d5', BOX, 0, h / 2, 0.06, w * 0.92, h * 0.97, 0.08);
      scene.add(g);
      colliders.push({ pos: new THREE.Vector2(fx, fz), rot, minX: -w / 2, maxX: w / 2, minZ: -depth, maxZ: 0.1 });
    }
  }

  // ---------- postes, árvores e mobiliário ----------
  const BALL = new THREE.IcosahedronGeometry(0.5, 1);
  const jacaranda = (x: number, z: number, sc: number) => {
    const m = new THREE.Matrix4().makeTranslation(x, 0, z);
    piece(batch, m, '#5b3a1a', CYL, 0, 1.3 * sc, 0, 0.35 * sc, 2.6 * sc, 0.35 * sc);
    for (const [dx, dy, dz, r] of [[0, 3.2, 0, 1.6], [-1, 2.8, 0.4, 1.1], [1, 2.9, -0.3, 1.2], [0.2, 3.9, 0.3, 1]]) piece(batch, m, rnd() < 0.5 ? '#a78bfa' : '#8b5cf6', BALL, dx * sc, dy * sc, dz * sc, r * 2 * sc, r * 1.5 * sc, r * 2 * sc);
  };
  const ipe = (x: number, z: number, sc: number, cols: [string, string]) => {
    const m = new THREE.Matrix4().makeTranslation(x, 0, z);
    piece(batch, m, '#4a3423', CYL, 0, 1.4 * sc, 0, 0.3 * sc, 2.8 * sc, 0.3 * sc);
    for (const [dx, dy, dz, r] of [[0, 3.3, 0, 1.5], [-0.9, 2.9, 0.3, 1.0], [0.9, 3.0, -0.3, 1.1], [0.1, 4.0, 0.2, 0.9]]) piece(batch, m, cols[rnd() < 0.5 ? 0 : 1], BALL, dx * sc, dy * sc, dz * sc, r * 2 * sc, r * 1.5 * sc, r * 2 * sc);
  };
  for (const L of plan.lines) {
    const len = lineLength(L);
    for (const side of [-1, 1] as const) {
      for (let s = 6 + (side > 0 ? 7 : 0); s < len - 2; s += 14) {
        const p = pointAt(L, s);
        const nx = -p.tz * side, nz = p.tx * side;
        if (nearDoor(p.x + nx * 7, p.z + nz * 7, 4.5)) continue;
        const lamp = makeLamp();
        lamp.position.set(p.x + nx * (ROAD_HALF + 0.9), 0, p.z + nz * (ROAD_HALF + 0.9));
        scene.add(lamp);
        const ts = s + 7;
        if (ts < len - 2) {
          const q = pointAt(L, ts);
          const tx = q.x + -q.tz * side * (ROAD_HALF + 1.4), tz = q.z + q.tx * side * (ROAD_HALF + 1.4);
          if (!nearDoor(tx, tz, 3.5)) {
            if (kind === 'cross') jacaranda(tx, tz, 0.9 + rnd() * 0.3);
            else if (kind === 'ell') ipe(tx, tz, 0.9 + rnd() * 0.3, rnd() < 0.6 ? ['#facc15', '#fde047'] : ['#f472b6', '#ec4899']);
            else if (kind === 'crescent') { if (rnd() < 0.45) { const pb = new THREE.Matrix4().makeTranslation(tx, 0, tz); piece(batch, pb, '#dc2626', BOX, 0, 1.3, 0, 0.9, 2.6, 0.9); piece(batch, pb, '#b91c1c', BOX, 0, 2.7, 0, 1.0, 0.25, 1.0); piece(batch, pb, '#bfdbfe', BOX, 0, 1.5, 0.46, 0.7, 1.6, 0.02); } else { const t = makeTree(0.8, 'round'); t.position.set(tx, 0, tz); scene.add(t); } }
            else { const t = makeTree(0.75, 'round'); t.position.set(tx, 0, tz); scene.add(t); }
            colliders.push({ pos: new THREE.Vector2(tx, tz), rot: 0, minX: -0.5, maxX: 0.5, minZ: -0.5, maxZ: 0.5 });
          }
        }
      }
    }
  }

  // ---------- toques de cada cidade ----------
  if (kind === 'bund') {
    // rio Huangpu atrás dos prédios do lado norte, com calçadão e a outra margem (Pudong)
    const river = new THREE.Mesh(new THREE.PlaneGeometry(260, 60), new THREE.MeshStandardMaterial({ color: '#3b6f9e', roughness: 0.15, metalness: 0.3 }));
    river.rotation.x = -Math.PI / 2; river.position.set(0, 0.05, -52); scene.add(river);
    const prom = new THREE.Mesh(new THREE.PlaneGeometry(260, 4), walkMat); prom.rotation.x = -Math.PI / 2; prom.position.set(0, 0.07, -20); scene.add(prom);
    for (let x = -120; x <= 120; x += 1.2) piece(batch, new THREE.Matrix4(), '#e7e5e4', BOX, x, 0.55, -21.9, 0.12, 1.1, 0.12);
    piece(batch, new THREE.Matrix4(), '#e7e5e4', BOX, 0, 1.1, -21.9, 240, 0.12, 0.2);
    // barcos subindo e descendo o rio
    const boats: { g: THREE.Group; sp: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(9, 1.2, 2.6), new THREE.MeshStandardMaterial({ color: i % 2 ? '#f8fafc' : '#b91c1c' }));
      hull.position.y = 0.6; g.add(hull);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.4, 2.2), new THREE.MeshStandardMaterial({ color: '#fde68a' }));
      cab.position.set(-0.5, 1.9, 0); g.add(cab);
      g.position.set(-100 + i * 70, 0.05, -40 - i * 9);
      scene.add(g);
      boats.push({ g, sp: (i % 2 ? -1 : 1) * (3 + i) });
    }
    animators.push((_t, dt) => boats.forEach((b) => { b.g.position.x += b.sp * dt; if (b.g.position.x > 130) b.g.position.x = -130; if (b.g.position.x < -130) b.g.position.x = 130; }));
    // Pudong do outro lado: torres de vidro, a Pérola Oriental e a Torre de Xangai
    const far = new THREE.Matrix4();
    for (let i = 0; i < 16; i++) { const x = -110 + i * 15 + rnd() * 5, h = 20 + rnd() * 40; piece(batch, far, ['#93c5fd', '#a5b4fc', '#cbd5e1', '#bae6fd'][i % 4], BOX, x, h / 2, -95 - rnd() * 15, 7 + rnd() * 5, h, 7); }
    piece(batch, far, '#cbd5e1', CYL, 20, 32, -92, 1.6, 64, 1.6);
    piece(batch, far, '#ec4899', CYL, 20, 22, -92, 9, 9, 9);
    piece(batch, far, '#ec4899', CYL, 20, 44, -92, 6, 6, 6);
    piece(batch, far, '#7dd3fc', CYL, -18, 45, -100, 10, 90, 10);
    piece(batch, far, '#cbd5e1', BOX, -40, 38, -98, 9, 76, 9);
    // lanternas vermelhas penduradas atravessando a avenida
    const lanternMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#b91c1c', emissiveIntensity: 0.9, roughness: 0.5 });
    for (let x = -54; x <= 54; x += 12) {
      piece(batch, new THREE.Matrix4(), '#111827', BOX, x, 6.4, 0, 0.05, 0.05, 15);
      for (let z = -6; z <= 6; z += 3) {
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), lanternMat);
        l.scale.y = 1.25; l.position.set(x, 5.8, z); scene.add(l);
      }
    }
  } else if (kind === 'crescent') {
    // bandeirinhas (vermelho, branco e azul) atravessando a rua
    const L = plan.lines[0];
    const len = lineLength(L);
    const flagCols = ['#dc2626', '#f8fafc', '#1d4ed8'];
    const triGeo = new THREE.BufferGeometry();
    triGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.3, 0, 0, 0.3, 0, 0, 0, -0.6, 0], 3));
    triGeo.computeVertexNormals();
    for (let s = 10; s < len - 6; s += 13) {
      const p = pointAt(L, s);
      const nx = -p.tz, nz = p.tx;
      const rot = Math.atan2(nx, nz);
      for (let o = -7; o <= 7; o += 0.9) {
        const f = new THREE.Mesh(triGeo, new THREE.MeshStandardMaterial({ color: flagCols[Math.round((o + 7) / 0.9) % 3], side: THREE.DoubleSide }));
        f.position.set(p.x + nx * o, 6.6 - Math.cos((o / 7) * Math.PI * 0.5) * 0.6, p.z + nz * o);
        f.rotation.y = rot + Math.PI / 2;
        scene.add(f);
      }
    }
  } else {
    // semáforos nas quatro esquinas do cruzamento
    for (const [x, z] of [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]]) {
      const m = new THREE.Matrix4().makeTranslation(x, 0, z);
      piece(batch, m, '#1f2937', CYL, 0, 1.9, 0, 0.18, 3.8, 0.18);
      piece(batch, m, '#111827', BOX, 0, 3.9, 0, 0.5, 1.4, 0.5);
      const lights = ['#ef4444', '#facc15', '#22c55e'];
      lights.forEach((c, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: c })); s.position.set(x, 4.35 - i * 0.45, z + (z > 0 ? -0.27 : 0.27)); scene.add(s); });
      colliders.push({ pos: new THREE.Vector2(x, z), rot: 0, minX: -0.3, maxX: 0.3, minZ: -0.3, maxZ: 0.3 });
    }
  }
  const extraCars: P2[][] = [];
  if (kind === 'ell') extraCars.push(...buildEstaiada(scene, batch, animators, asphalt));
  batch.flush(scene, (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }), !lean);

  // ---------- carros nas duas mãos ----------
  const traffic: { g: THREE.Object3D; L: P2[]; len: number; s: number; sp: number; lane: number }[] = [];
  const carCols = kind === 'ell' ? ['#f8fafc', '#94a3b8', '#0f172a', '#f8fafc', '#dc2626', '#cbd5e1'] : kind === 'bund' ? ['#ef4444', '#f8fafc', '#0f172a', '#facc15', '#94a3b8'] : kind === 'crescent' ? ['#111827', '#111827', '#f8fafc', '#94a3b8'] : ['#f8fafc', '#dc2626', '#0f172a', '#facc15'];
  [...plan.carLines, ...extraCars].forEach((L, li) => {
    const len = lineLength(L);
    const n = plan.crossing ? (lean ? 2 : 3) : lean ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const dir = i % 2 ? -1 : 1;
      let g: THREE.Object3D;
      if (kind === 'crescent' && i % 3 === 0) g = bus();
      else if (kind === 'cross' && i % 2 === 0) g = minibus();
      else g = car(carCols[(i + li) % carCols.length]);
      scene.add(g);
      traffic.push({ g, L, len, s: (i / n) * len + rnd() * 6, sp: dir * (5.6 + (li % 3) * 0.5), lane: dir * -2 });
    }
  });
  animators.push((_t, dt) => {
    for (const c of traffic) {
      c.s += c.sp * dt;
      if (c.s > c.len) c.s -= c.len;
      if (c.s < 0) c.s += c.len;
      const p = pointAt(c.L, c.s);
      c.g.position.set(p.x + -p.tz * c.lane, 0, p.z + p.tx * c.lane);
      c.g.rotation.y = Math.atan2(p.tx, p.tz) + (c.sp < 0 ? Math.PI : 0);
    }
  });

  // ---------- caminhos dos moradores (calçadas, faixas e portas) ----------
  const nodes: THREE.Vector2[] = [];
  const edges: [number, number][] = [];
  const stops: number[] = [];
  const strips: number[][] = [];
  for (const L of plan.lines) {
    const len = lineLength(L);
    for (const side of [-1, 1] as const) {
      const strip: number[] = [];
      for (let s = 0; s <= len; s += 5) {
        const p = pointAt(L, Math.min(s, len));
        nodes.push(new THREE.Vector2(p.x + -p.tz * side * 6, p.z + p.tx * side * 6));
        const k = nodes.length - 1;
        if (strip.length) edges.push([strip[strip.length - 1], k]);
        if (strip.length % 4 === 2) stops.push(k);
        strip.push(k);
      }
      strips.push(strip);
    }
  }
  const nearest = (x: number, z: number, among?: number[]) => {
    let best = -1, bd = Infinity;
    for (const k of among ?? nodes.map((_, i) => i)) { const d = Math.hypot(nodes[k].x - x, nodes[k].y - z); if (d < bd) { bd = d; best = k; } }
    return best;
  };
  // esquinas: liga pontas de calçadas vizinhas
  for (let a = 0; a < strips.length; a++) for (let b = a + 1; b < strips.length; b++) for (const i of [strips[a][0], strips[a][strips[a].length - 1]]) for (const j of [strips[b][0], strips[b][strips[b].length - 1]]) if (nodes[i].distanceTo(nodes[j]) < 6.5) edges.push([i, j]);
  // faixas de pedestres: atravessa a rua
  for (const zb of zebras) {
    const p = pointAt(zb.L, zb.s);
    const a = nearest(p.x - p.tz * 6, p.z + p.tx * 6), b = nearest(p.x + p.tz * 6, p.z - p.tx * 6);
    if (a >= 0 && b >= 0 && a !== b) edges.push([a, b]);
  }
  // portas dos prédios
  for (const d of doors) {
    nodes.push(new THREE.Vector2(d.x + d.dx * 1.6, d.z + d.dz * 1.6));
    const k = nodes.length - 1;
    edges.push([k, nearest(nodes[k].x, nodes[k].y, nodes.map((_, i) => i).filter((i) => i !== k && i < k))]);
    stops.push(k);
  }

  // ---------- rota pelas calçadas (menor caminho) ----------
  const adj: [number, number][][] = nodes.map(() => []);
  edges.forEach(([a, b]) => { const w = nodes[a].distanceTo(nodes[b]); adj[a].push([b, w]); adj[b].push([a, w]); });
  const route = (px: number, pz: number, final: THREE.Vector3): THREE.Vector3[] => {
    if (Math.hypot(final.x - px, final.z - pz) < 6) return [final];
    const from = nearest(px, pz), to = nearest(final.x, final.z);
    const dist = nodes.map(() => Infinity), prev = nodes.map(() => -1), done = nodes.map(() => false);
    dist[from] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || u === to) break;
      done[u] = true;
      for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
    }
    const path: THREE.Vector3[] = [];
    for (let k = to; k >= 0; k = prev[k]) path.unshift(new THREE.Vector3(nodes[k].x, 0, nodes[k].y));
    if (!path.length || prev[to] < 0 && to !== from) return [final];
    path.push(final);
    return path;
  };

  const inside = (x: number, z: number) => plan.lines.some((L) => distToLine(L, x, z) < 22) || (kind === 'bund' && z < -18 && z > -84) || (kind === 'ell' && Math.abs(z + 79) < 30);
  return { colliders, graph: { nodes, edges, stops }, inside, route };
}

/**
 * Ponte Estaiada (Octávio Frias de Oliveira) sobre o rio Pinheiros, no miolo do L:
 * mastro em X, cabos brancos em leque e duas pistas curvas que se cruzam sob o mastro,
 * com as marginais dos dois lados do rio. Devolve as linhas das marginais (para os carros).
 */
function buildEstaiada(scene: THREE.Scene, batch: Batch, animators: ((t: number, dt: number) => void)[], asphalt: THREE.Material): P2[][] {
  const C: P2 = [0, -79]; // a avenida (segunda perna do L) termina na ponte, que atravessa o rio
  const r: P2 = [1, 0]; // direção do rio
  const u: P2 = [0, -1]; // direção da ponte (continua a avenida para o norte)
  const at = (a: number, b: number): P2 => [C[0] + r[0] * a + u[0] * b, C[1] + r[1] * a + u[1] * b];
  // rio Pinheiros e as duas marginais
  const riverLine = [at(-160, 0), at(160, 0)];
  const river = new THREE.Mesh(ribbon(riverLine, -9, 9), new THREE.MeshStandardMaterial({ color: '#4f7f73', roughness: 0.2, metalness: 0.25 }));
  river.position.y = 0.04; scene.add(river);
  const margA = [at(-160, -16), at(160, -16)], margB = [at(160, 16), at(-160, 16)];
  for (const m of [margA, margB]) {
    const road = new THREE.Mesh(ribbon(m, -4, 4), asphalt); road.position.y = 0.035; scene.add(road);
    for (const sg of [-1, 1]) { const grass = new THREE.Mesh(ribbon(m, sg * 4, sg * 7), new THREE.MeshStandardMaterial({ color: '#5f9e4a' })); grass.position.y = 0.036; scene.add(grass); }
  }
  // duas pistas curvas (formam uma lente e passam dos dois lados do mastro), elevadas sobre o rio
  const HALF = 21;
  const deckY = (b: number) => 7.5 * Math.cos((b / HALF) * (Math.PI / 2));
  const deckMat = new THREE.MeshStandardMaterial({ color: '#a8b0bb', roughness: 0.7, side: THREE.DoubleSide });
  const topMat = new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.9, side: THREE.DoubleSide });
  const railMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.5, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const N = 40;
    const path: [number, number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const b = -HALF - 2 + ((2 * HALF + 4) * i) / N;
      const bb = Math.max(-HALF, Math.min(HALF, b));
      const [x, z] = at(side * 6 * Math.cos((bb / HALF) * (Math.PI / 2)), b);
      path.push([x, Math.max(0.06, deckY(bb)), z]);
    }
    const add = (o0: number, o1: number, y0: number, y1: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(slab(path, o0, o1, y0, y1), mat);
      m.castShadow = true; m.receiveShadow = true; scene.add(m);
    };
    add(-3.5, 3.5, -0.8, 0, deckMat);
    add(-3, 3, 0, 0.04, topMat);
    add(-3.5, -3.25, 0, 0.9, railMat);
    add(3.25, 3.5, 0, 0.9, railMat);
    for (let i = 6; i <= N - 6; i += 7) {
      const [x, y, z] = path[i];
      if (y < 2.5 || Math.abs(path[i][2] - C[1]) < 4) continue;
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, y, 10), railMat);
      pier.position.set(x, y / 2 - 0.4, z); pier.castShadow = true; scene.add(pier);
    }
  }
  // mastro em X (as duas pernas se cruzam na altura das pistas)
  const base = new THREE.Matrix4().makeTranslation(C[0], 0, C[1]);
  const mastRy = Math.atan2(u[0], u[1]); // as pernas do X abrem para os lados das pistas
  const leg = (tilt: number) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(1.8, 64, 2.4), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.5 }));
    g.position.set(C[0], 30, C[1]);
    g.rotation.set(0, mastRy, tilt, 'YXZ');
    g.castShadow = true;
    scene.add(g);
  };
  leg(0.12); leg(-0.12);
  piece(batch, base, '#e2e8f0', BOX, 0, 1, 0, 6, 2, 6);
  // cabos em leque: das pernas do mastro até as duas pistas
  const pts: number[] = [];
  const top = (k: number, s: number) => { const h = 22 + k * 3.4; const off = Math.tan(0.12) * (h - 30) * s; return [C[0] + r[0] * off, h, C[1] + r[1] * off]; };
  for (const side of [-1, 1]) for (const dir of [-1, 1]) for (let k = 0; k < 10; k++) {
    const b = dir * (5 + k * 2);
    const a = side * 6 * Math.cos((b / HALF) * (Math.PI / 2));
    const [x, z] = at(a, b);
    pts.push(...top(k, side), x, deckY(b) + 0.4, z);
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: '#ffffff' })));
  // luzes no topo do mastro piscando
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
  beacon.position.set(C[0], 63, C[1]);
  scene.add(beacon);
  animators.push((t) => (beacon.visible = Math.sin(t * 3) > 0));
  return [margA, margB];
}

/** Laje (caixa) que acompanha um caminho 3D: largura de o0 a o1 (para a esquerda), altura de y0 a y1 acima do caminho. */
function slab(path: [number, number, number][], o0: number, o1: number, y0: number, y1: number): THREE.BufferGeometry {
  const v: number[] = [];
  const corners = path.map((p, i) => {
    const q = path[Math.min(path.length - 1, i + 1)], o = path[Math.max(0, i - 1)];
    let tx = q[0] - o[0], tz = q[2] - o[2]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const nx = -tz, nz = tx;
    const P = (off: number, h: number): [number, number, number] => [p[0] + nx * off, p[1] + h, p[2] + nz * off];
    return [P(o0, y1), P(o1, y1), P(o1, y0), P(o0, y0)]; // contorno da seção
  });
  for (let i = 0; i < corners.length - 1; i++) {
    const A = corners[i], B = corners[i + 1];
    for (let k = 0; k < 4; k++) {
      const a0 = A[k], a1 = A[(k + 1) % 4], b0 = B[k], b1 = B[(k + 1) % 4];
      v.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
    }
  }
  for (const [S, flip] of [[corners[0], false], [corners[corners.length - 1], true]] as const) {
    const t = flip ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    t.forEach((k) => v.push(...S[k]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}
