import { cobbleTexture, graffitiTexture } from '../world/graffiti';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useUI } from '../store/ui';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { AvatarConfig } from '../types';
import { useNet } from '../net/multiplayer';
import type { CharacterRig } from '../world/builders';
import { isRunning, moveFlags, RUN_MULT, stepJump } from '../world/moveFlags';
import { animateCharacter, cylM, facade, glass, makeCharacter, setCharacterCameraYaw, makeLabel, mat, metal, neon, rbox, signTexture, sph } from '../world/builders';
import type { Interior, Station } from './data';
import { currentCityId, currentCityName, landmarkOf } from '../data/landmarks';
import { landmarkArtTexture } from './landmarkArt';
import { CHARACTERS } from '../art/characters';
import { randomLook } from '../art/look';

export interface InteriorInput {
  joy: { x: number; y: number };
  walkTo: string | null;
}

interface Props {
  /** visão em primeira pessoa (anda para onde olha) */
  firstPerson?: boolean;
  interior: Interior;
  avatar: AvatarConfig;
  name: string;
  input: React.MutableRefObject<InteriorInput>;
  onNear: (stationId: string | null) => void;
  paused: boolean;
  highlight: string | null; // estação destacada (próximo passo da missão)
}

const ROOM_W = 26;
const ROOM_D = 17;
const SPEED = 6.5;

/** Posição do ponto de interação (na frente do móvel, voltado para o centro da sala). */
/** Raio de colisão de cada tipo de estação. */
export const stationRadius = (s: Station) =>
  s.model === 'buffet' ? 3.1 : s.model === 'blocks' ? 4.6 : s.model === 'screen' ? 3.4 : s.model === 'table' || s.model === 'bed' ? 2.2 : s.model === 'piggy' || s.model === 'kiosk' ? 1.3 : 2;

/** Ponto onde o jogador fica para interagir (sempre fora da área de colisão). */
export function interactSpot(s: Station): [number, number] {
  const [x, z] = s.pos;
  const off = Math.max(2.2, stationRadius(s) + 1);
  if (s.model === 'door') return [x, z - 1.6];
  if (z < -4) return [x, z + Math.max(2.4, off)];
  if (Math.abs(x) > 8.5) return [x - Math.sign(x) * Math.max(2.4, off), z];
  return [x, z + off];
}

function buildStation(s: Station, accent: string): { group: THREE.Group; animate?: (t: number) => void } {
  const g = new THREE.Group();
  const c = s.color ?? accent;
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  let animate: ((t: number) => void) | undefined;
  const productColors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#f97316'];
  switch (s.model) {
    case 'shelf':
    case 'bookshelf': {
      add(rbox(4.2, 3.4, 1.1, facade(s.model === 'bookshelf' ? '#92400e' : '#f8fafc'), 0.15), 0, 1.7, 0);
      for (let r = 0; r < 3; r++) {
        add(rbox(4, 0.08, 1, metal('#cbd5e1'), 0.02), 0, 0.7 + r * 1, 0.1);
        for (let k = 0; k < 7; k++) {
          const h = 0.5 + ((k * 7 + r * 3) % 4) * 0.08;
          add(rbox(0.42, h, 0.5, mat(s.model === 'bookshelf' ? productColors[(k + r) % 7] : productColors[(k * 3 + r) % 7], { roughness: 0.5 }), 0.06), -1.65 + k * 0.55, 0.75 + r * 1 + h / 2, 0.25);
        }
      }
      add(rbox(4.3, 0.5, 0.1, neon(c, 1.2), 0.05), 0, 3.55, 0.5);
      break;
    }
    case 'crates': {
      for (let k = 0; k < 3; k++) {
        add(rbox(1.3, 0.9, 1.1, mat('#a16207', { roughness: 0.8 }), 0.08), -1.4 + k * 1.4, 0.8, 0);
        for (let f = 0; f < 6; f++) add(sph(0.2, mat(['#ef4444', '#facc15', '#22c55e'][k], { roughness: 0.5 }), 12), -1.7 + k * 1.4 + (f % 3) * 0.3, 1.35, -0.2 + Math.floor(f / 3) * 0.35);
      }
      add(cylM(0.04, 0.04, 2.2, metal(), 8), -2.3, 1.1, -0.4);
      break;
    }
    case 'fridge': {
      add(rbox(4, 3.2, 1.2, facade('#e2e8f0'), 0.2), 0, 1.6, 0);
      add(rbox(3.6, 2.6, 0.1, glass('#bae6fd'), 0.05), 0, 1.7, 0.62);
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 6; k++) add(cylM(0.13, 0.13, 0.55, mat(productColors[(k + r * 2) % 7]), 10), -1.4 + k * 0.56, 0.75 + r * 0.85, 0.2);
      add(rbox(4.1, 0.3, 0.1, neon(c, 1.2), 0.05), 0, 3.3, 0.6);
      break;
    }
    case 'counter': {
      add(rbox(3.6, 1.2, 1.3, facade('#ffffff'), 0.35), 0, 0.6, 0);
      add(rbox(3.7, 0.12, 1.4, mat(c, { roughness: 0.3 }), 0.06), 0, 1.25, 0);
      const scr = add(rbox(0.8, 0.55, 0.06, mat('#0f172a'), 0.04), 0.8, 1.65, 0.1);
      scr.rotation.x = -0.25;
      add(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshBasicMaterial({ color: '#38bdf8', toneMapped: false })), 0.8, 1.66, 0.14).rotation.x = -0.25;
      add(rbox(0.5, 0.15, 0.4, metal('#94a3b8'), 0.05), -0.9, 1.38, 0.2);
      break;
    }
    case 'buffet': {
      add(rbox(6, 1.1, 1.5, facade('#f8fafc'), 0.3), 0, 0.55, 0);
      add(rbox(6.1, 0.1, 1.6, metal('#cbd5e1'), 0.04), 0, 1.15, 0);
      const foods = ['#fef3c7', '#78350f', '#22c55e', '#f97316', '#d97706', '#7f1d1d', '#e2e8f0', '#fde047', '#facc15'];
      foods.forEach((fc, k) => {
        add(rbox(0.58, 0.12, 0.9, metal('#e2e8f0'), 0.04), -2.55 + k * 0.64, 1.25, 0.1);
        const blob = sph(0.22, mat(fc, { roughness: 0.7 }), 12);
        blob.scale.set(1.1, 0.45, 1.6);
        add(blob, -2.55 + k * 0.64, 1.33, 0.1);
      });
      const guard = add(rbox(6, 0.05, 0.9, new THREE.MeshStandardMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.35, metalness: 0.5, roughness: 0.05 }), 0.02), 0, 1.95, 0.1);
      guard.rotation.x = 0.35;
      add(cylM(0.04, 0.04, 0.8, metal(), 8), -2.9, 1.55, -0.3);
      add(cylM(0.04, 0.04, 0.8, metal(), 8), 2.9, 1.55, -0.3);
      // pratos empilhados
      for (let k = 0; k < 5; k++) add(cylM(0.32, 0.28, 0.05, facade('#ffffff'), 20), 3.5, 1.2 + k * 0.06, 0.2);
      break;
    }
    case 'table': {
      add(cylM(1.4, 1.4, 0.12, facade('#ffffff'), 32), 0, 1, 0);
      add(cylM(0.12, 0.2, 1, metal('#64748b'), 12), 0, 0.5, 0);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        const chair = add(rbox(0.7, 0.12, 0.7, mat(c), 0.08), Math.cos(a) * 2, 0.6, Math.sin(a) * 2);
        chair.rotation.y = -a;
        add(cylM(0.05, 0.05, 0.6, metal(), 8), Math.cos(a) * 2, 0.3, Math.sin(a) * 2);
      }
      add(cylM(0.3, 0.25, 0.05, facade('#ffffff'), 16), 0.5, 1.09, 0.3);
      break;
    }
    case 'screen': {
      // "Desenho do ponto turístico": quadro com o desenho do ponto turístico (quando já existe desenho)
      const art = s.id === 'foto' && s.panel?.startsWith('game:foto-') ? landmarkArtTexture(landmarkOf(s.panel.slice(10)), currentCityName()) : null;
      if (art) {
        add(rbox(6.6, 3.9, 0.3, mat('#5b3a12', { roughness: 0.6 }), 0.12), 0, 2.6, 0);
        add(new THREE.Mesh(new THREE.PlaneGeometry(6.3, 3.55), new THREE.MeshBasicMaterial({ map: art, toneMapped: false })), 0, 2.6, 0.17);
        const lamp = add(rbox(2.2, 0.12, 0.3, mat('#1f2937', { metalness: 0.6 }), 0.04), 0, 4.75, 0.35);
        lamp.add(new THREE.PointLight('#fff1c1', 4, 6));
        break;
      }
      add(rbox(6.6, 3.8, 0.3, mat('#0f172a', { metalness: 0.5, roughness: 0.3 }), 0.25), 0, 2.6, 0);
      const tex = signTexture(s.icon + ' ' + s.label, '#0b1a4a', '#7dd3fc', 1024, 512);
      add(new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.4), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), 0, 2.6, 0.17);
      const line = add(rbox(6.2, 0.06, 0.05, neon('#4ade80', 2), 0.02), 0, 1.2, 0.2);
      animate = (t) => (line.position.y = 1.2 + ((t * 0.6) % 2.8));
      break;
    }
    case 'kiosk': {
      add(rbox(1.1, 0.25, 0.8, metal('#64748b'), 0.1), 0, 0.12, 0);
      add(rbox(0.9, 2, 0.35, facade('#f8fafc'), 0.3), 0, 1.2, 0);
      const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.1), new THREE.MeshBasicMaterial({ map: signTexture(s.icon, c, '#ffffff', 256, 256, false), toneMapped: false })), 0, 1.4, 0.18);
      animate = (t) => ((scr.material as THREE.MeshBasicMaterial).color.setScalar(0.85 + Math.sin(t * 2) * 0.15));
      break;
    }
    case 'board': {
      add(rbox(4.4, 2.6, 0.2, mat('#14532d', { roughness: 0.9 }), 0.1), 0, 2.2, 0);
      add(rbox(4.6, 0.12, 0.3, mat('#a16207'), 0.04), 0, 0.85, 0.05);
      add(new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), new THREE.MeshBasicMaterial({ map: signTexture(s.label, '#14532d', '#f8fafc', 1024, 512, false), toneMapped: false })), 0, 2.2, 0.12);
      break;
    }
    case 'desk': {
      add(rbox(3.2, 0.12, 1.4, mat('#e2e8f0', { metalness: 0.3, roughness: 0.3 }), 0.06), 0, 1.05, 0);
      [-1.4, 1.4].forEach((x) => add(rbox(0.12, 1, 1.2, metal('#475569'), 0.04), x, 0.5, 0));
      [-0.7, 0.7].forEach((x) => {
        add(rbox(1.1, 0.7, 0.06, mat('#0f172a'), 0.04), x, 1.55, -0.3);
        add(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshBasicMaterial({ color: x < 0 ? '#22c55e' : '#38bdf8', toneMapped: false })), x, 1.55, -0.26);
      });
      add(rbox(0.7, 0.9, 0.7, mat('#1e293b'), 0.15), 0, 0.6, 1.1);
      break;
    }
    case 'store': {
      add(rbox(5.4, 3.6, 1.6, facade('#ffffff'), 0.3), 0, 1.8, -0.2);
      add(rbox(4.6, 2.2, 0.08, glass('#e0f2fe'), 0.04), 0, 1.5, 0.62);
      add(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.8), new THREE.MeshBasicMaterial({ map: signTexture(s.label, c, '#ffffff', 1024, 180), toneMapped: false })), 0, 3.25, 0.62);
      for (let k = 0; k < 4; k++) add(rbox(0.6, 0.6, 0.4, mat(productColors[k + 1]), 0.12), -1.5 + k, 1.1, 0.3);
      break;
    }
    case 'globe': {
      add(cylM(1.8, 2.1, 0.6, facade('#f8fafc'), 40), 0, 0.3, 0);
      const globe = sph(1.6, new THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#1d4ed8', emissiveIntensity: 0.6, roughness: 0.3 }), 40);
      const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.64, 3), new THREE.MeshStandardMaterial({ color: '#4ade80', wireframe: true, emissive: '#22c55e', emissiveIntensity: 0.8 }));
      globe.add(wire);
      add(globe, 0, 2.6, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 8, 64), neon('#fbbf24', 2));
      ring.rotation.x = 1.2;
      add(ring, 0, 2.6, 0);
      animate = (t) => {
        globe.rotation.y = t * 0.4;
        ring.rotation.z = t * 0.6;
      };
      break;
    }
    case 'vault': {
      add(rbox(3, 3.2, 1, metal('#94a3b8'), 0.3), 0, 1.6, 0);
      const door = add(cylM(1.2, 1.2, 0.3, metal('#e2e8f0'), 40), 0, 1.6, 0.6);
      door.rotation.x = Math.PI / 2;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 24), metal('#facc15'));
      add(wheel, 0, 1.6, 0.8);
      animate = (t) => (wheel.rotation.z = Math.sin(t) * 0.6);
      break;
    }
    case 'blocks': {
      add(rbox(9, 4, 0.3, mat('#020617', { metalness: 0.5, roughness: 0.3 }), 0.2), 0, 2.4, 0);
      const cubes: THREE.Mesh[] = [];
      for (let k = 0; k < 6; k++) {
        cubes.push(add(rbox(0.9, 0.9, 0.9, neon(k % 2 ? '#22d3ee' : '#a78bfa', 1.4), 0.15), -3.75 + k * 1.5, 2.4, 0.7));
        if (k < 5) add(rbox(0.6, 0.08, 0.08, neon('#67e8f9', 2), 0.02), -3 + k * 1.5, 2.4, 0.7);
      }
      animate = (t) => cubes.forEach((cb, k) => (cb.position.y = 2.4 + Math.sin(t * 2 + k) * 0.15));
      break;
    }
    case 'portal': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.25, 16, 48), metal('#fbbf24'));
      add(ring, 0, 1.9, 0);
      const field = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 1.2, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
      add(field, 0, 1.9, 0);
      add(rbox(2.2, 0.3, 1, facade('#f8fafc'), 0.1), 0, 0.15, 0);
      animate = (t) => ((field.material as THREE.MeshStandardMaterial).emissiveIntensity = 1 + Math.sin(t * 3) * 0.4);
      break;
    }
    case 'boutique': {
      // loja de marca: fachada estreita com vitrine e letreiro
      add(rbox(3.8, 3.4, 1.4, facade('#ffffff'), 0.3), 0, 1.7, -0.2);
      add(rbox(3.9, 0.5, 1.5, mat(c, { roughness: 0.4 }), 0.12), 0, 3.25, -0.2);
      add(rbox(3.2, 2, 0.08, glass('#e0f2fe'), 0.04), 0, 1.35, 0.52);
      add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.42), new THREE.MeshBasicMaterial({ map: signTexture(s.label, c, '#ffffff', 1024, 120), toneMapped: false })), 0, 3.25, 0.56);
      for (let k = 0; k < 3; k++) add(rbox(0.55, 0.55 + k * 0.15, 0.35, mat(productColors[(k * 2 + s.label.length) % productColors.length]), 0.12), -0.9 + k * 0.9, 0.6, 0.25);
      break;
    }
    case 'bed': {
      add(rbox(2.4, 0.5, 3.6, mat('#a16207', { roughness: 0.7 }), 0.12), 0, 0.35, 0);
      add(rbox(2.3, 0.35, 3.4, mat('#f8fafc', { roughness: 0.9 }), 0.15), 0, 0.75, 0);
      add(rbox(2.3, 0.2, 2.2, mat(c, { roughness: 0.9 }), 0.1), 0, 0.98, 0.55);
      add(rbox(1.2, 0.3, 0.6, mat('#ffffff', { roughness: 0.9 }), 0.15), 0, 1.05, -1.3);
      add(rbox(2.5, 1.6, 0.25, mat('#92400e', { roughness: 0.6 }), 0.1), 0, 0.9, -1.85);
      break;
    }
    case 'wardrobe': {
      add(rbox(2.6, 3.6, 1.1, mat('#b45309', { roughness: 0.6 }), 0.12), 0, 1.8, 0);
      add(rbox(0.04, 3.3, 0.04, mat('#78350f'), 0.01), 0, 1.8, 0.57);
      [-0.25, 0.25].forEach((x) => add(sph(0.07, metal('#facc15'), 10), x, 1.8, 0.6));
      add(rbox(1, 1.6, 0.05, glass('#e0f2fe'), 0.03), -0.65, 2.2, 0.58);
      break;
    }
    case 'piggy': {
      add(cylM(0.8, 0.9, 1, facade('#f8fafc'), 24), 0, 0.5, 0);
      const pig = add(sph(0.7, mat('#f9a8d4', { roughness: 0.4 }), 24), 0, 1.55, 0);
      pig.scale.set(1.25, 1, 1);
      add(cylM(0.22, 0.22, 0.25, mat('#f472b6'), 16), 0.85, 1.55, 0).rotation.z = Math.PI / 2;
      [-0.35, 0.35].forEach((z) => add(sph(0.16, mat('#f472b6'), 10), -0.35, 2.1, z));
      add(rbox(0.4, 0.05, 0.1, mat('#111827'), 0.02), 0, 2.24, 0);
      const coin = add(cylM(0.18, 0.18, 0.05, metal('#facc15'), 20), 0, 2.7, 0);
      coin.rotation.x = Math.PI / 2;
      animate = (t) => {
        coin.position.y = 2.3 + ((t * 0.8) % 1) * 0.6;
        coin.rotation.y = t * 4;
      };
      break;
    }
    case 'pc': {
      add(rbox(2.6, 0.12, 1.2, mat('#e7e5e4', { roughness: 0.5 }), 0.05), 0, 1.05, 0);
      [-1.15, 1.15].forEach((x) => add(rbox(0.1, 1, 1.1, mat('#78716c'), 0.03), x, 0.5, 0));
      add(rbox(1.5, 0.95, 0.08, mat('#0f172a'), 0.04), 0, 1.75, -0.3);
      const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.8), new THREE.MeshBasicMaterial({ map: signTexture(s.icon, '#1e3a8a', '#ffffff', 256, 160, false), toneMapped: false })), 0, 1.75, -0.25);
      add(rbox(0.9, 0.04, 0.3, mat('#334155'), 0.02), 0, 1.13, 0.2);
      add(rbox(0.7, 0.9, 0.7, mat(c), 0.15), 0, 0.6, 1);
      animate = (t) => ((scr.material as THREE.MeshBasicMaterial).color.setScalar(0.85 + Math.sin(t * 2) * 0.15));
      break;
    }
    case 'door': {
      const fr = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.15, 12, 32, Math.PI), neon(accent, 2));
      add(fr, 0, 0.1, 0);
      add(rbox(3, 0.05, 1.6, mat(accent, { emissive: accent, emissiveIntensity: 0.4 }), 0.02), 0, 0.03, 0);
      break;
    }
  }
  return { group: g, animate };
}

/** Quadro com um gráfico de linha (subindo) ou de pizza, como nos escritórios de investimento. */
function chartTexture(kind: 'line' | 'bars' | 'pie', accent: string, seed: number) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 180;
  const x = c.getContext('2d')!;
  x.fillStyle = '#0f172a';
  x.fillRect(0, 0, 256, 180);
  x.strokeStyle = 'rgba(148,163,184,.25)';
  for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 36); x.lineTo(256, i * 36); x.stroke(); }
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  if (kind === 'line') {
    x.strokeStyle = '#4ade80';
    x.lineWidth = 5;
    x.beginPath();
    let y = 150;
    for (let i = 0; i <= 12; i++) { y = Math.max(20, Math.min(165, y - 8 + (rnd() - 0.45) * 30)); if (i === 0) x.moveTo(10, y); else x.lineTo(10 + i * 20, y); }
    x.stroke();
  } else if (kind === 'bars') {
    for (let i = 0; i < 7; i++) { const h = 30 + rnd() * 110 + i * 6; x.fillStyle = i % 2 ? accent : '#38bdf8'; x.fillRect(18 + i * 33, 170 - h, 22, h); }
  } else {
    let a = -Math.PI / 2;
    ['#38bdf8', '#4ade80', '#facc15', accent, '#f472b6'].forEach((col, i) => { const part = [0.35, 0.25, 0.18, 0.12, 0.1][i] * Math.PI * 2; x.fillStyle = col; x.beginPath(); x.moveTo(128, 90); x.arc(128, 90, 70, a, a + part); x.fill(); a += part; });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Lugar livre para um móvel de decoração: longe de todas as estações (para não entrar dentro de uma lousa ou balcão). */
function freeSpot(interior: Interior) {
  return (x: number, z: number, r: number) => interior.stations.every((st) => st.model === 'door' || Math.hypot(st.pos[0] - x, st.pos[1] - z) > stationRadius(st) + r + 1.2);
}

/** Móveis de decoração que existem nesta sala (mesma regra para desenhar e para a colisão). */
export function decorFurniture(interior: Interior) {
  const free = freeSpot(interior);
  const wx = ROOM_W / 2 - 0.2;
  return { cabinets: free(-wx + 0.6, -2.8, 1.2), sofa: free(-wx + 1.2, 2.2, 1.8), cooler: free(wx - 0.5, 6.6, 0.6) };
}

/** obstáculos das paisagens abertas (árvores, bancos, quiosques...): preenchido ao montar a cena */
const SCN_COLS: { x: number; z: number; r: number }[] = [];
const col = (x: number, z: number, r: number) => { SCN_COLS.push({ x, z, r }); };
/** área onde dá para andar: nos lugares abertos vai até o final da avenida/parque/praia/beco */
type Area = { minX: number; maxX: number; minZ: number; maxZ: number; alley?: { z: number; hw: number } };
function areaOf(kind: string | undefined): Area | null {
  if (kind === 'paulista') return { minX: -19.5, maxX: 19.5, minZ: -100, maxZ: 7.9 };
  if (kind === 'beco') return { minX: -12.3, maxX: 12.3, minZ: -38.5, maxZ: 7.9, alley: { z: -8.3, hw: 4.2 } };
  if (kind === 'beach') return { minX: -30, maxX: 30, minZ: -13, maxZ: 26 };
  if (kind === 'park' || kind === 'ibirapuera' || kind === 'centralpark' || kind === 'palmengarten' || kind === 'lekki') return { minX: -28, maxX: 28, minZ: -30, maxZ: 21 };
  return null;
}

/** obstáculos do parque dentro da área de passeio (os enfeites ficam nos cantos e fora dela) */
const PARK_COLLIDERS: { x: number; z: number; r: number }[] = [{ x: -12, z: -7.4, r: 0.9 }, { x: 12, z: -7.4, r: 0.9 }];

/** Paisagem de parque em volta da área das atividades: gramado até o horizonte, árvores, lago, flores, bancos e postes. */
/** Praias (Tarkwa Bay, Bondi, Ilhas de Toronto…): ao entrar, a pessoa está na areia, de frente para o mar */
/** Avenida Paulista por dentro: a avenida a céu aberto, com calçadas largas, prédios altos dos dois lados,
 *  ciclovia vermelha no meio, semáforos, ipês, o MASP e a FIESP (pirâmide) lá no fundo */
function buildPaulistaScenery(scene: THREE.Scene) {
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; scene.add(o); return o; };
  // avenida que continua até o horizonte e calçadas
  const road = new THREE.Mesh(new THREE.PlaneGeometry(26, 120), mat('#4b5563', { roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, -0.03, -50); road.receiveShadow = true; scene.add(road);
  const bike = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 120), mat('#b91c1c'));
  bike.rotation.x = -Math.PI / 2; bike.position.set(0, -0.02, -50); scene.add(bike);
  for (let z = -10; z > -110; z -= 6) for (const x of [-6.5, 6.5]) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 2.6), mat('#ffffff')); ln.rotation.x = -Math.PI / 2; ln.position.set(x, -0.01, z); scene.add(ln); }
  for (const sx of [-1, 1]) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 140), mat('#cbd5e1', { roughness: 0.85 }));
    walk.position.set(sx * 17, 0.1, -40); walk.receiveShadow = true; scene.add(walk);
  }
  // prédios dos dois lados: torres de vidro, prédios de concreto, Conjunto Nacional (baixo e comprido)
  const winTex = (base: string, glassC: string) => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const x = c.getContext('2d')!; x.fillStyle = base; x.fillRect(0, 0, 64, 128);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i * 5 + j * 3) % 7 === 0 ? '#fde68a' : glassC; x.fillRect(i * 16 + 3, j * 8 + 2, 10, 5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  const looks: [string, string][] = [['#e2e8f0', '#1e3a8a'], ['#94a3b8', '#0f172a'], ['#7fb3d5', '#1e40af'], ['#d6d3d1', '#334155'], ['#cbd5e1', '#0c4a6e'], ['#a8a29e', '#1f2937']];
  let k = 0;
  for (const sx of [-1, 1]) {
    let z = 10;
    while (z > -110) {
      const w = 8 + (k % 3) * 2, d = 9 + (k % 2) * 3, h = 18 + ((k * 13) % 26);
      const [b, gl] = looks[k % looks.length];
      const t = winTex(b, gl); t.repeat.set(Math.round(d / 4), Math.round(h / 8));
      const tw = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.15 })), sx * (21 + w / 2), h / 2, z - d / 2);
      tw.castShadow = false;
      if (k % 3 === 0) add(cylM(0.15, 0.15, 6, mat('#e2e8f0', { metalness: 0.6 }), 6), sx * (21 + w / 2), h + 3, z - d / 2); // antena
      if (k % 4 === 1) add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 3, d * 0.6), mat(b)), sx * (21 + w / 2), h + 1.5, z - d / 2);
      z -= d + 1.5;
      k++;
    }
  }
  // FIESP (pirâmide escura com a fachada inclinada) no fundo, à direita, e o MASP vermelho à esquerda
  const fiesp = add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 9, 26, 4), mat('#334155', { metalness: 0.4, roughness: 0.35 })), 30, 13, -96); fiesp.rotation.y = Math.PI / 4;
  const red = mat('#dc2626');
  for (const x of [-38, -24]) add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 9, 1.4), red), x, 4.5, -70);
  add(new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 1.6), red), -31, 9.2, -70);
  add(new THREE.Mesh(new THREE.BoxGeometry(14, 4, 7), mat('#1f2937')), -31, 6.2, -72);
  // canteiros com ipês e postes
  for (let z = 6; z > -80; z -= 9) for (const sx of [-1, 1]) {
    const x = sx * 14.6;
    col(x, z, 0.6); col(sx * 18.5, z - 4.5, 0.35);
    add(cylM(0.18, 0.25, 2.6, mat('#5b3a1f'), 8), x, 1.5, z);
    add(sph(1.4, mat((Math.abs(z) / 9 + (sx > 0 ? 1 : 0)) % 2 < 1 ? '#facc15' : '#d946ef', { roughness: 0.85 }), 12), x, 3.6, z);
    add(cylM(0.08, 0.1, 6, mat('#475569', { metalness: 0.6 }), 8), sx * 18.5, 3.2, z - 4.5);
    add(sph(0.3, mat('#fff7d6', { emissive: '#fde68a', emissiveIntensity: 0.8 }), 8), sx * 18.2, 6.2, z - 4.5);
  }
  // semáforos e faixa de pedestre no começo da avenida
  for (let i = 0; i < 8; i++) { const zb = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4), mat('#ffffff')); zb.rotation.x = -Math.PI / 2; zb.position.set(-9 + i * 2.6 > 12 ? 12 : -9.1 + i * 2.6, -0.005, 10); zb.rotation.z = Math.PI / 2; scene.add(zb); }
  for (const sx of [-1, 1]) {
    col(sx * 13.4, -11, 0.35);
    add(cylM(0.1, 0.1, 4.5, mat('#1f2937'), 8), sx * 13.4, 2.25, -11);
    const box = add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 0.5), mat('#111827')), sx * 13.4, 4.6, -11);
    box.castShadow = false;
    [['#ef4444', 0.4], ['#facc15', 0], ['#22c55e', -0.4]].forEach(([c, dy]) => add(sph(0.14, mat(c as string, { emissive: c as string, emissiveIntensity: c === '#22c55e' ? 1.4 : 0.15 }), 8), sx * 13.4, 4.6 + (dy as number), -10.72));
  }
  // carros parados mais ao fundo
  for (const [x, z, c] of [[-9, -24, '#ef4444'], [9, -34, '#f8fafc'], [-9, -46, '#facc15'], [9, -58, '#3b82f6']] as [number, number, string][]) {
    col(x, z - 1, 1.3); col(x, z + 1, 1.3);
    add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 4.2), mat(c, { metalness: 0.3, roughness: 0.4 })), x, 0.7, z);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.8, 2.2), mat('#0f172a', { metalness: 0.4, roughness: 0.2 })), x, 1.5, z + 0.2);
  }
  // pelas calçadas: bancas de jornal, carrinho de pipoca, bancos, bicicletário e ponto de ônibus
  const banca = (x: number, z: number) => {
    col(x, z, 1.6);
    add(rbox(2.6, 2.2, 1.6, mat('#166534'), 0.08), x, 1.1, z);
    add(rbox(2.9, 0.15, 2.0, mat('#14532d'), 0.03), x, 2.3, z);
    for (let i = 0; i < 6; i++) add(rbox(0.35, 0.45, 0.04, mat(['#ef4444', '#facc15', '#3b82f6', '#f8fafc', '#ec4899', '#22c55e'][i]), 0.01), x - 1.0 + i * 0.4, 1.4, z + Math.sign(-x) * 0.82);
  };
  banca(-17.5, -20); banca(17.5, -44); banca(-17.5, -66);
  { const x = 17, z = -16; col(x, z, 1.1); add(rbox(1.4, 1.0, 0.9, mat('#dc2626'), 0.08), x, 0.9, z); add(rbox(1.2, 0.6, 0.8, mat('#fef3c7', { transparent: true, opacity: 0.8 }), 0.04), x, 1.7, z); for (const dz of [-0.5, 0.5]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 6, 14), mat('#111827')), x, 0.3, z + dz); w.rotation.y = Math.PI / 2; } }
  const bench2 = (x: number, z: number) => { col(x, z, 1.0); add(rbox(0.5, 0.1, 2, mat('#b45309'), 0.02), x, 0.5, z); add(rbox(0.1, 0.4, 2, mat('#b45309'), 0.02), x + Math.sign(x) * 0.25, 0.8, z); for (const dz of [-0.8, 0.8]) add(rbox(0.4, 0.5, 0.08, mat('#1f2937'), 0.01), x, 0.25, z + dz); };
  for (const z of [-28, -52, -76, -90]) { bench2(-17, z); bench2(17, z - 6); }
  { const x = -17.5, z = -40; col(x, z, 0.8); for (let i = 0; i < 4; i++) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 6, 14, Math.PI), mat('#64748b', { metalness: 0.6 })), x, 0, z - 0.9 + i * 0.6); r.rotation.y = Math.PI / 2; } }
  { const x = 17.6, z = -60; col(x, z - 1, 1.1); col(x, z + 1, 1.1); add(rbox(0.12, 2.6, 3.2, mat('#bae6fd', { transparent: true, opacity: 0.5 }), 0.02), x + 0.6, 1.3, z); add(rbox(1.4, 0.12, 3.4, mat('#334155'), 0.02), x, 2.65, z); add(rbox(0.4, 0.08, 2.6, mat('#475569'), 0.02), x + 0.3, 0.5, z); }
  // faixas de pedestre no meio da avenida
  for (const zc of [-38, -70]) for (let i = 0; i < 8; i++) { const zb = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3), mat('#ffffff')); zb.rotation.x = -Math.PI / 2; zb.rotation.z = Math.PI / 2; zb.position.set(-9.1 + i * 2.6, -0.004, zc); scene.add(zb); }
  for (const [x, y, z] of [[-20, 30, -90], [16, 34, -100], [40, 28, -80]] as [number, number, number][]) { const cl = add(sph(5, mat('#ffffff', { roughness: 1 }), 12), x, y, z); cl.scale.set(1.8, 0.6, 1); cl.castShadow = false; }
}

/** Beco do Batman por dentro: um beco a céu aberto com muros e casinhas cobertos de grafite por todo lado */
function buildBecoScenery(scene: THREE.Scene) {
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; scene.add(o); return o; };
  const gm = (seed: number, rx: number, ry = 1) => { const t = graffitiTexture(seed).clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
  const ct = cobbleTexture().clone(); ct.needsUpdate = true; ct.repeat.set(8, 14);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(40, 70), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.95 }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, -0.02, -14); street.receiveShadow = true; scene.add(street);
  // muros laterais em blocos de alturas diferentes, cada um com um grafite
  let seed = 31;
  for (const sx of [-1, 1]) {
    let z = 10;
    while (z > -40) {
      const len = 5 + ((seed * 7) % 4);
      const h = 5 + ((seed * 3) % 4);
      const zc = z - len / 2;
      const x = sx * (zc < -8.5 ? 5.5 : 13.6);
      add(new THREE.Mesh(new THREE.BoxGeometry(1.2, h, len), gm(seed++, len / 7)), x, h / 2, zc);
      add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, len + 0.1), mat('#7c2d12')), x, h + 0.12, zc);
      if (seed % 2) for (let k = 0; k < 3; k++) add(sph(0.5 + (k % 2) * 0.2, mat(k % 2 ? '#16a34a' : '#22c55e', { roughness: 0.9 }), 10), x + sx * 0.3, h + 0.5, zc - len / 3 + k * len / 3);
      z -= len;
    }
  }
  // muro do fundo do pátio com o beco continuando atrás (perspectiva) e fundo do beco
  for (const sx of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(8.4, 7, 1), gm(60 + sx, 1.2)), sx * 9.6, 3.5, -8.9);
  add(new THREE.Mesh(new THREE.BoxGeometry(12, 8, 1), gm(70, 1.6)), 0, 4, -40);
  // casinhas com portas e janelas, também grafitadas, nos cantos da frente
  for (const [x, z, s] of [[-11.5, 7.5, 71], [11.5, 7.5, 72]] as [number, number, number][]) {
    add(new THREE.Mesh(new THREE.BoxGeometry(4, 4.4, 3), gm(s, 0.6)), x, 2.2, z);
    add(cylM(0.01, 2.9, 1.3, mat('#991b1b'), 4), x, 5.05, z).rotation.y = Math.PI / 4;
  }
  col(-11.5, 7.5, 2.4); col(11.5, 7.5, 2.4); col(11.6, 1, 0.8);
  // ao longo do beco: vasos com plantas, bicicleta, artista com cavalete, banquinho e latas de spray
  for (const [x, z] of [[-3.6, -12], [3.6, -16], [-3.6, -22], [3.6, -28], [-3.6, -34]] as [number, number][]) {
    col(x, z, 0.6);
    add(cylM(0.4, 0.3, 0.7, mat('#c2410c'), 12), x, 0.35, z);
    add(sph(0.6, mat('#16a34a', { roughness: 0.9 }), 10), x, 1.1, z);
  }
  { col(3.4, -20, 0.9); for (const dz of [-0.5, 0.5]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 16), mat('#111827')), 3.4, 0.38, -20 + dz); w.rotation.y = 0; } add(rbox(0.06, 0.06, 1.0, mat('#0ea5e9'), 0.01), 3.4, 0.6, -20); }
  { col(-3.2, -26, 1.0); const legs = mat('#78350f'); for (const dx of [-0.3, 0.3]) add(cylM(0.04, 0.04, 1.6, legs, 5), -3.2 + dx, 0.8, -26); const cv = add(rbox(1.0, 0.8, 0.05, gm(91, 0.2), 0.01), -3.2, 1.5, -25.9); cv.rotation.x = -0.15;
    add(cylM(0.18, 0.2, 0.9, mat('#7c3aed'), 8), -2.2, 0.75, -25.6); add(sph(0.2, mat('#a16207'), 8), -2.2, 1.4, -25.6); }
  { col(3.4, -32, 1.0); add(rbox(1.6, 0.1, 0.5, mat('#a16207'), 0.02), 3.4, 0.5, -32); for (const dx of [-0.6, 0.6]) add(rbox(0.08, 0.5, 0.4, mat('#1f2937'), 0.01), 3.4 + dx, 0.25, -32); }
  for (const [x, z, c] of [[-3.2, -18, '#f472b6'], [-3.0, -18.3, '#22d3ee'], [3.1, -36, '#a3e635']] as [number, number, string][]) add(cylM(0.1, 0.1, 0.36, mat(c, { metalness: 0.4 }), 10), x, 0.18, z);
  // varal de luzinhas atravessando o beco
  for (let i = 0; i < 4; i++) {
    const z = -2 - i * 8;
    const w = i === 0 ? 27 : 11;
    add(rbox(w, 0.04, 0.04, mat('#111827'), 0.01), 0, 5.6, z);
    for (let k = 0; k < (i === 0 ? 14 : 6); k++) add(sph(0.12, mat('#fff7d6', { emissive: ['#fde68a', '#f472b6', '#67e8f9'][k % 3], emissiveIntensity: 1.3 }), 8), -w / 2 + 1 + k * ((w - 2) / ((i === 0 ? 14 : 6) - 1)), 5.45, z);
  }
  // latas de spray, escada e um banquinho
  for (const [x, z, c] of [[-10, 3, '#ec4899'], [-9.6, 3.3, '#22d3ee'], [10.2, -5, '#facc15'], [9.8, -5.3, '#a3e635']] as [number, number, string][]) add(cylM(0.12, 0.12, 0.42, mat(c, { metalness: 0.4 }), 10), x, 0.21, z);
  for (let k = 0; k < 5; k++) add(rbox(1, 0.07, 0.08, mat('#a16207'), 0.01), 11.6, 0.5 + k * 0.6, 1).rotation.z = 0;
  for (const dx of [-0.5, 0.5]) add(rbox(0.08, 3.2, 0.08, mat('#a16207'), 0.01), 11.6 + dx, 1.6, 1);
  // céu: algumas nuvens
  for (const [x, y, z] of [[-14, 18, -50], [10, 20, -55], [26, 17, -45]] as [number, number, number][]) { const cl = add(sph(4, mat('#ffffff', { roughness: 1 }), 12), x, y, z); cl.scale.set(1.8, 0.6, 1); cl.castShadow = false; }
}

function buildBeachScenery(scene: THREE.Scene, animators: ((t: number) => void)[]) {
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); o.castShadow = true; scene.add(o); return o; };
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), mat('#f1dcaa', { roughness: 1 }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.02, 22); sand.receiveShadow = true; scene.add(sand);
  // o mar: água turquesa até o horizonte, faixa de espuma e ondas que vão e voltam
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), mat('#1ea7c9', { roughness: 0.25, metalness: 0.2 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, -72); scene.add(sea);
  const shallow = new THREE.Mesh(new THREE.PlaneGeometry(200, 6), mat('#5fd3df', { roughness: 0.3, transparent: true, opacity: 0.9 }));
  shallow.rotation.x = -Math.PI / 2; shallow.position.set(0, -0.03, -14.5); scene.add(shallow);
  const foams: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.6), mat('#ffffff', { transparent: true, opacity: 0.85 }));
    f.rotation.x = -Math.PI / 2; f.position.set(0, -0.01, -11.8 - i * 2.5); scene.add(f); foams.push(f);
  }
  animators.push((t) => foams.forEach((f, i) => { f.position.z = -11.8 - i * 2.5 + Math.sin(t * 0.9 + i * 1.3) * 0.8; (f.material as THREE.MeshStandardMaterial).opacity = 0.55 + 0.35 * Math.sin(t * 0.9 + i * 1.3 + 1); }));
  // coqueiros
  const palm = (x: number, z: number, h = 5, lean = 0.15) => {
    col(x, z, 0.5);
    const tr = add(cylM(0.16, 0.24, h, mat('#a0703c'), 7), x, h / 2, z); tr.rotation.z = lean;
    const tx = x - Math.sin(lean) * h / 2;
    for (let i = 0; i < 8; i++) { const lf = add(rbox(2.6, 0.06, 0.5, mat(i % 2 ? '#15803d' : '#16a34a'), 0.02), tx + Math.cos(i * 0.8) * 1.1, h - 0.1, z + Math.sin(i * 0.8) * 1.1); lf.rotation.y = -i * 0.8; lf.rotation.z = -0.45; }
    for (let i = 0; i < 3; i++) add(sph(0.2, mat('#7c5a2b'), 8), tx + (i - 1) * 0.25, h - 0.45, z);
  };
  for (const [x, z, h, l] of [[-15, 6, 5.5, 0.2], [-17, -2, 6, -0.1], [15.5, 5, 5, -0.2], [17, -3, 6.2, 0.15], [-22, 10, 5.8, 0.1], [23, 9, 5.2, -0.15], [-28, 2, 6, 0.2], [29, 1, 6.4, -0.1]] as [number, number, number, number][]) palm(x, z, h, l);
  // guarda-sóis listrados, cangas e espreguiçadeiras (fora da área de passeio)
  const cols = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e', '#ec4899'];
  const umbrella = (x: number, z: number, k: number) => {
    col(x, z, 0.35);
    add(cylM(0.05, 0.05, 2.6, mat('#f8fafc'), 6), x, 1.3, z);
    const top = add(new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.7, 10), mat(cols[k % cols.length])), x, 2.7, z);
    top.castShadow = true;
    const towel = add(rbox(1.0, 0.03, 1.9, mat(cols[(k + 2) % cols.length]), 0.01), x + 1.2, 0.02, z + 0.3); towel.rotation.y = 0.2;
  };
  [[-13, 9], [-9, 11.5], [9.5, 11.5], [13, 9], [-20, 4], [20, 3], [-24, 18], [-14, 22], [-4, 19], [6, 24], [16, 20], [26, 14], [-27, -4], [27, -6], [0, 28]].forEach(([x, z], k) => umbrella(x, z, k));
  // barracas de coco, rede de vôlei, pranchas fincadas e bolas
  const stall = (x: number, z: number, c: string) => {
    col(x, z, 1.7);
    add(rbox(2.4, 1.1, 1.4, mat('#a16207'), 0.06), x, 0.55, z);
    for (const sx of [-1.1, 1.1]) add(cylM(0.06, 0.06, 2.4, mat('#78350f'), 6), x + sx, 1.2, z + 0.6);
    const roof = add(rbox(2.8, 0.12, 2.0, mat(c), 0.03), x, 2.45, z); roof.rotation.x = 0.12;
    for (let i = 0; i < 4; i++) add(sph(0.2, mat('#65a30d'), 8), x - 0.8 + i * 0.5, 1.25, z);
  };
  stall(-18, 26, '#22c55e'); stall(19, 27, '#f59e0b');
  { col(-2, 14, 0.4); col(4, 14, 0.4); for (const x of [-2, 4]) add(cylM(0.06, 0.06, 2.6, mat('#f8fafc'), 6), x, 1.3, 14); const net = add(rbox(6, 0.9, 0.03, mat('#e5e7eb', { transparent: true, opacity: 0.75 }), 0.01), 1, 2.1, 14); net.castShadow = false; }
  for (const [x, z, c] of [[24, 24, '#ef4444'], [25, 24.6, '#3b82f6'], [-28, 12, '#facc15']] as [number, number, string][]) { col(x, z, 0.4); const b = add(rbox(0.55, 2.2, 0.1, mat(c), 0.2), x, 1.0, z); b.rotation.z = 0.12; }
  for (const [x, z] of [[3, 17], [-12, 16], [14, 6]] as [number, number][]) add(sph(0.3, mat('#f8fafc'), 12), x, 0.3, z);
  for (const [x, z] of [[-11, 10.5], [11, 10.5]] as [number, number][]) { const ch = add(rbox(0.7, 0.08, 1.8, mat('#fafafa'), 0.02), x, 0.45, z); ch.rotation.x = -0.25; }
  // posto de salva-vidas, barcos no mar e um castelo de areia
  add(cylM(0.08, 0.08, 3, mat('#f8fafc'), 6), -20.5, 1.5, -6); add(cylM(0.08, 0.08, 3, mat('#f8fafc'), 6), -19.3, 1.5, -6);
  add(rbox(2, 1.2, 1.6, mat('#ef4444'), 0.05), -19.9, 3.4, -6);
  add(rbox(2.2, 0.15, 1.8, mat('#f8fafc'), 0.02), -19.9, 4.1, -6);
  col(-19.9, -6, 1.4); col(8, -9.6, 0.9);
  const boats: THREE.Object3D[] = [];
  for (const [x, z, c] of [[-8, -24, '#f97316'], [10, -30, '#2563eb'], [26, -40, '#16a34a']] as [number, number, string][]) {
    const b = new THREE.Group();
    const hull = rbox(3, 0.5, 1, mat(c), 0.15); hull.position.y = 0.2; b.add(hull);
    const mast = cylM(0.05, 0.05, 2.6, mat('#f8fafc'), 5); mast.position.y = 1.5; b.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 3), mat('#ffffff')); sail.position.set(0.5, 1.6, 0); sail.scale.z = 0.15; b.add(sail);
    boats.push(add(b, x, 0, z));
  }
  animators.push((t) => boats.forEach((b, i) => { b.position.y = Math.sin(t * 1.4 + i) * 0.12; b.rotation.z = Math.sin(t * 1.1 + i) * 0.06; b.position.x += Math.sin(t * 0.2 + i) * 0.004; }));
  add(rbox(1, 0.6, 1, mat('#e8c98a'), 0.05), 8, 0.3, -9.6); add(cylM(0.25, 0.3, 0.9, mat('#e8c98a'), 8), 8, 1, -9.6);
  // nuvens e sol
  add(sph(3, mat('#fde68a', { emissive: '#fbbf24', emissiveIntensity: 0.8 }), 20), 30, 22, -70);
  for (const [x, y, z] of [[-25, 16, -50], [5, 19, -60], [35, 15, -45]] as [number, number, number][]) for (let i = 0; i < 3; i++) add(sph(2.2 - i * 0.4, mat('#ffffff'), 12), x + i * 2.4, y + (i % 2) * 0.6, z);
}

function buildParkScenery(scene: THREE.Scene, ibira: boolean, cpark = false, lekki = false) {
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); o.castShadow = true; scene.add(o); return o; };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), mat('#57b35a', { roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  // trilhas de terra que saem da área central
  for (const [x, z, w, d] of [[0, 12, 3, 8], [-19, -1, 12, 2.6], [19, 1, 12, 2.6], [0, -13, 3, 9]] as [number, number, number, number][]) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat('#d6c29a', { roughness: 1 }));
    t.rotation.x = -Math.PI / 2; t.position.set(x, 0.01, z); t.receiveShadow = true; scene.add(t);
  }
  const greens = ['#15803d', '#16a34a', '#22c55e', '#4d7c0f', '#65a30d', '#166534'];
  const tree = (x: number, z: number, s: number, k: number) => {
    col(x, z, 0.55 * s + 0.25);
    add(cylM(0.22 * s, 0.32 * s, 2.2 * s, mat('#7c4a21'), 8), x, 1.1 * s, z);
    const c1 = add(sph(1.5 * s, mat(greens[k % greens.length], { roughness: 0.85 }), 12), x, 2.9 * s, z); c1.scale.y = 0.85;
    add(sph(1.0 * s, mat(greens[(k + 2) % greens.length], { roughness: 0.85 }), 10), x + 0.7 * s, 3.4 * s, z + 0.3 * s);
  };
  const palm = (x: number, z: number) => {
    col(x, z, 0.5);
    add(cylM(0.14, 0.2, 4.2, mat('#a16207'), 6), x, 2.1, z);
    for (let i = 0; i < 7; i++) { const lf = add(rbox(2.2, 0.06, 0.45, mat('#15803d'), 0.02), x + Math.cos(i) * 0.9, 4.1, z + Math.sin(i) * 0.9); lf.rotation.y = -i; lf.rotation.z = -0.4; }
  };
  // fileiras de árvores em volta (fora da área de passeio) e bosques no horizonte
  let k = 0;
  for (let x = -24; x <= 24; x += 4) { tree(x + (k % 2), -12.5 - (k % 3), 1 + (k % 3) * 0.15, k); k++; }
  for (let x = -24; x <= 24; x += 5) { if (Math.abs(x) > 3) tree(x, 12 + (k % 3), 0.9 + (k % 2) * 0.2, k); k++; }
  for (let z = -9; z <= 9; z += 3.5) { tree(-16 - (k % 2), z, 1.1, k++); tree(16 + (k % 2), z, 1.05, k++); }
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; tree(Math.cos(a) * (36 + (i % 4) * 3), Math.sin(a) * (34 + (i % 3) * 3), 1.6 + (i % 3) * 0.3, i); }
  palm(-14, 7.5); palm(14, 7.5);
  // lago com fonte (lado direito, fora da área)
  const lake = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.1, 40), glass('#38bdf8')); lake.scale.set(6, 1, 3.6); lake.position.set(21, 0.04, -6); scene.add(lake);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 40), mat('#9ca3af')); rim.scale.set(6.3, 1, 3.9); rim.position.set(21, 0.02, -6); scene.add(rim);
  add(cylM(0.08, 0.25, 3, mat('#e0f2fe', { transparent: true, opacity: 0.8 }), 8), 21, 1.5, -6);
  col(21, -6, 3.9); col(17.5, -6, 3.2); col(24.5, -6, 3.2);
  // canteiros de flores nos cantos
  for (const [x, z] of [[-11.6, 7.2], [11.6, 7.2], [-12, -7.4], [12, -7.4]] as [number, number][]) {
    add(cylM(1.1, 1.2, 0.35, mat('#a16207'), 18), x, 0.17, z);
    for (let f = 0; f < 12; f++) { const a = f * 0.52; add(sph(0.18, mat(['#f472b6', '#facc15', '#f87171', '#a78bfa'][f % 4]), 8), x + Math.cos(a) * 0.7, 0.5, z + Math.sin(a) * 0.7); }
  }
  // bancos de praça e postes de luz pela borda
  const bench = (x: number, z: number, ry: number) => {
    const b = new THREE.Group();
    const wood = mat('#b45309'), iron = mat('#1f2937');
    for (let i = 0; i < 3; i++) { const sl = rbox(2.2, 0.08, 0.18, wood, 0.02); sl.position.set(0, 0.55, -0.2 + i * 0.2); b.add(sl); }
    for (let i = 0; i < 2; i++) { const bk = rbox(2.2, 0.16, 0.06, wood, 0.02); bk.position.set(0, 0.8 + i * 0.22, -0.32); b.add(bk); }
    for (const sx of [-0.95, 0.95]) { const lg = rbox(0.08, 0.55, 0.5, iron, 0.01); lg.position.set(sx, 0.27, -0.05); b.add(lg); }
    b.position.set(x, 0, z); b.rotation.y = ry; scene.add(b);
    col(x, z, 1.1);
  };
  bench(-6, 8.3, Math.PI); bench(6, 8.3, Math.PI); bench(-13.4, 0, Math.PI / 2); bench(13.4, 0, -Math.PI / 2);
  for (const [x, z] of [[-13.5, 4], [13.5, 4], [-13.5, -4], [13.5, -4], [-9, -9], [9, -9]] as [number, number][]) {
    col(x, z, 0.35);
    add(cylM(0.07, 0.09, 3.6, mat('#1f2937'), 8), x, 1.8, z);
    add(sph(0.3, neon('#fef3c7', 1.2), 10), x, 3.7, z);
  }
  if (lekki) {
    // Lekki Conservation Centre: floresta fechada e a passarela suspensa nas copas (a mais longa da África)
    const rope = mat('#a16207'), plank = mat('#8b5a2b'), net = mat('#f59e0b');
    for (let i = 0; i < 30; i++) { const x = -30 + i * 2.1; tree(x, -18 - (i % 3) * 2, 1.9 + (i % 4) * 0.3, i); }
    const pts: [number, number, number][] = [[-22, 9, -15], [-12, 11, -17], [-2, 9.5, -15.5], [8, 11.5, -17.5], [18, 9, -15]];
    for (const [x, y, z] of pts) { col(x, z, 0.8); add(cylM(0.35, 0.45, y, mat('#5b3a1f'), 8), x, y / 2, z); add(rbox(2.4, 0.3, 2.4, plank, 0.05), x, y, z); }
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1];
      const n = 14;
      for (let k = 1; k < n; k++) {
        const t = k / n, sag = Math.sin(t * Math.PI) * 1.4;
        const x = ax + (bx - ax) * t, y = ay + (by - ay) * t - sag, z = az + (bz - az) * t;
        const pl = add(rbox(0.7, 0.08, 1.2, plank, 0.02), x, y, z); pl.rotation.y = Math.atan2(-(bz - az), bx - ax);
        if (k % 2 === 0) for (const side of [-0.6, 0.6]) add(cylM(0.03, 0.03, 1.0, net, 4), x, y + 0.5, z + side);
      }
      for (const side of [-0.6, 0.6]) {
        const len = Math.hypot(bx - ax, bz - az);
        const r = add(cylM(0.04, 0.04, len, rope, 4), (ax + bx) / 2, (ay + by) / 2 - 0.4, (az + bz) / 2 + side);
        r.rotation.z = Math.PI / 2; r.rotation.y = Math.atan2(-(bz - az), bx - ax);
      }
    }
    // macaquinhos nas árvores e placa da reserva
    for (const [x, y, z] of [[-9, 6.5, -13], [11, 7, -14], [-18, 6, -12]] as [number, number, number][]) { add(sph(0.35, mat('#6b4423'), 10), x, y, z); add(sph(0.22, mat('#8b5e3c'), 8), x, y + 0.45, z); }
    add(rbox(4, 1.4, 0.2, mat('#14532d'), 0.05), 0, 2.4, -10.5);
  }
  if (ibira) {
    // Ibirapuera: a Oca, a Marquise e o Obelisco ao fundo
    const white = mat('#f8fafc', { roughness: 0.55 });
    const oca = add(sph(5, white, 32), -15, 0, -22); oca.scale.set(1, 0.6, 1);
    col(-15, -22, 5.3); col(-2, -34, 1.8);
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; const w = add(cylM(0.35, 0.35, 0.1, mat('#1e293b'), 12), -15 + Math.sin(a) * 4.5, 1.6, -22 + Math.cos(a) * 4.5); w.rotation.x = Math.PI / 2; w.rotation.z = -a; }
    const shp = new THREE.Shape(); shp.moveTo(-9, 0); shp.bezierCurveTo(-5, 3, -2, -2, 2, 1); shp.bezierCurveTo(5, 3, 8, 0, 9, -1.5); shp.lineTo(9, -3.5); shp.bezierCurveTo(6, -1.5, 4, -0.5, 2, -1.5); shp.bezierCurveTo(-2, -4, -5, 0.5, -9, -2.5); shp.closePath();
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.25, bevelEnabled: false }), white); slab.rotation.x = -Math.PI / 2; add(slab, 6, 3, -19);
    for (let x = -1; x <= 14; x += 2.5) add(cylM(0.1, 0.1, 3, mat('#e7e5e4'), 8), x, 1.5, -20 + Math.sin(x) * 0.8);
    add(cylM(0.5, 1.2, 22, mat('#e5e0d4'), 4), -2, 11, -34);
    add(new THREE.Mesh(new THREE.ConeGeometry(0.55, 2, 4), mat('#e5e0d4')), -2, 23, -34);
  }
  if (cpark) {
    // Central Park: a Bow Bridge sobre o lago, o Castelo Belvedere na pedra e os arranha-céus de Manhattan em volta
    const iron = mat('#e7e2d3', { roughness: 0.5 });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 40), glass('#3b82c4')); water.scale.set(14, 1, 4); water.position.set(-2, 0.03, -21); scene.add(water);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(6, 0.25, 8, 40, Math.PI), iron); arc.scale.set(1, 0.28, 1); arc.position.set(-2, 0, -21); scene.add(arc);
    add(rbox(12.4, 0.2, 1.6, mat('#d6cfbd'), 0.05), -2, 1.75, -21);
    for (let x = -7.6; x <= 3.6; x += 0.8) add(cylM(0.05, 0.05, 0.7, iron, 6), x, 2.2, -20.3), add(cylM(0.05, 0.05, 0.7, iron, 6), x, 2.2, -21.7);
    add(rbox(4, 4, 4, mat('#8a8578'), 0.3), 14, 2, -24);
    col(14, -24, 3); for (const x of [-15, -12, 7, 10]) col(x, -21, 2.6);
    add(rbox(2.4, 3.2, 2.4, mat('#a8a29e'), 0.05), 14, 5.6, -24);
    add(cylM(0.8, 0.8, 4.4, mat('#a8a29e'), 12), 15.4, 6.2, -23);
    add(new THREE.Mesh(new THREE.ConeGeometry(1, 1.6, 12), mat('#475569')), 15.4, 9.2, -23);
    for (let i = 0; i < 7; i++) { const sky = add(rbox(5, 18 + (i % 3) * 8, 5, mat(['#cbd5e1', '#94a3b8', '#e2e8f0', '#a3b1c6'][i % 4]), 0.1), -30 + i * 10, 9 + (i % 3) * 4, -52); sky.castShadow = false; }
  }
  // coisas espalhadas pelo parque inteiro: piqueniques, quiosque de sorvete, parquinho, bicicletas e canteiros
  const picnic = (x: number, z: number, c: string) => {
    const bl = add(rbox(2.2, 0.03, 1.6, mat(c), 0.01), x, 0.03, z); bl.rotation.y = (x * 7) % 1.5;
    add(rbox(0.6, 0.4, 0.4, mat('#a16207'), 0.05), x + 0.5, 0.22, z); add(sph(0.12, mat('#ef4444'), 8), x - 0.4, 0.13, z + 0.3); add(sph(0.12, mat('#facc15'), 8), x - 0.2, 0.13, z - 0.3);
  };
  [[-20, 16, '#ef4444'], [8, 22, '#3b82f6'], [22, 18, '#f59e0b'], [-24, -6, '#ec4899'], [-6, 26, '#22c55e']].forEach(([x, z, c]) => picnic(x as number, z as number, c as string));
  const kiosk = (x: number, z: number, top: string, label: string) => {
    col(x, z, 1.6);
    add(rbox(2.2, 1.2, 1.6, mat('#f8fafc'), 0.08), x, 0.6, z);
    add(new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.9, 4), mat(top)), x, 2.3, z).rotation.y = Math.PI / 4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cylM(0.05, 0.05, 1.2, mat('#94a3b8'), 6), x + sx * 1.0, 1.8, z + sz * 0.7);
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g2 = c.getContext('2d')!; g2.fillStyle = top; g2.fillRect(0, 0, 256, 64); g2.fillStyle = '#fff'; g2.font = 'bold 34px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(label, 128, 34);
    const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.Mesh(new THREE.PlaneGeometry(2, 0.5), new THREE.MeshStandardMaterial({ map: tt })), x, 1.0, z + 0.82).castShadow = false;
  };
  kiosk(-22, 22, '#ec4899', '🍦 SORVETE'); kiosk(24, -20, '#16a34a', '🥥 ÁGUA DE COCO');
  // parquinho: balanço e escorregador
  { const px = 20, pz = 24; col(px, pz, 2.4);
    for (const sx of [-1.4, 1.4]) add(cylM(0.07, 0.07, 3, mat('#ef4444'), 6), px + sx, 1.5, pz);
    add(cylM(0.07, 0.07, 3, mat('#ef4444'), 6), px, 3, pz).rotation.z = Math.PI / 2;
    for (const sx of [-0.6, 0.6]) add(rbox(0.6, 0.06, 0.3, mat('#facc15'), 0.02), px + sx, 0.7, pz);
    const sl = add(rbox(0.8, 0.08, 3, mat('#3b82f6'), 0.03), px - 4, 1.0, pz); sl.rotation.x = 0.55; col(px - 4, pz, 1.4); }
  // bicicletas paradas e mais canteiros
  for (const [x, z] of [[-27, 10], [27, 6], [-10, -26]] as [number, number][]) { col(x, z, 0.8); for (const dx of [-0.5, 0.5]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 16), mat('#111827')), x + dx, 0.38, z); w.rotation.y = Math.PI / 2; } add(rbox(1.0, 0.06, 0.06, mat('#dc2626'), 0.01), x, 0.6, z); }
  for (const [x, z] of [[-26, 26], [12, 28], [-28, -24], [27, 28]] as [number, number][]) { col(x, z, 1.3); add(cylM(1.1, 1.2, 0.35, mat('#a16207'), 18), x, 0.17, z); for (let f = 0; f < 10; f++) { const a = f * 0.63; add(sph(0.18, mat(['#f472b6', '#facc15', '#f87171', '#a78bfa'][f % 4]), 8), x + Math.cos(a) * 0.7, 0.5, z + Math.sin(a) * 0.7); } }
  // nuvens
  for (let i = 0; i < 8; i++) {
    const cl = new THREE.Group();
    for (let j = 0; j < 4; j++) { const p = sph(1.4 + (j % 2) * 0.6, mat('#ffffff', { roughness: 1 }), 10); p.position.set(j * 1.5, (j % 2) * 0.5, 0); cl.add(p); }
    cl.position.set(-40 + i * 11, 18 + (i % 3) * 3, -45 + (i % 2) * 10); scene.add(cl);
  }
}

function decorateBusiness(scene: THREE.Scene, accent: string, animators: ((t: number) => void)[], free: (x: number, z: number, r: number) => boolean) {
  const wallX = ROOM_W / 2 - 0.2;
  // letreiro de cotações correndo no alto da parede do fundo
  {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 64;
    const x = c.getContext('2d')!;
    x.fillStyle = '#020617';
    x.fillRect(0, 0, 2048, 64);
    x.font = 'bold 38px system-ui, sans-serif';
    x.textBaseline = 'middle';
    let px = 20;
    for (const [k, v, up] of [['IW-500', '+0,8%', 1], ['ENRG3', '+1,2%', 1], ['BNCO4', '-0,4%', 0], ['AGRO3', '+2,1%', 1], ['TECH3', '+0,6%', 1], ['OURO', '+0,3%', 1], ['DÓLAR', '-0,2%', 0], ['TESOURO', '+0,1%', 1]] as const) {
      x.fillStyle = '#e2e8f0';
      x.fillText(k, px, 34);
      px += x.measureText(k).width + 12;
      x.fillStyle = up ? '#4ade80' : '#f87171';
      const tx = `${up ? '▲' : '▼'} ${v}`;
      x.fillText(tx, px, 34);
      px += x.measureText(tx).width + 46;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(1.4, 1);
    const tk = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W - 2, 0.55), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    tk.position.set(0, 5.05, -ROOM_D / 2 + 0.12);
    scene.add(tk);
    animators.push((t) => (tex.offset.x = (t * 0.04) % 1));
  }
  // quadros com gráficos nas paredes laterais
  ([[-1, -5.6, 'line'], [-1, 4.6, 'pie'], [1, -5.9, 'bars'], [1, 5.2, 'line']] as const).forEach(([sd, z, kind], i) => {
    const fr = rbox(0.12, 1.75, 2.4, mat('#1f2937', { metalness: 0.4, roughness: 0.4 }), 0.04);
    fr.position.set(sd * wallX, 2.9, z);
    scene.add(fr);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.55), new THREE.MeshBasicMaterial({ map: chartTexture(kind, accent, 7 + i * 13), toneMapped: false }));
    pic.position.set(sd * (wallX - 0.08), 2.9, z);
    pic.rotation.y = -sd * Math.PI / 2;
    scene.add(pic);
  });
  // relógio de parede
  {
    const face = cylM(0.62, 0.62, 0.08, facade('#ffffff'), 32);
    face.rotation.z = Math.PI / 2;
    face.position.set(-wallX + 0.02, 4.3, -0.5);
    scene.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.06, 8, 32), metal('#334155'));
    ring.rotation.y = Math.PI / 2;
    ring.position.copy(face.position);
    scene.add(ring);
    const hand = (len: number, w: number) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, len, w), mat('#0f172a'));
      m.position.y = len / 2;
      g.add(m);
      g.position.set(-wallX + 0.08, 4.3, -0.5);
      scene.add(g);
      return g;
    };
    const hh = hand(0.32, 0.06);
    const mh = hand(0.5, 0.04);
    animators.push((t) => { mh.rotation.x = -t * 0.5; hh.rotation.x = -t * 0.04 - 1; });
  }
  // arquivos de metal e um sofá de espera encostados na parede esquerda; bebedouro de água
  if (free(-wallX + 0.6, -2.8, 1.2)) for (let k = 0; k < 2; k++) {
    const cab = rbox(0.9, 1.6, 1, metal('#94a3b8'), 0.06);
    cab.position.set(-wallX + 0.6, 0.8, -3.3 + k * 1.05);
    scene.add(cab);
    for (let d = 0; d < 3; d++) {
      const hd = rbox(0.06, 0.06, 0.35, metal('#e2e8f0'), 0.02);
      hd.position.set(-wallX + 1.08, 0.35 + d * 0.5, -3.3 + k * 1.05);
      scene.add(hd);
    }
  }
  if (free(-wallX + 1.2, 2.2, 1.8)) {
    const sofa = new THREE.Group();
    const cushion = mat(accent, { roughness: 0.85 });
    const seat = rbox(1, 0.45, 2.8, cushion, 0.15);
    seat.position.set(0, 0.45, 0);
    const backr = rbox(0.3, 0.9, 2.8, cushion, 0.12);
    backr.position.set(-0.45, 0.85, 0);
    const armA = rbox(1, 0.7, 0.25, cushion, 0.1);
    armA.position.set(0, 0.55, 1.4);
    const armB = armA.clone();
    armB.position.z = -1.4;
    sofa.add(seat, backr, armA, armB);
    sofa.position.set(-wallX + 0.75, 0, 2.2);
    scene.add(sofa);
    const table = cylM(0.45, 0.45, 0.06, glass('#e0f2fe'), 20);
    table.position.set(-wallX + 2.1, 0.55, 2.2);
    scene.add(table);
    const leg = cylM(0.05, 0.05, 0.55, metal('#475569'), 8);
    leg.position.set(-wallX + 2.1, 0.27, 2.2);
    scene.add(leg);
    const mag = rbox(0.35, 0.03, 0.45, mat('#f43f5e'), 0.01);
    mag.position.set(-wallX + 2.05, 0.6, 2.1);
    scene.add(mag);
  }
  if (free(wallX - 0.5, 6.6, 0.6)) {
    const base = rbox(0.55, 1.1, 0.55, facade('#f8fafc'), 0.08);
    base.position.set(wallX - 0.5, 0.55, 6.6);
    scene.add(base);
    const bottle = cylM(0.24, 0.24, 0.6, new THREE.MeshStandardMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.7, roughness: 0.1 }), 16);
    bottle.position.set(wallX - 0.5, 1.4, 6.6);
    scene.add(bottle);
  }
  // tapete de entrada com a cor do lugar
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.4), new THREE.MeshStandardMaterial({ color: accent, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.02, 5.3);
  rug.receiveShadow = true;
  scene.add(rug);
}

/** Ambiente interno 3D: sala temática com pontos de interação. */
export default function Interior3D({ interior, avatar, name, input, onNear, paused, highlight, firstPerson = false }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ onNear, paused, highlight, firstPerson });
  propsRef.current = { onNear, paused, highlight, firstPerson };

  useEffect(() => {
    const mount = mountRef.current!;
    const mobile = window.matchMedia('(max-width: 800px)').matches || 'ontouchstart' in window;
    const renderer = new THREE.WebGLRenderer({ antialias: !mobile });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = !mobile;
    mount.appendChild(renderer.domElement);
    // se o aparelho perder a placa de vídeo (pouca memória), recria a cena em vez de ficar uma tela vazia
    const onLost = (e: Event) => {
      e.preventDefault();
      setTimeout(() => useUI.getState().bumpGl(), 300);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    const scene = new THREE.Scene();
    // parques não são prédios: o "interior" vira uma paisagem ao ar livre (gramado, céu, árvores, lago e bancos)
    const parkKind = landmarkOf(interior.id)?.kind;
    const beach = parkKind === 'beach';
    const beco = parkKind === 'beco';
    const paulista = parkKind === 'paulista';
    const outdoor = beach || beco || paulista || parkKind === 'park' || parkKind === 'ibirapuera' || parkKind === 'centralpark' || parkKind === 'palmengarten' || parkKind === 'lekki';
    scene.background = outdoor ? new THREE.Color('#9fd8ff') : new THREE.Color(interior.wall).multiplyScalar(0.55);
    if (outdoor) scene.fog = new THREE.Fog('#c7ecff', 30, 70);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    scene.add(new THREE.HemisphereLight('#ffffff', '#94a3b8', 0.9));
    const sun = new THREE.DirectionalLight('#fff7ed', 1.8);
    sun.position.set(6, 16, 10);
    sun.castShadow = !mobile;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera as THREE.OrthographicCamera;
    sc.left = -16;
    sc.right = 16;
    sc.top = 16;
    sc.bottom = -16;
    scene.add(sun);
    const camera = new THREE.PerspectiveCamera(48, mount.clientWidth / mount.clientHeight, 0.1, 200);

    // piso em placas
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d')!;
    if (paulista) {
      // asfalto da avenida com faixas brancas e a ciclovia vermelha no canteiro central
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2500; i++) { ctx.fillStyle = ['#525c6b', '#434c59', '#5a6473'][i % 3]; ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(224, 0, 64, 512);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(222, 0, 3, 512); ctx.fillRect(287, 0, 3, 512);
      for (const x of [96, 400]) for (let y = 0; y < 512; y += 64) ctx.fillRect(x, y, 6, 34);
    } else if (beco) {
      // paralelepípedo cinza do beco
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(0, 0, 512, 512);
      for (let j = 0; j < 16; j++) for (let i = 0; i < 17; i++) {
        const g = 115 + Math.floor(Math.random() * 55);
        ctx.fillStyle = `rgb(${g},${g - 4},${g - 10})`;
        ctx.fillRect(i * 32 - (j % 2) * 16 + 2, j * 32 + 2, 28, 28);
      }
    } else if (beach) {
      // areia clarinha com grãos
      ctx.fillStyle = '#f3dfb0';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = ['#e8d099', '#f8e8c4', '#dcc188', '#fff3d6'][i % 4];
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }
    } else if (outdoor) {
      // grama com tufos de tons diferentes
      ctx.fillStyle = '#5cb85c';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = ['#4caf50', '#66bb6a', '#7cc96f', '#43a047', '#8bd27a'][i % 5];
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 6);
      }
    } else {
      ctx.fillStyle = interior.floor;
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          ctx.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.05)';
          ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
        }
    }
    const floorTex = new THREE.CanvasTexture(c);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(3, 2);
    if (outdoor) floorTex.repeat.set(6, 4);
    if (paulista) floorTex.repeat.set(1, 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: outdoor ? 0.95 : 0.35, metalness: outdoor ? 0 : 0.1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const beachAnims: ((t: number) => void)[] = [];
    SCN_COLS.length = 0;
    const area = outdoor ? areaOf(parkKind) : null;
    if (paulista) buildPaulistaScenery(scene);
    else if (beco) buildBecoScenery(scene);
    else if (beach) buildBeachScenery(scene, beachAnims);
    else if (outdoor) buildParkScenery(scene, parkKind === 'ibirapuera', parkKind === 'centralpark', parkKind === 'lekki');
    else {
    // paredes (fundo e laterais) com faixa de luz
    const wallM = new THREE.MeshStandardMaterial({ color: interior.wall, roughness: 0.6 });
    const back = new THREE.Mesh(new RoundedWall(ROOM_W, 6), wallM);
    back.position.set(0, 3, -ROOM_D / 2);
    back.receiveShadow = true;
    scene.add(back);
    [-1, 1].forEach((sd) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, ROOM_D), wallM);
      w.position.set((sd * ROOM_W) / 2, 2, 0);
      w.receiveShadow = true;
      scene.add(w);
      const strip = rbox(0.06, 0.12, ROOM_D - 1, neon(interior.accent, 1.3), 0.03);
      strip.position.set(sd * (ROOM_W / 2 - 0.2), 3.7, 0);
      scene.add(strip);
    });
    const topStrip = rbox(ROOM_W - 1, 0.12, 0.06, neon(interior.accent, 1.3), 0.03);
    topStrip.position.set(0, 5.6, -ROOM_D / 2 + 0.2);
    scene.add(topStrip);
    // luminárias
    for (let i = -1; i <= 1; i++) {
      const l = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 8, 32), neon('#fefce8', 2));
      l.rotation.x = Math.PI / 2;
      l.position.set(i * 8, 7, -1);
      scene.add(l);
    }
    // plantas decorativas
    [[-12, 6.5], [12, 6.5], [-12, -7.5], [12, -7.5]].forEach(([x, z]) => {
      const pot = cylM(0.45, 0.35, 0.8, facade('#f8fafc'), 16);
      pot.position.set(x, 0.4, z);
      scene.add(pot);
      const leaf = sph(0.75, mat('#16a34a', { roughness: 0.8 }), 14);
      leaf.position.set(x, 1.3, z);
      scene.add(leaf);
    });

    }
    // estações
    const animators: ((t: number) => void)[] = [...beachAnims];
    // decoração de escritório/negócio (menos em casa): letreiro de cotações, quadros com gráficos, relógio, arquivos, sofá e tapete
    if (!outdoor && !interior.stations.some((st) => st.model === 'bed')) decorateBusiness(scene, interior.accent, animators, freeSpot(interior));
    const spots: { id: string; x: number; z: number; ring: THREE.Mesh; beacon: THREE.Group; label: THREE.Sprite }[] = [];
    const colliders: { x: number; z: number; r: number }[] = [];
    if (outdoor) {
      // árvores, lago, bancos, quiosques e carros: ninguém atravessa
      for (const c of SCN_COLS) colliders.push(c);
      if (!beco && !paulista) for (const c of PARK_COLLIDERS) colliders.push(c);
    } else if (!interior.stations.some((st) => st.model === 'bed')) {
      const wx = ROOM_W / 2 - 0.2;
      const df = decorFurniture(interior);
      if (df.sofa) colliders.push({ x: -wx + 0.9, z: 1.4, r: 0.9 }, { x: -wx + 0.9, z: 3.0, r: 0.9 }, { x: -wx + 2.1, z: 2.2, r: 0.55 });
      if (df.cabinets) colliders.push({ x: -wx + 0.6, z: -2.8, r: 0.9 });
      if (df.cooler) colliders.push({ x: wx - 0.5, z: 6.6, r: 0.5 });
    }
    for (const s of interior.stations) {
      const { group, animate } = buildStation(s, interior.accent);
      const [x, z] = s.pos;
      group.position.set(x, 0, z);
      if (s.model !== 'door' && Math.abs(x) > 8.5 && z > -4) group.rotation.y = -Math.sign(x) * Math.PI / 2;
      group.traverse((o) => {
        o.castShadow = true;
        o.userData.station = s.id;
      });
      scene.add(group);
      if (animate) animators.push(animate);
      if (s.model !== 'door') colliders.push({ x, z, r: stationRadius(s) });
      const [ix, iz] = interactSpot(s);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.0, 32), new THREE.MeshBasicMaterial({ color: interior.accent, transparent: true, opacity: 0.7, toneMapped: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(ix, 0.04, iz);
      scene.add(ring);
      const label = makeLabel(`${s.icon} ${s.label}`, { bg: '#ffffff', border: s.color ?? interior.accent, size: 0.62 });
      label.position.set(x, s.model === 'door' ? 2.6 : s.model === 'screen' || s.model === 'blocks' ? 5.2 : s.model === 'kiosk' || s.model === 'desk' ? 3.0 : 4.2, z);
      scene.add(label);
      // farol do próximo passo
      // seta VERMELHA pequena apontando para baixo: "comece por aqui" (vai para o próximo ponto a cada passo feito)
      const beacon = new THREE.Group();
      const red = new THREE.MeshBasicMaterial({ color: '#dc2626' });
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.66, 4), red);
      arrow.rotation.x = Math.PI;
      arrow.position.y = 0.6;
      beacon.add(arrow);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.2), red);
      shaft.position.y = 1.2;
      beacon.add(shaft);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
      pillar.position.y = -1;
      beacon.add(pillar);
      beacon.position.set(ix, 2.6, iz);
      beacon.visible = false;
      scene.add(beacon);
      spots.push({ id: s.id, x: ix, z: iz, ring, beacon, label });
      // atendente
      if (s.staff) {
        // atendente: cada um com um visual diferente, usando a cor do lugar como uniforme
        const seed = spots.length * 31 + s.id.length * 7 + interior.accent.charCodeAt(2) + [...(currentCityId() + interior.id)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 99991, 0) * 13;
        const look = randomLook(seed);
        const npc = makeCharacter({ ...CHARACTERS[0].avatar, look: { ...look, topColor: /^#[0-9a-f]{6}$/i.test(interior.accent) ? interior.accent : look.topColor, top: look.top === 'regata' ? 'polo' : look.top } }, 2.7);
        const zz = Math.abs(x) > 8.5 && z > -4 ? z : z - 1.4;
        const xx = Math.abs(x) > 8.5 && z > -4 ? x + Math.sign(x) * 1.4 : x;
        npc.group.position.set(xx, 0, zz);
        scene.add(npc.group);
        animators.push((t) => animateCharacter(npc, t + spots.length, false, 0));
      }
    }

    // jogador
    const rig = makeCharacter(avatar);
    const entry = interior.stations.find((s) => s.model === 'door')!;
    rig.group.position.set(entry.pos[0], 0, entry.pos[1] - 2.6);
    scene.add(rig.group);
    const nameLabel = makeLabel(name, { bg: '#1e3a8a', fg: '#ffffff', border: '#fbbf24', size: 0.6 });
    nameLabel.position.y = 3.8;
    rig.group.add(nameLabel);

    // entrada
    const keys = new Set<string>();
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.type === 'keydown') {
        keys.add(e.key.toLowerCase());
        if (e.key.toLowerCase() === 'j' && !e.repeat && !e.ctrlKey && !e.metaKey) moveFlags.jump = true;
      } else keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    const jumpSt = { y: 0, v: 0 };
    let target: THREE.Vector3 | null = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down: { x: number; y: number } | null = null;
    // primeira pessoa: começa olhando para o fundo da loja (onde ficam os balcões)
    let fpYaw = Math.PI;
    let fpPitch = -0.08;
    let lookLast: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
      lookLast = { x: e.clientX, y: e.clientY };
    };
    const onLook = (e: PointerEvent) => {
      if (!lookLast || !propsRef.current.firstPerson || propsRef.current.paused) return;
      // só gira o olhar enquanto o botão/dedo está apertado (senão a visão derivava sozinha ao mover o mouse)
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
        lookLast = null;
        return;
      }
      fpYaw -= (e.clientX - lookLast.x) * 0.005;
      fpPitch = Math.max(-0.5, Math.min(0.35, fpPitch - (e.clientY - lookLast.y) * 0.003));
      lookLast = { x: e.clientX, y: e.clientY };
    };
    renderer.domElement.addEventListener('pointermove', onLook);
    renderer.domElement.addEventListener('pointerleave', () => (lookLast = null));
    const onUp = (e: PointerEvent) => {
      lookLast = null;
      if (!down || propsRef.current.paused) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 10) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(scene.children, true).find((h) => h.object.userData.station);
      if (hit) {
        const sp = spots.find((p) => p.id === hit.object.userData.station)!;
        target = new THREE.Vector3(sp.x, 0, sp.z);
      } else {
        const g = raycaster.intersectObject(floor)[0];
        if (g) target = g.point.clone().setY(0);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const camOffset = new THREE.Vector3(0, 13.5, 14);
    let followK = 0;
    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      const portrait = mount.clientHeight > mount.clientWidth;
      camOffset.set(0, portrait ? 19 : 13.5, portrait ? 17 : 14);
      camera.fov = portrait ? 60 : 48;
      camera.near = 1; // vista de cima: mais precisão de profundidade (sem tapete/piso piscando)
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    onResize();
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    let lastNear: string | null = null;
    const pl = rig.group.position;
    // seta vermelha no chão, ao lado do avatar, que gira apontando para o próximo ponto enquanto você anda
    const floorArrow = (() => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.9); sh.lineTo(0.55, 0.2); sh.lineTo(0.2, 0.2); sh.lineTo(0.2, -0.7); sh.lineTo(-0.2, -0.7); sh.lineTo(-0.2, 0.2); sh.lineTo(-0.55, 0.2); sh.closePath();
      const g = new THREE.ShapeGeometry(sh);
      g.scale(0.55, 0.55, 1);
      g.rotateX(-Math.PI / 2); // deitada no chão, apontando para -z
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.9, depthWrite: false }));
      m.renderOrder = 5;
      m.visible = false;
      const holder = new THREE.Group();
      holder.add(m);
      scene.add(holder);
      return { holder, m };
    })();
    camera.position.set(pl.x, camOffset.y, pl.z + camOffset.z);
    // jogadores remotos que estão neste mesmo lugar
    const remotes = new Map<string, { rig: CharacterRig; avatarKey: string }>();
    let lastSend = -1;
    if (typeof navigator !== 'undefined' && navigator.webdriver) (window as unknown as Record<string, unknown>).__iwInt = { remotes, id: interior.id, pos: () => [pl.x, pl.z], cols: () => colliders };
    const loop = () => {
      setCharacterCameraYaw(0);
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const p = propsRef.current;
      let mx = 0;
      let mz = 0;
      if (!p.paused && p.firstPerson) {
        // primeira pessoa: anda para onde olha (W/S frente/trás, A/D de lado, ←/→ ou arrastar para virar)
        let fwd = 0;
        let side = 0;
        let turn = 0;
        if (keys.has('w') || keys.has('arrowup')) fwd += 1;
        if (keys.has('s') || keys.has('arrowdown')) fwd -= 1;
        if (keys.has('a')) side -= 1;
        if (keys.has('d')) side += 1;
        if (keys.has('arrowleft')) turn += 1;
        if (keys.has('arrowright')) turn -= 1;
        const j = input.current.joy;
        if (Math.abs(j.x) + Math.abs(j.y) > 0.15) {
          fwd += -j.y;
          if (Math.abs(j.x) > 0.35) turn += -Math.sign(j.x) * (Math.abs(j.x) - 0.35) * 1.4;
        }
        fpYaw += turn * dt * 2.2;
        if (Math.abs(fwd) > 0.05 || Math.abs(side) > 0.05) {
          mx = Math.sin(fpYaw) * fwd - Math.cos(fpYaw) * side;
          mz = Math.cos(fpYaw) * fwd + Math.sin(fpYaw) * side;
        }
      }
      if (!p.paused) {
        if (!p.firstPerson) {
          if (keys.has('w') || keys.has('arrowup')) mz -= 1;
          if (keys.has('s') || keys.has('arrowdown')) mz += 1;
          if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
          if (keys.has('d') || keys.has('arrowright')) mx += 1;
          const j = input.current.joy;
          if (Math.abs(j.x) + Math.abs(j.y) > 0.15) {
            mx += j.x;
            mz += j.y;
          }
        }
        if (input.current.walkTo) {
          const sp = spots.find((s) => s.id === input.current.walkTo);
          if (sp) target = new THREE.Vector3(sp.x, 0, sp.z);
          input.current.walkTo = null;
        }
      }
      if (mx || mz) target = null;
      else if (target) {
        const dx = target.x - pl.x;
        const dz = target.z - pl.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.25) target = null;
        else {
          mx = dx / d;
          mz = dz / d;
        }
      }
      const jumpY = stepJump(jumpSt, dt);
      pl.y = jumpY;
      const len = Math.hypot(mx, mz);
      const moving = len > 0.01 && !p.paused;
      if (moving) {
        const spd = SPEED * (isRunning(keys) ? RUN_MULT : 1);
        let nx = pl.x + (mx / len) * spd * Math.min(1, len) * dt;
        let nz = pl.z + (mz / len) * spd * Math.min(1, len) * dt;
        const stepLen = spd * Math.min(1, len) * dt;
        for (const cl of colliders) {
          const ddx = nx - cl.x;
          const ddz = nz - cl.z;
          const dd = Math.hypot(ddx, ddz);
          if (dd < cl.r) {
            nx = cl.x + (ddx / (dd || 1)) * cl.r;
            nz = cl.z + (ddz / (dd || 1)) * cl.r;
            if (target) {
              // contorna o obstáculo pelo lado mais próximo do destino
              let tx = -ddz / (dd || 1);
              let tz = ddx / (dd || 1);
              if (tx * (target.x - pl.x) + tz * (target.z - pl.z) < 0) {
                tx = -tx;
                tz = -tz;
              }
              nx += tx * stepLen;
              nz += tz * stepLen;
            }
          }
        }
        if (area) {
          // lugar aberto: dá para ir até o final (no beco, só pelo corredor estreito lá atrás)
          let cx = Math.max(area.minX, Math.min(area.maxX, nx));
          let cz = Math.max(area.minZ, Math.min(area.maxZ, nz));
          if (area.alley && cz < area.alley.z && Math.abs(cx) > area.alley.hw) {
            if (pl.z >= area.alley.z) cz = area.alley.z;
            else cx = Math.sign(cx) * area.alley.hw;
          }
          pl.x = cx;
          pl.z = cz;
        } else {
          pl.x = Math.max(-ROOM_W / 2 + 1, Math.min(ROOM_W / 2 - 1, nx));
          pl.z = Math.max(-ROOM_D / 2 + 1, Math.min(ROOM_D / 2 - 0.6, nz));
        }
      }
      animateCharacter(rig, t, moving, moving ? mx / len : 0);
      // estação mais próxima
      let near: string | null = null;
      let best = 1.9;
      for (const sp of spots) {
        const d = Math.hypot(sp.x - pl.x, sp.z - pl.z);
        const on = sp.id === near;
        (sp.ring.material as THREE.MeshBasicMaterial).opacity = on ? 1 : 0.55 + Math.sin(t * 3) * 0.15;
        if (d < best) {
          best = d;
          near = sp.id;
        }
        sp.beacon.visible = sp.id === p.highlight;
        if (sp.beacon.visible) {
          sp.beacon.position.y = 2.4 + Math.sin(t * 4) * 0.2;
          sp.beacon.rotation.y = t;
        }
      }
      {
        const tg = spots.find((sp) => sp.id === p.highlight);
        const dist = tg ? Math.hypot(tg.x - pl.x, tg.z - pl.z) : 0;
        floorArrow.m.visible = !!tg && dist > 2.4;
        if (tg && floorArrow.m.visible) {
          const dx = tg.x - pl.x, dz = tg.z - pl.z;
          const yaw = Math.atan2(-dx, -dz); // a seta deitada aponta para -z
          const off = 1.2 + Math.sin(t * 5) * 0.1;
          floorArrow.holder.position.set(pl.x + (dx / dist) * off, 0.06, pl.z + (dz / dist) * off);
          floorArrow.holder.rotation.y = yaw;
        }
      }
      spots.forEach((sp) => sp.ring.scale.setScalar(sp.id === near ? 1.25 : 1));
      if (near !== lastNear) {
        lastNear = near;
        p.onNear(near);
      }
      animators.forEach((a) => a(t));
      if (p.firstPerson) {
        // indo sozinho até um balcão: a visão vira para o caminho
        if (target && moving) {
          const want = Math.atan2(mx, mz);
          let diff = want - fpYaw;
          diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          fpYaw += diff * Math.min(1, dt * 6);
        }
        rig.group.visible = false;
        camera.position.set(pl.x, 2.3 + jumpY, pl.z); // sem atraso: a câmera lenta fazia o caminho parecer torto
        camera.lookAt(pl.x + Math.sin(fpYaw) * 10, 2.3 + jumpY + fpPitch * 10, pl.z + Math.cos(fpYaw) * 10);
        if (camera.fov !== 72) {
          camera.fov = 72;
          camera.near = 0.1;
          camera.updateProjectionMatrix();
        }
      } else {
        rig.group.visible = true;
        // lugar aberto e longe do começo: a câmera acompanha o jogador de perto
        const far = area && (Math.abs(pl.x) > ROOM_W / 2 || Math.abs(pl.z) > ROOM_D / 2) ? 1 : 0;
        followK += (far - followK) * Math.min(1, dt * 1.5);
        const fx = pl.x * (0.6 + 0.4 * followK), fz = pl.z * (0.5 + 0.5 * followK);
        const desired = new THREE.Vector3(fx, camOffset.y - 3 * followK, fz + camOffset.z - 3 * followK);
        camera.position.lerp(desired, Math.min(1, dt * 4));
        camera.lookAt(fx, 1, fz - 1.5);
        if (camera.fov === 72) onResize();
      }
      // outros jogadores no mesmo ambiente (multiplayer)
      const players = useNet.getState().players;
      for (const [id, rp] of Object.entries(players)) {
        if (rp.env !== interior.id) continue;
        let r = remotes.get(id);
        const key = JSON.stringify(rp.avatar);
        if (!r) {
          const rr = makeCharacter(rp.avatar);
          const label = makeLabel(`${rp.name} · Nv ${rp.level}`, { bg: '#7c3aed', fg: '#fff', border: '#fbbf24', size: 0.65 });
          label.position.y = 3.9;
          rr.group.add(label);
          rr.group.position.set(rp.x, 0, rp.z);
          scene.add(rr.group);
          r = { rig: rr, avatarKey: key };
          remotes.set(id, r);
        }
        if (r.avatarKey !== key) { r.rig.update(rp.avatar); r.avatarKey = key; }
        const g = r.rig.group;
        const ddx = (rp.x - g.position.x) * Math.min(1, dt * 10);
        const ddz = (rp.z - g.position.z) * Math.min(1, dt * 10);
        g.position.x += ddx;
        g.position.z += ddz;
        let dr = rp.rot - g.rotation.y;
        dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        g.rotation.y += dr * Math.min(1, dt * 10);
        animateCharacter(r.rig, t, rp.moving, ddx * 20);
      }
      for (const [id, r] of remotes) {
        if (players[id]?.env !== interior.id) { scene.remove(r.rig.group); remotes.delete(id); }
      }
      if (t - lastSend > 0.12) {
        lastSend = t;
        useNet.getState().sendState({ x: +pl.x.toFixed(2), z: +pl.z.toFixed(2), rot: +rig.group.rotation.y.toFixed(2), moving, env: interior.id });
      }
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      pmrem.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.dispose();
      renderer.forceContextLoss();
      mount.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interior.id]);

  return <div ref={mountRef} className="world-canvas" />;
}

/** Parede de fundo simples (caixa fina). */
class RoundedWall extends THREE.BoxGeometry {
  constructor(w: number, h: number) {
    super(w, h, 0.3);
  }
}
