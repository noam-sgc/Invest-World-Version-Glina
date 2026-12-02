import { LEAN } from '../edition';
import * as THREE from 'three';
import { PLACE_MAP } from '../data/lessons';
import type { PlaceId } from '../types';
import { cylM, facade, glass, holoSign, makeLabel, makeLamp, mat, metal, neon, rbox, sph } from './builders';

/** Rua do Escape Room de Wall Street: quatro prédios bem diferentes, um para cada fase. */
export const ESCAPE_F0 = 99;
export const ESCAPE_F1 = 138;

/** Onde o portal leva: início da Rua Wall Street (preenchido ao montar a rua). */
export const ESCAPE_SPOTS = { entry: { x: 0, z: 0, rot: 0 }, locked: true };
export function setEscapeLocked(v: boolean) { ESCAPE_SPOTS.locked = v; }

type G = THREE.Group;
const put = <T extends THREE.Object3D>(g: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };

/** Portal brilhante (aberto) ou selado com correntes (bloqueado). */
export function makePortal(color: string, locked: boolean, animators: ((t: number, dt: number) => void)[]): THREE.Group {
  const g = new THREE.Group();
  const c = locked ? '#64748b' : color;
  put(g, rbox(5.2, 0.5, 2.4, mat('#334155'), 0.15), 0, 0.25, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.22, 12, 40), neon(c, locked ? 0.3 : 1.6));
  put(g, ring, 0, 2.7, 0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.95, 36), new THREE.MeshBasicMaterial({ color: locked ? '#1e293b' : c, transparent: true, opacity: locked ? 0.85 : 0.5, side: THREE.DoubleSide }));
  put(g, disc, 0, 2.7, 0);
  if (locked) {
    for (const a of [0.6, -0.6]) { const ch = rbox(4.6, 0.18, 0.18, mat('#facc15'), 0.05); put(g, ch, 0, 2.7, 0.05).rotation.z = a; }
    put(g, rbox(0.9, 0.8, 0.3, mat('#facc15'), 0.1), 0, 2.7, 0.2);
  } else {
    const orbs: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) { const o = sph(0.18, neon('#ffffff', 1.5)); put(g, o, 0, 2.7, 0.05); orbs.push(o); }
    animators.push((t) => {
      ring.rotation.z = t * 0.8;
      disc.scale.setScalar(1 + Math.sin(t * 3) * 0.04);
      orbs.forEach((o, i) => { const a = t * 1.6 + (i / orbs.length) * Math.PI * 2; o.position.set(Math.cos(a) * 1.7, 2.7 + Math.sin(a) * 1.7, 0.05); });
    });
  }
  return g;
}

/** Fase 1: caverna-monstro roxa de boca aberta (a porta). */
function monsterHouse(animators: ((t: number, dt: number) => void)[]): G {
  const g = new THREE.Group();
  const body = sph(5.4, mat('#7c3aed'), 28);
  body.scale.set(1, 0.95, 1);
  put(g, body, 0, 3.6, -4.6);
  for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3, 14), mat('#fde047'));
    put(g, horn, sx * 3.2, 9.3, -4.4).rotation.z = -sx * 0.45;
    const eye = sph(1.2, mat('#ffffff'));
    put(g, eye, sx * 2.1, 6.9, -0.7);
    put(g, sph(0.55, mat('#111827')), sx * 2.1, 6.9, 0.35);
  }
  // boca = entrada
  put(g, rbox(3.8, 3.6, 1.2, mat('#1f0a3a'), 0.5), 0, 1.9, -0.55);
  for (let i = -2; i <= 2; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.9, 6), mat('#ffffff'));
    tooth.rotation.x = Math.PI;
    put(g, tooth, i * 0.75, 3.55, 0.1);
  }
  const coins: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 20), neon('#facc15', 1.4));
    c.rotation.x = Math.PI / 2;
    put(g, c, Math.cos((i / 6) * Math.PI * 2) * 3.8, 11 + Math.sin(i) * 0.3, -4.6 + Math.sin((i / 6) * Math.PI * 2) * 3.8);
    coins.push(c);
  }
  animators.push((t) => coins.forEach((c, i) => { c.rotation.z = t * 2 + i; c.position.y = 11 + Math.sin(t * 2 + i) * 0.4; }));
  return g;
}

/** Fase 2: torre de papéis empilhados (formulários), com espiral e portão dourado. */
function taxTower(animators: ((t: number, dt: number) => void)[]): G {
  const g = new THREE.Group();
  const cols = ['#ffffff', '#fecaca', '#bfdbfe', '#bbf7d0', '#fde68a'];
  for (let i = 0; i < 9; i++) {
    const w = 8.4 - i * 0.5;
    const sl = rbox(w, 1.15, 7 - i * 0.35, facade(cols[i % cols.length]), 0.12);
    put(g, sl, Math.sin(i * 1.7) * 0.5, 0.6 + i * 1.15, -4.2).rotation.y = Math.sin(i * 2.3) * 0.09;
    put(g, rbox(w * 0.7, 0.08, 0.1, mat('#94a3b8'), 0.02), Math.sin(i * 1.7) * 0.5, 0.9 + i * 1.15, -0.6);
  }
  // porta: portão dourado de labirinto
  put(g, rbox(3, 3.4, 0.5, neon('#f59e0b', 0.9), 0.15), 0, 1.7, -0.25);
  put(g, rbox(0.25, 3.4, 0.55, mat('#78350f')), -1.0, 1.7, -0.22);
  put(g, rbox(0.25, 3.4, 0.55, mat('#78350f')), 1.0, 1.7, -0.22);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.14, 8, 28), neon('#22c55e', 1.4));
  put(g, ring, 0, 12.6, -4.2);
  animators.push((t) => { ring.rotation.y = t * 1.6; });
  return g;
}

/** Fase 3: arranha-céu de vidro inclinado, com gráfico vermelho despencando e meteoros. */
function crashTower(animators: ((t: number, dt: number) => void)[]): G {
  const g = new THREE.Group();
  const tw = new THREE.Group();
  put(g, tw, 0, 0, -4.2);
  put(tw, rbox(7.2, 17, 6.6, glass('#7cc8ff'), 0.4), 0, 8.5, 0);
  tw.rotation.z = 0.07;
  // zigue-zague de gráfico em queda na fachada
  const pts = [[-3, 12], [-1.8, 14], [-0.8, 11], [0.4, 12.5], [1.4, 7.5], [2.6, 5]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const seg = rbox(len, 0.34, 0.3, neon(i < 4 ? '#22c55e' : '#ef4444', 1.6), 0.05);
    put(g, seg, (x0 + x1) / 2, (y0 + y1) / 2, -0.8).rotation.z = Math.atan2(y1 - y0, x1 - x0);
  }
  // rachaduras
  for (let i = 0; i < 4; i++) put(g, rbox(0.1, 2 + i * 0.5, 0.1, mat('#0f172a')), -2.6 + i * 1.8, 3 + (i % 2) * 2, -0.9).rotation.z = 0.5 - i * 0.3;
  // porta
  put(g, rbox(2.6, 3.2, 0.5, metal('#334155'), 0.1), 0, 1.6, -0.9);
  put(g, rbox(2.2, 2.8, 0.2, neon('#ef4444', 0.8), 0.1), 0, 1.6, -0.62);
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(1.1), neon('#67e8f9', 1.6));
  put(g, diamond, 0, 19.2, -4.2);
  const meteors: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) { const m = sph(0.4, neon('#fb923c', 1.6), 10); put(g, m, 0, 0, 0); meteors.push(m); }
  animators.push((t) => {
    diamond.rotation.y = t * 1.8;
    meteors.forEach((m, i) => { const k = (t * 0.45 + i * 0.27) % 1; m.position.set(-6 + i * 3.2 + k * 3, 24 - k * 24, -3 + (i % 2) * 2); });
  });
  return g;
}

/** Fase 4: fliperama neon com um Pac-Man gigante e fantasmas na fachada. */
function arcade(animators: ((t: number, dt: number) => void)[]): G {
  const g = new THREE.Group();
  put(g, rbox(9, 8, 7.6, mat('#1e1b4b'), 0.3), 0, 4, -4);
  put(g, rbox(9.4, 0.5, 8, neon('#2563eb', 1.1), 0.1), 0, 8.2, -4);
  put(g, rbox(7, 3.2, 0.3, mat('#0b1033'), 0.1), 0, 5.6, -0.15);
  const pac = new THREE.Group();
  put(pac, sph(1.5, neon('#fde047', 1.1), 24), 0, 0, 0);
  const mouth = rbox(1.7, 0.7, 1.7, mat('#0b1033'), 0.05);
  put(pac, mouth, 1.0, 0, 0);
  put(g, pac, 0, 11, -4);
  const gcols = ['#ef4444', '#ec4899', '#f97316', '#22d3ee'];
  gcols.forEach((c, i) => {
    const gh = new THREE.Group();
    put(gh, sph(0.55, neon(c, 1.1), 14), 0, 0.35, 0);
    put(gh, cylM(0.55, 0.55, 0.6, neon(c, 1.1), 14), 0, 0, 0);
    put(gh, sph(0.14, mat('#fff'), 8), -0.2, 0.45, 0.45);
    put(gh, sph(0.14, mat('#fff'), 8), 0.2, 0.45, 0.45);
    put(g, gh, -2.7 + i * 1.8, 5.6, -0.05);
  });
  for (let i = 0; i < 7; i++) put(g, sph(0.16, neon('#facc15', 1.2), 8), -3.6 + i * 1.2, 3.5, -0.1);
  // porta
  put(g, rbox(2.6, 3.2, 0.4, neon('#a855f7', 1), 0.12), 0, 1.6, -0.1);
  animators.push((t) => { pac.position.x = Math.sin(t * 1.2) * 2.6; pac.rotation.y = Math.cos(t * 1.2) > 0 ? 0 : Math.PI; mouth.scale.y = 0.4 + Math.abs(Math.sin(t * 9)) * 1.2; });
  return g;
}

interface Ctx {
  scene: THREE.Scene;
  P: (f: number, l: number) => THREE.Vector2;
  face: (dx: number, dz: number) => number;
  u: [number, number];
  p: [number, number];
  res: { doors: { id: PlaceId; x: number; z: number; dx: number; dz: number }[]; colliders: { pos: THREE.Vector2; rot: number; minX: number; maxX: number; minZ: number; maxZ: number }[]; clickables: THREE.Object3D[]; animators: ((t: number, dt: number) => void)[]; labels: [string, THREE.Sprite][] };
  groundPlane: (f0: number, f1: number, l0: number, l1: number, m: THREE.Material, y: number) => THREE.Mesh;
  asphalt: THREE.Material;
  sidewalk: THREE.Material;
}

export function buildEscapeStreet(c: Ctx) {
  const { scene, P, face, res } = c;
  c.groundPlane(ESCAPE_F0, ESCAPE_F1, -4.8, 4.8, c.sidewalk, 0.026);
  c.groundPlane(ESCAPE_F0, ESCAPE_F1, -2.8, 2.8, c.asphalt, 0.031);
  for (let f = ESCAPE_F0 + 2; f < ESCAPE_F1; f += 3) c.groundPlane(f, f + 1.4, -0.12, 0.12, new THREE.MeshBasicMaterial({ color: '#a78bfa' }), 0.035);
  // ponto de chegada do portal, portal de volta e barreira (enquanto a Parte 1 não termina)
  const entryP = P(ESCAPE_F0 + 9, 0);
  ESCAPE_SPOTS.entry = { x: entryP.x, z: entryP.y, rot: face(c.u[0], c.u[1]) };
  {
    const bp = P(ESCAPE_F0 + 9, -3.4);
    const pg = makePortal('#22d3ee', false, res.animators);
    pg.position.set(bp.x, 0, bp.y);
    pg.rotation.y = face(c.p[0], c.p[1]);
    pg.scale.setScalar(0.8);
    scene.add(pg);
    res.doors.push({ id: 'portal1', x: bp.x + c.p[0] * 1.2, z: bp.y + c.p[1] * 1.2, dx: c.p[0], dz: c.p[1] });
    const lb = makeLabel(PLACE_MAP.portal1.name, { bg: '#ffffff', border: '#22d3ee', size: 0.8, sub: PLACE_MAP.portal1.subtitle });
    lb.position.set(bp.x, 7, bp.y);
    scene.add(lb);
    res.labels.push(['portal1', lb]);
  }
  if (ESCAPE_SPOTS.locked) {
    const q = P(ESCAPE_F0 + 4, 0);
    const bar = new THREE.Group();
    for (let i = -6; i <= 6; i++) put(bar, rbox(0.9, 0.35, 0.18, mat(i % 2 ? '#ef4444' : '#f8fafc'), 0.04), i * 1.0, 1.1, 0);
    for (const sx of [-7, 7]) put(bar, cylM(0.12, 0.12, 2.4, metal(), 8), sx, 1.2, 0);
    const sg2 = holoSign('🔒 FECHADO · conclua a Parte 1', '#7f1d1d', 5.6, 0.8);
    sg2.position.set(0, 3.6, 0);
    bar.add(sg2);
    bar.position.set(q.x, 0, q.y);
    bar.rotation.y = face(c.u[0], c.u[1]);
    scene.add(bar);
    res.colliders.push({ pos: q.clone(), rot: face(c.u[0], c.u[1]), minX: -14, maxX: 14, minZ: -0.5, maxZ: 0.5 });
  }
  // placa de entrada
  const sg = holoSign('RUA WALL STREET · ESCAPE ROOM', '#4c1d95', 6.5, 0.9);
  const sp = P(ESCAPE_F0 + 2, 0);
  sg.position.set(sp.x, 6.2, sp.y);
  sg.rotation.y = face(-c.u[0], -c.u[1]);
  scene.add(sg);
  for (const l of [-4.6, 4.6]) { const q = P(ESCAPE_F0 + 2, l); const pole = cylM(0.08, 0.08, 6, metal(), 8); pole.position.set(q.x, 3, q.y); scene.add(pole); }
  for (let f = ESCAPE_F0 + 8; f < ESCAPE_F1; f += 12) for (const l of [-4.2, 4.2]) { const lamp = makeLamp(); const q = P(f, l); lamp.position.set(q.x, 0, q.y); scene.add(lamp); }
  // praça final com moeda gigante
  const end = P(ESCAPE_F1 - 1, 0);
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 32), neon('#facc15', 1.2));
  coin.rotation.x = Math.PI / 2;
  coin.position.set(end.x, 3.4, end.y);
  scene.add(coin);
  res.animators.push((t) => { coin.rotation.z = t * 1.4; });
  res.colliders.push({ pos: end.clone(), rot: 0, minX: -1, maxX: 1, minZ: -1, maxZ: 1 });

  const specs: { id: PlaceId; f: number; side: 1 | -1; make: typeof monsterHouse; sub: string }[] = [
    { id: 'escape1', f: 117, side: -1, make: monsterHouse, sub: 'Fase 1 · dólar comercial, IOF e spread' },
    { id: 'escape2', f: 117, side: 1, make: taxTower, sub: 'Fase 2 · declaração anual e dividendos' },
    { id: 'escape3', f: 129, side: -1, make: crashTower, sub: 'Fase 3 · Mãos de Diamante' },
    { id: 'escape4', f: 129, side: 1, make: arcade, sub: 'Fase 4 · gemas, perguntas e fantasmas-imposto' },
  ];
  for (const s of specs.filter((x) => !(LEAN && x.id === 'escape2'))) {
    const q = P(s.f, s.side * 4.9);
    // frente do prédio olhando para o meio da rua
    const fdx = -c.p[0] * s.side;
    const fdz = -c.p[1] * s.side;
    const grp = s.make(res.animators);
    grp.position.set(q.x, 0, q.y);
    grp.rotation.y = face(fdx, fdz);
    { const pl = holoSign(PLACE_MAP[s.id].name, PLACE_MAP[s.id].color, 7.6, 1.2); pl.position.set(0, 3.6, 0.4); pl.renderOrder = 5; grp.add(pl); }
    grp.traverse((o) => (o.userData.env = s.id));
    scene.add(grp);
    res.clickables.push(grp);
    res.colliders.push({ pos: new THREE.Vector2(q.x, q.y), rot: grp.rotation.y, minX: -4.8, maxX: 4.8, minZ: -8, maxZ: -0.15 });
    res.doors.push({ id: s.id, x: q.x + fdx * 1.5, z: q.y + fdz * 1.5, dx: fdx, dz: fdz });
    const def = PLACE_MAP[s.id];
    const lb = makeLabel(def.name, { bg: '#ffffff', border: def.color, size: 0.85, sub: s.sub });
    lb.position.set(q.x + fdx * 2.2, 8.6, q.y + fdz * 2.2);
    scene.add(lb);
    res.labels.push([s.id, lb]);
  }
}
