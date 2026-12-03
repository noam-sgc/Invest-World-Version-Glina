import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
type Collider = { pos: THREE.Vector2; rot: number; minX: number; maxX: number; minZ: number; maxZ: number };

/**
 * Central Park no lugar da praça de Nova York: gramado com trilhas, o lago com barquinhos,
 * a estátua do anjo (Bethesda), árvores, pedras, bancos, postes clássicos e o muro baixo de pedra.
 * Ocupa o círculo de raio 10 no centro; o lago tem raio ~3,7 (o mesmo do colisor da fonte).
 */
export function buildCentralPark(scene: THREE.Scene, animators: ((t: number, dt: number) => void)[], lean: boolean): { colliders: Collider[]; lawn: THREE.Texture } {
  const colliders: Collider[] = [];
  const R = 10;
  const LOOP = 6.8; // trilha circular
  const GATES = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
  const rnd = (() => { let s = 12345; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
  const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });

  // ---- gramado com trilhas (textura do disco central) ----
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const c = cv.getContext('2d')!;
  const px = (r: number) => (r / R) * 512;
  c.fillStyle = '#4f9a3a';
  c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = `rgba(${30 + rnd() * 60},${110 + rnd() * 60},${30 + rnd() * 30},${0.25 + rnd() * 0.3})`;
    c.fillRect(rnd() * 1024, rnd() * 1024, 3 + rnd() * 6, 3 + rnd() * 6);
  }
  c.strokeStyle = '#d8ccb0';
  c.lineCap = 'round';
  c.lineWidth = px(1.1);
  c.beginPath();
  c.arc(512, 512, px(LOOP), 0, Math.PI * 2);
  c.stroke();
  // trilhas das entradas: do muro até a trilha circular e dela até a beira do lago
  for (const a of GATES) {
    // CircleGeometry: u = x/R, v = y/R (o y do plano vira -z no mundo, e o canvas cresce para baixo)
    const dx = Math.sin(a), dz = Math.cos(a);
    c.beginPath();
    c.moveTo(512 + dx * px(R), 512 + dz * px(R));
    c.lineTo(512 + dx * px(3.9), 512 + dz * px(3.9));
    c.stroke();
  }
  // margem de areia em volta do lago
  c.fillStyle = '#c9b88f';
  c.beginPath();
  c.arc(512, 512, px(4.3), 0, Math.PI * 2);
  c.fill();
  const lawn = new THREE.CanvasTexture(cv);
  lawn.colorSpace = THREE.SRGBColorSpace;
  lawn.anisotropy = 4;

  // ---- lago com pedras na beira ----
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.7, 48), new THREE.MeshStandardMaterial({ color: '#2b6f9e', roughness: 0.15, metalness: 0.2, emissive: '#0c3b5c', emissiveIntensity: 0.3 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.06;
  scene.add(water);
  const rockM = std('#8b8f94', { flatShading: true });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rnd() * 0.1;
    if (GATES.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 0.12)) continue; // degraus de entrada
    const s = 0.28 + rnd() * 0.25;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM);
    rock.position.set(Math.sin(a) * 3.85, s * 0.45, Math.cos(a) * 3.85);
    rock.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    rock.castShadow = true;
    scene.add(rock);
  }

  // ---- estátua do anjo (Bethesda) numa ilhota no meio do lago ----
  const stone = std('#cfc6b4');
  const bronze = std('#5e8c78', { metalness: 0.5, roughness: 0.45 });
  const isle = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 0.4, 24), stone);
  isle.position.y = 0.2;
  scene.add(isle);
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.35, 24), stone);
  tier1.position.y = 0.55;
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.75, 0.9, 16), stone);
  tier2.position.y = 1.15;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.4, 0.25, 24), stone);
  bowl.position.y = 1.7;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 12), stone);
  col.position.y = 2.25;
  const angel = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.0, 12), bronze);
  robe.position.y = 0.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), bronze);
  head.position.y = 1.12;
  const wingG = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.75, 0.35), new THREE.Vector2(0.62, 0.95), new THREE.Vector2(0.1, 0.55)]));
  const wingM = std('#5e8c78', { metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide });
  for (const sg of [-1, 1]) {
    const wing = new THREE.Mesh(wingG, wingM);
    wing.position.set(0.05 * sg, 0.62, -0.08);
    wing.scale.x = sg;
    wing.rotation.y = sg * 0.35;
    angel.add(wing);
  }
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 6), bronze);
  arm.position.set(0.22, 0.95, 0.08);
  arm.rotation.z = -0.9;
  angel.add(robe, head, arm);
  angel.position.y = 2.7;
  for (const m of [tier1, tier2, bowl, col, robe, head]) m.castShadow = true;
  scene.add(tier1, tier2, bowl, col, angel);
  // jatinhos de água em volta da fonte
  const jetM = new THREE.MeshStandardMaterial({ color: '#d6f0ff', transparent: true, opacity: 0.6, emissive: '#7dd3fc', emissiveIntensity: 0.4 });
  const jets: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.7, 6), jetM);
    jet.position.set(Math.sin(a) * 0.85, 1.95, Math.cos(a) * 0.85);
    jet.rotation.z = Math.sin(a) * 0.5;
    jet.rotation.x = -Math.cos(a) * 0.5;
    scene.add(jet);
    jets.push(jet);
  }

  // ---- barquinhos a remo ----
  const boats: { g: THREE.Group; a: number; sp: number; r: number }[] = [];
  const boatColors = ['#b45309', '#1d4ed8', '#be123c'];
  for (let i = 0; i < (lean ? 2 : 3); i++) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.16, 0.95, 2, 0.07), std(boatColors[i]));
    hull.position.y = 0.1;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.12), std('#fde68a'));
    seat.position.y = 0.19;
    const rower = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.16, 4, 8), std(['#f97316', '#22c55e', '#a855f7'][i]));
    rower.position.y = 0.32;
    const oar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.04), std('#78350f'));
    oar.position.y = 0.24;
    g.add(hull, seat, rower, oar);
    scene.add(g);
    boats.push({ g, a: (i / 3) * Math.PI * 2, sp: 0.12 + i * 0.03, r: 2.35 + (i % 2) * 0.35 });
  }

  // ---- árvores (algumas já com cor de outono) ----
  const trunkM = std('#6b4423');
  const leafM = ['#2f7d32', '#3f8f3a', '#4c9a2a', '#2e6b30', '#d97706', '#c2410c'].map((cl) => std(cl, { roughness: 0.9 }));
  const trunkG = new THREE.CylinderGeometry(0.13, 0.18, 1.2, 7);
  const leafG = new THREE.IcosahedronGeometry(1, 1);
  const onPath = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    if (Math.abs(r - LOOP) < 1.0) return true;
    const a = Math.atan2(x, z);
    return GATES.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) * r < 0.95);
  };
  let placed = 0;
  for (let k = 0; k < 400 && placed < (lean ? 18 : 26); k++) {
    const a = rnd() * Math.PI * 2;
    const r = 4.9 + rnd() * 4.3;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (onPath(x, z)) continue;
    const s = 0.75 + rnd() * 0.5;
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(trunkG, trunkM);
    trunk.position.y = 0.6 * s;
    trunk.scale.setScalar(s);
    trunk.castShadow = true;
    t.add(trunk);
    const lm = leafM[placed % 7 === 3 ? 4 + (placed % 2) : placed % 4];
    for (let j = 0; j < 3; j++) {
      const leaf = new THREE.Mesh(leafG, lm);
      leaf.scale.setScalar(s * (0.75 - j * 0.12));
      leaf.position.set((rnd() - 0.5) * 0.5 * s, (1.45 + j * 0.45) * s, (rnd() - 0.5) * 0.5 * s);
      leaf.castShadow = true;
      t.add(leaf);
    }
    t.position.set(x, 0, z);
    scene.add(t);
    colliders.push({ pos: new THREE.Vector2(x, z), rot: 0, minX: -0.3, maxX: 0.3, minZ: -0.3, maxZ: 0.3 });
    placed++;
  }

  // ---- pedras grandes de granito (como as do parque) ----
  for (let i = 0; i < 4; i++) {
    const a = GATES[i] + Math.PI / 4 + 0.2;
    const r = 8.4;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), std('#7c8086', { flatShading: true }));
    rock.scale.set(1.4, 0.6, 1);
    rock.position.set(Math.sin(a) * r, 0.3, Math.cos(a) * r);
    rock.rotation.y = rnd() * 3;
    rock.castShadow = true;
    scene.add(rock);
    colliders.push({ pos: new THREE.Vector2(rock.position.x, rock.position.z), rot: 0, minX: -0.8, maxX: 0.8, minZ: -0.8, maxZ: 0.8 });
  }

  // ---- postes clássicos e bancos verdes ao longo da trilha ----
  const lampM = std('#1f2937', { metalness: 0.5, roughness: 0.4 });
  const glowM = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#fde68a', emissiveIntensity: 1.2 });
  const benchM = std('#166534');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lr = LOOP + 0.85;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 8), lampM);
    pole.position.set(Math.sin(a) * lr, 1.1, Math.cos(a) * lr);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), glowM);
    lamp.position.set(pole.position.x, 2.3, pole.position.z);
    scene.add(pole, lamp);
    // bancos entre os postes, virados para a trilha
    const ba = a + Math.PI / 8;
    if (GATES.some((g) => Math.abs(Math.atan2(Math.sin(ba - g), Math.cos(ba - g))) < 0.2)) continue;
    const br = LOOP - 0.85;
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.38), benchM);
    seat.position.y = 0.42;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.36, 0.06), benchM);
    back.position.set(0, 0.66, -0.17);
    for (const sx of [-0.5, 0.5]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.34), lampM);
      leg.position.set(sx, 0.21, 0);
      bench.add(leg);
    }
    bench.add(seat, back);
    bench.position.set(Math.sin(ba) * br, 0, Math.cos(ba) * br);
    bench.rotation.y = ba;
    scene.add(bench);
  }

  // ---- muro baixo de pedra em volta, com quatro portões ----
  const wallM = std('#a8a29e', { roughness: 0.95 });
  const capM = std('#d6d3d1');
  const SEG = 64;
  for (let i = 0; i < SEG; i++) {
    const a = ((i + 0.5) / SEG) * Math.PI * 2;
    if (GATES.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 0.1)) continue;
    const len = ((Math.PI * 2 * R) / SEG) * 1.02;
    const w = new THREE.Mesh(new THREE.BoxGeometry(len, 0.55, 0.32), wallM);
    w.position.set(Math.sin(a) * R, 0.27, Math.cos(a) * R);
    w.rotation.y = a + Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.4), capM);
    cap.position.set(w.position.x, 0.58, w.position.z);
    cap.rotation.y = w.rotation.y;
    w.castShadow = true;
    scene.add(w, cap);
  }
  for (const g of GATES) for (const sg of [-1, 1]) {
    const a = g + sg * 0.115;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.42), wallM);
    post.position.set(Math.sin(a) * R, 0.55, Math.cos(a) * R);
    post.rotation.y = a;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), capM);
    ball.position.set(post.position.x, 1.22, post.position.z);
    post.castShadow = true;
    scene.add(post, ball);
  }

  // ---- placa "CENTRAL PARK" na entrada principal ----
  const sc = document.createElement('canvas');
  sc.width = 512;
  sc.height = 128;
  const s2 = sc.getContext('2d')!;
  s2.fillStyle = '#14532d';
  s2.beginPath();
  s2.roundRect(4, 4, 504, 120, 20);
  s2.fill();
  s2.strokeStyle = '#fef3c7';
  s2.lineWidth = 6;
  s2.stroke();
  s2.fillStyle = '#fef3c7';
  s2.font = 'bold 64px Georgia, serif';
  s2.textAlign = 'center';
  s2.textBaseline = 'middle';
  s2.fillText('CENTRAL PARK', 256, 68);
  const signTex = new THREE.CanvasTexture(sc);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signA = GATES[0];
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshStandardMaterial({ map: signTex, side: THREE.DoubleSide }));
  sign.position.set(Math.sin(signA) * (R + 0.6), 1.9, Math.cos(signA) * (R + 0.6));
  sign.rotation.y = signA;
  const sp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6), lampM);
  sp1.position.set(sign.position.x + Math.cos(signA) * 1.2, 0.95, sign.position.z - Math.sin(signA) * 1.2);
  const sp2 = sp1.clone();
  sp2.position.set(sign.position.x - Math.cos(signA) * 1.2, 0.95, sign.position.z + Math.sin(signA) * 1.2);
  scene.add(sign, sp1, sp2);

  animators.push((t) => {
    for (const b of boats) {
      b.a += b.sp * 0.016;
      b.g.position.set(Math.sin(b.a) * b.r, 0.02 + Math.sin(t * 2 + b.r) * 0.02, Math.cos(b.a) * b.r);
      b.g.rotation.y = b.a + Math.PI / 2;
      (b.g.children[3] as THREE.Mesh).rotation.y = Math.sin(t * 3 + b.r) * 0.4;
    }
    jets.forEach((j, i) => (j.scale.y = 0.85 + Math.sin(t * 4 + i) * 0.2));
    angel.rotation.y = Math.sin(t * 0.3) * 0.05;
  });

  return { colliders, lawn };
}
