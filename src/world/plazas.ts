import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeTree } from './builders';

/**
 * Praças centrais inspiradas em cada cidade real (Nova York tem o Central Park e a Cidade do México
 * o Zócalo em arquivos próprios). Tudo cabe no círculo de raio 10; o meio (raio ~3,8) é o obstáculo
 * central, que já tem colisor circular no mundo.
 */
type Collider = { pos: THREE.Vector2; rot: number; minX: number; maxX: number; minZ: number; maxZ: number };
type Anim = (t: number, dt: number) => void;
type Ctx = { scene: THREE.Scene; colliders: Collider[]; anim: Anim[]; rnd: () => number; lean: boolean };


const GATES = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
const nearGate = (a: number, tol: number) => GATES.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < tol);
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const add = (c: Ctx, m: THREE.Object3D, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; }); c.scene.add(m); return m; };
const box = (w: number, h: number, d: number, mat: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, s = 20) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat);
const block = (c: Ctx, x: number, z: number, hw: number, rot = 0) => c.colliders.push({ pos: new THREE.Vector2(x, z), rot, minX: -hw, maxX: hw, minZ: -hw, maxZ: hw });
const polar = (a: number, r: number): [number, number] => [Math.sin(a) * r, Math.cos(a) * r];

// ---------- chão ----------
type Ground = { base: string; specks: string[]; path?: string; pattern?: 'radial' | 'loop' | 'cross' | 'raked' | 'tiles' | 'cobble' | 'none'; rim?: string };
function groundTex(g: Ground, rnd: () => number) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const c = cv.getContext('2d')!;
  const px = (r: number) => (r / 10) * 512;
  c.fillStyle = g.base;
  c.fillRect(0, 0, 1024, 1024);
  if (g.pattern === 'tiles') {
    c.strokeStyle = 'rgba(0,0,0,.12)';
    c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 48) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
  }
  if (g.pattern === 'cobble') {
    for (let y = 0; y < 1024; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < 1024; x += 22) {
      c.fillStyle = g.specks[Math.floor(rnd() * g.specks.length)];
      c.beginPath(); c.roundRect(x + 1, y + 1, 19, 19, 6); c.fill();
    }
  } else {
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = g.specks[Math.floor(rnd() * g.specks.length)];
      c.globalAlpha = 0.25 + rnd() * 0.35;
      c.fillRect(rnd() * 1024, rnd() * 1024, 3 + rnd() * 6, 3 + rnd() * 6);
    }
    c.globalAlpha = 1;
  }
  if (g.pattern === 'raked') {
    c.strokeStyle = 'rgba(120,113,108,.35)';
    c.lineWidth = 3;
    for (let r = 4.4; r < 10; r += 0.35) { c.beginPath(); c.arc(512, 512, px(r), 0, Math.PI * 2); c.stroke(); }
  }
  if (g.path) {
    c.strokeStyle = g.path;
    c.lineCap = 'round';
    c.lineWidth = px(1.2);
    if (g.pattern === 'loop' || g.pattern === 'radial') { c.beginPath(); c.arc(512, 512, px(6.8), 0, Math.PI * 2); c.stroke(); }
    if (g.pattern !== 'none') for (const a of g.pattern === 'cross' ? GATES.map((x) => x + Math.PI / 4) : GATES) {
      c.beginPath(); c.moveTo(512 + Math.sin(a) * px(10), 512 + Math.cos(a) * px(10)); c.lineTo(512 + Math.sin(a) * px(3.6), 512 + Math.cos(a) * px(3.6)); c.stroke();
    }
  }
  if (g.rim) { c.fillStyle = g.rim; c.beginPath(); c.arc(512, 512, px(4.2), 0, Math.PI * 2); c.fill(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------- peças ----------
function pond(c: Ctx, r = 3.6, color = '#2b7bb9', rim = '#d6d3d1') {
  const w = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M(color, { roughness: 0.12, metalness: 0.2, emissive: color, emissiveIntensity: 0.18 }));
  w.rotation.x = -Math.PI / 2;
  add(c, w, 0, 0.07, 0);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(r + 0.05, 0.16, 8, 64), M(rim));
  edge.rotation.x = Math.PI / 2;
  add(c, edge, 0, 0.12, 0);
  return w;
}
function basin(c: Ctx, x: number, z: number, r: number, stone = '#e7e5e4', water = '#60a5fa', collide = true) {
  const b = cyl(r, r + 0.15, 0.55, M(stone), 32);
  add(c, b, x, 0.27, z);
  const w = new THREE.Mesh(new THREE.CircleGeometry(r - 0.15, 32), M(water, { roughness: 0.1, emissive: water, emissiveIntensity: 0.25 }));
  w.rotation.x = -Math.PI / 2;
  add(c, w, x, 0.56, z);
  if (collide) block(c, x, z, r);
  const jet = cyl(0.04, 0.1, 1.2, M('#e0f2fe', { transparent: true, opacity: 0.7, emissive: '#7dd3fc', emissiveIntensity: 0.5 }), 8);
  add(c, jet, x, 1.1, z);
  c.anim.push((t) => (jet.scale.y = 0.8 + Math.sin(t * 5 + x) * 0.2));
}
function obelisk(h: number, color: string, tip: string, base = 1.6) {
  const g = new THREE.Group();
  const ped = box(base, 0.8, base, M('#d6d3d1'));
  ped.position.y = 0.4;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, h, 4), M(color));
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 0.8 + h / 2;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 4), M(tip, { metalness: 0.7, roughness: 0.3 }));
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 0.8 + h + 0.4;
  g.add(ped, shaft, cap);
  return g;
}
function blobTree(s: number, leaves: string[], trunk = '#6b4423') {
  const g = new THREE.Group();
  const tr = cyl(0.12 * s, 0.18 * s, 1.5 * s, M(trunk), 8);
  tr.position.y = 0.75 * s;
  g.add(tr);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.55 + (i % 2) * 0.15) * s, 1), M(leaves[i % leaves.length], { roughness: 0.9 }));
    b.position.set(Math.cos(a) * 0.5 * s, (1.8 + (i % 3) * 0.25) * s, Math.sin(a) * 0.5 * s);
    g.add(b);
  }
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6 * s, 1), M(leaves[0], { roughness: 0.9 }));
  top.position.y = 2.45 * s;
  g.add(top);
  return g;
}
type TreeMaker = (s: number, i: number) => THREE.Object3D;
const treeOf = (kind: 'round' | 'palm' | 'sakura' | 'pine'): TreeMaker => (s) => makeTree(s, kind);
const colored = (leaves: string[][]): TreeMaker => (s, i) => blobTree(s, leaves[i % leaves.length]);
/** espalha árvores no anel entre r0 e r1, fora das trilhas */
function grove(c: Ctx, make: TreeMaker, n: number, r0 = 5, r1 = 9.2, avoidLoop = true) {
  let placed = 0;
  for (let k = 0; k < 400 && placed < n; k++) {
    const a = c.rnd() * Math.PI * 2;
    const r = r0 + c.rnd() * (r1 - r0);
    if (nearGate(a, 0.95 / r + 0.04)) continue;
    if (avoidLoop && Math.abs(r - 6.8) < 0.95) continue;
    const [x, z] = polar(a, r);
    add(c, make(0.75 + c.rnd() * 0.45, placed), x, 0, z);
    block(c, x, z, 0.3);
    placed++;
  }
}
/** objetos em anel (com os ângulos pulando as entradas) */
function ring(c: Ctx, n: number, r: number, make: (a: number, i: number) => THREE.Object3D | null, offset = 0, collide = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + offset;
    if (nearGate(a, 0.16)) continue;
    const o = make(a, i);
    if (!o) continue;
    const [x, z] = polar(a, r);
    add(c, o, x, o.position.y, z);
    if (collide) block(c, x, z, collide);
  }
}
function flowerBed(colors: string[], r = 0.9) {
  const g = new THREE.Group();
  const soil = cyl(r, r + 0.1, 0.3, M('#4d7c0f'), 14);
  soil.position.y = 0.15;
  g.add(soil);
  for (let k = 0; k < 7; k++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), M(colors[k % colors.length]));
    f.position.set(Math.cos(k * 0.9) * r * 0.6, 0.38, Math.sin(k * 0.9) * r * 0.6);
    g.add(f);
  }
  return g;
}
function lampPost(color = '#1f2937', glow = '#fde68a') {
  const g = new THREE.Group();
  const p = cyl(0.05, 0.08, 2.4, M(color, { metalness: 0.5 }), 8);
  p.position.y = 1.2;
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), M('#fff', { emissive: glow, emissiveIntensity: 1.1 }));
  l.position.y = 2.5;
  g.add(p, l);
  return g;
}
function figure(mat: THREE.Material, h = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.28 * h, 0.9 * h, 10), mat);
  body.position.y = 0.45 * h;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * h, 10, 8), mat);
  head.position.y = 1.0 * h;
  g.add(body, head);
  return g;
}
function horseRider(mat: THREE.Material) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.0, 4, 10), mat);
  body.rotation.z = Math.PI / 2;
  body.position.y = 1.15;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 8), mat);
  neck.position.set(0.7, 1.55, 0);
  neck.rotation.z = -0.6;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), mat);
  head.position.set(0.98, 1.8, 0);
  g.add(body, neck, head);
  for (const [x, z] of [[-0.45, 0.18], [-0.45, -0.18], [0.45, 0.18], [0.45, -0.18]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 6), mat);
    leg.position.set(x, 0.45, z);
    g.add(leg);
  }
  const rider = figure(mat, 0.9);
  rider.position.set(-0.05, 1.35, 0);
  g.add(rider);
  return g;
}
function pagodaRoof(w: number, color: string) {
  const r = new THREE.Mesh(new THREE.ConeGeometry(w, w * 0.45, 4, 1), M(color));
  r.rotation.y = Math.PI / 4;
  r.scale.set(1, 1, 1);
  return r;
}
function letterBlock(ch: string, color: string) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d')!;
  c.fillStyle = color;
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#fff';
  c.font = 'bold 104px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  const side = M(color);
  const face = M('#ffffff', { map: t });
  return new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.1, 0.35, 2, 0.06), [side, side, side, side, face, face]);
}

// ---------- cada cidade ----------
type Def = { ground: Ground; build: (c: Ctx) => void };
const DEFS: Record<string, Def> = {
  // Paris: jardim à francesa, cascalho claro, Obelisco da Concórdia num lago redondo
  paris: {
    ground: { base: '#d9cba8', specks: ['#c8b893', '#e7dcc0', '#bfae88'], path: '#e9dfc6', pattern: 'radial' },
    build(c) {
      pond(c, 3.5, '#5b9bd5', '#e7e5e4');
      add(c, obelisk(5.5, '#d6b98c', '#facc15', 1.4));
      const hedge = M('#2f6b2f', { roughness: 0.95 });
      for (const a0 of GATES) for (const sg of [-1, 1]) {
        const a = a0 + sg * (Math.PI / 4 - 0.18) / 2 + sg * 0.12;
        const [x, z] = polar(a, 8.4);
        const h = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.6, 0.6, 2, 0.15), hedge);
        h.rotation.y = a + Math.PI / 2;
        add(c, h, x, 0.3, z);
        c.colliders.push({ pos: new THREE.Vector2(x, z), rot: a + Math.PI / 2, minX: -1.7, maxX: 1.7, minZ: -0.35, maxZ: 0.35 });
      }
      ring(c, 8, 5.2, () => { const t = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 12), hedge); t.position.y = 0.8; return t; }, Math.PI / 8, 0.4);
      ring(c, 12, 9.6, () => flowerBed(['#ef4444', '#f8fafc', '#2563eb'], 0.55), 0.26);
      ring(c, 8, 7.8, () => lampPost('#111827'), 0);
    },
  },
  // Londres: Trafalgar Square — Coluna de Nelson com leões, duas fontes e cabines vermelhas
  london: {
    ground: { base: '#b9b3a8', specks: ['#a8a29e', '#d6d3d1', '#9ca3af'], pattern: 'tiles' },
    build(c) {
      const stone = M('#d6d3d1');
      const ped = box(3, 1.8, 3, stone);
      add(c, ped, 0, 0.9, 0);
      add(c, cyl(0.45, 0.55, 9, M('#e7e5e4'), 16), 0, 6.3, 0);
      add(c, box(1.3, 0.5, 1.3, stone), 0, 11, 0);
      add(c, figure(M('#57534e'), 1.1), 0, 11.25, 0);
      const bronze = M('#3f3f46', { metalness: 0.6, roughness: 0.4 });
      for (const a of GATES) {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.2, 4, 10), bronze);
        b.rotation.x = Math.PI / 2;
        b.position.y = 0.55;
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), bronze);
        h.position.set(0, 0.95, 0.75);
        const base = box(1, 0.3, 2, stone);
        base.position.y = 0.15;
        g.add(base, b, h);
        g.rotation.y = a;
        const [x, z] = polar(a, 2.6);
        add(c, g, x, 0, z);
      }
      basin(c, 6.4, 0, 1.7);
      basin(c, -6.4, 0, 1.7);
      for (const [x, z] of [[2.5, 8.6], [-2.5, -8.6]] as const) {
        const booth = new THREE.Group();
        const bx = box(0.9, 2.2, 0.9, M('#dc2626'));
        bx.position.y = 1.1;
        const top = box(1, 0.2, 1, M('#b91c1c'));
        top.position.y = 2.3;
        booth.add(bx, top);
        add(c, booth, x, 0, z);
        block(c, x, z, 0.5);
      }
      ring(c, 8, 8.6, () => lampPost('#111827'), Math.PI / 8);
    },
  },
  // Tóquio: jardim japonês — cascalho rastelado, lago de carpas, toriis vermelhos e cerejeiras
  tokyo: {
    ground: { base: '#d9d6cf', specks: ['#cbc5bb', '#e7e5e4', '#7c9a52'], pattern: 'raked' },
    build(c) {
      pond(c, 3.5, '#2f7f8f', '#78716c');
      const kois: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.35, 4, 8), M(i % 2 ? '#f97316' : '#fafafa'));
        k.rotation.z = Math.PI / 2;
        add(c, k, 0, 0.1, 0);
        kois.push(k);
      }
      c.anim.push((t) => kois.forEach((k, i) => { const a = t * (0.3 + i * 0.05) + i; const r = 1.2 + (i % 3) * 0.6; k.position.set(Math.sin(a) * r, 0.1, Math.cos(a) * r); k.rotation.y = a + Math.PI / 2; }));
      const red = M('#dc2626');
      for (const a of GATES) {
        const g = new THREE.Group();
        for (const sx of [-1.25, 1.25]) { const p = cyl(0.13, 0.15, 3, red, 10); p.position.set(sx, 1.5, 0); g.add(p); }
        const beam = box(3.4, 0.22, 0.32, M('#1c1917'));
        beam.position.y = 3.1;
        const beam2 = box(3, 0.16, 0.24, red);
        beam2.position.y = 2.6;
        g.add(beam, beam2);
        g.rotation.y = a + Math.PI / 2;
        const [x, z] = polar(a, 8.6);
        add(c, g, x, 0, z);
        for (const sx of [-1.25, 1.25]) c.colliders.push({ pos: new THREE.Vector2(x + Math.cos(a) * sx, z - Math.sin(a) * sx), rot: 0, minX: -0.2, maxX: 0.2, minZ: -0.2, maxZ: 0.2 });
      }
      grove(c, treeOf('sakura'), c.lean ? 10 : 15, 5, 9.3, false);
      ring(c, 6, 4.4, () => { const g = new THREE.Group(); const b = cyl(0.2, 0.3, 0.7, M('#a8a29e'), 6); b.position.y = 0.35; const h = box(0.6, 0.35, 0.6, M('#d6d3d1', { emissive: '#fde68a', emissiveIntensity: 0.4 })); h.position.y = 0.88; const r = pagodaRoof(0.55, '#57534e'); r.position.y = 1.2; g.add(b, h, r); return g; }, 0.4, 0.3);
    },
  },
  // Xangai: Jardim Yuyuan — lago com pavilhão vermelho de telhado verde, salgueiros e lanternas
  shanghai: {
    ground: { base: '#b9a58a', specks: ['#a8916f', '#cbb79b', '#8b7355'], path: '#d6c7a8', pattern: 'loop' },
    build(c) {
      pond(c, 3.6, '#3f8f7a', '#78716c');
      add(c, cyl(1.3, 1.4, 0.3, M('#a8a29e'), 24), 0, 0.15, 0);
      const red = M('#b91c1c');
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(c, cyl(0.07, 0.07, 1.6, red, 8), Math.sin(a) * 0.9, 1.1, Math.cos(a) * 0.9); }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.9, 6), M('#166534'));
      add(c, roof, 0, 2.3, 0);
      const roof2 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 6), M('#15803d'));
      add(c, roof2, 0, 2.9, 0);
      add(c, new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#facc15', { metalness: 0.7 })), 0, 3.3, 0);
      // salgueiros
      grove(c, (s) => { const g = new THREE.Group(); const t = cyl(0.12 * s, 0.18 * s, 1.8 * s, M('#57534e'), 8); t.position.y = 0.9 * s; const l = new THREE.Mesh(new THREE.ConeGeometry(1.2 * s, 2.6 * s, 10, 1, true), M('#65a30d', { side: THREE.DoubleSide, roughness: 0.9 })); l.position.y = 2.2 * s; l.rotation.x = Math.PI; const top = new THREE.Mesh(new THREE.SphereGeometry(0.75 * s, 10, 8), M('#4d7c0f')); top.position.y = 3.3 * s; g.add(t, l, top); return g; }, c.lean ? 8 : 12);
      const lantern = M('#ef4444', { emissive: '#dc2626', emissiveIntensity: 0.7 });
      ring(c, 8, 7.8, () => { const g = lampPost('#7f1d1d', '#fca5a5'); const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lantern); l.scale.y = 1.25; l.position.y = 2.1; g.add(l); return g; }, Math.PI / 8);
    },
  },
  // Buenos Aires: o Obelisco branco no meio, jacarandás roxos e canteiros azul e branco
  buenosaires: {
    ground: { base: '#cfcac0', specks: ['#bdb6aa', '#e2ddd3'], pattern: 'tiles', path: '#e7e2d8' },
    build(c) {
      add(c, cyl(3.4, 3.6, 0.3, M('#a8a29e'), 40), 0, 0.15, 0);
      add(c, obelisk(11, '#f8fafc', '#e2e8f0', 2.2));
      grove(c, colored([['#a78bfa', '#8b5cf6', '#c4b5fd']]), c.lean ? 9 : 14);
      ring(c, 10, 5.4, () => flowerBed(['#7dd3fc', '#ffffff', '#38bdf8'], 0.6), 0.3);
      ring(c, 8, 8.8, () => lampPost('#111827'), Math.PI / 8);
    },
  },
  // Cairo: areia, mini pirâmide com ponta dourada, lago de lótus, palmeiras e colunas
  cairo: {
    ground: { base: '#e3c48a', specks: ['#d4af6a', '#f0d9a8', '#c99a52'], path: '#f2dfb4', pattern: 'cross' },
    build(c) {
      pond(c, 3.6, '#1e88a8', '#c99a52');
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.6, 4), M('#d6a85c', { flatShading: true }));
      pyr.rotation.y = Math.PI / 4;
      add(c, pyr, 0, 1.4, 0);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.42, 4), M('#facc15', { metalness: 0.8, roughness: 0.25 }));
      cap.rotation.y = Math.PI / 4;
      add(c, cap, 0, 2.55, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const lp = new THREE.Mesh(new THREE.CircleGeometry(0.35, 10), M('#4d7c0f')); lp.rotation.x = -Math.PI / 2; add(c, lp, Math.sin(a) * 2.9, 0.09, Math.cos(a) * 2.9); add(c, new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#f9a8d4')), Math.sin(a) * 2.9, 0.18, Math.cos(a) * 2.9); }
      grove(c, treeOf('palm'), c.lean ? 8 : 12);
      ring(c, 4, 8.5, () => { const g = new THREE.Group(); const s = cyl(0.35, 0.4, 3.2, M('#e7c58f'), 12); s.position.y = 1.6; const t = cyl(0.6, 0.35, 0.5, M('#c2410c'), 12); t.position.y = 3.4; g.add(s, t); return g; }, 0, 0.45);
    },
  },
  // São Paulo: Ibirapuera — gramado, lago com fonte colorida, ipês amarelos e roxos e palmeiras
  saopaulo: {
    ground: { base: '#5fa046', specks: ['#4d8a38', '#74b35a', '#3f7a2f'], path: '#d9d2c3', pattern: 'loop', rim: '#cbbf9f' },
    build(c) {
      pond(c, 3.6, '#2a7ab8', '#9ca3af');
      const jets: THREE.Mesh[] = [];
      ['#f472b6', '#facc15', '#38bdf8', '#a78bfa', '#4ade80'].forEach((col, i) => { const a = (i / 5) * Math.PI * 2; const j = cyl(0.05, 0.12, 2, M(col, { transparent: true, opacity: 0.75, emissive: col, emissiveIntensity: 0.8 }), 8); add(c, j, Math.sin(a) * 1.2, 1, Math.cos(a) * 1.2); jets.push(j); });
      c.anim.push((t) => jets.forEach((j, i) => (j.scale.y = 0.7 + Math.abs(Math.sin(t * 2 + i)) * 0.6)));
      grove(c, (s, i) => (i % 3 === 2 ? makeTree(s, 'palm') : blobTree(s, i % 3 ? ['#facc15', '#eab308', '#fde047'] : ['#d946ef', '#c026d3', '#f0abfc'])), c.lean ? 10 : 15);
      ring(c, 8, 7.75, () => lampPost('#334155'), Math.PI / 8);
    },
  },
  // Santiago: Plaza de Armas — chafariz, estátua equestre e palmeiras altas
  santiago: {
    ground: { base: '#c9b99c', specks: ['#b8a582', '#d9cbb1'], path: '#e2d6bf', pattern: 'radial' },
    build(c) {
      basin(c, 0, 0, 3.4, '#e7e5e4', '#5fa8d3', false);
      add(c, box(1.6, 1.4, 2.4, M('#d6d3d1')), 0, 1.25, 0);
      const h = horseRider(M('#44403c', { metalness: 0.6, roughness: 0.4 }));
      add(c, h, 0, 1.95, 0);
      grove(c, (s) => makeTree(s * 1.25, 'palm'), c.lean ? 9 : 14);
      ring(c, 10, 5.3, () => flowerBed(['#f87171', '#fbbf24', '#ffffff'], 0.55), 0.3);
      ring(c, 8, 8.7, () => lampPost('#1f2937'), Math.PI / 8);
    },
  },
  // Frankfurt: Römerberg — paralelepípedo, Fonte da Justiça e barraquinhas de madeira
  frankfurt: {
    ground: { base: '#8f8577', specks: ['#a39885', '#7d7366', '#b3a894', '#968b7b'], pattern: 'cobble' },
    build(c) {
      basin(c, 0, 0, 3.0, '#b45309', '#60a5fa', false);
      add(c, cyl(0.35, 0.45, 3.2, M('#d97706'), 12), 0, 2.1, 0);
      add(c, figure(M('#facc15', { metalness: 0.8, roughness: 0.3 }), 1.1), 0, 3.7, 0);
      const wood = M('#7c2d12');
      ring(c, 6, 7.4, (a) => {
        const g = new THREE.Group();
        const base = box(1.8, 1.1, 1.2, M('#fef3c7'));
        base.position.y = 0.55;
        for (const x of [-0.85, 0.85]) { const b = box(0.1, 1.1, 1.22, wood); b.position.set(x, 0.55, 0); g.add(b); }
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.2, 0.9, 4), M('#991b1b'));
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.15, 1, 0.8);
        roof.position.y = 1.55;
        const awn = box(1.9, 0.08, 0.5, M('#16a34a'));
        awn.position.set(0, 1.05, 0.75);
        g.add(base, roof, awn);
        g.rotation.y = a + Math.PI;
        return g;
      }, Math.PI / 6, 0.95);
      ring(c, 8, 9.2, () => lampPost('#111827'), 0);
    },
  },
  // Toronto: Nathan Phillips Square — espelho d'água, arcos brancos e o letreiro colorido TORONTO
  toronto: {
    ground: { base: '#c7c9cc', specks: ['#b4b7bb', '#dadcdf'], pattern: 'tiles' },
    build(c) {
      const pool = box(5, 0.1, 5, M('#4f97c9', { roughness: 0.1, emissive: '#1e6fa8', emissiveIntensity: 0.2 }));
      add(c, pool, 0, 0.05, 0);
      const white = M('#f8fafc');
      for (const x of [-1.6, 0, 1.6]) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 10, 24, Math.PI), white);
        add(c, arch, x, 0.1, 0);
      }
      const word = 'TORONTO';
      const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#0ea5e9', '#6366f1', '#d946ef'];
      const a0 = Math.atan2(17, 29); // virado para a câmera
      const [cx, cz] = polar(a0, 6.4);
      const tx = Math.cos(a0), tz = -Math.sin(a0);
      word.split('').forEach((ch, i) => {
        const off = (i - 3) * 0.98;
        const l = letterBlock(ch, cols[i]);
        l.rotation.y = a0;
        add(c, l, cx + tx * off, 0.55, cz + tz * off);
      });
      c.colliders.push({ pos: new THREE.Vector2(cx, cz), rot: a0, minX: -3.6, maxX: 3.6, minZ: -0.3, maxZ: 0.3 });
      grove(c, treeOf('pine'), c.lean ? 6 : 9, 7.6, 9.3, false);
      ring(c, 8, 8.4, () => lampPost('#334155'), Math.PI / 8);
    },
  },
  // Sydney: baía com a mini Ópera (velas brancas), areia, palmeiras e guarda-sóis
  sydney: {
    ground: { base: '#ead9a8', specks: ['#dcc78f', '#f3e6c0'], path: '#cfd8dc', pattern: 'radial' },
    build(c) {
      pond(c, 3.6, '#1f7ab8', '#e7e5e4');
      add(c, box(2.8, 0.4, 1.6, M('#e7e5e4')), 0, 0.2, 0);
      const shell = M('#ffffff', { roughness: 0.35, side: THREE.DoubleSide });
      [[-0.9, 1.3, 0.5], [0, 1.6, 0.6], [0.85, 1.2, 0.45]].forEach(([x, h, w]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI, 0, Math.PI / 2), shell);
        s.scale.set(w, h, 0.9);
        s.rotation.y = -Math.PI / 2;
        add(c, s, x, 0.4, 0);
      });
      grove(c, treeOf('palm'), c.lean ? 7 : 10);
      const um = ['#ef4444', '#facc15', '#22c55e', '#0ea5e9'];
      ring(c, 6, 5.0, (_, i) => { const g = new THREE.Group(); const p = cyl(0.03, 0.03, 1.8, M('#e7e5e4'), 6); p.position.y = 0.9; const top = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 12), M(um[i % 4])); top.position.y = 1.85; g.add(p, top); return g; }, 0.5, 0.2);
    },
  },
  // Mumbai: jardim mogol — arenito vermelho, canais de água em cruz, chhatri (cúpula) e calêndulas
  mumbai: {
    ground: { base: '#c46d4f', specks: ['#b55d40', '#d9876a', '#a8533a'], path: '#60a5fa', pattern: 'cross' },
    build(c) {
      const oct = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.4, 8), M('#e7d6c2'));
      add(c, oct, 0, 0.2, 0);
      const w = new THREE.Mesh(new THREE.CircleGeometry(3.1, 8), M('#3b9bd6', { roughness: 0.1, emissive: '#3b9bd6', emissiveIntensity: 0.2 }));
      w.rotation.x = -Math.PI / 2;
      add(c, w, 0, 0.41, 0);
      const marble = M('#f5f0e8');
      add(c, cyl(1.4, 1.5, 0.4, marble, 8), 0, 0.6, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(c, cyl(0.08, 0.08, 1.6, marble, 8), Math.sin(a) * 1.1, 1.6, Math.cos(a) * 1.1); }
      add(c, cyl(1.35, 1.35, 0.2, marble, 8), 0, 2.5, 0);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), marble);
      add(c, dome, 0, 2.6, 0);
      add(c, new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 8), M('#facc15', { metalness: 0.8 })), 0, 3.9, 0);
      ring(c, 12, 5.6, () => flowerBed(['#f97316', '#fb923c', '#facc15'], 0.55), 0.26);
      grove(c, treeOf('palm'), c.lean ? 6 : 9, 7.6, 9.3, false);
    },
  },
  // Joanesburgo: savana, jacarandás roxos e escultura de ouro (cidade do ouro)
  joburg: {
    ground: { base: '#b8a35c', specks: ['#a8924a', '#c9b56d', '#8f7d3a'], path: '#d9c79a', pattern: 'radial' },
    build(c) {
      basin(c, 0, 0, 3.3, '#a8a29e', '#5fa8d3', false);
      const gold = M('#facc15', { metalness: 0.85, roughness: 0.25, flatShading: true });
      const nug = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), gold);
      nug.scale.set(1.3, 0.9, 1);
      add(c, nug, 0, 1.6, 0);
      c.anim.push((t) => (nug.rotation.y = t * 0.3));
      grove(c, colored([['#a78bfa', '#8b5cf6', '#c4b5fd']]), c.lean ? 9 : 13);
      ring(c, 10, 5.3, () => flowerBed(['#f472b6', '#fb7185', '#fda4af'], 0.55), 0.3);
    },
  },
  // Lagos: palmeiras, fonte com tambores falantes e barraquinhas de mercado coloridas
  lagos: {
    ground: { base: '#6aa84f', specks: ['#5b9443', '#7fbf63'], path: '#d8c9a8', pattern: 'loop' },
    build(c) {
      basin(c, 0, 0, 3.3, '#e7e5e4', '#4fa3d1', false);
      for (const [x, z, h] of [[-0.6, 0, 1.4], [0.6, 0.2, 1.1], [0, -0.6, 0.9]] as const) {
        const d = new THREE.Group();
        const top = cyl(0.42, 0.28, h * 0.5, M('#92400e'), 14);
        top.position.y = h * 0.75;
        const bot = cyl(0.28, 0.42, h * 0.5, M('#b45309'), 14);
        bot.position.y = h * 0.25;
        const band = cyl(0.3, 0.3, 0.08, M('#16a34a'), 14);
        band.position.y = h * 0.5;
        d.add(top, bot, band);
        add(c, d, x, 0.55, z);
      }
      grove(c, treeOf('palm'), c.lean ? 7 : 10);
      const cols = ['#16a34a', '#facc15', '#ef4444', '#0ea5e9'];
      ring(c, 6, 5.2, (a, i) => { const g = new THREE.Group(); const t = box(1.1, 0.8, 0.8, M('#a16207')); t.position.y = 0.4; const p = cyl(0.03, 0.03, 1.8, M('#57534e'), 6); p.position.y = 0.9; const u = new THREE.Mesh(new THREE.ConeGeometry(1, 0.45, 10), M(cols[i % 4])); u.position.y = 1.9; g.add(t, p, u); g.rotation.y = a; return g; }, 0.5, 0.6);
    },
  },
  // Suva: lagoa, canoa com flutuador, palmeiras, hibiscos e uma cabana bure
  suva: {
    ground: { base: '#efe0b0', specks: ['#e2cf96', '#f7ecc9'], path: '#7fbf63', pattern: 'none' },
    build(c) {
      pond(c, 3.6, '#22a6b3', '#efe0b0');
      const canoe = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.6, 4, 10), M('#92400e'));
      hull.rotation.z = Math.PI / 2;
      const outr = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 1.0, 4, 8), M('#78350f'));
      outr.rotation.z = Math.PI / 2;
      outr.position.z = 0.8;
      const bar = box(0.06, 0.06, 0.85, M('#78350f'));
      bar.position.set(0, 0.12, 0.4);
      canoe.add(hull, outr, bar);
      add(c, canoe, 0, 0.12, 0);
      c.anim.push((t) => { const a = t * 0.15; canoe.position.set(Math.sin(a) * 2, 0.12 + Math.sin(t * 2) * 0.03, Math.cos(a) * 2); canoe.rotation.y = a; });
      grove(c, treeOf('palm'), c.lean ? 9 : 13, 4.8, 9.3, false);
      const [hx, hz] = polar(Math.PI * 1.5 + 0.4, 7.4);
      const hut = new THREE.Group();
      const walls = cyl(1, 1, 1.2, M('#d6b77a'), 12);
      walls.position.y = 0.6;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.4, 12), M('#a16207', { roughness: 1 }));
      roof.position.y = 1.85;
      hut.add(walls, roof);
      add(c, hut, hx, 0, hz);
      block(c, hx, hz, 1.1);
      ring(c, 8, 4.6, () => flowerBed(['#ef4444', '#f472b6', '#facc15'], 0.4), 0.2);
    },
  },
  // Wellington: gramado, pōhutukawa de flores vermelhas, samambaias prateadas e esculturas de vento
  wellington: {
    ground: { base: '#5f9b4e', specks: ['#4f8a40', '#73ad60'], path: '#cbd5e1', pattern: 'loop' },
    build(c) {
      pond(c, 3.5, '#3b82c4', '#94a3b8');
      const wands: THREE.Mesh[] = [];
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const w = cyl(0.04, 0.07, 5, M('#e2e8f0', { metalness: 0.7, roughness: 0.3 }), 8); w.geometry.translate(0, 2.5, 0); add(c, w, Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M('#f97316', { emissive: '#f97316', emissiveIntensity: 0.8 })); tip.position.y = 5; w.add(tip); wands.push(w); }
      c.anim.push((t) => wands.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.3 + i) * 0.12; w.rotation.x = Math.cos(t * 1.1 + i * 2) * 0.1; }));
      grove(c, (s, i) => (i % 3 === 0 ? makeTree(s, 'pine') : blobTree(s, ['#166534', '#dc2626', '#15803d', '#ef4444'])), c.lean ? 9 : 13);
      ring(c, 8, 5.3, () => { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.3, 4), M(k % 2 ? '#cbd5e1' : '#4d7c0f')); f.position.y = 0.55; f.rotation.z = (k - 2) * 0.45; g.add(f); } return g; }, 0.4);
    },
  },
};

/** Monta a praça da cidade; devolve a textura do chão (para o disco central) e os colisores. */
export function buildCitySquare(id: string, scene: THREE.Scene, animators: Anim[], lean: boolean): { lawn: THREE.Texture; colliders: Collider[] } | null {
  const def = DEFS[id];
  if (!def) return null;
  // mulberry32: bem espalhado desde o primeiro número
  let s = [...id].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 2654435761) >>> 0, 1779033703);
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ctx: Ctx = { scene, colliders: [], anim: [], rnd, lean };
  const lawn = groundTex(def.ground, rnd);
  def.build(ctx);
  animators.push((t, dt) => ctx.anim.forEach((f) => f(t, dt)));
  return { lawn, colliders: ctx.colliders };
}
