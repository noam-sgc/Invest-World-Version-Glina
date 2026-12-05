import * as THREE from 'three';
import type { LandmarkKind } from '../data/landmarks';
import { cylM, facade, glass, mat, metal, neon, rbox, sph } from './builders';
import { makeEiffel, makeLiberty } from './monuments';
import * as M2 from './monuments2';

const FAMOUS: Partial<Record<LandmarkKind, (a: ((t: number, dt: number) => void)[]) => M2.Monument>> = {
  cntower: M2.cnTower, masp: M2.masp, giza: M2.giza, costanera: M2.costanera, obeliscoba: M2.obelisco, bigben: M2.bigBen,
  romer: M2.romer, pearl: M2.pearlTower, tokyotower: M2.tokyoTower, apartheid: M2.apartheidMuseum, lekki: M2.lekki,
  opera: M2.operaHouse, fijimuseum: M2.fijiMuseum, gateway: M2.gatewayOfIndia, beehive: M2.beehive,
  toweroflondon: M2.towerOfLondon, casarosada: M2.casaRosada,
  empire: M2.empireState, brooklyn: M2.brooklynBridge, louvre: M2.louvre, arctriomphe: M2.arcTriomphe, notredame: M2.notreDame, sacrecoeur: M2.sacreCoeur,
  chapultepec: M2.chapultepec, bellasartes: M2.bellasArtes, kaiserdom: M2.kaiserdom, mercadao: M2.mercadao, beco: M2.becoBatman,
};

/** Pontos turísticos estilizados (lúdicos). Origem na frente do prédio; o corpo fica atrás (z negativo); a porta fica na frente. */
type G = THREE.Group;
const put = <T extends THREE.Object3D>(g: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
const cone = (r: number, h: number, m: THREE.Material, seg = 4) => new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
const door = (g: G, z = -0.2, w = 2.2, h = 3) => { put(g, rbox(w, h, 0.5, mat('#3b2a1a'), 0.1), 0, h / 2, z); put(g, rbox(w * 0.7, h * 0.85, 0.2, neon('#fde68a', 0.7), 0.08), 0, h / 2 - 0.05, z + 0.2); };

export function makeLandmark(kind: LandmarkKind, color: string, animators: ((t: number, dt: number) => void)[]): G {
  const g = new THREE.Group();
  const famous = FAMOUS[kind];
  if (famous) { const m = famous(animators); g.add(m.g); door(g, m.doorZ, 1.6, 2.2); return g; }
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
      // Torre Eiffel: pés curvos em treliça, arcos, plataformas e perfil exponencial
      g.add(makeEiffel());
      door(g, -1.9, 1.6, 2.2);
      break;
    }
    case 'liberty': {
      // Estátua da Liberdade: forte em estrela, pedestal de granito e a estátua de cobre verde com tocha e coroa
      g.add(makeLiberty(animators));
      door(g, -2.3, 1.6, 2.2);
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
    case 'paulista': {
      // Avenida Paulista: não é um prédio, é um portal que leva para a avenida
      const conc = mat('#e5e7eb', { roughness: 0.6 });
      put(g, rbox(7.6, 0.3, 3.2, mat('#94a3b8'), 0.08), 0, 0.15, -1.6);
      for (const sx of [-1, 1]) {
        put(g, rbox(1.0, 6.4, 1.0, conc, 0.12), sx * 3.0, 3.3, -1.6);
        put(g, rbox(0.12, 5.6, 0.06, neon('#38bdf8', 1.4), 0.02), sx * 3.0, 3.3, -1.07);
        put(g, rbox(1.3, 0.3, 1.3, mat('#64748b'), 0.06), sx * 3.0, 0.45, -1.6);
      }
      // placa azul de rua no alto
      const sc = document.createElement('canvas'); sc.width = 512; sc.height = 96;
      const sx2 = sc.getContext('2d')!; sx2.fillStyle = '#1d4ed8'; sx2.fillRect(0, 0, 512, 96); sx2.strokeStyle = '#fff'; sx2.lineWidth = 6; sx2.strokeRect(6, 6, 500, 84);
      sx2.fillStyle = '#fff'; sx2.font = 'bold 50px sans-serif'; sx2.textAlign = 'center'; sx2.textBaseline = 'middle'; sx2.fillText('AV. PAULISTA', 256, 50);
      const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
      put(g, rbox(7.2, 1.1, 1.1, conc, 0.1), 0, 7.0, -1.6);
      put(g, new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.0), new THREE.MeshStandardMaterial({ map: st, emissive: '#ffffff', emissiveMap: st, emissiveIntensity: 0.35 })), 0, 7.0, -1.03);
      // a "janela" do portal mostra a avenida: céu, prédios dos dois lados, a ciclovia vermelha no meio
      const vc = document.createElement('canvas'); vc.width = 256; vc.height = 320;
      const v = vc.getContext('2d')!;
      const sky = v.createLinearGradient(0, 0, 0, 180); sky.addColorStop(0, '#60a5fa'); sky.addColorStop(1, '#dbeafe'); v.fillStyle = sky; v.fillRect(0, 0, 256, 320);
      v.fillStyle = '#4b5563'; v.beginPath(); v.moveTo(0, 320); v.lineTo(118, 170); v.lineTo(138, 170); v.lineTo(256, 320); v.fill();
      v.fillStyle = '#dc2626'; v.beginPath(); v.moveTo(110, 320); v.lineTo(126, 170); v.lineTo(130, 170); v.lineTo(146, 320); v.fill();
      v.strokeStyle = '#fef08a'; v.lineWidth = 3; for (const x0 of [60, 196]) { v.beginPath(); v.moveTo(x0, 320); v.lineTo(x0 < 128 ? 122 : 134, 170); v.stroke(); }
      const tcol = ['#cbd5e1', '#94a3b8', '#e2e8f0', '#7fb3d5', '#a8a29e', '#d6d3d1'];
      for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
        const x0 = 128 + sd * (14 + i * 18), w = 10 + i * 6, h = 60 + ((i * 37) % 70) + i * 12;
        v.fillStyle = tcol[(i + (sd > 0 ? 2 : 0)) % tcol.length]; const bx = sd > 0 ? x0 : x0 - w; v.fillRect(bx, 175 - h + i * 14, w, h);
        v.fillStyle = 'rgba(30,58,138,0.55)'; for (let yy = 180 - h + i * 14; yy < 170 + i * 14; yy += 7) v.fillRect(bx + 2, yy, w - 4, 3);
      }
      // MASP vermelho ao longe e a FIESP (pirâmide)
      v.fillStyle = '#ef4444'; v.fillRect(100, 150, 4, 22); v.fillRect(118, 150, 4, 22); v.fillRect(98, 148, 26, 4);
      v.fillStyle = '#334155'; v.beginPath(); v.moveTo(140, 172); v.lineTo(150, 120); v.lineTo(160, 172); v.fill();
      const vt = new THREE.CanvasTexture(vc); vt.colorSpace = THREE.SRGBColorSpace;
      const view = put(g, new THREE.Mesh(new THREE.PlaneGeometry(5.0, 6.0), new THREE.MeshStandardMaterial({ map: vt, emissive: '#ffffff', emissiveMap: vt, emissiveIntensity: 0.75 })), 0, 3.45, -1.62);
      view.castShadow = false;
      // brilho do portal: anel e redemoinho girando
      const swirlC = document.createElement('canvas'); swirlC.width = swirlC.height = 256;
      const sw = swirlC.getContext('2d')!;
      for (let k = 0; k < 5; k++) { sw.strokeStyle = ['#67e8f9', '#a78bfa', '#f0abfc', '#fde68a', '#38bdf8'][k]; sw.lineWidth = 7; sw.globalAlpha = 0.7; sw.beginPath(); for (let a = 0; a < Math.PI * 3; a += 0.05) { const r = 20 + a * 11; const x = 128 + Math.cos(a + k * 1.25) * r, y = 128 + Math.sin(a + k * 1.25) * r; a === 0 ? sw.moveTo(x, y) : sw.lineTo(x, y); } sw.stroke(); }
      const swT = new THREE.CanvasTexture(swirlC); swT.colorSpace = THREE.SRGBColorSpace;
      const swirl = put(g, new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ map: swT, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })), 0, 3.45, -1.5);
      const frame = put(g, rbox(5.4, 0.25, 0.25, neon('#67e8f9', 1.6), 0.05), 0, 6.5, -1.45);
      const frameB = put(g, rbox(5.4, 0.25, 0.25, neon('#67e8f9', 1.6), 0.05), 0, 0.42, -1.45);
      const sparks: THREE.Mesh[] = [];
      for (let k = 0; k < 14; k++) sparks.push(put(g, sph(0.09, neon(['#fde68a', '#67e8f9', '#f0abfc'][k % 3], 2), 6), 0, 3, -1.4));
      animators.push((t) => {
        swirl.rotation.z = -t * 0.9;
        (swirl.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(t * 2) * 0.15;
        const e = 1.2 + Math.sin(t * 3) * 0.5;
        [frame, frameB].forEach((f) => ((f.material as THREE.MeshStandardMaterial).emissiveIntensity = e));
        sparks.forEach((s, k) => { const a = t * 0.8 + (k / sparks.length) * Math.PI * 2; s.position.set(Math.cos(a) * 2.6, 3.45 + Math.sin(a) * 3.0, -1.35 + Math.sin(t * 2 + k) * 0.1); });
      });
      // ipês nas laterais do portal
      for (const [x, col] of [[-4.6, '#facc15'], [4.6, '#d946ef']] as [number, string][]) {
        put(g, cylM(0.14, 0.2, 2.4, mat('#5b3a1f'), 8), x, 1.5, -1.4);
        put(g, sph(1.1, mat(col), 12), x, 3.2, -1.4);
      }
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
    case 'centralpark': {
      // Central Park (Nova York): gramado retangular com muros de pedra, o lago com barquinhos a remo,
      // a Bow Bridge (ponte de ferro em arco), a Fonte Bethesda com o Anjo das Águas no terraço,
      // o Castelo Belvedere na pedra, olmos americanos e uma charrete com cavalo
      const stone = mat('#a8a29e', { roughness: 0.9 });
      const cream = mat('#e7e2d3', { roughness: 0.5 });
      put(g, rbox(12, 0.3, 9.5, mat('#4ade80'), 0.1), 0, 0.15, -4.6);
      for (const [x, z, w, d] of [[0, -0.05, 12.2, 0.35], [-6.05, -4.6, 0.35, 9.5], [6.05, -4.6, 0.35, 9.5], [0, -9.3, 12.2, 0.35]] as [number, number, number, number][]) put(g, rbox(w, 0.55, d, stone, 0.05), x, 0.4, z);
      // Sheep Meadow: gramado mais claro
      put(g, rbox(4.2, 0.04, 2.6, mat('#86efac'), 0.02), 3.2, 0.33, -2.2);
      // o lago (forma irregular) com barquinhos
      const water = glass('#3b82c4');
      for (const [x, z, sx, sz] of [[-2.6, -6.4, 2.8, 1.4], [0.4, -7.3, 2.0, 1.0], [-4.2, -7.6, 1.2, 0.9]] as [number, number, number, number][]) {
        const r = put(g, cylM(1, 1, 0.1, mat('#78716c'), 28), x, 0.32, z); r.scale.set(sx + 0.15, 1, sz + 0.15);
        const w = put(g, cylM(1, 1, 0.12, water, 28), x, 0.36, z); w.scale.set(sx, 1, sz);
      }
      const boats: THREE.Object3D[] = [];
      for (const [x, z, c] of [[-3.6, -6.2, '#ef4444'], [-1.2, -6.9, '#f8fafc'], [0.8, -7.6, '#16a34a']] as [number, number, string][]) {
        const bt = new THREE.Group();
        const hull = rbox(0.7, 0.16, 0.3, mat(c), 0.06); hull.position.y = 0.08; bt.add(hull);
        const rower = sph(0.1, mat('#fcd34d'), 8); rower.position.y = 0.28; bt.add(rower);
        boats.push(put(g, bt, x, 0.42, z));
      }
      animators.push((t) => boats.forEach((b, i) => { b.position.x += Math.sin(t * 0.4 + i * 2) * 0.002; b.rotation.y = Math.sin(t * 0.3 + i) * 0.6; }));
      // Bow Bridge: arco baixo de ferro creme com guarda-corpo trabalhado
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.09, 8, 24, Math.PI), cream); arch.scale.set(1, 0.35, 1); put(g, arch, -1.1, 0.35, -6.8);
      put(g, rbox(3.4, 0.08, 0.55, mat('#d6cfbd'), 0.02), -1.1, 0.92, -6.8);
      for (let i = 0; i < 9; i++) { put(g, cylM(0.025, 0.025, 0.3, cream, 6), -2.7 + i * 0.4, 1.1, -6.55); put(g, cylM(0.025, 0.025, 0.3, cream, 6), -2.7 + i * 0.4, 1.1, -7.05); }
      for (const z of [-6.55, -7.05]) put(g, rbox(3.4, 0.05, 0.05, cream, 0.01), -1.1, 1.26, z);
      // Fonte Bethesda: terraço de pedra, bacia em dois níveis e o Anjo das Águas com as asas abertas
      put(g, rbox(3.2, 0.25, 2.2, mat('#d6cfbd'), 0.05), -2.6, 0.42, -3.2);
      put(g, cylM(1.0, 1.05, 0.3, cream, 24), -2.6, 0.68, -3.2);
      put(g, cylM(0.9, 0.9, 0.08, water, 24), -2.6, 0.82, -3.2);
      put(g, cylM(0.14, 0.2, 0.8, cream, 10), -2.6, 1.2, -3.2);
      put(g, cylM(0.45, 0.25, 0.18, cream, 16), -2.6, 1.65, -3.2);
      put(g, cylM(0.12, 0.16, 0.5, cream, 8), -2.6, 1.95, -3.2);
      const bronze = mat('#4d7c6f', { metalness: 0.4, roughness: 0.5 });
      put(g, cylM(0.1, 0.16, 0.55, bronze, 8), -2.6, 2.45, -3.2);
      put(g, sph(0.09, bronze, 8), -2.6, 2.8, -3.2);
      for (const sx of [-1, 1]) { const wing = put(g, rbox(0.42, 0.5, 0.05, bronze, 0.03), -2.6 + sx * 0.25, 2.65, -3.25); wing.rotation.z = sx * -0.5; }
      const arm = put(g, cylM(0.025, 0.025, 0.4, bronze, 6), -2.48, 2.75, -3.1); arm.rotation.z = -0.9;
      // escadaria do terraço
      for (let i = 0; i < 3; i++) put(g, rbox(1.4, 0.08, 0.25, mat('#d6cfbd'), 0.01), -2.6, 0.33 + i * 0.08, -1.9 - i * 0.2);
      // Castelo Belvedere sobre a pedra (Vista Rock)
      put(g, sph(1.3, stone, 10), 4.4, 0.6, -7.6).scale.set(1.2, 0.7, 1);
      put(g, rbox(1.4, 1.2, 1.0, mat('#9c958a'), 0.03), 4.2, 1.7, -7.7);
      put(g, cylM(0.4, 0.4, 2.0, mat('#9c958a'), 10), 5.0, 2.1, -7.5);
      put(g, cone(0.5, 0.7, mat('#475569'), 10), 5.0, 3.45, -7.5);
      for (let i = 0; i < 4; i++) put(g, rbox(0.22, 0.22, 0.22, mat('#9c958a'), 0.01), 3.65 + i * 0.36, 2.4, -7.2);
      // olmos americanos (copas altas em forma de vaso)
      const greens = ['#15803d', '#16a34a', '#166534', '#22c55e'];
      for (const [x, z, s, k] of [[-5.2, -1.2, 1, 0], [-5.2, -4.6, 1.1, 1], [-5.0, -8.4, 1.2, 2], [5.3, -1.0, 1, 3], [5.3, -4.4, 1.1, 0], [1.8, -4.4, 0.9, 1], [-0.4, -1.4, 0.8, 2], [2.6, -8.6, 1.1, 3], [0.6, -4.6, 0.7, 0]] as [number, number, number, number][]) {
        put(g, cylM(0.16 * s, 0.24 * s, 2.0 * s, mat('#5b3a1f'), 8), x, 0.3 + s, z);
        const cr = put(g, sph(1.1 * s, mat(greens[k]), 12), x, 0.3 + 2.6 * s, z); cr.scale.set(1.1, 0.75, 1.1);
      }
      // charrete com cavalo, perto da entrada
      const cart = new THREE.Group();
      const body = rbox(0.9, 0.5, 0.6, mat('#111827'), 0.08); body.position.set(0, 0.55, 0); cart.add(body);
      for (const sx of [-0.45, 0.45]) { const wh = cylM(0.28, 0.28, 0.06, mat('#b91c1c'), 14); wh.rotation.x = Math.PI / 2; wh.position.set(sx * 0.6, 0.28, 0.33); cart.add(wh); const wh2 = wh.clone(); wh2.position.z = -0.33; cart.add(wh2); }
      const horse = rbox(0.9, 0.45, 0.3, mat('#f5f5f4'), 0.12); horse.position.set(1.0, 0.75, 0); cart.add(horse);
      const head = rbox(0.25, 0.4, 0.2, mat('#f5f5f4'), 0.06); head.position.set(1.5, 1.05, 0); head.rotation.z = -0.4; cart.add(head);
      for (const [lx, lz] of [[0.7, 0.1], [0.7, -0.1], [1.3, 0.1], [1.3, -0.1]]) { const lg = cylM(0.04, 0.04, 0.5, mat('#e7e5e4'), 6); lg.position.set(lx, 0.27, lz); cart.add(lg); }
      put(g, cart, 3.2, 0.3, -0.9);
      break;
    }
    case 'palmengarten': {
      // Palmengarten (Frankfurt): a Palmenhaus (grande estufa de ferro e vidro com abóbada em arco e palmeiras dentro),
      // o Gesellschaftshaus (casarão creme com telhado mansarda na frente), o Tropicarium (pavilhões de vidro em pirâmide),
      // o lago das gôndolas, canteiros de flores coloridos e árvores
      put(g, rbox(12, 0.3, 9.5, mat('#4ade80'), 0.1), 0, 0.15, -4.6);
      const iron = mat('#e5e7eb', { metalness: 0.5, roughness: 0.4 });
      const gl = mat('#bfe6f2', { transparent: true, opacity: 0.38, roughness: 0.1, metalness: 0.1 });
      const cream = mat('#efe2bf', { roughness: 0.7 });
      const roofM = mat('#3f4652', { roughness: 0.6 });
      // caminho central de cascalho até a entrada
      put(g, rbox(1.6, 0.05, 3.2, mat('#d6c7a8'), 0.02), 0, 0.33, -1.4);
      // Gesellschaftshaus: casarão creme com janelas em arco e telhado mansarda
      put(g, rbox(6.4, 2.6, 1.8, cream, 0.05), 0, 1.6, -3.4);
      put(g, rbox(2.2, 3.2, 2.1, cream, 0.05), 0, 1.9, -3.3);
      const mans = new THREE.Shape(); mans.moveTo(-3.3, 0); mans.lineTo(3.3, 0); mans.lineTo(2.8, 0.9); mans.lineTo(-2.8, 0.9); mans.closePath();
      const mg = new THREE.ExtrudeGeometry(mans, { depth: 1.9, bevelEnabled: false }); mg.translate(0, 0, -0.95);
      put(g, new THREE.Mesh(mg, roofM), 0, 2.9, -3.4);
      put(g, cone(1.6, 1.0, roofM, 4), 0, 4.0, -3.3).rotation.y = Math.PI / 4;
      for (const x of [-2.6, -1.7, 1.7, 2.6]) { put(g, rbox(0.5, 1.0, 0.06, mat('#334155'), 0.02), x, 1.7, -2.47); put(g, sph(0.25, mat('#334155'), 10), x, 2.2, -2.47).scale.set(1, 0.6, 0.2); }
      for (const x of [-0.6, 0.6]) put(g, cylM(0.12, 0.12, 2.4, mat('#fff7e6'), 10), x, 1.5, -2.15);
      door(g, -2.2, 0.9, 1.7);
      // Palmenhaus: abóbada central de vidro em arco (ferro e vidro), alas laterais mais baixas
      const vault = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 6.2, 24, 1, true, 0, Math.PI), gl);
      put(g, vault, 0, 2.2, -6.4).rotation.set(0, 0, Math.PI / 2);
      put(g, rbox(6.2, 1.9, 4.8, gl, 0.02), 0, 1.25, -6.4);
      for (let i = 0; i <= 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.05, 6, 20, Math.PI), iron); put(g, rib, -3.1 + i * (6.2 / 6), 2.2, -6.4).rotation.y = Math.PI / 2; }
      for (const x of [-3.1, 3.1]) for (let i = 0; i < 5; i++) put(g, cylM(0.04, 0.04, 1.9, iron, 6), x, 1.25, -4.2 - i * 1.1);
      for (const sx of [-1, 1]) {
        put(g, rbox(2.6, 1.6, 3.6, gl, 0.02), sx * 4.4, 1.1, -6.4);
        const wr = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 3.6, 16, 1, true, 0, Math.PI), gl); put(g, wr, sx * 4.4, 1.9, -6.4).rotation.set(Math.PI / 2, 0, 0);
        put(g, rbox(2.6, 0.06, 3.7, iron, 0.01), sx * 4.4, 1.92, -6.4);
      }
      // palmeiras dentro da estufa (aparecem através do vidro)
      for (const [x, z, h] of [[-1.2, -5.6, 3.4], [1.0, -7.0, 3.8], [0, -6.0, 2.6], [-4.4, -6.2, 2.4], [4.4, -6.6, 2.2]] as [number, number, number][]) {
        put(g, cylM(0.08, 0.12, h, mat('#a16207'), 6), x, 0.3 + h / 2, z);
        for (let i = 0; i < 7; i++) { const lf = put(g, rbox(1.2, 0.04, 0.28, mat('#15803d'), 0.02), x + Math.cos(i) * 0.5, 0.3 + h, z + Math.sin(i) * 0.5); lf.rotation.y = -i; lf.rotation.z = -0.4; }
      }
      // Tropicarium: pavilhões de vidro em pirâmide, nos fundos
      for (const [x, z, s] of [[3.6, -8.7, 1], [5.0, -8.3, 0.8], [-3.8, -8.8, 0.9]] as [number, number, number][]) {
        put(g, cone(1.1 * s, 1.5 * s, gl, 4), x, 0.3 + 0.75 * s, z).rotation.y = Math.PI / 4;
        put(g, cone(1.12 * s, 1.52 * s, mat('#cbd5e1', { wireframe: true }), 4), x, 0.3 + 0.75 * s, z).rotation.y = Math.PI / 4;
      }
      // lago das gôndolas com barquinho
      const water = glass('#3b82c4');
      const rim = put(g, cylM(1, 1, 0.1, mat('#a8a29e'), 28), -3.9, 0.32, -1.8); rim.scale.set(1.9, 1, 1.1);
      const wt = put(g, cylM(1, 1, 0.12, water, 28), -3.9, 0.36, -1.8); wt.scale.set(1.75, 1, 0.95);
      const boat = put(g, rbox(0.6, 0.14, 0.26, mat('#f8fafc'), 0.05), -3.9, 0.48, -1.8);
      animators.push((t) => { boat.position.x = -3.9 + Math.sin(t * 0.3) * 0.9; boat.rotation.y = Math.cos(t * 0.3) * 0.3; });
      // canteiros de flores coloridos (jardim de rosas)
      const fl = ['#f43f5e', '#facc15', '#a855f7', '#fb923c', '#f9a8d4'];
      for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
        put(g, rbox(0.9, 0.12, 0.5, mat('#6b4f2a'), 0.02), 2.2 + i * 0.75 - (r ? 0.35 : 0), 0.36, -1.0 - r * 0.8);
        put(g, rbox(0.8, 0.14, 0.4, mat(fl[(i + r * 2) % fl.length]), 0.06), 2.2 + i * 0.75 - (r ? 0.35 : 0), 0.48, -1.0 - r * 0.8);
      }
      // árvores ao redor
      for (const [x, z, s] of [[-5.4, -4.4, 1], [-5.3, -7.6, 1.1], [5.5, -3.8, 0.9], [1.6, -9.0, 0.9], [-1.4, -9.1, 1]] as [number, number, number][]) {
        put(g, cylM(0.16 * s, 0.22 * s, 1.8 * s, mat('#5b3a1f'), 8), x, 0.3 + 0.9 * s, z);
        put(g, sph(1.0 * s, mat('#16a34a'), 12), x, 0.3 + 2.3 * s, z);
      }
      break;
    }
    case 'xochimilco': {
      // Canais de Xochimilco (Cidade do México): canais verdes entre ilhas de grama (chinampas) com salgueiros,
      // e as trajineras — barcos compridos e coloridos com toldo e o arco pintado com o nome na frente
      put(g, rbox(12, 0.3, 9.5, mat('#65a30d'), 0.1), 0, 0.15, -4.6);
      const water = glass('#2f8f7a');
      for (const [x, z, w, d] of [[0, -3.0, 12, 2.2], [0, -7.0, 12, 2.0], [-3.2, -5.0, 1.6, 6.2]] as [number, number, number, number][]) put(g, rbox(w, 0.12, d, water, 0.02), x, 0.33, z);
      // margens de terra com estacas
      for (const z of [-1.85, -4.15, -5.95, -8.05]) put(g, rbox(12, 0.18, 0.12, mat('#7c5a33'), 0.02), 0, 0.36, z);
      // salgueiros e árvores altas nas chinampas
      for (const [x, z, s] of [[-5.2, -5.0, 1], [-1.4, -5.1, 0.9], [2.0, -5.0, 1.1], [5.0, -5.1, 1], [-4.8, -9.0, 1.1], [3.6, -9.0, 1.2], [0.4, -9.1, 0.9]] as [number, number, number][]) {
        put(g, cylM(0.12 * s, 0.18 * s, 2.2 * s, mat('#5b3a1f'), 8), x, 0.3 + 1.1 * s, z);
        const cr = put(g, sph(0.95 * s, mat('#4d7c0f'), 12), x, 0.3 + 2.5 * s, z); cr.scale.set(1, 1.25, 1);
      }
      // trajineras
      const cols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#ec4899', '#f97316'];
      const boats: THREE.Object3D[] = [];
      const trajinera = (k: number) => {
        const b = new THREE.Group();
        const hull = rbox(2.6, 0.32, 0.95, mat('#1e3a8a'), 0.08); hull.position.y = 0.16; b.add(hull);
        const stripe = rbox(2.62, 0.08, 0.97, mat(cols[(k + 2) % cols.length]), 0.02); stripe.position.y = 0.3; b.add(stripe);
        const deck = rbox(2.4, 0.06, 0.8, mat('#a16207'), 0.02); deck.position.y = 0.34; b.add(deck);
        for (const sx of [-1.05, 1.05]) for (const sz of [-0.38, 0.38]) { const post = cylM(0.03, 0.03, 0.9, mat('#f8fafc'), 6); post.position.set(sx, 0.8, sz); b.add(post); }
        const roof = rbox(2.4, 0.08, 0.95, mat(cols[k % cols.length]), 0.03); roof.position.y = 1.27; b.add(roof);
        for (let i = 0; i < 6; i++) { const fl = rbox(0.38, 0.1, 0.97, mat(cols[(k + i) % cols.length]), 0.02); fl.position.set(-1.0 + i * 0.4, 1.35, 0); b.add(fl); }
        // arco pintado na frente (onde vai o nome da trajinera, cheio de flores)
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.11, 6, 16, Math.PI), mat(cols[(k + 3) % cols.length])); arc.position.set(1.15, 1.45, 0); arc.rotation.y = Math.PI / 2; b.add(arc);
        const board = rbox(0.06, 0.32, 0.8, mat('#fef3c7'), 0.02); board.position.set(1.18, 1.55, 0); b.add(board);
        for (let i = 0; i < 5; i++) { const f = sph(0.07, mat(cols[(k + i + 1) % cols.length]), 6); f.position.set(1.22, 1.55, -0.3 + i * 0.15); b.add(f); }
        const table = rbox(1.4, 0.06, 0.4, mat('#f8fafc'), 0.02); table.position.set(-0.1, 0.65, 0); b.add(table);
        // remador com a vara (trajinero)
        const man = cylM(0.1, 0.12, 0.6, mat('#f8fafc'), 8); man.position.set(-1.2, 0.68, 0); b.add(man);
        const hd = sph(0.1, mat('#a16207'), 8); hd.position.set(-1.2, 1.08, 0); b.add(hd);
        const pole = cylM(0.02, 0.02, 2.4, mat('#78350f'), 5); pole.position.set(-1.35, 0.7, 0.15); pole.rotation.z = 0.5; b.add(pole);
        return b;
      };
      for (const [x, z, k] of [[-3.6, -3.0, 0], [0.6, -3.0, 1], [4.4, -3.0, 2], [-1.6, -7.0, 3], [2.6, -7.0, 4], [-5.0, -7.0, 5]] as [number, number, number][]) boats.push(put(g, trajinera(k), x, 0.3, z));
      animators.push((t) => boats.forEach((b, i) => {
        const dir = i < 3 ? 1 : -1;
        b.position.x = ((((t * 0.25 * dir + i * 4.1) % 12) + 12) % 12) - 6;
        b.rotation.y = dir > 0 ? 0 : Math.PI;
        b.position.y = 0.3 + Math.sin(t * 1.6 + i) * 0.03;
      }));
      // embarcadouro colorido na frente
      put(g, rbox(3.2, 0.2, 1.0, mat('#a16207'), 0.03), 0, 0.42, -1.2);
      const gate = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.14, 6, 18, Math.PI), mat('#ec4899')); put(g, gate, 0, 0.5, -0.9);
      put(g, rbox(2.2, 0.4, 0.1, mat('#facc15'), 0.03), 0, 1.75, -0.9);
      door(g, -1.4, 0.9, 1.3);
      break;
    }
    case 'ibirapuera': {
      // Parque Ibirapuera (São Paulo): gramado com o lago e a fonte, a Oca (cúpula branca de Niemeyer),
      // a Marquise (laje branca sinuosa sobre pilares finos), o Auditório (cunha branca com a "labareda" vermelha),
      // o Obelisco de São Paulo e muitas árvores tropicais
      const white = mat('#f8fafc', { roughness: 0.55 });
      const concrete = mat('#e7e5e4', { roughness: 0.8 });
      put(g, rbox(12, 0.3, 9.5, mat('#86efac'), 0.1), 0, 0.15, -4.6);
      // caminhos de terra
      for (const [x, z, w, d, r] of [[0, -1.8, 1.4, 3.4, 0], [-2.8, -4.4, 6.5, 1.1, 0.35], [3, -6.2, 5.5, 1, -0.3]] as [number, number, number, number, number][]) {
        const pth = put(g, rbox(w, 0.06, d, mat('#d6c7a8'), 0.02), x, 0.33, z); pth.rotation.y = r;
      }
      // lago: duas manchas de água com borda e a fonte luminosa no meio
      const water = glass('#38bdf8');
      for (const [x, z, sx, sz] of [[-3.4, -7, 2.4, 1.3], [-1.4, -8.1, 1.8, 1]] as [number, number, number, number][]) {
        const rim = put(g, cylM(1, 1, 0.12, mat('#a3a3a3'), 28), x, 0.33, z); rim.scale.set(sx + 0.15, 1, sz + 0.15);
        const w = put(g, cylM(1, 1, 0.14, water, 28), x, 0.37, z); w.scale.set(sx, 1, sz);
      }
      const jets: THREE.Mesh[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        jets.push(put(g, cylM(0.05, 0.12, 1.6, mat('#e0f2fe', { transparent: true, opacity: 0.75 }), 8), -3.4 + Math.cos(a) * 0.5, 1.2, -7 + Math.sin(a) * 0.3));
      }
      jets.push(put(g, cylM(0.06, 0.16, 2.4, mat('#e0f2fe', { transparent: true, opacity: 0.8 }), 8), -3.4, 1.6, -7));
      animators.push((t) => jets.forEach((j, i) => { j.scale.y = 0.8 + 0.25 * Math.sin(t * 3 + i); }));
      // Oca: cúpula branca achatada com janelas redondas
      const oca = put(g, sph(2.1, white, 28), 3.2, 0.3, -6.6); oca.scale.set(1, 0.62, 1);
      for (let i = 0; i < 7; i++) {
        const a = -0.6 + (i / 6) * 1.8;
        const wnd = put(g, cylM(0.17, 0.17, 0.06, mat('#1e293b'), 12), 3.2 + Math.sin(a) * 1.85, 0.95, -6.6 + Math.cos(a) * 1.85);
        wnd.rotation.x = Math.PI / 2; wnd.rotation.z = -a;
      }
      // Marquise: laje branca e fina, em curvas, sobre pilares finos
      const marq = new THREE.Shape();
      marq.moveTo(-5.2, 0); marq.bezierCurveTo(-3.5, 1.4, -1.8, -1.2, 0, 0.2); marq.bezierCurveTo(1.6, 1.4, 2.6, -0.3, 1.6, -1.2);
      marq.lineTo(1.0, -0.5); marq.bezierCurveTo(1.6, 0.3, 0.6, 0.9, 0, -0.6); marq.bezierCurveTo(-1.8, -2.1, -3.6, 0.4, -5.2, -1.0); marq.closePath();
      const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(marq, { depth: 0.16, bevelEnabled: false }), white);
      slab.rotation.x = -Math.PI / 2; slab.castShadow = true; put(g, slab, 0.4, 1.9, -2.6);
      for (const [x, z] of [[-4.2, -2.8], [-2.6, -3.0], [-1, -2.4], [0.6, -2.9], [1.8, -3.4], [-3.4, -2.2]] as [number, number][]) put(g, cylM(0.06, 0.06, 1.6, concrete, 8), x, 1.1, z);
      // Auditório: cunha branca com a "labareda" vermelha saindo da entrada
      const audS = new THREE.Shape(); audS.moveTo(0, 0); audS.lineTo(2.6, 0); audS.lineTo(2.6, 1.4); audS.lineTo(0, 2.6); audS.closePath();
      const aud = new THREE.Mesh(new THREE.ExtrudeGeometry(audS, { depth: 2.2, bevelEnabled: false }), white);
      aud.castShadow = true; aud.rotation.y = Math.PI / 2; put(g, aud, 3.6, 0.3, -1.6);
      const lab = new THREE.Shape(); lab.moveTo(0, 0); lab.bezierCurveTo(0.6, 0.5, 1.0, 1.3, 0.5, 2.0); lab.bezierCurveTo(0.9, 1.2, 0.5, 0.6, -0.1, 0.2); lab.closePath();
      const flame = new THREE.Mesh(new THREE.ExtrudeGeometry(lab, { depth: 0.7, bevelEnabled: false }), mat('#dc2626', { roughness: 0.4 }));
      put(g, flame, 4.3, 0.4, -1.55);
      // Obelisco de São Paulo, ao fundo
      put(g, rbox(0.9, 0.5, 0.9, concrete, 0.05), -5.2, 0.55, -8.4);
      put(g, cylM(0.18, 0.42, 8, mat('#e5e0d4', { roughness: 0.7 }), 4), -5.2, 4.8, -8.4);
      put(g, cone(0.2, 0.8, mat('#e5e0d4'), 4), -5.2, 9.2, -8.4);
      // árvores tropicais variadas (copas de tons diferentes e algumas palmeiras)
      const greens = ['#16a34a', '#22c55e', '#15803d', '#4d7c0f', '#65a30d'];
      for (const [x, z, s, k] of [[-5.2, -2.2, 1, 0], [-5.4, -5.6, 1.2, 1], [5.4, -4.2, 1.1, 2], [5.3, -8.6, 1.3, 3], [1.2, -9.0, 1, 4], [-0.5, -5.4, 0.8, 1], [2.0, -4.6, 0.7, 0], [-2.0, -9.4, 1.1, 2], [4.4, -0.6, 0.7, 3], [-4.6, -0.5, 0.8, 4]] as [number, number, number, number][]) {
        put(g, cylM(0.18 * s, 0.24 * s, 1.8 * s, mat('#7c4a21'), 8), x, 0.3 + 0.9 * s, z);
        const crown = put(g, sph(1.05 * s, mat(greens[k]), 12), x, 0.3 + 2.3 * s, z); crown.scale.y = 0.8;
      }
      for (const [x, z] of [[-1.6, -0.7], [1.6, -0.7]] as [number, number][]) {
        put(g, cylM(0.1, 0.13, 3, mat('#a16207'), 6), x, 1.8, z);
        for (let i = 0; i < 6; i++) { const lf = put(g, rbox(1.5, 0.05, 0.35, mat('#15803d'), 0.02), x + Math.cos(i) * 0.6, 3.3, z + Math.sin(i) * 0.6); lf.rotation.y = -i; lf.rotation.z = -0.35; }
      }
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
    case 'buckingham': {
      // Palácio de Buckingham: fachada leste longa em pedra de Portland, 3 andares, alas laterais avançadas,
      // pórtico central com colunas e frontão, varanda real com tecido vermelho, balaustrada com urnas,
      // estandarte real no mastro, grades pretas e douradas e guardas reais com o chapéu de pele (bearskin).
      const stone = mat('#ece4d2', { roughness: 0.75 });
      const stone2 = mat('#d8ceb8', { roughness: 0.85 });
      const white = mat('#faf7f0', { roughness: 0.6 });
      const gold = mat('#d4a017', { metalness: 0.7, roughness: 0.3 });
      const black = mat('#111827', { roughness: 0.5 });
      const W = 19;
      const FZ = -1.4; // frente do corpo principal
      // térreo rusticado + andares nobres
      put(g, new THREE.Mesh(new THREE.BoxGeometry(W, 2.4, 6.4), stone2), 0, 1.2, FZ - 3.2);
      for (let i = 0; i < 9; i++) put(g, new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.05, 0.04), mat('#bfb39a')), 0, 0.3 + i * 0.26, FZ + 0.01);
      put(g, new THREE.Mesh(new THREE.BoxGeometry(W, 4.6, 6.4), stone), 0, 4.7, FZ - 3.2);
      // alas laterais (avançadas) e pavilhões
      for (const sx of [-1, 1]) {
        put(g, new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 7.2), stone2), sx * (W / 2 - 1.5), 1.2, FZ - 2.8);
        put(g, new THREE.Mesh(new THREE.BoxGeometry(3, 4.9, 7.2), stone), sx * (W / 2 - 1.5), 4.85, FZ - 2.8);
        for (const px of [-1.1, 1.1]) put(g, cylM(0.17, 0.19, 4.4, white, 12), sx * (W / 2 - 1.5) + px, 4.6, FZ + 0.85);
        put(g, new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 7.4), white), sx * (W / 2 - 1.5), 7.4, FZ - 2.8);
      }
      // cornija e balaustrada com urnas
      put(g, new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.38, 6.8), white), 0, 7.15, FZ - 3.2);
      put(g, new THREE.Mesh(new THREE.BoxGeometry(W, 0.55, 0.22), white), 0, 7.62, FZ + 0.0);
      for (let x = -W / 2 + 0.6; x <= W / 2 - 0.5; x += 1.6) put(g, sph(0.2, white, 10), x, 8.05, FZ);
      // janelas: 3 fileiras (instanciadas), com molduras claras
      const win = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.95, 0.06), mat('#1e293b', { roughness: 0.2, metalness: 0.3 }), 200);
      const frm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 1.15, 0.05), white, 200);
      const pedi = new THREE.InstancedMesh(new THREE.ConeGeometry(0.46, 0.28, 3), white, 100);
      const m4 = new THREE.Matrix4();
      const qp = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
      let nw = 0;
      let np = 0;
      const addWin = (x: number, y: number, z: number, cap = false) => {
        m4.makeTranslation(x, y, z + 0.06); win.setMatrixAt(nw, m4);
        m4.makeTranslation(x, y, z + 0.03); frm.setMatrixAt(nw, m4); nw++;
        if (cap) { m4.compose(new THREE.Vector3(x, y + 0.72, z + 0.06), qp, new THREE.Vector3(1, 1, 0.3)); pedi.setMatrixAt(np++, m4); }
      };
      for (let x = -W / 2 + 3.4; x <= W / 2 - 3.3; x += 0.9) {
        if (Math.abs(x) < 3.1) continue; // pórtico central
        addWin(x, 1.25, FZ, false);
        addWin(x, 3.75, FZ, true);
        addWin(x, 5.9, FZ, false);
      }
      for (const sx of [-1, 1]) for (const ox of [-0.55, 0.55]) {
        addWin(sx * (W / 2 - 1.5) + ox, 1.25, FZ + 0.8, false);
        addWin(sx * (W / 2 - 1.5) + ox, 3.75, FZ + 0.8, true);
        addWin(sx * (W / 2 - 1.5) + ox, 5.9, FZ + 0.8, false);
      }
      for (let x = -1.92; x <= 2; x += 0.96) { addWin(x, 3.75, FZ - 0.5, true); addWin(x, 5.9, FZ - 0.5, false); }
      win.count = nw; frm.count = nw; pedi.count = np;
      g.add(frm, win, pedi);
      // pórtico central: base, colunas coríntias, entablamento e frontão triangular
      put(g, new THREE.Mesh(new THREE.BoxGeometry(6, 2.4, 1.6), stone2), 0, 1.2, FZ + 0.4);
      for (let i = 0; i < 6; i++) {
        const x = -2.4 + i * 0.96;
        put(g, cylM(0.22, 0.25, 4.3, white, 14), x, 4.6, FZ + 0.85);
        put(g, new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.6), white), x, 6.85, FZ + 0.85);
        put(g, new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), white), x, 2.5, FZ + 0.85);
      }
      put(g, new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 1.9), white), 0, 7.2, FZ + 0.4);
      const tri = new THREE.Shape(); tri.moveTo(-3.2, 0); tri.lineTo(3.2, 0); tri.lineTo(0, 1.3); tri.closePath();
      const pg = new THREE.ExtrudeGeometry(tri, { depth: 1.7, bevelEnabled: false }); pg.translate(0, 0, -0.85);
      put(g, new THREE.Mesh(pg, white), 0, 7.47, FZ + 0.4);
      const tym = new THREE.Shape(); tym.moveTo(-2.5, 0.15); tym.lineTo(2.5, 0.15); tym.lineTo(0, 1.0); tym.closePath();
      put(g, new THREE.Mesh(new THREE.ShapeGeometry(tym), stone2), 0, 7.47, FZ + 1.27);
      put(g, sph(0.28, gold, 12), 0, 8.0, FZ + 1.3); // brasão dourado
      // varanda real (a da família real acenando), com tecido vermelho e dourado
      put(g, new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 1.1), white), 0, 2.55, FZ + 1.5);
      put(g, new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 0.06), mat('#b91c1c', { roughness: 0.8 })), 0, 2.9, FZ + 2.03);
      put(g, new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.07, 0.07), gold), 0, 3.17, FZ + 2.05);
      // portas em arco no térreo
      for (const x of [-1.9, 0, 1.9]) {
        put(g, new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.1), black), x, 0.9, FZ + 1.22);
        const arch = cylM(0.55, 0.55, 0.1, black, 16, false, 0, Math.PI); arch.rotation.set(Math.PI / 2, 0, -Math.PI / 2); put(g, arch, x, 1.8, FZ + 1.22);
      }
      door(g, FZ + 1.3, 1.4, 2.2);
      // mastro com o estandarte real (quartos vermelho, dourado e azul) tremulando
      put(g, cylM(0.06, 0.09, 4.2, metal('#e5e7eb'), 8), 0, 10.2, FZ - 3);
      const fc = document.createElement('canvas'); fc.width = 128; fc.height = 64;
      const fx = fc.getContext('2d')!;
      fx.fillStyle = '#c8102e'; fx.fillRect(0, 0, 64, 32); fx.fillRect(64, 32, 64, 32);
      fx.fillStyle = '#f4c430'; fx.fillRect(64, 0, 64, 32);
      fx.fillStyle = '#1d4ed8'; fx.fillRect(0, 32, 64, 32);
      fx.fillStyle = '#facc15'; for (let k = 0; k < 3; k++) fx.fillRect(14, 6 + k * 8, 34, 4);
      fx.fillStyle = '#facc15'; for (let k = 0; k < 3; k++) fx.fillRect(78, 38 + k * 8, 34, 4);
      fx.fillStyle = '#dc2626'; fx.fillRect(88, 8, 14, 16);
      fx.fillStyle = '#facc15'; fx.fillRect(22, 40, 18, 16);
      const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2, 1, 8, 1), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.8 }));
      flag.geometry.translate(1, 0, 0);
      put(g, flag, 0.06, 11.7, FZ - 3);
      const fp = flag.geometry.attributes.position as THREE.BufferAttribute;
      const fx0 = Float32Array.from(fp.array as Float32Array);
      animators.push((t) => {
        for (let i = 0; i < fp.count; i++) { const x = fx0[i * 3]; fp.setZ(i, Math.sin(t * 3 + x * 2.2) * 0.12 * x); }
        fp.needsUpdate = true;
      });
      // grades pretas com pontas douradas e portões, deixando a entrada livre
      const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1.7, 0.06), black, 160);
      const tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 0.2, 6), gold, 160);
      let nb = 0;
      const RZ = 1.6;
      for (let x = -W / 2; x <= W / 2; x += 0.3) {
        if (Math.abs(x) < 1.8) continue;
        m4.makeTranslation(x, 0.85, RZ); bars.setMatrixAt(nb, m4);
        m4.makeTranslation(x, 1.8, RZ); tips.setMatrixAt(nb, m4); nb++;
      }
      bars.count = nb; tips.count = nb;
      g.add(bars, tips);
      for (const sx of [-1, 1]) {
        put(g, new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 1.8, 0.08, 0.08), black), sx * (W / 4 + 0.9), 1.5, RZ);
        put(g, new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 1.8, 0.08, 0.08), black), sx * (W / 4 + 0.9), 0.3, RZ);
        // pilares do portão com coroa dourada
        put(g, new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.4, 0.6), stone), sx * 1.8, 1.2, RZ);
        put(g, sph(0.25, gold, 10), sx * 1.8, 2.6, RZ);
        put(g, new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.4, 0.6), stone), sx * (W / 2), 1.2, RZ);
        // guarita e guarda real (casaco vermelho, calça preta, chapéu de pele preto)
        const gx = sx * 3.6;
        const gz = RZ - 0.9;
        put(g, new THREE.Mesh(new THREE.BoxGeometry(1, 2.3, 0.9), mat('#1e293b')), gx, 1.15, gz - 0.2);
        put(g, cone(0.78, 0.5, mat('#1e293b'), 4), gx, 2.55, gz - 0.2).rotation.y = Math.PI / 4;
        put(g, new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.9, 0.05), mat('#f8fafc')), gx, 1.05, gz + 0.26);
        const guard = new THREE.Group();
        put(guard, cylM(0.13, 0.13, 0.75, black, 8), -0.1, 0.38, 0);
        put(guard, cylM(0.13, 0.13, 0.75, black, 8), 0.1, 0.38, 0);
        put(guard, cylM(0.25, 0.28, 0.75, mat('#dc2626'), 12), 0, 1.12, 0);
        put(guard, new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.4), mat('#f8fafc')), 0, 0.82, 0);
        put(guard, sph(0.17, mat('#f1c27d'), 12), 0, 1.66, 0);
        put(guard, cylM(0.2, 0.22, 0.62, black, 12), 0, 2.05, 0);
        put(guard, sph(0.2, black, 12), 0, 2.36, 0);
        put(guard, cylM(0.025, 0.025, 1.0, metal(), 6), 0.3, 1.35, 0.05);
        put(g, guard, gx, 0, gz + 0.55);
      }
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
