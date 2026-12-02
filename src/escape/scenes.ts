import * as THREE from 'three';
import type { StageCtx, StageHandle } from './Stage3D';

const lam = (color: string | number, emissive?: string | number, ei = 0.6) => new THREE.MeshLambertMaterial({ color, ...(emissive !== undefined ? { emissive, emissiveIntensity: ei } : {}) });
const add = <T extends THREE.Object3D>(p: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); p.add(o); return o; };
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const ball = (r: number, m: THREE.Material, seg = 20) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m);
const lights = (scene: THREE.Scene, sky = 0xffffff, ground = 0x445566, k = 1) => {
  scene.add(new THREE.HemisphereLight(sky, ground, 0.9 * k));
  const d = new THREE.DirectionalLight(0xffffff, 0.9 * k);
  d.position.set(6, 12, 8);
  scene.add(d);
};
function eyes(parent: THREE.Object3D, y: number, z: number, gap: number, r = 0.18) {
  for (const sx of [-1, 1]) {
    add(parent, ball(r, lam('#ffffff')), sx * gap, y, z);
    add(parent, ball(r * 0.5, lam('#111827')), sx * gap, y, z + r * 0.7);
  }
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- Fase 1: Monstro do Câmbio
export interface MonsterApi { feed: (good: boolean) => void; setHunger: (v: number) => void }
export function buildMonster({ scene, camera }: StageCtx): StageHandle<MonsterApi> {
  scene.background = new THREE.Color('#1e1b4b');
  scene.fog = new THREE.Fog('#1e1b4b', 14, 38);
  lights(scene, 0xc4b5fd, 0x1e1b4b);
  camera.position.set(0, 3.4, 11);
  camera.lookAt(0, 2.4, 0);
  add(scene, box(60, 0.5, 40, lam('#312e81')), 0, -0.25, 0);
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.6 + (i % 3) * 0.4, 2 + (i % 4), 6), lam(i % 2 ? '#4c1d95' : '#5b21b6'));
    add(scene, c, -16 + i * 2.4, 1 + (i % 4) / 2, -8 - (i % 3) * 2);
  }
  const monster = new THREE.Group();
  scene.add(monster);
  add(monster, ball(3, lam('#7c3aed')), 0, 3.2, 0);
  for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 12), lam('#fde047'));
    add(monster, horn, sx * 1.8, 5.9, 0).rotation.z = -sx * 0.4;
  }
  eyes(monster, 4.3, 2.7, 1.1, 0.55);
  const mouth = new THREE.Group();
  monster.add(mouth);
  mouth.position.set(0, 2.2, 2.55);
  add(mouth, box(2.6, 0.9, 0.5, lam('#1f0a3a')));
  for (let i = -2; i <= 2; i++) add(mouth, new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), lam('#ffffff')), i * 0.5, 0.42, 0.3).rotation.x = Math.PI;
  const coins: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 18), lam('#facc15', '#a16207', 0.5));
    m.rotation.x = Math.PI / 2;
    add(scene, m, -8 + i * 2, 1 + (i % 3) * 1.2, 5 + (i % 2) * 1.5);
    coins.push(m);
  }
  const flying: { m: THREE.Mesh; t: number; good: boolean }[] = [];
  let open = 0, hunger = 1, pulse = 0, shake = 0;
  return {
    api: {
      feed: (good) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 18), lam(good ? '#4ade80' : '#f87171', good ? '#16a34a' : '#b91c1c', 0.7));
        m.rotation.x = Math.PI / 2;
        scene.add(m);
        flying.push({ m, t: 0, good });
      },
      setHunger: (v) => { hunger = v; },
    },
    update: (dt, t) => {
      coins.forEach((c, i) => { c.rotation.z += dt * 2; c.position.y = 1 + (i % 3) * 1.2 + Math.sin(t * 2 + i) * 0.25; });
      pulse = Math.max(0, pulse - dt);
      monster.scale.setScalar(0.55 + hunger * 0.45 + Math.sin(t * 2) * 0.02 + pulse * 0.08);
      monster.rotation.y = Math.sin(t * 0.7) * 0.15;
      monster.position.x = shake > 0 ? Math.sin(t * 60) * 0.15 : 0;
      shake = Math.max(0, shake - dt);
      open = lerp(open, flying.length ? 1 : 0.15, 0.12);
      mouth.scale.y = 0.6 + open * 1.4;
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i];
        f.t += dt * 1.6;
        const k = Math.min(1, f.t);
        f.m.position.set(lerp(0, 0, k) + (1 - k) * 4, lerp(1.5, 2.4, k) + Math.sin(k * Math.PI) * 2, lerp(8, 3.2, k));
        if (k >= 1) { scene.remove(f.m); flying.splice(i, 1); if (f.good) pulse = 0.5; else shake = 0.5; }
      }
    },
  };
}

// ---------------------------------------------------------------- Mazes (Fase 2 e 4)
export const CELL = 1.6;
export interface Grid { rows: string[]; w: number; h: number }
export const makeGrid = (rows: string[]): Grid => ({ rows, w: rows[0].length, h: rows.length });
export const gx = (g: Grid, x: number) => (x - (g.w - 1) / 2) * CELL;
export const gz = (g: Grid, y: number) => (y - (g.h - 1) / 2) * CELL;
export const isWall = (g: Grid, x: number, y: number) => x < 0 || y < 0 || x >= g.w || y >= g.h || g.rows[y][x] === '#';

function topCamera(camera: THREE.PerspectiveCamera, g: Grid, tilt = 0.9) {
  const span = Math.max(g.w * CELL, g.h * CELL * 1.25);
  camera.position.set(0, span * 1.12, span * 0.62 * tilt + 2);
  camera.lookAt(0, 0, 0.6);
}

export interface TaxApi { setPlayer: (x: number, y: number) => void; openGate: (i: number) => void; bump: () => void; hop: () => void; setView: (v: 'top' | 'player') => void; setHeading: (dx: number, dy: number) => void }
export function buildTaxMaze({ scene, camera }: StageCtx, g: Grid, gates: [number, number][]): StageHandle<TaxApi> {
  scene.background = new THREE.Color('#fef3c7');
  lights(scene, 0xffffff, 0xb45309);
  topCamera(camera, g);
  const topPos = camera.position.clone();
  add(scene, box(g.w * CELL + 4, 0.3, g.h * CELL + 4, lam('#fde68a')), 0, -0.2, 0);
  const paper = ['#ffffff', '#fecaca', '#bfdbfe', '#bbf7d0'];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (g.rows[y][x] === '#') {
      const h = 1.5 + ((x * 7 + y * 3) % 3) * 0.35;
      add(scene, box(CELL * 0.96, h, CELL * 0.96, lam(paper[(x + y * 2) % 4])), gx(g, x), h / 2, gz(g, y));
      add(scene, box(CELL * 0.7, 0.05, CELL * 0.08, lam('#94a3b8')), gx(g, x), h + 0.02, gz(g, y) - 0.2);
    } else if (g.rows[y][x] === 'S') add(scene, box(CELL * 0.9, 0.06, CELL * 0.9, lam('#86efac')), gx(g, x), 0.0, gz(g, y));
    else if (g.rows[y][x] === 'E') {
      const f = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 20), lam('#22c55e', '#16a34a', 0.8));
      add(scene, f, gx(g, x), 1.1, gz(g, y));
      f.userData.spin = true;
    }
  }
  // abertura de entrada na parede da esquerda, ao lado do início (onde dá para entrar no labirinto)
  g.rows.forEach((row, y) => {
    if (row[0] !== 'S') return;
    const ex = gx(g, -1), ez = gz(g, y);
    for (const dz of [-1, 1]) add(scene, box(0.35, 2.6, 0.35, lam('#16a34a', '#15803d', 0.5)), ex, 1.3, ez + dz * CELL * 0.5);
    add(scene, box(0.35, 0.35, CELL + 0.35, lam('#16a34a', '#15803d', 0.5)), ex, 2.6, ez);
    const sg = nameSprite('ENTRADA', '#22c55e');
    sg.position.set(ex, 3.4, ez);
    scene.add(sg);
  });
  const gateMeshes = gates.map(([x, y]) => {
    const m = box(CELL * 0.9, 1.6, CELL * 0.5, lam('#f59e0b', '#b45309', 0.6));
    add(scene, m, gx(g, x), 0.8, gz(g, y));
    return m;
  });
  const player = new THREE.Group();
  scene.add(player);
  add(player, ball(0.55, lam('#38bdf8', '#0369a1', 0.35)), 0, 0.65, 0);
  eyes(player, 0.8, 0.45, 0.2, 0.14);
  let tx = 0, tz = 0, shake = 0, hopV = 0, hopY = 0;
  let mode: 'top' | 'player' = 'top';
  let yaw = -Math.PI / 2; // olhando para a direita (para dentro do labirinto)
  let wantYaw = yaw;
  const targets = gates.map(() => 0.8);
  const opened = gates.map(() => false);
  const look = new THREE.Vector3();
  return {
    api: {
      setPlayer: (x, y) => { const nx = gx(g, x), nz = gz(g, y); if (Math.abs(nx - tx) + Math.abs(nz - tz) > 0.01 && (tx || tz)) wantYaw = Math.atan2(-(nx - tx), -(nz - tz)); tx = nx; tz = nz; },
      setView: (v) => { mode = v; player.visible = v === 'top'; camera.fov = v === 'top' ? 50 : 72; camera.updateProjectionMatrix(); },
      setHeading: (dx, dy) => { wantYaw = Math.atan2(-dx, -dy); },
      openGate: (i) => { targets[i] = -2.4; opened[i] = true; },
      bump: () => { shake = 0.3; },
      hop: () => { if (hopY <= 0.01) hopV = 6.5; },
    },
    update: (dt, t) => {
      player.position.x = lerp(player.position.x, tx, 0.25) + (shake > 0 ? Math.sin(t * 70) * 0.05 : 0);
      player.position.z = lerp(player.position.z, tz, 0.25);
      hopV -= 20 * dt; hopY = Math.max(0, hopY + hopV * dt); if (hopY === 0) hopV = 0;
      player.position.y = hopY + Math.abs(Math.sin(t * 6)) * 0.12;
      shake = Math.max(0, shake - dt);
      // câmera: visão geral do alto ou visão individual (dentro do labirinto, olhando para onde você anda)
      let dy = wantYaw - yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      yaw += dy * Math.min(1, dt * 7);
      if (mode === 'player') {
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        camera.position.set(player.position.x - fx * 0.15, 1.15 + player.position.y * 0.6, player.position.z - fz * 0.15);
        look.set(player.position.x + fx * 3, 1.0, player.position.z + fz * 3);
        camera.lookAt(look);
      } else {
        camera.position.lerp(topPos, 0.15);
        camera.lookAt(0, 0, 0.6);
      }
      gateMeshes.forEach((m, i) => { if (opened[i]) { m.position.y = lerp(m.position.y, targets[i], 0.3); m.scale.y = Math.max(0.01, m.scale.y * 0.8); m.visible = m.scale.y > 0.05; } else { m.position.y = 0.8; m.rotation.y = Math.sin(t * 2 + i) * 0.1; } });
      scene.traverse((o) => { if (o.userData.spin) o.rotation.y += dt * 2; });
    },
  };
}

// ---------------------------------------------------------------- Fase 3: Crash
export interface CrashApi { setPrice: (frac: number) => void; setFear: (v: number) => void; setHolding: (b: boolean) => void }
export function buildCrash({ scene, camera }: StageCtx): StageHandle<CrashApi> {
  scene.background = new THREE.Color('#38bdf8');
  scene.fog = new THREE.Fog('#38bdf8', 20, 60);
  lights(scene);
  camera.position.set(0, 6, 17);
  camera.lookAt(0, 5, 0);
  add(scene, box(80, 0.4, 60, lam('#334155')), 0, -0.2, 0);
  const windows: THREE.MeshLambertMaterial[] = [];
  for (let i = 0; i < 18; i++) {
    const h = 3 + ((i * 37) % 9);
    const x = -22 + i * 2.6;
    const wm = lam('#cbd5e1', '#fde68a', 0.5);
    windows.push(wm);
    add(scene, box(2, h, 2, lam(i % 2 ? '#64748b' : '#94a3b8')), x, h / 2, -6 - (i % 3) * 2);
    add(scene, box(1.5, h * 0.8, 0.1, wm), x, h * 0.5, -4.95 - (i % 3) * 2);
  }
  const tower = new THREE.Group();
  scene.add(tower);
  const bar = box(2.2, 1, 2.2, lam('#22c55e', '#16a34a', 0.7));
  tower.add(bar);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), lam('#67e8f9', '#06b6d4', 1.2));
  scene.add(gem);
  const meteors: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const m = ball(0.35, lam('#fb923c', '#dc2626', 1));
    m.visible = false;
    scene.add(m);
    meteors.push(m);
  }
  let price = 1, fear = 0, holding = false;
  const sky = new THREE.Color(), calm = new THREE.Color('#38bdf8'), storm = new THREE.Color('#450a0a');
  return {
    api: { setPrice: (v) => { price = v; }, setFear: (v) => { fear = v; }, setHolding: (b) => { holding = b; } },
    update: (dt, t) => {
      const h = Math.max(0.6, price * 9);
      bar.scale.y = lerp(bar.scale.y, h, 0.1);
      bar.position.y = bar.scale.y / 2;
      (bar.material as THREE.MeshLambertMaterial).color.set(price > 0.95 ? '#22c55e' : price > 0.7 ? '#facc15' : '#ef4444');
      gem.position.set(0, bar.scale.y + 1.5 + Math.sin(t * 2) * 0.2, 0);
      gem.rotation.y += dt * 1.5;
      gem.visible = holding;
      sky.copy(calm).lerp(storm, fear);
      (scene.background as THREE.Color).copy(sky);
      (scene.fog as THREE.Fog).color.copy(sky);
      windows.forEach((w, i) => { w.emissiveIntensity = fear > 0.5 && (Math.floor(t * 3 + i) % 3 === 0) ? 0.05 : 0.5; });
      meteors.forEach((m, i) => {
        m.visible = fear > 0.3;
        if (!m.visible) return;
        const k = ((t * 0.6 + i * 0.37) % 1);
        m.position.set(-14 + i * 2.6 + k * 4, 22 - k * 22, -2 + (i % 3) * 3);
      });
    },
  };
}

// ---------------------------------------------------------------- Fase 4: Pac-Man das Oscilações
export interface PacApi { pellets: [number, number, number][]; setPlayer: (x: number, y: number, dir: number) => void; setGhost: (i: number, x: number, y: number, scared: boolean) => void; hidePellet: (i: number) => void; flash: (c: string) => void; hop: () => void; setInvisible: (b: boolean) => void; setEnraged: (b: boolean) => void }
/** Etiqueta com o nome do imposto, que fica sobre a cabeça do fantasma. */
function nameSprite(text: string, color: string) {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 72;
  const c = cv.getContext('2d')!;
  c.fillStyle = 'rgba(15,23,42,0.88)';
  c.beginPath(); c.roundRect(2, 2, 316, 68, 18); c.fill();
  c.lineWidth = 4; c.strokeStyle = color; c.stroke();
  c.fillStyle = '#ffffff'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 160, 38, 296);
  const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(2.6, 0.58, 1);
  sp.renderOrder = 10;
  return sp;
}
/** Gemas: '.' investimento · 'o' gema que come fantasmas · 'q' gema especial com pergunta. */
export function buildPac({ scene, camera }: StageCtx, g: Grid, ghostColors: string[], ghostNames: string[]): StageHandle<PacApi> {
  scene.background = new THREE.Color('#0b1033');
  lights(scene, 0x93c5fd, 0x1e1b4b, 0.9);
  topCamera(camera, g, 0.8);
  add(scene, box(g.w * CELL + 4, 0.3, g.h * CELL + 4, lam('#111827')), 0, -0.2, 0);
  const pellets: [number, number, number][] = [];
  const pelletMeshes: THREE.Mesh[] = [];
  const gemCols = ['#facc15', '#4ade80', '#fb923c'];
  let gi = 0;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const c = g.rows[y][x];
    if (c === '#') add(scene, box(CELL * 0.92, 1.2, CELL * 0.92, lam('#1d4ed8', '#2563eb', 0.5)), gx(g, x), 0.6, gz(g, y));
    else if (c === '.' || c === 'o' || c === 'q') {
      const kind = c === 'o' ? 1 : c === 'q' ? 2 : 0;
      let m: THREE.Mesh;
      if (kind === 1) m = new THREE.Mesh(new THREE.OctahedronGeometry(0.36), lam('#67e8f9', '#06b6d4', 1));
      else if (kind === 2) m = box(0.5, 0.5, 0.5, lam('#e879f9', '#c026d3', 1));
      else { const col = gemCols[gi++ % 3]; m = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), lam(col, col, 0.8)); }
      add(scene, m, gx(g, x), 0.5, gz(g, y));
      pellets.push([x, y, kind]);
      pelletMeshes.push(m);
    }
  }
  const player = new THREE.Group();
  scene.add(player);
  const pm = lam('#fde047', '#ca8a04', 0.4);
  pm.transparent = true;
  add(player, ball(0.6, pm), 0, 0.65, 0);
  const mouth = box(0.5, 0.25, 0.7, lam('#0b1033'));
  add(player, mouth, 0, 0.7, 0.45);
  const ghosts = ghostColors.map((c, i) => {
    const gr = new THREE.Group();
    const bm = lam(c, c, 0.25);
    add(gr, new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 14), bm), 0, 0.5, 0);
    add(gr, ball(0.5, bm), 0, 0.8, 0);
    eyes(gr, 0.9, 0.38, 0.2, 0.13);
    add(gr, nameSprite(ghostNames[i], c), 0, 2.0, 0);
    scene.add(gr);
    return { gr, bm, c, tx: 0, tz: 0, scared: false };
  });
  let px = 0, pz = 0, pd = 0, flash = 0, hopV = 0, hopY = 0, invis = false, rage = false;
  const fcol = new THREE.Color();
  return {
    api: {
      pellets,
      setPlayer: (x, y, dir) => { px = gx(g, x); pz = gz(g, y); pd = dir; },
      setGhost: (i, x, y, scared) => { ghosts[i].tx = gx(g, x); ghosts[i].tz = gz(g, y); ghosts[i].scared = scared; },
      hidePellet: (i) => { pelletMeshes[i].visible = false; },
      flash: (c) => { fcol.set(c); flash = 0.35; },
      hop: () => { if (hopY <= 0.01) hopV = 6.5; },
      setInvisible: (b) => { invis = b; },
      setEnraged: (b) => { rage = b; },
    },
    update: (dt, t) => {
      player.position.x = lerp(player.position.x, px, 0.3);
      player.position.z = lerp(player.position.z, pz, 0.3);
      player.rotation.y = lerp(player.rotation.y, pd, 0.3);
      hopV -= 20 * dt; hopY = Math.max(0, hopY + hopV * dt); if (hopY === 0) hopV = 0;
      player.position.y = hopY;
      pm.opacity = invis ? 0.28 + Math.sin(t * 8) * 0.08 : 1;
      mouth.scale.y = 0.4 + Math.abs(Math.sin(t * 10)) * 1.2;
      ghosts.forEach((G, i) => {
        G.gr.position.x = lerp(G.gr.position.x, G.tx, 0.2);
        G.gr.position.z = lerp(G.gr.position.z, G.tz, 0.2);
        G.gr.position.y = Math.sin(t * 5 + i) * 0.08;
        const col = G.scared ? '#60a5fa' : rage ? '#ff1f1f' : G.c;
        G.bm.color.set(col);
        G.bm.emissive.set(G.scared ? '#2563eb' : rage ? '#b91c1c' : G.c);
        G.gr.scale.setScalar(G.scared ? 0.75 + Math.sin(t * 14) * 0.05 : rage ? 1.18 + Math.sin(t * 12) * 0.05 : 1);
      });
      pelletMeshes.forEach((m, i) => { if (pellets[i][2] !== 0) m.rotation.y += dt * 3; });
      flash = Math.max(0, flash - dt);
      (scene.background as THREE.Color).set(flash > 0 ? fcol.getHex() : 0x0b1033);
    },
  };
}
