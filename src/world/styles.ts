import * as THREE from 'three';
import { yellowArch } from './colonial';
import { cylM, facade, glass, holoSign, makeBuilding, mat, metal, neon, rbox, sph } from './builders';

/**
 * Estilos de arquitetura por país. Cada cidade troca materiais (pedra, concreto, vidro, madeira),
 * ganha detalhes próprios nos telhados e na entrada e um portal diferente para a Cidade do Dinheiro.
 */
export type ArchStyle = 'tropical' | 'neon' | 'classico' | 'industrial' | 'praia' | 'zen' | 'colonial' | 'manhattan';

interface Palette {
  facade: string[] | null; // null = mantém as cores originais
  glass: string[] | null;
}

const PALETTES: Record<ArchStyle, Palette> = {
  tropical: { facade: null, glass: null },
  neon: { facade: ['#1e1b4b', '#0f172a', '#312e81'], glass: ['#7c3aed', '#4f46e5', '#0e7490', '#6d28d9'] },
  classico: { facade: ['#efe3cf', '#f5ecd9', '#e7d8bd'], glass: ['#fcd34d', '#fde68a', '#bfdbfe'] },
  industrial: { facade: ['#cbd5e1', '#a8a29e', '#b45309', '#94a3b8'], glass: ['#94a3b8', '#64748b', '#7dd3fc'] },
  praia: { facade: ['#ffffff', '#fefce8', '#f0fdfa'], glass: ['#5eead4', '#67e8f9', '#99f6e4'] },
  zen: { facade: ['#f5f5f4', '#e7e5e4', '#44403c'], glass: ['#e2e8f0', '#fda4af', '#c7d2fe'] },
  manhattan: { facade: ['#e8642c', '#c0392b', '#f4c542', '#9aa7b8'], glass: ['#2f6fe0', '#5fa8e8', '#1fa39a'] },
  colonial: { facade: ['#f6c445', '#f08a24', '#2f6fd6', '#d6402f', '#e8578f', '#1fa39a'], glass: ['#1f3550', '#28466b'] },
};

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Troca vidro e fachada pelos materiais do estilo do país. */
function remap(group: THREE.Object3D, style: ArchStyle) {
  const pal = PALETTES[style];
  if (!pal.facade && !pal.glass) return;
  group.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (!(m instanceof THREE.MeshStandardMaterial) || m.emissiveIntensity > 0.05 && m.emissive.getHex() !== 0) return;
    const hex = '#' + m.color.getHexString();
    if (pal.glass && m.metalness >= 0.9 && m.roughness <= 0.07) (o as THREE.Mesh).material = glass(pal.glass[hash(hex) % pal.glass.length]);
    else if (pal.facade && Math.abs(m.metalness - 0.15) < 0.01 && Math.abs(m.roughness - 0.32) < 0.01) (o as THREE.Mesh).material = facade(pal.facade[hash(hex) % pal.facade.length]);
  });
}

/** Encontra o "corpo" principal do prédio (maior volume sem brilho) para pôr detalhes no telhado. */
function mainBody(group: THREE.Object3D) {
  group.updateMatrixWorld(true);
  let best: THREE.Box3 | null = null;
  let bestV = 0;
  group.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || !(me.material instanceof THREE.MeshStandardMaterial)) return;
    if (me.material.emissiveIntensity > 0.05 && me.material.emissive.getHex() !== 0) return;
    const b = new THREE.Box3().setFromObject(me);
    const sz = b.getSize(new THREE.Vector3());
    const v = sz.x * sz.y * sz.z;
    if (sz.y > 1.2 && v > bestV) {
      bestV = v;
      best = b;
    }
  });
  return best as THREE.Box3 | null;
}

const ROOF_SKIP = new Set(['digital', 'global', 'cambio']); // prédios com topo animado/redondo

/** Aplica o estilo do país a um prédio já construído. */
export function styleBuilding(group: THREE.Group, id: string, style: ArchStyle, anims: ((t: number, dt: number) => void)[]) {
  remap(group, style);
  const body = mainBody(group);
  if (!body) return;
  const c = body.getCenter(new THREE.Vector3());
  const sz = body.getSize(new THREE.Vector3());
  const top = body.max.y;
  const w = Math.min(sz.x, 9);
  const d = Math.min(sz.z, 7);
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    group.add(o);
    return o;
  };
  const roof = !ROOF_SKIP.has(id);

  switch (style) {
    case 'colonial': {
      // telhado de telhas de barro, cornija branca e vasos de flores na entrada
      if (roof) {
        add(rbox(sz.x * 1.04, 0.3, sz.z * 1.04, facade('#fbf3e4'), 0.06), c.x, top, c.z);
        const tile = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 1.6, 4), mat('#b5452a', { roughness: 0.9 }));
        tile.rotation.y = Math.PI / 4;
        tile.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
        add(tile, c.x, top + 0.95, c.z);
      }
      for (const x of [-2.4, 2.4]) {
        add(cylM(0.35, 0.28, 0.6, mat('#c2410c'), 12), x, 0.3, 1.2);
        add(sph(0.42, mat(x < 0 ? '#e11d48' : '#facc15', { roughness: 0.9 }), 10), x, 0.85, 1.2);
      }
      break;
    }
    case 'tropical': {
      // telhado verde com painéis solares e pérgola de madeira na entrada
      if (roof) {
        add(rbox(w * 0.9, 0.25, d * 0.9, mat('#4ade80', { roughness: 0.9 }), 0.1), c.x, top + 0.12, c.z);
        for (let i = 0; i < 3; i++) {
          const p = rbox(w * 0.22, 0.08, d * 0.5, mat('#1e3a8a', { metalness: 0.7, roughness: 0.2 }), 0.03);
          p.rotation.x = -0.35;
          add(p, c.x - w * 0.27 + i * w * 0.27, top + 0.55, c.z);
        }
        for (let i = 0; i < 4; i++) add(sph(0.35, mat('#15803d', { roughness: 0.9 }), 12), c.x - w * 0.4 + i * w * 0.27, top + 0.4, c.z + d * 0.38);
      }
      for (const x of [-2.6, 2.6]) add(cylM(0.1, 0.1, 3, mat('#92400e'), 10), x, 1.5, 1.4);
      add(rbox(5.8, 0.14, 2, mat('#a16207', { roughness: 0.8 }), 0.05), 0, 3.05, 0.6);
      for (let i = 0; i < 4; i++) add(sph(0.28, mat('#22c55e', { roughness: 0.9 }), 10), -2.1 + i * 1.4, 3.25, 0.6);
      break;
    }
    case 'neon': {
      // contornos de neon, antena piscante e anel holográfico
      if (roof) add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sz.x * 1.01, sz.y * 1.01, sz.z * 1.01)), new THREE.LineBasicMaterial({ color: '#22d3ee' })), c.x, c.y, c.z);
      add(cylM(0.05, 0.12, 3.2, metal('#e2e8f0'), 8), c.x, top + 1.6, c.z);
      const tip = add(sph(0.22, neon('#f0abfc', 3)), c.x, top + 3.3, c.z);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.45, 0.06, 6, 48), neon('#a78bfa', 2.4));
      ring.rotation.x = Math.PI / 2;
      add(ring, c.x, top + 1, c.z);
      anims.push((t) => {
        tip.visible = Math.sin(t * 5) > -0.3;
        ring.position.y = top + 1 + Math.sin(t * 1.5) * 0.3;
        ring.rotation.z = t;
      });
      for (const x of [-2.3, 2.3]) add(rbox(0.15, 3, 0.15, neon('#22d3ee', 2.2), 0.05), x, 1.5, 0.35);
      break;
    }
    case 'classico': {
      // cornija dourada, cúpula e obeliscos na entrada
      if (roof) {
        add(rbox(sz.x * 1.04, 0.35, sz.z * 1.04, facade('#e7d8bd'), 0.08), c.x, top - 0.1, c.z);
        add(rbox(sz.x * 1.05, 0.1, sz.z * 1.05, metal('#d4a017'), 0.04), c.x, top - 0.35, c.z);
        add(cylM(1.1, 1.3, 0.8, facade('#efe3cf'), 24), c.x, top + 0.4, c.z);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal('#d4a017'));
        add(dome, c.x, top + 0.8, c.z);
        add(cylM(0.03, 0.1, 1.2, metal('#facc15'), 8), c.x, top + 2.4, c.z);
      }
      for (const x of [-2.5, 2.5]) {
        add(rbox(0.7, 0.4, 0.7, facade('#e7d8bd'), 0.05), x, 0.2, 1);
        add(cylM(0.12, 0.3, 2.8, facade('#f5ecd9'), 4), x, 1.8, 1).rotation.y = Math.PI / 4;
        add(sph(0.14, metal('#facc15'), 10), x, 3.3, 1);
      }
      break;
    }
    case 'industrial': {
      // chaminés listradas com fumaça, treliças metálicas e telhado em serra
      if (roof) {
        for (let i = 0; i < 3; i++) {
          const saw = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.9, d * 0.8, 3, 1), mat('#64748b', { metalness: 0.5, roughness: 0.4 }));
          saw.rotation.x = Math.PI / 2;
          saw.rotation.y = Math.PI / 2;
          add(saw, c.x - w * 0.3 + i * w * 0.3, top + 0.4, c.z);
        }
      }
      const puffs: THREE.Mesh[] = [];
      (roof ? [-1, 1] : []).forEach((sgn, k) => {
        const x = c.x + sgn * w * 0.42;
        const z = c.z - d * 0.3;
        for (let i = 0; i < 4; i++) add(cylM(0.42, 0.45, 0.9, mat(i % 2 ? '#ffffff' : '#dc2626'), 16), x, top + 0.45 + i * 0.9, z);
        for (let i = 0; i < 3; i++) {
          const p = add(sph(0.5, new THREE.MeshStandardMaterial({ color: '#e5e7eb', transparent: true, opacity: 0.6, roughness: 1 }), 10), x, top + 4, z);
          puffs.push(p);
          p.userData = { x, z, base: top + 4, ph: i / 3 + k * 0.5 };
        }
      });
      anims.push((t) =>
        puffs.forEach((p) => {
          const u = (t * 0.25 + p.userData.ph) % 1;
          p.position.set(p.userData.x + u * 1.5, p.userData.base + u * 4, p.userData.z);
          p.scale.setScalar(0.6 + u * 1.6);
          (p.material as THREE.MeshStandardMaterial).opacity = 0.6 * (1 - u);
        }),
      );
      // treliças em X na fachada lateral
      for (const sx of roof ? [-1, 1] : []) {
        const x = c.x + sx * (sz.x / 2 + 0.08);
        for (const r of [0.9, -0.9]) {
          const beam = rbox(0.12, Math.hypot(sz.y, d) * 0.9, 0.12, metal('#475569'), 0.03);
          beam.rotation.x = r * 0.7;
          add(beam, x, c.y, c.z);
        }
      }
      break;
    }
    case 'praia': {
      // velas de sombra brancas, deque com piscina no telhado e varandas
      if (roof) {
        add(rbox(w * 0.9, 0.2, d * 0.9, mat('#d6a76c', { roughness: 0.8 }), 0.05), c.x, top + 0.1, c.z);
        add(rbox(w * 0.45, 0.12, d * 0.35, new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#0891b2', emissiveIntensity: 0.3, roughness: 0.1, metalness: 0.2 }), 0.05), c.x - w * 0.15, top + 0.22, c.z);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 12, 1, true), mat('#f97316', { side: THREE.DoubleSide }));
        add(umb, c.x + w * 0.28, top + 1.6, c.z);
        add(cylM(0.04, 0.04, 1.4, metal(), 6), c.x + w * 0.28, top + 0.9, c.z);
      }
      for (const [x, rot] of [[-2.2, 0.4], [2.2, -0.4]] as const) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(2.6, 0.5);
        shape.lineTo(0.6, 2.2);
        shape.closePath();
        const sail = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat('#ffffff', { side: THREE.DoubleSide, roughness: 0.7 }));
        sail.rotation.set(-1.1, rot, 0);
        add(sail, x - 1.3, 3.3, 1.8);
        add(cylM(0.06, 0.06, 3.4, metal('#e2e8f0'), 8), x, 1.7, 1.8);
      }
      const rails = Math.max(1, Math.floor(sz.y / 2.2));
      if (roof) for (let i = 1; i <= rails; i++) add(rbox(sz.x * 0.85, 0.08, 0.6, glass('#e0f2fe'), 0.03), c.x, body.min.y + i * 2, body.max.z + 0.3);
      break;
    }
    case 'zen': {
      // telhados de pagode em camadas, borda vermelha e lanternas
      if (roof) {
        for (let i = 0; i < 3; i++) {
          const r = Math.max(w, d) * (0.72 - i * 0.17);
          const tier = new THREE.Mesh(new THREE.ConeGeometry(r, 0.9, 4, 1), mat('#334155', { roughness: 0.6, metalness: 0.2 }));
          tier.rotation.y = Math.PI / 4;
          tier.scale.set(1, 1, d / Math.max(w, d) + 0.25);
          add(tier, c.x, top + 0.45 + i * 1.05, c.z);
          const trim = rbox(r * 1.38, 0.1, (r * 1.38 * d) / Math.max(w, d) + 0.3, mat('#dc2626'), 0.03);
          add(trim, c.x, top + 0.05 + i * 1.05, c.z);
          if (i < 2) add(rbox(r * 0.7, 0.7, r * 0.5, facade('#f5f5f4'), 0.05), c.x, top + 0.95 + i * 1.05, c.z);
        }
        add(cylM(0.03, 0.08, 1.4, metal('#facc15'), 8), c.x, top + 3.6, c.z);
      }
      const lanterns: THREE.Mesh[] = [];
      for (const x of [-2.4, 2.4]) {
        add(cylM(0.06, 0.06, 2.2, mat('#1f2937'), 8), x, 1.1, 1);
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#f97316', emissiveIntensity: 1.4 }));
        l.scale.y = 1.25;
        lanterns.push(add(l, x, 2.5, 1));
      }
      anims.push((t) => lanterns.forEach((l, i) => (l.rotation.z = Math.sin(t * 1.3 + i) * 0.08)));
      break;
    }
  }
}

/** Portal da Cidade do Dinheiro no estilo de cada país (pilares em x = ±4,2 para manter os colisores). */
export function makeGate(style: ArchStyle, color: string): { group: THREE.Group; animate?: (t: number, dt: number) => void } {
  if (style === 'tropical') return makeBuilding('arco', color);
  const g = new THREE.Group();
  const anims: ((t: number, dt: number) => void)[] = [];
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  let signY = 8.6;
  let signBg = '#dc2626';
  switch (style) {
    case 'colonial': {
      const arch = yellowArch();
      arch.scale.setScalar(0.8);
      add(arch);
      signY = 6.6;
      signBg = '#c2410c';
      break;
    }
    case 'neon': {
      // portal circular de luz
      for (const x of [-4.2, 4.2]) add(rbox(1.2, 7, 1.2, mat('#1e1b4b', { metalness: 0.6, roughness: 0.3 }), 0.3), x, 3.5, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.3, 12, 64), mat('#312e81', { metalness: 0.6, roughness: 0.3 }));
      add(ring, 0, 5, 0);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.1, 8, 64), neon('#22d3ee', 2.8));
      add(glow, 0, 5, 0.32);
      const glow2 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.1, 8, 64), neon('#e879f9', 2.8));
      add(glow2, 0, 5, -0.32);
      anims.push((t) => ((glow.material as THREE.MeshStandardMaterial).emissiveIntensity = 2 + Math.sin(t * 3) * 0.8));
      signY = 10.4;
      signBg = '#7c3aed';
      break;
    }
    case 'classico': {
      // arco do triunfo de pedra com friso dourado
      for (const x of [-4.2, 4.2]) {
        add(rbox(2, 7.5, 2, facade('#efe3cf'), 0.1), x, 3.75, 0);
        add(rbox(2.3, 0.5, 2.3, facade('#e7d8bd'), 0.05), x, 0.25, 0);
      }
      add(rbox(10.6, 2.2, 2.2, facade('#efe3cf'), 0.1), 0, 8.4, 0);
      add(rbox(10.8, 0.15, 2.3, metal('#d4a017'), 0.04), 0, 7.4, 0);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.25, 10, 48, Math.PI), facade('#e7d8bd'));
      add(arc, 0, 4.2, 1.05);
      for (const x of [-3, 3]) add(sph(0.35, metal('#facc15'), 12), x, 9.9, 0);
      signY = 8.4;
      signBg = '#a16207';
      break;
    }
    case 'industrial': {
      // pórtico de treliça de aço com rebites e luzes
      for (const x of [-4.2, 4.2]) {
        for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) add(rbox(0.15, 8, 0.15, metal('#475569'), 0.03), x + dx, 4, dz);
        for (let i = 0; i < 6; i++) {
          const b = rbox(0.1, 1.6, 0.1, metal('#64748b'), 0.02);
          b.rotation.z = i % 2 ? 0.6 : -0.6;
          add(b, x, 0.8 + i * 1.3, 0.5);
        }
      }
      add(rbox(10.4, 1.2, 1.4, metal('#334155'), 0.05), 0, 8.4, 0);
      for (let i = 0; i < 7; i++) add(sph(0.16, neon('#fb923c', 2.2), 8), -3.6 + i * 1.2, 7.7, 0.75);
      signBg = '#b45309';
      break;
    }
    case 'praia': {
      // duas velas curvas de barco, como um portal de marina
      for (const sgn of [-1, 1]) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.quadraticCurveTo(sgn * -2.2, 5, 0, 9.5);
        shape.lineTo(0, 0);
        const sail = new THREE.Mesh(new THREE.ShapeGeometry(shape, 16), mat('#ffffff', { side: THREE.DoubleSide, roughness: 0.6 }));
        add(sail, sgn * 4.2, 0, 0);
        add(cylM(0.12, 0.15, 10, metal('#e2e8f0'), 10), sgn * 4.2, 5, 0);
      }
      const rope = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.08, 8, 48, Math.PI), mat('#f97316'));
      add(rope, 0, 6.5, 0);
      signY = 9.8;
      signBg = '#0891b2';
      break;
    }
    case 'zen': {
      // portal torii vermelho
      for (const x of [-4.2, 4.2]) add(cylM(0.45, 0.55, 8, mat('#dc2626', { roughness: 0.5 }), 20), x, 4, 0);
      add(rbox(11.5, 0.6, 1.2, mat('#1f2937'), 0.1), 0, 8.4, 0);
      add(rbox(10.6, 0.5, 0.9, mat('#dc2626'), 0.08), 0, 7.8, 0);
      add(rbox(10, 0.4, 0.6, mat('#dc2626'), 0.08), 0, 6.4, 0);
      for (const sx of [-1, 1]) {
        const tip = rbox(1.2, 0.4, 1.2, mat('#1f2937'), 0.1);
        tip.rotation.z = sx * 0.25;
        add(tip, sx * 5.9, 8.6, 0);
      }
      signY = 10.2;
      signBg = '#b91c1c';
      break;
    }
  }
  const sign = holoSign('CIDADE DO DINHEIRO', signBg, 6.4, 1.1);
  add(sign, 0, signY, 0.75);
  const sign2 = sign.clone();
  sign2.rotation.y = Math.PI;
  add(sign2, 0, signY, -0.75);
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 40), metal('#facc15'));
  coin.rotation.x = Math.PI / 2;
  add(coin, 0, signY + 2.6, 0);
  anims.push((t) => (coin.rotation.z = t * 1.5));
  return { group: g, animate: (t, dt) => anims.forEach((a) => a(t, dt)) };
}

/** Detalhes no topo dos arranha-céus do fundo, para cada skyline ter cara própria. */
export function decorateSkyline(tower: THREE.Group, style: ArchStyle, rnd: () => number) {
  const box = new THREE.Box3().setFromObject(tower);
  const top = box.max.y;
  const r = Math.max(0.8, (box.max.x - box.min.x) * 0.32);
  const add = (o: THREE.Object3D, y: number) => {
    o.position.y = y;
    o.castShadow = false;
    tower.add(o);
  };
  switch (style) {
    case 'classico':
      for (let i = 0; i < 3; i++) add(cylM(r * (0.9 - i * 0.25), r * (1 - i * 0.25), 1.6, i === 2 ? metal('#d4a017') : facade('#efe3cf'), 16), top + 0.8 + i * 1.6);
      add(cylM(0.05, 0.2, 4, metal('#facc15'), 8), top + 6.4);
      break;
    case 'industrial':
      add(cylM(r * 0.5, r * 0.5, 2, mat('#78716c'), 12), top + 1);
      if (rnd() > 0.5) add(cylM(0.35, 0.4, 5, mat('#dc2626'), 10), top + 2.5);
      break;
    case 'zen':
      for (let i = 0; i < 2; i++) {
        const t = new THREE.Mesh(new THREE.ConeGeometry(r * (1.6 - i * 0.5), 1.1, 4), mat('#334155', { roughness: 0.6 }));
        t.rotation.y = Math.PI / 4;
        add(t, top + 0.5 + i * 1.3);
      }
      break;
    case 'praia':
      add(cylM(r * 1.2, r * 1.2, 0.3, facade('#ffffff'), 20), top + 0.15);
      add(new THREE.Mesh(new THREE.ConeGeometry(r * 0.8, 0.6, 10, 1, true), mat('#f97316', { side: THREE.DoubleSide })), top + 1.6);
      break;
    case 'neon': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.2, 0.08, 6, 32), neon('#e879f9', 2.6));
      ring.rotation.x = Math.PI / 2;
      add(ring, top + 1.5);
      break;
    }
    case 'colonial':
      add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e7a83b')), top);
      break;
    case 'tropical':
      add(sph(r * 0.8, mat('#22c55e', { roughness: 0.9 }), 12), top + 0.1);
      break;
  }
}

