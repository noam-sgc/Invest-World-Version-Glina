import * as THREE from 'three';
import type { LandmarkKind } from '../data/landmarks';
import { cylM, facade, glass, mat, metal, neon, rbox, sph } from './builders';

/** Pontos turísticos estilizados (lúdicos). Origem na frente do prédio; o corpo fica atrás (z negativo); a porta fica na frente. */
type G = THREE.Group;
const put = <T extends THREE.Object3D>(g: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
const cone = (r: number, h: number, m: THREE.Material, seg = 4) => new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
const door = (g: G, z = -0.2, w = 2.2, h = 3) => { put(g, rbox(w, h, 0.5, mat('#3b2a1a'), 0.1), 0, h / 2, z); put(g, rbox(w * 0.7, h * 0.85, 0.2, neon('#fde68a', 0.7), 0.08), 0, h / 2 - 0.05, z + 0.2); };

export function makeLandmark(kind: LandmarkKind, color: string, animators: ((t: number, dt: number) => void)[]): G {
  const g = new THREE.Group();
  const C = facade(color);
  const Cm = mat(color);
  const dark = mat('#334155');
  switch (kind) {
    case 'tower': {
      put(g, cylM(1.3, 2.3, 12, C, 20), 0, 6, -4.2);
      put(g, cylM(3, 3, 1.6, glass('#7cc8ff'), 24), 0, 12.8, -4.2);
      put(g, sph(2.3, mat('#f1f5f9'), 20), 0, 14.6, -4.2);
      put(g, cylM(0.12, 0.3, 7, metal(), 8), 0, 19, -4.2);
      put(g, rbox(5.4, 1.2, 4, C, 0.2), 0, 0.6, -2.2); // base
      door(g);
      break;
    }
    case 'eiffel': {
      const m = mat(color, { metalness: 0.6, roughness: 0.4 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const leg = cylM(0.3, 0.7, 7.5, m, 6);
        put(g, leg, sx * 1.9, 3.6, -4.2 + sz * 1.9).rotation.set(sz * 0.2, 0, -sx * 0.2);
      }
      for (const y of [4.2, 8.4]) put(g, rbox(6 - y * 0.35, 0.35, 6 - y * 0.35, m, 0.05), 0, y, -4.2);
      put(g, cylM(0.5, 1.5, 8, m, 6), 0, 12.2, -4.2);
      put(g, cylM(0.08, 0.45, 5, m, 6), 0, 18.4, -4.2);
      put(g, rbox(2.4, 3, 0.4, dark, 0.1), 0, 1.5, -1.5);
      door(g, -2);
      break;
    }
    case 'clock': {
      put(g, rbox(3.4, 13, 3.4, C, 0.2), 0, 6.5, -4.2);
      put(g, rbox(4, 1, 4, C, 0.2), 0, 11.8, -4.2);
      const clk = cylM(1.2, 1.2, 0.2, mat('#fefce8'), 24); clk.rotation.x = Math.PI / 2; put(g, clk, 0, 10.2, -2.45);
      put(g, cone(2.4, 4.5, mat('#475569'), 4), 0, 15, -4.2).rotation.y = Math.PI / 4;
      put(g, rbox(8, 3, 4, C, 0.2), 0, 1.5, -2.2); // câmara
      door(g);
      break;
    }
    case 'obelisk': {
      put(g, cylM(0.6, 1.5, 15, C, 4), 0, 7.6, -4.2).rotation.y = Math.PI / 4;
      put(g, cone(0.7, 1.6, Cm, 4), 0, 16.2, -4.2).rotation.y = Math.PI / 4;
      put(g, rbox(5, 1.2, 5, mat('#a8a29e'), 0.2), 0, 0.6, -4.2);
      put(g, rbox(2.2, 3, 0.5, dark, 0.1), 0, 1.5, -1.6);
      break;
    }
    case 'statue': {
      put(g, rbox(4.5, 4, 4.5, mat('#a8a29e'), 0.2), 0, 2, -4);
      put(g, cylM(1.1, 1.6, 6, C, 16), 0, 7, -4);
      put(g, sph(1, C, 16), 0, 10.6, -4);
      for (let i = 0; i < 7; i++) put(g, cone(0.18, 1.3, C, 4), Math.cos((i / 7) * Math.PI) * 1.1, 11.6 + Math.sin((i / 7) * Math.PI) * 0.8, -4).rotation.z = ((i / 7) * Math.PI) - Math.PI / 2;
      put(g, cylM(0.2, 0.2, 5, C, 8), 1.9, 10.5, -4).rotation.z = -0.35;
      const torch = sph(0.55, neon('#fde047', 1.6), 12); put(g, torch, 2.6, 13.2, -4);
      animators.push((t) => { torch.scale.setScalar(1 + Math.sin(t * 6) * 0.1); });
      door(g, -1.7);
      break;
    }
    case 'skyscraper': {
      put(g, rbox(6.2, 7, 5.4, C, 0.25), 0, 3.5, -4);
      put(g, rbox(4.6, 6, 4, C, 0.25), 0, 10, -4);
      put(g, rbox(3, 5, 2.6, C, 0.2), 0, 15.5, -4);
      put(g, cylM(0.12, 0.3, 6, metal(), 8), 0, 21, -4);
      for (let i = 0; i < 6; i++) put(g, rbox(5.6, 0.12, 0.1, neon('#fde68a', 0.8), 0.02), 0, 1.2 + i * 1.1, -1.28);
      door(g, -1.4);
      break;
    }
    case 'crystal': {
      put(g, rbox(6.4, 16, 5, glass(color), 0.3), 0, 8, -4).rotation.z = 0.04;
      put(g, rbox(2.8, 6, 2.2, glass('#bae6fd'), 0.3), 2.6, 3, -1.8);
      door(g, -1.6);
      break;
    }
    case 'bridge': {
      put(g, rbox(18, 0.9, 3.6, mat('#64748b'), 0.1), 0, 2.2, -3);
      for (const sx of [-6, 6]) {
        put(g, rbox(1.2, 11, 1.2, C, 0.1), sx, 5.5, -3);
        put(g, rbox(1.6, 0.8, 4.2, C, 0.1), sx, 10.7, -3);
      }
      for (let i = -4; i <= 4; i++) {
        const y = 10.5 - (6 * (1 - Math.pow(i / 4.5, 2)));
        put(g, cylM(0.05, 0.05, Math.max(0.5, y - 2.4), metal('#94a3b8'), 5), i * 1.3, (y + 2.4) / 2, -3);
      }
      const cab = new THREE.Mesh(new THREE.TorusGeometry(6, 0.1, 6, 24, Math.PI), metal('#cbd5e1')); cab.rotation.set(0, 0, Math.PI); cab.scale.set(1, 0.9, 1); put(g, cab, 0, 10.5, -3);
      put(g, rbox(2.2, 3, 0.5, dark, 0.1), 0, 1.5, -1);
      break;
    }
    case 'dome':
    case 'mosque': {
      put(g, rbox(8, 4, 6.4, C, 0.2), 0, 2, -3.6);
      put(g, cylM(3, 3.2, 2.2, C, 24), 0, 5.1, -3.6);
      const d = sph(3, mat(kind === 'mosque' ? '#e2e8f0' : '#78a8a0'), 24); d.scale.y = 0.95; put(g, d, 0, 6.1, -3.6);
      put(g, cylM(0.12, 0.12, 2, metal(), 6), 0, 9.6, -3.6);
      if (kind === 'mosque') for (const sx of [-4.4, 4.4]) { put(g, cylM(0.4, 0.5, 9, C, 10), sx, 4.5, -1.8); put(g, cone(0.55, 1.4, mat('#0f766e'), 10), sx, 9.7, -1.8); }
      for (let i = -2; i <= 2; i++) put(g, cylM(0.28, 0.28, 3.6, mat('#fafaf9'), 10), i * 1.4, 1.8, -0.5);
      door(g, -0.8);
      break;
    }
    case 'cathedral': {
      put(g, rbox(5.6, 7, 7, C, 0.2), 0, 3.5, -4.2);
      for (const sx of [-2.4, 2.4]) { put(g, rbox(2, 10, 2, C, 0.2), sx, 5, -0.9); put(g, cone(1.5, 3, mat('#52525b'), 4), sx, 11.5, -0.9).rotation.y = Math.PI / 4; }
      const rose = cylM(1, 1, 0.2, glass('#f472b6'), 24); rose.rotation.x = Math.PI / 2; put(g, rose, 0, 6, -0.7);
      put(g, cone(2.8, 3.5, mat('#52525b'), 4), 0, 8.7, -4.2).rotation.y = Math.PI / 4;
      door(g, -0.2, 2, 2.8);
      break;
    }
    case 'pyramid': {
      put(g, cone(6.2, 10, Cm, 4), 0, 5, -4.4).rotation.y = Math.PI / 4;
      put(g, rbox(2.4, 3, 0.5, dark, 0.1), 0, 1.5, -0.9);
      door(g, -0.9, 2, 2.8);
      break;
    }
    case 'arch': {
      put(g, rbox(2.4, 11, 4.4, C, 0.15), -3.6, 5.5, -3.6);
      put(g, rbox(2.4, 11, 4.4, C, 0.15), 3.6, 5.5, -3.6);
      put(g, rbox(10.8, 3.2, 4.4, C, 0.15), 0, 11.8, -3.6);
      put(g, rbox(11.4, 0.6, 4.9, mat('#a8a29e'), 0.1), 0, 13.6, -3.6);
      put(g, rbox(3, 2.4, 0.3, neon('#fde68a', 0.5), 0.05), 0, 1.2, -3.6);
      break;
    }
    case 'wheel': {
      const wheel = new THREE.Group(); put(g, wheel, 0, 8.2, -4);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.2, 8, 40), mat(color)); wheel.add(ring);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const spoke = cylM(0.04, 0.04, 6.4, metal(), 4); spoke.rotation.z = a + Math.PI / 2; spoke.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0); wheel.add(spoke);
        const cap = rbox(0.9, 0.9, 0.9, glass('#7dd3fc'), 0.2); cap.position.set(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 0.3); cap.userData.cap = true; wheel.add(cap);
      }
      for (const sx of [-1, 1]) put(g, cylM(0.25, 0.4, 9.5, metal('#e2e8f0'), 8), sx * 2, 4.5, -2).rotation.z = -sx * 0.22;
      animators.push((t) => { wheel.rotation.z = t * 0.15; wheel.children.forEach((c) => { if (c.userData.cap) c.rotation.z = -wheel.rotation.z; }); });
      put(g, rbox(2.4, 2.4, 0.5, dark, 0.1), 0, 1.2, -0.6);
      break;
    }
    case 'pagoda': {
      for (let i = 0; i < 5; i++) {
        put(g, rbox(5.4 - i * 0.8, 1.7, 4.6 - i * 0.7, mat('#fef3c7'), 0.1), 0, 1.2 + i * 2.5, -4);
        put(g, cone(4.6 - i * 0.8, 1.2, Cm, 4), 0, 2.6 + i * 2.5, -4).rotation.y = Math.PI / 4;
      }
      put(g, cylM(0.1, 0.1, 2.5, metal('#facc15'), 6), 0, 14.2, -4);
      door(g, -1.5, 2, 2.8);
      break;
    }
    case 'sails': {
      for (let i = 0; i < 4; i++) {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(3 - i * 0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(color, { side: THREE.DoubleSide }));
        sh.scale.set(1, 1.5, 0.6); sh.rotation.set(-0.5, 0, 0); put(g, sh, -3 + i * 2.1, 2 + i * 0.4, -3 - i * 0.4);
      }
      put(g, rbox(11, 1.8, 6, mat('#a8a29e'), 0.2), 0, 0.9, -3.4);
      door(g, -0.3, 2, 2.6);
      break;
    }
    case 'castle': {
      put(g, rbox(8, 5, 5.4, C, 0.15), 0, 2.5, -4);
      for (const sx of [-4, 4]) { put(g, cylM(1.4, 1.5, 8, C, 12), sx, 4, -3.2); put(g, cone(1.8, 2.4, mat('#7c2d12'), 12), sx, 9.2, -3.2); }
      for (let i = -3; i <= 3; i++) put(g, rbox(0.8, 0.8, 0.6, C, 0.05), i * 1.1, 5.3, -1.4);
      put(g, cylM(1.2, 1.3, 9, C, 12), 0, 6.5, -5); put(g, cone(1.6, 2, mat('#7c2d12'), 12), 0, 12, -5);
      door(g, -1.3, 2.2, 3);
      break;
    }
    case 'stadium': {
      const bowl = new THREE.Mesh(new THREE.TorusGeometry(5, 1.3, 10, 32), C); bowl.rotation.x = Math.PI / 2; bowl.scale.set(1, 1, 0.8); put(g, bowl, 0, 1.6, -4.5);
      put(g, cylM(3.8, 3.8, 0.2, mat('#16a34a'), 32), 0, 0.5, -4.5);
      for (let i = 0; i < 4; i++) put(g, cylM(0.1, 0.1, 6, metal(), 6), Math.cos(i * 1.57 + 0.78) * 5.6, 3.6, -4.5 + Math.sin(i * 1.57 + 0.78) * 4.4);
      door(g, -0.4, 2.4, 2.6);
      break;
    }
    case 'park': {
      put(g, rbox(9, 0.3, 7, mat('#86efac'), 0.1), 0, 0.15, -3.6);
      const pond = cylM(2.2, 2.2, 0.1, glass('#38bdf8'), 24); put(g, pond, -2, 0.35, -3.2);
      for (const [x, z, s] of [[3, -1.5, 1], [3.6, -5, 1.3], [-3.5, -6, 1.1], [0.5, -6.3, 1.2], [-1, -1.2, 0.8]] as [number, number, number][]) {
        put(g, cylM(0.25 * s, 0.3 * s, 2 * s, mat('#7c4a21'), 8), x, s, z);
        put(g, sph(1.3 * s, mat('#22c55e'), 14), x, 2.8 * s, z);
      }
      put(g, cylM(1.4, 1.4, 0.25, mat('#fafaf9'), 16), 3.4, 0.4, -3.2); put(g, cone(1.8, 1.2, mat('#ef4444'), 16), 3.4, 3.3, -3.2);
      for (const a of [0, 2.1, 4.2]) put(g, cylM(0.08, 0.08, 2.6, mat('#fafaf9'), 6), 3.4 + Math.cos(a) * 1.2, 1.6, -3.2 + Math.sin(a) * 1.2);
      put(g, rbox(2.4, 0.4, 0.4, neon('#fde68a', 0.7), 0.05), 0, 0.5, -0.4);
      break;
    }
    case 'hall': {
      put(g, rbox(9, 5, 6.4, C, 0.2), 0, 2.5, -3.6);
      put(g, cone(5, 1.6, mat('#a8a29e'), 3), 0, 5.8, -0.6).rotation.set(0, 0, 0);
      for (let i = -3; i <= 3; i++) put(g, cylM(0.3, 0.3, 4.6, mat('#fafaf9'), 10), i * 1.25, 2.4, -0.4);
      put(g, rbox(9.6, 0.5, 1.4, mat('#a8a29e'), 0.1), 0, 5, -0.5);
      door(g, -0.8, 2, 2.8);
      break;
    }
    case 'houses': {
      const cols = [color, '#fb923c', '#38bdf8', '#facc15', '#f472b6'];
      for (let i = 0; i < 5; i++) {
        const h = 4 + (i % 3) * 1.4;
        put(g, rbox(2, h, 4, facade(cols[i % cols.length]), 0.15), -4 + i * 2, h / 2, -3.6);
        put(g, cone(1.5, 1.2, mat('#7c2d12'), 4), -4 + i * 2, h + 0.5, -3.6).rotation.y = Math.PI / 4;
        put(g, rbox(0.7, 1, 0.1, mat('#fefce8'), 0.05), -4 + i * 2, h * 0.6, -1.55);
      }
      door(g, -1.5, 1.6, 2.4);
      break;
    }
    case 'beach': {
      put(g, rbox(10, 0.3, 8, mat('#fde68a'), 0.1), 0, 0.15, -3.6);
      put(g, rbox(10, 0.2, 3, glass('#38bdf8'), 0.1), 0, 0.3, -6.6);
      for (const x of [-3, 0.5, 3.4]) { put(g, cylM(0.06, 0.06, 3, mat('#78716c'), 6), x, 1.5, -2.5); put(g, cone(1.5, 0.8, mat(x < 0 ? '#ef4444' : x < 2 ? '#facc15' : '#38bdf8'), 12), x, 3.1, -2.5); }
      put(g, cylM(0.2, 0.3, 6, mat('#7c4a21'), 8), 4, 3, -4.5).rotation.z = 0.15;
      for (let i = 0; i < 6; i++) put(g, cone(0.3, 2.4, mat('#22c55e'), 4), 4 + Math.cos(i * 1.05) * 1.1, 6.2, -4.5 + Math.sin(i * 1.05) * 1.1).rotation.set(Math.sin(i * 1.05) * 1.2, 0, -Math.cos(i * 1.05) * 1.2);
      put(g, rbox(2.2, 0.4, 0.4, neon('#fde68a', 0.7), 0.05), 0, 0.5, -0.4);
      break;
    }
    case 'sphinx': {
      put(g, rbox(7, 2.6, 3.4, Cm, 0.4), 0, 1.3, -3.2);
      put(g, rbox(2.2, 2, 2.2, Cm, 0.4), 0, 3.8, -1.4);
      put(g, sph(1.1, Cm, 16), 0, 5.3, -1.4);
      put(g, rbox(1.6, 0.35, 0.3, mat('#1e293b'), 0.05), 0, 5.4, -0.4);
      put(g, rbox(7.4, 0.9, 1.8, mat('#c2a263'), 0.2), 0, 0.45, -0.7);
      put(g, cone(2.4, 4, mat('#d6a85c'), 4), 5.2, 2, -6).rotation.y = Math.PI / 4;
      put(g, rbox(2, 2.4, 0.4, dark, 0.1), -2.2, 1.2, -0.1);
      break;
    }
    case 'screens': {
      const cols = ['#ec4899', '#22d3ee', '#a3e635', '#f59e0b'];
      for (let i = 0; i < 4; i++) {
        put(g, rbox(2.2, 3 + (i % 2), 0.4, neon(cols[i], 1.3), 0.08), -3.5 + i * 2.4, 4.5 + (i % 2) * 1.4, -4.2 + (i % 2) * 0.8);
        put(g, rbox(2.4, 7 + (i % 2) * 2, 2.4, mat('#1e293b'), 0.2), -3.5 + i * 2.4, 3.5 + (i % 2), -5.8);
      }
      const bar = rbox(9, 0.5, 0.3, neon('#fde047', 1.2), 0.05); put(g, bar, 0, 0.9, -0.4);
      animators.push((t) => { bar.scale.x = 0.8 + Math.sin(t * 3) * 0.2; });
      door(g, -0.5, 2, 2.6);
      break;
    }
  }
  return g;
}
