import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { AvatarConfig } from '../types';
import { BASES, DEFAULT_CHARACTER, renderCharacter } from '../art/characters';
import { translate } from '../i18n';
import { currentCityId } from '../data/landmarks';

// ------------------------------------------------------------------
// Materiais (estilo futurista: vidro refletivo, fachadas claras, neon)
// ------------------------------------------------------------------

const cache = new Map<string, THREE.Material>();
function cached<T extends THREE.Material>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

export const mat = (color: string | number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...opts });

export const glass = (tint = '#7cc8ff') =>
  cached(`glass-${tint}`, () => new THREE.MeshStandardMaterial({ color: tint, metalness: 0.92, roughness: 0.06, envMapIntensity: 1.6 }));
export const facade = (color = '#f1f5f9') => cached(`facade-${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.15 }));
export const neon = (color: string, intensity = 2.2) =>
  cached(`neon-${color}-${intensity}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.3 }));
export const metal = (color = '#cbd5e1') => cached(`metal-${color}`, () => new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.25 }));

function mesh(geo: THREE.BufferGeometry, m: THREE.Material, shadow = true) {
  const o = new THREE.Mesh(geo, m);
  o.castShadow = shadow;
  o.receiveShadow = true;
  return o;
}

export const rbox = (w: number, h: number, d: number, m: THREE.Material, r = 0.4) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m);
export const cylM = (rt: number, rb: number, h: number, m: THREE.Material, seg = 32, open = false, thetaStart = 0, thetaLen = Math.PI * 2) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, thetaStart, thetaLen), m);
export const sph = (r: number, m: THREE.Material, seg = 24) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m);
export function cyl(rt: number, rb: number, h: number, color: string | number, seg = 16, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts));
}
export function sphere(r: number, color: string | number, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  return mesh(new THREE.SphereGeometry(r, 20, 14), mat(color, opts));
}
export function box(w: number, h: number, d: number, color: string | number) {
  return rbox(w, h, d, mat(color), 0.08);
}

/** Torre curva (perfil girado), lembra arranha-céus futuristas. */
export function curvedTower(height: number, radius: number, m: THREE.Material, taper = 0.55, seg = 32) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const r = radius * (1 - (1 - taper) * t * t) * (1 + Math.sin(t * Math.PI) * 0.08);
    pts.push(new THREE.Vector2(r, t * height));
  }
  pts.push(new THREE.Vector2(0.001, height));
  return mesh(new THREE.LatheGeometry(pts, seg), m);
}

/** Faixas de neon horizontais em volta de um cilindro. */
export function neonRings(group: THREE.Object3D, radius: number, y0: number, count: number, gap: number, color: string, taper = 0) {
  for (let i = 0; i < count; i++) {
    const r = radius * (1 - taper * (i / Math.max(1, count - 1)));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.05, 6, 48), neon(color, 1.6));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y0 + i * gap;
    group.add(ring);
  }
}

// ------------------------------------------------------------------
// Texturas em canvas (placas holográficas, telões)
// ------------------------------------------------------------------

export function signTexture(textPt: string, bg: string, fg = '#fff', w = 512, h = 128, glow = true) {
  const text = translate(textPt);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  if (bg !== 'transparent') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg);
    g.addColorStop(1, shade(bg, -0.35));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, h * 0.22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  // ajusta o tamanho da fonte para o texto caber na placa
  let size = Math.floor(h * 0.52);
  ctx.font = `800 ${size}px "Baloo 2", Nunito, sans-serif`;
  while (size > 10 && ctx.measureText(text).width > w * 0.88) {
    size -= 4;
    ctx.font = `800 ${size}px "Baloo 2", Nunito, sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (glow) {
    ctx.shadowColor = fg;
    ctx.shadowBlur = 18;
  }
  ctx.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function shade(hex: string, amt: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt * 0.5);
  return `#${c.getHexString()}`;
}

/** Placa holográfica flutuante (dupla face, levemente translúcida). */
export function holoSign(text: string, color: string, w: number, h: number) {
  const tex = signTexture(text, color, '#ffffff', 512, Math.round((512 * h) / w));
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.96, side: THREE.DoubleSide, toneMapped: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

/** Telão com gráfico subindo e letreiro rolante. */
function chartScreen(w: number, h: number, title: string, color = '#22c55e') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#0b1a4a');
  g.addColorStop(1, '#020617');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(148,163,184,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 80 + i * 55);
    ctx.lineTo(1024, 80 + i * 55);
    ctx.stroke();
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 64px "Baloo 2", Nunito, sans-serif';
  ctx.fillText(translate(title), 40, 72);
  let y = 400;
  ctx.beginPath();
  ctx.moveTo(40, y);
  for (let x = 40; x < 990; x += 30) {
    y = Math.max(120, y - 9 + (Math.sin(x * 0.05) * 30 + (Math.random() - 0.5) * 40) * 0.6);
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
}

export function tickerBand(textPt: string, w: number, h: number, color = '#4ade80') {
  const text = translate(textPt);
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 2048, 96);
  ctx.fillStyle = color;
  ctx.font = '800 56px "Baloo 2", Nunito, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${text}   •   ${text}`, 10, 50);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  return { mesh: m, tex: t };
}

/** Etiqueta 2D desenhada em canvas, sempre virada para a câmera. */
export function makeLabel(textPt: string, opts: { bg?: string; fg?: string; size?: number; border?: string; sub?: string } = {}) {
  const { bg = '#ffffff', fg = '#0f1d4a', size = 1, border = '#1e3a8a', sub: subPt } = opts;
  const text = translate(textPt);
  const sub = subPt ? translate(subPt) : subPt;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = '800 44px "Baloo 2", Nunito, sans-serif';
  const subFont = 'bold 30px Nunito, sans-serif';
  ctx.font = font;
  const lines = text.split('\n');
  const w1 = Math.max(...lines.map((l) => ctx.measureText(l).width));
  ctx.font = subFont;
  const w2 = sub ? ctx.measureText(sub).width : 0;
  const W = Math.ceil(Math.max(w1, w2) + 56);
  const H = 64 + (lines.length - 1) * 48 + (sub ? 40 : 0);
  c.width = W;
  c.height = H + 14;
  ctx.fillStyle = 'rgba(2,6,23,0.25)';
  ctx.beginPath();
  ctx.roundRect(6, 12, W - 8, H - 6, 22);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(3, 3, W - 6, H - 6, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 34 + i * 48));
  if (sub) {
    ctx.font = subFont;
    ctx.fillStyle = '#b45309';
    ctx.fillText(sub, W / 2, H - 28);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true, transparent: true, toneMapped: false }));
  const scale = 0.012 * size;
  sprite.scale.set(W * scale, (H + 14) * scale, 1);
  sprite.renderOrder = 10;
  return sprite;
}

// ------------------------------------------------------------------
// Prédios futuristas (porta em z=0 local, virada para a praça em +z)
// ------------------------------------------------------------------

export function makeBuilding(id: string, color: string, brand: { exchange?: string; ticker?: string } = {}): { group: THREE.Group; animate?: (t: number, dt: number) => void } {
  const g = new THREE.Group();
  const anims: ((t: number, dt: number) => void)[] = [];
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  // base/podium arredondado comum
  if (id !== 'arco') add(rbox(10.5, 0.4, 8.5, facade('#e2e8f0'), 0.18), 0, 0.2, -4);

  switch (id) {
    case 'cidade': {
      // pavilhão do mercado com cobertura curva de vidro
      add(rbox(8, 3.2, 5.5, facade('#fff7ed'), 0.6), 0, 1.9, -3.8);
      const canopy = cylM(3.4, 3.4, 8.6, glass('#93c5fd'), 32, true, -Math.PI / 2, Math.PI);
      canopy.rotation.z = Math.PI / 2;
      add(canopy, 0, 3.5, -3.8);
      // toldo listrado curvo
      for (let i = 0; i < 8; i++) {
        const strip = cylM(1.6, 1.6, 1, mat(i % 2 ? '#ffffff' : '#ef4444', { roughness: 0.6 }), 16, true, 0, Math.PI / 2);
        strip.rotation.z = Math.PI / 2;
        add(strip, -3.5 + i, 2.6, -1.3);
      }
      const s = holoSign('MERCADO', '#dc2626', 4.6, 1.05);
      add(s, 0, 4.4, -0.9);
      // bancas de frutas arredondadas
      for (const x of [-3, 3]) {
        add(rbox(1.8, 0.8, 1, facade('#a16207'), 0.2), x, 0.8, 1.2);
        ['#ef4444', '#f59e0b', '#84cc16', '#f97316'].forEach((c, k) => add(sph(0.2, mat(c)), x - 0.6 + k * 0.4, 1.35, 1.2));
      }
      // shopping: torre roxa curva de vidro com neon
      const mall = curvedTower(7.5, 2.6, glass('#c4b5fd'), 0.8);
      add(mall, -7.2, 0.4, -3.5);
      neonRings(mall, 2.6, 1.6, 4, 1.6, '#e879f9', 0.12);
      const ms = holoSign('SHOPPING', '#7c3aed', 3.6, 0.85);
      add(ms, -7.2, 5.2, -0.6);
      break;
    }
    case 'arco': {
      // portal de entrada do bairro Cidade do Dinheiro (passa-se por dentro dele)
      for (const x of [-4.2, 4.2]) {
        add(curvedTower(7.5, 0.9, facade('#fef3c7'), 0.75), x, 0, 0);
        add(cylM(1.1, 1.1, 0.3, metal('#fbbf24'), 32), x, 0.15, 0);
        neonRings(add(new THREE.Group(), x, 0, 0), 0.85, 1.5, 3, 1.8, '#fde047', 0.2);
      }
      const arc = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 16, 64, Math.PI), facade('#fde68a'));
      add(arc, 0, 7, 0);
      const arcGlow = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.12, 8, 64, Math.PI), neon('#f59e0b', 2.2));
      arcGlow.position.z = 0.5;
      add(arcGlow, 0, 7, 0.45);
      const sign = holoSign('CIDADE DO DINHEIRO', '#dc2626', 6.4, 1.1);
      add(sign, 0, 8.6, 0.6);
      const sign2 = sign.clone();
      sign2.rotation.y = Math.PI;
      add(sign2, 0, 8.6, -0.6);
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 40), metal('#facc15'));
      coin.rotation.x = Math.PI / 2;
      add(coin, 0, 11.6, 0);
      anims.push((t) => (coin.rotation.z = t * 1.5));
      return { group: g, animate: (t, dt) => anims.forEach((a) => a(t, dt)) };
    }
    case 'mercado': {
      add(rbox(9, 4.2, 6.5, facade('#fff7ed'), 0.9), 0, 2.5, -4);
      add(rbox(8.2, 2.6, 0.2, glass('#bae6fd'), 0.1), 0, 1.75, -0.7);
      for (let i = 0; i < 9; i++) {
        const strip = cylM(1.3, 1.3, 1, mat(i % 2 ? '#ffffff' : '#ef4444', { roughness: 0.6 }), 16, true, 0, Math.PI / 2);
        strip.rotation.z = Math.PI / 2;
        add(strip, -4 + i, 3.4, -0.6);
      }
      add(holoSign('MERCADO', '#dc2626', 4.6, 1.05), 0, 5.4, -0.6);
      const cart = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 8, 20), neon('#fde047', 2));
      add(cart, 3.6, 5.4, -0.5);
      for (const x of [-3.2, 3.2]) {
        add(rbox(1.8, 0.8, 1, facade('#a16207'), 0.2), x, 0.8, 1.2);
        ['#ef4444', '#f59e0b', '#84cc16', '#f97316'].forEach((c, k) => add(sph(0.2, mat(c)), x - 0.6 + k * 0.4, 1.35, 1.2));
      }
      break;
    }
    case 'shopping': {
      add(rbox(9.5, 6.5, 7, glass('#c4b5fd'), 1.6), 0, 3.6, -4.2);
      const band = new THREE.Group();
      add(band, 0, 0, -4.2);
      for (let i = 0; i < 3; i++) add(rbox(9.7, 0.12, 7.2, neon('#e879f9', 1.5), 0.06), 0, 1.6 + i * 1.8, -4.2);
      add(rbox(6, 3, 1.2, glass('#f5d0fe'), 0.5), 0, 1.9, -0.8);
      add(holoSign('SHOPPING', '#7c3aed', 4.6, 1.05), 0, 7.6, -0.6);
      const bag = rbox(0.9, 1.1, 0.4, neon('#f0abfc', 1.4), 0.15);
      add(bag, 3.6, 7.6, -0.5);
      anims.push((t) => (bag.rotation.y = t));
      break;
    }
    case 'cotasmkt': {
      add(rbox(8.5, 4.4, 6, facade('#ecfeff'), 1), 0, 2.6, -4.2);
      add(rbox(9.2, 0.5, 6.8, facade('#0e7490'), 0.2), 0, 5.0, -4.2);
      add(rbox(7.6, 2.4, 0.2, glass('#a5f3fc'), 0.1), 0, 1.6, -1.15);
      add(holoSign('MERCADO DE COTAS', '#0891b2', 5.6, 1), 0, 6.0, -1);
      const toks: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.14, 24), neon(['#67e8f9', '#fde047', '#a78bfa'][i], 1.5));
        c.rotation.x = Math.PI / 2;
        add(c, -3 + i * 3, 7.4, -1);
        toks.push(c);
      }
      anims.push((t) => toks.forEach((c, i) => { c.rotation.z = t * 1.5 + i; c.position.y = 7.4 + Math.sin(t * 2 + i) * 0.25; }));
      break;
    }
    case 'restaurante': {
      add(rbox(8.5, 3.8, 6, facade('#ffedd5'), 1), 0, 2.3, -4.2);
      add(cylM(4.4, 4.4, 0.35, facade('#ea580c'), 40, false), 0, 4.4, -4.2);
      add(rbox(7.6, 2.4, 0.2, glass('#fed7aa'), 0.1), 0, 1.6, -1.15);
      add(holoSign('RESTAURANTE', '#ea580c', 5, 1), 0, 5.4, -1);
      // mesas com guarda-sóis no terraço
      for (const x of [-3, 3]) {
        add(cylM(0.6, 0.6, 0.1, facade('#ffffff'), 20), x, 0.9, 1.6);
        add(cylM(0.06, 0.06, 0.9, metal(), 8), x, 0.45, 1.6);
        add(cylM(0.04, 0.04, 2.4, metal(), 8), x, 1.6, 1.6);
        add(new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.6, 16, 1, true), mat(x < 0 ? '#f97316' : '#22c55e', { side: THREE.DoubleSide })), x, 2.8, 1.6);
      }
      const fork = rbox(0.25, 1.4, 0.1, neon('#fde047', 1.8), 0.05);
      add(fork, -3.6, 5.4, -0.9);
      const knife = rbox(0.25, 1.4, 0.1, neon('#fde047', 1.8), 0.05);
      add(knife, 3.6, 5.4, -0.9);
      break;
    }
    case 'banco': {
      // pódio clássico-moderno com colunas e fachada de vidro curva atrás
      add(rbox(9.5, 0.7, 6.5, facade('#f8fafc'), 0.2), 0, 0.75, -3.3);
      const back = cylM(5.2, 5.2, 5.4, glass('#bfdbfe'), 48, false, -Math.PI / 2.6, Math.PI / 1.3);
      add(back, 0, 3.8, -7.2);
      for (let i = 0; i < 6; i++) add(cylM(0.32, 0.36, 4.6, facade('#ffffff'), 20), -3.75 + i * 1.5, 3.4, -0.6);
      add(rbox(9.6, 0.6, 2.6, facade('#e2e8f0'), 0.25), 0, 6, -1.4);
      const s = holoSign('BANCO', '#1d4ed8', 4.2, 1.1);
      add(s, 0, 7.1, -0.4);
      // torre do Tesouro: cilindro de vidro com coroa dourada
      const tes = curvedTower(10, 1.9, glass('#5eead4'), 0.7);
      add(tes, 6.4, 0.4, -5.5);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.14, 8, 40), metal('#facc15'));
      crown.rotation.x = Math.PI / 2;
      add(crown, 6.4, 9.2, -5.5);
      const ts = holoSign('TESOURO', '#0f766e', 3, 0.7);
      ts.rotation.y = -0.3;
      add(ts, 6.4, 7.2, -3.4);
      break;
    }
    case 'financeiro': {
      // torre torcida de vidro + pináculo
      const tower = new THREE.Group();
      for (let i = 0; i < 14; i++) {
        const slab = rbox(5.4 - i * 0.12, 1.05, 4.6 - i * 0.1, glass(i % 2 ? '#60a5fa' : '#93c5fd'), 0.5);
        slab.position.y = 0.95 + i * 1.12;
        slab.rotation.y = i * 0.07;
        tower.add(slab);
        if (i % 2 === 0) {
          const band = rbox(5.5 - i * 0.12, 0.08, 4.7 - i * 0.1, neon('#a78bfa', 1.4), 0.04);
          band.position.y = 1.5 + i * 1.12;
          band.rotation.y = i * 0.07;
          tower.add(band);
        }
      }
      add(tower, 0, 0, -5);
      add(cylM(0.06, 0.3, 4, metal('#e2e8f0'), 12), 0, 18.6, -5);
      const tip = add(sph(0.3, neon('#f43f5e', 3)), 0, 20.7, -5);
      anims.push((t) => tip.scale.setScalar(1 + Math.sin(t * 4) * 0.25));
      // lobby curvo com telão
      add(rbox(9, 3.2, 3, facade('#1e293b'), 0.8), 0, 2, -1.6);
      const screen = chartScreen(7, 2.4, (brand.exchange ?? 'Bolsa de Valores').toUpperCase());
      add(screen, 0, 2.2, -0.08);
      const { mesh: tick, tex } = tickerBand(brand.ticker ?? 'IW-SOL ▲ 1,8%  TECH3 ▲ 2,1%  IW-500 ▼ 0,4%  ENRG3 ▲ 0,9%  AGRO3 ▲ 3,0%  IW-225 ▲ 0,6%', 8.6, 0.45);
      add(tick, 0, 3.75, -0.08);
      anims.push((_, dt) => (tex.offset.x += dt * 0.05));
      break;
    }
    case 'empresarial': {
      // duas torres arredondadas unidas por passarela, terraço verde
      add(rbox(4.2, 9, 4.2, glass('#fdba74'), 1.2), -2.8, 4.9, -4.8);
      add(rbox(3.8, 6.5, 3.8, glass('#93c5fd'), 1.1), 3, 3.65, -4.2);
      const bridge = rbox(3, 0.8, 1.4, glass('#e0f2fe'), 0.35);
      add(bridge, 0.1, 6, -4.5);
      add(sph(1.3, mat('#22c55e', { roughness: 0.9 })), -2.8, 9.6, -4.8).scale.set(1.2, 0.35, 1.2);
      add(rbox(8.5, 2.6, 2.2, facade('#ffffff'), 0.6), 0, 1.7, -1.6);
      const s = holoSign('STARTUP', '#ea580c', 3.3, 0.85);
      add(s, 3, 3.6, -0.4);
      const s2 = holoSign('Minha Empresa', '#0f172a', 4, 0.8);
      add(s2, -1.6, 3.6, -0.45);
      const gear = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.18, 8, 6), neon('#fbbf24', 1.6));
      add(gear, 3, 8.2, -4.2);
      anims.push((t) => (gear.rotation.z = t));
      break;
    }
    case 'digital': {
      // base hexagonal escura com neon e cubo holográfico flutuante
      const base = cylM(4.6, 5, 3.4, mat('#0f172a', { metalness: 0.6, roughness: 0.3 }), 6);
      add(base, 0, 2.1, -4);
      neonRings(base, 4.85, -1.2, 3, 1.1, '#22d3ee');
      const cube = rbox(3, 3, 3, new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#06b6d4', emissiveIntensity: 1.2, transparent: true, opacity: 0.75, metalness: 0.4, roughness: 0.1 }), 0.4);
      add(cube, 0, 7.6, -4);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.3, 3.3, 3.3)), new THREE.LineBasicMaterial({ color: '#a5f3fc' }));
      add(edges, 0, 7.6, -4);
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.08, 8, 64), neon('#67e8f9', 2.5));
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.06, 8, 64), neon('#818cf8', 2.5));
      add(ring1, 0, 7.6, -4);
      add(ring2, 0, 7.6, -4);
      const chain: THREE.Mesh[] = [];
      for (let i = 0; i < 5; i++) chain.push(add(rbox(0.8, 0.8, 0.8, neon(i % 2 ? '#22d3ee' : '#a78bfa', 1.2), 0.2), -4 + i * 2, 4.6, 0.6));
      const s = holoSign('MUNDO DIGITAL', '#0891b2', 4.6, 0.85);
      add(s, 0, 3.2, 0.45);
      anims.push((t) => {
        cube.rotation.y = edges.rotation.y = t * 0.6;
        cube.rotation.x = edges.rotation.x = Math.sin(t * 0.5) * 0.3;
        ring1.rotation.x = t * 0.8;
        ring2.rotation.y = t * 0.5;
        ring2.rotation.x = 1;
        chain.forEach((b, i) => (b.position.y = 4.6 + Math.sin(t * 2 + i) * 0.2));
      });
      break;
    }
    case 'cambio': {
      // pavilhão circular dourado com moedas holográficas
      const body = cylM(4, 4.3, 4.2, glass('#fde68a'), 48);
      add(body, 0, 2.5, -4);
      add(cylM(4.6, 4.6, 0.4, facade('#ca8a04'), 48), 0, 4.8, -4);
      add(cylM(3.2, 4.2, 1.2, glass('#fef3c7'), 48), 0, 5.6, -4);
      const s = holoSign('CÂMBIO', '#a16207', 3.6, 0.95);
      add(s, 0, 3.4, 0.35);
      const coins: THREE.Mesh[] = [];
      ['$', '€', '¥', '£'].forEach((sym, i) => {
        const face = new THREE.MeshBasicMaterial({ map: signTexture(sym, '#f59e0b', '#7c2d12', 128, 128, false), toneMapped: false });
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.16, 32), [metal('#b45309'), face, face]);
        coin.rotation.x = Math.PI / 2;
        coins.push(add(coin, Math.sin((i / 4) * Math.PI * 2) * 3, 8, -4 + Math.cos((i / 4) * Math.PI * 2) * 3));
      });
      anims.push((t) =>
        coins.forEach((c, i) => {
          const a = t * 0.5 + (i / 4) * Math.PI * 2;
          c.position.set(Math.sin(a) * 3, 8 + Math.sin(t * 2 + i) * 0.3, -4 + Math.cos(a) * 3);
          c.rotation.z = t * 2 + i;
        }),
      );
      break;
    }
    case 'global': {
      // domo de vidro com globo holográfico
      add(cylM(5.2, 5.6, 1.6, facade('#f8fafc'), 48), 0, 1.2, -4.5);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a5f3fc', metalness: 0.6, roughness: 0.05, transparent: true, opacity: 0.45, envMapIntensity: 1.5 }));
      add(dome, 0, 2, -4.5);
      const ribs = new THREE.Group();
      for (let i = 0; i < 8; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(5.02, 0.05, 6, 48, Math.PI), metal('#e2e8f0'));
        rib.rotation.y = (i / 8) * Math.PI;
        ribs.add(rib);
      }
      add(ribs, 0, 2, -4.5);
      const globe = sph(2.4, new THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#1d4ed8', emissiveIntensity: 0.5, roughness: 0.3 }), 40);
      const land = new THREE.Mesh(new THREE.IcosahedronGeometry(2.45, 3), new THREE.MeshStandardMaterial({ color: '#4ade80', wireframe: true, emissive: '#22c55e', emissiveIntensity: 0.6 }));
      globe.add(land);
      add(globe, 0, 4.4, -4.5);
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.07, 8, 64), neon('#fbbf24', 2));
      orbit.rotation.x = 1.2;
      add(orbit, 0, 4.4, -4.5);
      const s = holoSign('CENTRO GLOBAL', '#0d9488', 4.4, 0.8);
      add(s, 0, 1.9, 0.75);
      anims.push((t) => {
        globe.rotation.y = t * 0.35;
        orbit.rotation.z = t * 0.6;
      });
      break;
    }
    case 'conectada': {
      // telão curvo de LED com notícias e antena
      add(rbox(9, 1.2, 5, facade('#fdf2f8'), 0.5), 0, 1, -3.5);
      const wallM = new THREE.MeshBasicMaterial({ map: signTexture('📡 NOTÍCIAS AO VIVO', '#0f172a', '#f472b6', 1024, 256), side: THREE.DoubleSide, toneMapped: false });
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 4, 48, 1, true, -0.65, 1.3), wallM);
      add(wall, 0, 4.2, -9.6);
      add(curvedTower(9, 1.5, glass('#f9a8d4'), 0.5), -3.6, 1.6, -5.5);
      add(cylM(0.08, 0.12, 4, metal(), 12), 3.4, 7.5, -5);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3), new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7, roughness: 0.2, side: THREE.DoubleSide }));
      dish.rotation.x = -0.9;
      add(dish, 3.4, 9.6, -5);
      const { mesh: tick, tex } = tickerBand('ÚLTIMAS: Selic · Câmbio · Inflação · Empresas · Mercados globais', 8.6, 0.5, '#f472b6');
      add(tick, 0, 1.9, -0.98);
      const s = holoSign('ECONOMIA CONECTADA', '#db2777', 5.4, 0.8);
      add(s, 0, 2.9, -0.9);
      anims.push((t, dt) => {
        dish.rotation.z = t * 0.5;
        tex.offset.x += dt * 0.06;
      });
      break;
    }
    case 'biblioteca': {
      // prédio em forma de livro aberto
      const left = rbox(4.6, 6, 0.9, glass('#86efac'), 0.4);
      left.rotation.y = 0.35;
      add(left, -2.2, 3.4, -4.5);
      const right = rbox(4.6, 6, 0.9, glass('#86efac'), 0.4);
      right.rotation.y = -0.35;
      add(right, 2.2, 3.4, -4.5);
      add(cylM(0.5, 0.5, 6.4, facade('#15803d'), 24), 0, 3.6, -5.3);
      add(rbox(9, 2.2, 3, facade('#f0fdf4'), 0.7), 0, 1.5, -1.6);
      const s = holoSign('BIBLIOTECA', '#16a34a', 4.2, 0.95);
      add(s, 0, 3.4, -0.05);
      const book = rbox(1.5, 2, 0.35, neon('#fbbf24', 1.2), 0.1);
      add(book, 0, 8.4, -4.5);
      anims.push((t) => {
        book.rotation.y = t * 0.8;
        book.position.y = 8.4 + Math.sin(t * 1.5) * 0.3;
      });
      break;
    }
  }
  // porta de vidro com moldura neon
  add(rbox(1.9, 2.5, 0.25, glass('#e0f2fe'), 0.3), 0, 1.45, 0.05);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 8, 32, Math.PI), neon(color, 2.4));
  add(frame, 0, 1.4, 0.2);
  // tapete luminoso
  const pad = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }));
  pad.rotation.x = -Math.PI / 2;
  add(pad, 0, 0.03, 1.4);
  anims.push((t) => ((pad.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + Math.sin(t * 3) * 0.3));
  return { group: g, animate: (t, dt) => anims.forEach((a) => a(t, dt)) };
}

// ------------------------------------------------------------------
// Avatar arredondado (cápsulas e esferas)
// ------------------------------------------------------------------

export interface AvatarRig {
  group: THREE.Group;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  update: (cfg: AvatarConfig) => void;
}

const capsule = (r: number, len: number, m: THREE.Material) => mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m);

export function makeAvatar(cfg: AvatarConfig): AvatarRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const parts: THREE.Object3D[] = [];
  const pivot = (x: number, y: number) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    body.add(p);
    return p;
  };
  const legL = pivot(-0.2, 1.0);
  const legR = pivot(0.2, 1.0);
  const armL = pivot(-0.52, 1.85);
  const armR = pivot(0.52, 1.85);

  const build = (c: AvatarConfig) => {
    parts.forEach((p) => p.parent?.remove(p));
    parts.length = 0;
    const add = (parent: THREE.Object3D, o: THREE.Object3D) => {
      parent.add(o);
      parts.push(o);
    };
    const skinM = mat(c.skin, { roughness: 0.6 });
    const shirtM = mat(c.shirt, { roughness: 0.75 });
    const pantsM = mat(c.pants, { roughness: 0.8 });
    const shoeM = mat(c.shoes, { roughness: 0.4 });
    const hairM = mat(c.hairColor, { roughness: 0.7 });
    for (const p of [legL, legR]) {
      const l = capsule(0.17, 0.62, pantsM);
      l.position.y = -0.42;
      add(p, l);
      const shoe = sph(0.2, shoeM, 16);
      shoe.scale.set(1, 0.6, 1.5);
      shoe.position.set(0, -0.9, 0.08);
      add(p, shoe);
    }
    const torso = capsule(0.4, 0.42, shirtM);
    torso.scale.set(1, 1, 0.72);
    torso.position.y = 1.45;
    add(body, torso);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 6, 24), mat('#0f172a'));
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1, 0.72, 1);
    belt.position.y = 1.1;
    add(body, belt);
    for (const p of [armL, armR]) {
      const a = capsule(0.12, 0.55, shirtM);
      a.position.y = -0.35;
      add(p, a);
      const hand = sph(0.13, skinM, 14);
      hand.position.y = -0.78;
      add(p, hand);
    }
    const neck = cylM(0.13, 0.15, 0.2, skinM, 12);
    neck.position.y = 1.98;
    add(body, neck);
    const head = sph(0.5, skinM, 28);
    head.scale.set(1, 1.05, 0.98);
    head.position.y = 2.45;
    add(body, head);
    [-0.18, 0.18].forEach((x) => {
      const e = sph(0.085, mat('#ffffff'), 12);
      e.position.set(x, 2.5, 0.43);
      add(body, e);
      const p = sph(0.05, mat('#1f2937'), 10);
      p.position.set(x, 2.5, 0.5);
      add(body, p);
      const ear = sph(0.1, skinM, 10);
      ear.position.set(x * 2.75, 2.45, 0);
      add(body, ear);
    });
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 16, Math.PI), mat('#7f1d1d'));
    smile.rotation.z = Math.PI;
    smile.position.set(0, 2.3, 0.47);
    add(body, smile);
    switch (c.hairStyle) {
      case 'curto':
      case 'raspado': {
        const h = mesh(new THREE.SphereGeometry(0.53, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), hairM);
        h.position.y = 2.5;
        h.rotation.x = -0.22;
        add(body, h);
        break;
      }
      case 'cacheado': {
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * Math.PI * 2;
          const ring = i % 2;
          const s = sph(0.19 + (i % 3) * 0.03, hairM, 10);
          s.position.set(Math.cos(a) * (0.42 + ring * 0.08), 2.72 + ring * 0.12 + Math.sin(i * 1.7) * 0.05, Math.sin(a) * 0.38 - 0.08);
          add(body, s);
        }
        const top = sph(0.42, hairM, 18);
        top.position.set(0, 2.85, -0.06);
        add(body, top);
        break;
      }
      case 'longo':
      case 'trancas': {
        const h = mesh(new THREE.SphereGeometry(0.54, 28, 16, 0, Math.PI * 2, 0, Math.PI / 1.9), hairM);
        h.position.y = 2.47;
        add(body, h);
        if (c.hairStyle === 'longo') {
          const back = capsule(0.42, 0.6, hairM);
          back.scale.set(1, 1, 0.45);
          back.position.set(0, 2.05, -0.3);
          add(body, back);
        } else
          [-0.38, 0.38].forEach((x) => {
            for (let k = 0; k < 6; k++) {
              const b = sph(0.11 - k * 0.006, hairM, 10);
              b.position.set(x, 2.25 - k * 0.2, 0.05);
              add(body, b);
            }
          });
        break;
      }
      case 'coque': {
        const h = mesh(new THREE.SphereGeometry(0.53, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), hairM);
        h.position.y = 2.5;
        add(body, h);
        const bun = sph(0.24, hairM, 14);
        bun.position.set(0, 3.05, -0.18);
        add(body, bun);
        break;
      }
    }
    if (c.accessory === 'oculos') {
      [-0.18, 0.18].forEach((x) => {
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 20), mat('#2563eb', { metalness: 0.5 }));
        lens.position.set(x, 2.5, 0.52);
        add(body, lens);
      });
    } else if (c.accessory === 'bone') {
      const cap = mesh(new THREE.SphereGeometry(0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#dc2626'));
      cap.position.y = 2.55;
      add(body, cap);
      const brim = cylM(0.35, 0.35, 0.05, mat('#b91c1c'), 20, false, -Math.PI / 2, Math.PI);
      brim.position.set(0, 2.62, 0.4);
      add(body, brim);
    } else if (c.accessory === 'fone') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.05, 8, 24, Math.PI), mat('#1f2937'));
      band.position.y = 2.5;
      add(body, band);
      [-0.54, 0.54].forEach((x) => {
        const cup = sph(0.16, neon('#7c3aed', 0.8), 12);
        cup.position.set(x, 2.45, 0);
        add(body, cup);
      });
    } else if (c.accessory === 'coroa') {
      const cr = cylM(0.3, 0.34, 0.25, metal('#facc15'), 8);
      cr.position.y = 3.1;
      add(body, cr);
    } else if (c.accessory === 'laco') {
      const bow = sph(0.16, mat('#ec4899'), 12);
      bow.scale.set(1.8, 0.8, 0.6);
      bow.position.set(0.28, 2.92, 0.1);
      add(body, bow);
    }
  };
  build(cfg);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);
  return { group, legL, legR, armL, armR, update: build };
}

export function animateWalk(rig: AvatarRig, t: number, moving: boolean) {
  const s = moving ? Math.sin(t * 10) * 0.65 : 0;
  rig.legL.rotation.x = s;
  rig.legR.rotation.x = -s;
  rig.armL.rotation.x = -s * 0.8;
  rig.armR.rotation.x = s * 0.8;
  rig.group.children[0].position.y = moving ? Math.abs(Math.sin(t * 10)) * 0.07 : Math.sin(t * 2) * 0.015;
}

// ------------------------------------------------------------------
// Natureza e mobiliário urbano futurista
// ------------------------------------------------------------------

export function makeTree(scale = 1, kind: 'round' | 'palm' | 'sakura' | 'pine' = 'round') {
  const g = new THREE.Group();
  if (kind === 'palm') {
    const segs = 6;
    for (let i = 0; i < segs; i++) {
      const seg = cylM(0.16 * scale, 0.2 * scale, 0.6 * scale, mat('#a16207', { roughness: 0.9 }), 8);
      seg.position.set(Math.sin(i * 0.25) * 0.25 * scale, (0.3 + i * 0.55) * scale, 0);
      seg.rotation.z = -0.08 * i;
      g.add(seg);
    }
    const top = new THREE.Vector3(Math.sin(segs * 0.25) * 0.25 * scale, (0.3 + segs * 0.55) * scale, 0);
    for (let k = 0; k < 7; k++) {
      const leaf = sph(0.6 * scale, mat(k % 2 ? '#16a34a' : '#22c55e', { roughness: 0.8 }), 10);
      const a = (k / 7) * Math.PI * 2;
      leaf.scale.set(1.9, 0.18, 0.55);
      leaf.position.set(top.x + Math.cos(a) * 0.9 * scale, top.y - 0.15 * scale, Math.sin(a) * 0.9 * scale);
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.35;
      g.add(leaf);
    }
    return g;
  }
  if (kind === 'pine') {
    const trunk = cylM(0.16 * scale, 0.22 * scale, 1.2 * scale, mat('#7c4a21'), 8);
    trunk.position.y = 0.6 * scale;
    g.add(trunk);
    for (let k = 0; k < 3; k++) {
      const cone = mesh(new THREE.ConeGeometry((1.3 - k * 0.3) * scale, 1.5 * scale, 14), mat(k % 2 ? '#15803d' : '#166534', { roughness: 0.85 }));
      cone.position.y = (1.5 + k * 0.85) * scale;
      g.add(cone);
    }
    return g;
  }
  const trunk = cylM(0.14 * scale, 0.22 * scale, 1.6 * scale, mat('#7c4a21'), 10);
  trunk.position.y = 0.8 * scale;
  g.add(trunk);
  const greens = kind === 'sakura' ? ['#f9a8d4', '#fbcfe8', '#f472b6'] : ['#16a34a', '#22c55e', '#15803d'];
  const n = 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = (0.7 + Math.random() * 0.3) * scale;
    const blob = sph(r, mat(greens[i % 3], { roughness: 0.85 }), 16);
    blob.position.set(Math.cos(a) * 0.45 * scale, (2 + Math.random() * 0.4) * scale, Math.sin(a) * 0.45 * scale);
    g.add(blob);
  }
  const top = sph(0.75 * scale, mat(kind === 'sakura' ? '#fbcfe8' : '#22c55e', { roughness: 0.85 }), 16);
  top.position.y = 2.7 * scale;
  g.add(top);
  return g;
}

export function makeLamp() {
  const g = new THREE.Group();
  const pole = cylM(0.05, 0.08, 3.4, metal('#94a3b8'), 10);
  pole.position.y = 1.7;
  g.add(pole);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 16, Math.PI), metal('#94a3b8'));
  arc.position.set(0.45, 3.4, 0);
  g.add(arc);
  const light = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 20), neon('#e0f2fe', 2.5));
  light.rotation.x = Math.PI / 2;
  light.position.set(0.9, 3.35, 0);
  g.add(light);
  return g;
}

export function makeBench() {
  const g = new THREE.Group();
  const seat = rbox(1.8, 0.16, 0.6, mat('#b45309', { roughness: 0.6 }), 0.07);
  seat.position.y = 0.5;
  g.add(seat);
  const back = rbox(1.8, 0.5, 0.12, mat('#b45309', { roughness: 0.6 }), 0.05);
  back.position.set(0, 0.85, -0.25);
  back.rotation.x = -0.15;
  g.add(back);
  [-0.7, 0.7].forEach((x) => {
    const l = rbox(0.12, 0.5, 0.55, metal('#475569'), 0.04);
    l.position.set(x, 0.25, 0);
    g.add(l);
  });
  return g;
}

/** Arranha-céus futuristas ao fundo (megacidade). */
export function makeSkylineTower(rnd: () => number, opts: { tints?: string[]; neon?: string[]; height?: number; night?: boolean } = {}) {
  const g = new THREE.Group();
  const tints = opts.tints ?? ['#93c5fd', '#60a5fa', '#a5b4fc', '#7dd3fc', '#bae6fd', '#c4b5fd'];
  const neons = opts.neon ?? ['#38bdf8', '#a78bfa'];
  const h = (18 + rnd() * 38) * (opts.height ?? 1);
  const r = 2.4 + rnd() * 2.6;
  const kind = Math.floor(rnd() * 3);
  const tint = tints[Math.floor(rnd() * tints.length)];
  if (kind === 0) {
    g.add(curvedTower(h, r, glass(tint), 0.45 + rnd() * 0.3));
  } else if (kind === 1) {
    const t = rbox(r * 1.7, h, r * 1.7, glass(tint), r * 0.6);
    t.position.y = h / 2;
    g.add(t);
    const crown = cylM(r * 0.6, r * 0.9, 3, glass('#e0f2fe'), 24);
    crown.position.y = h + 1.5;
    g.add(crown);
  } else {
    const t = cylM(r * 0.8, r, h, glass(tint), 32);
    t.position.y = h / 2;
    g.add(t);
    const disc = cylM(r * 1.4, r * 1.4, 0.6, facade('#f8fafc'), 32);
    disc.position.y = h * 0.8;
    g.add(disc);
  }
  if (rnd() > 0.4) {
    const spire = cylM(0.05, 0.25, 6, metal('#e2e8f0'), 8);
    spire.position.y = h + (kind === 1 ? 5 : 3);
    g.add(spire);
  }
  const ringN = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < ringN; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * (kind === 1 ? 1.25 : 0.95), 0.08, 6, 40), neon(neons[Math.floor(rnd() * neons.length)], opts.night ? 2.6 : 1.5));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = h * (0.3 + i * 0.25);
    g.add(ring);
  }
  if (opts.night) {
    // janelas acesas à noite
    const lit = new THREE.MeshBasicMaterial({ color: '#fef3c7', toneMapped: false });
    for (let i = 0; i < 8; i++) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), lit);
      const a = rnd() * Math.PI * 2;
      w.position.set(Math.sin(a) * (r * 0.98), 2 + rnd() * h * 0.85, Math.cos(a) * (r * 0.98));
      w.rotation.y = a;
      g.add(w);
    }
  }
  g.traverse((o) => ((o as THREE.Mesh).castShadow = false));
  return g;
}

/** Carro voador simples com luzes. */
export function makeFlyingCar(color: string) {
  const g = new THREE.Group();
  const body = capsule(0.55, 1.6, mat(color, { metalness: 0.6, roughness: 0.25 }));
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1, 0.8);
  g.add(body);
  const cockpit = sph(0.5, glass('#bae6fd'), 16);
  cockpit.scale.set(1.3, 0.7, 0.9);
  cockpit.position.set(0.2, 0.35, 0);
  g.add(cockpit);
  const glow = sph(0.25, neon('#38bdf8', 3), 10);
  glow.position.set(-1.35, 0, 0);
  g.add(glow);
  g.traverse((o) => ((o as THREE.Mesh).castShadow = false));
  return g;
}

// ------------------------------------------------------------------
// Personagem ilustrado (fiel à arte do projeto) como "sprite" 2.5D
// ------------------------------------------------------------------

export interface CharacterRig extends AvatarRig {
  sprite: THREE.Object3D | null;
  facing: number; // 1 = olhando para a direita da tela, -1 = esquerda
  /** personagem com caminhada em vídeo: troca o boneco parado pela animação enquanto anda */
  walk?: { body: THREE.Object3D | null; anim: THREE.Mesh; tex: THREE.Texture; cols: number; rows: number; fps: number; shadow?: [THREE.Mesh | null, THREE.Mesh] } | null;
}

/** Direção (yaw) da câmera atual, para o personagem 3D ficar de frente para ela. */
let cameraYaw = 0;
export const setCharacterCameraYaw = (y: number) => (cameraYaw = y);

/**
 * "Infla" a ilustração: cria uma malha 3D com o formato exato da silhueta do desenho,
 * mais grossa no meio e fina nas bordas (como um boneco de pelúcia), com a própria arte como textura.
 */
const inflateCache = new WeakMap<HTMLCanvasElement, THREE.BufferGeometry>();
function inflateGeometry(art: HTMLCanvasElement): THREE.BufferGeometry {
  const cached0 = inflateCache.get(art);
  if (cached0) return cached0;
  const W = 60;
  const H = Math.round((W * art.height) / art.width);
  const c = document.createElement('canvas');
  c.width = W + 1;
  c.height = H + 1;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(art, 0, 0, W + 1, H + 1);
  const data = ctx.getImageData(0, 0, W + 1, H + 1).data;
  const N = (W + 1) * (H + 1);
  const inside = new Uint8Array(N);
  for (let i = 0; i < N; i++) inside[i] = data[i * 4 + 3] > 90 ? 1 : 0;
  // distância até a borda (chanfro 3-4)
  const dist = new Float32Array(N);
  const BIG = 1e6;
  for (let i = 0; i < N; i++) dist[i] = inside[i] ? BIG : 0;
  const idx = (x: number, y: number) => y * (W + 1) + x;
  for (let y = 0; y <= H; y++)
    for (let x = 0; x <= W; x++) {
      const i = idx(x, y);
      if (!dist[i]) continue;
      let d = dist[i];
      if (x > 0) d = Math.min(d, dist[idx(x - 1, y)] + 3);
      if (y > 0) d = Math.min(d, dist[idx(x, y - 1)] + 3);
      if (x > 0 && y > 0) d = Math.min(d, dist[idx(x - 1, y - 1)] + 4);
      if (x < W && y > 0) d = Math.min(d, dist[idx(x + 1, y - 1)] + 4);
      if (x === 0 || y === 0 || x === W) d = Math.min(d, 3);
      dist[i] = d;
    }
  for (let y = H; y >= 0; y--)
    for (let x = W; x >= 0; x--) {
      const i = idx(x, y);
      if (!dist[i]) continue;
      let d = dist[i];
      if (x < W) d = Math.min(d, dist[idx(x + 1, y)] + 3);
      if (y < H) d = Math.min(d, dist[idx(x, y + 1)] + 3);
      if (x < W && y < H) d = Math.min(d, dist[idx(x + 1, y + 1)] + 4);
      if (x > 0 && y < H) d = Math.min(d, dist[idx(x - 1, y + 1)] + 4);
      if (y === H) d = Math.min(d, 3);
      dist[i] = d;
    }
  // perfil arredondado: sobe rápido perto da borda e fica cheio no meio
  const R = 3 * 9; // ~9 células até ficar "cheio"
  const cell = 1 / H; // altura total = 1
  const depth = cell * 10;
  const pos = new Float32Array(N * 2 * 3);
  const uv = new Float32Array(N * 2 * 2);
  for (let y = 0; y <= H; y++)
    for (let x = 0; x <= W; x++) {
      const i = idx(x, y);
      const t = Math.min(1, dist[i] / R);
      const h = depth * Math.sqrt(1 - (1 - t) * (1 - t)) + (dist[i] > R ? cell * Math.min(4, (dist[i] - R) / 9) : 0);
      const px = (x - W / 2) * cell;
      const py = (H - y) * cell;
      pos.set([px, py, h], i * 3);
      pos.set([px, py, -h], (N + i) * 3);
      uv.set([x / W, 1 - y / H], i * 2);
      uv.set([x / W, 1 - y / H], (N + i) * 2);
    }
  const indices: number[] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const a = idx(x, y);
      const b = idx(x + 1, y);
      const c2 = idx(x, y + 1);
      const d = idx(x + 1, y + 1);
      if (!(inside[a] || inside[b] || inside[c2] || inside[d])) continue;
      indices.push(a, c2, b, b, c2, d); // frente (+z)
      indices.push(N + a, N + b, N + c2, N + b, N + d, N + c2); // costas (-z)
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  inflateCache.set(art, g);
  return g;
}

/**
 * Cria o personagem: a ilustração escolhida, inflada em 3D (com volume, luz e sombra),
 * sempre de frente para a câmera e girando levemente ao andar.
 */
/** Direção da sombra no chão (oposta ao sol, que fica em (30, 50, 20)) e o quanto ela se estica. */
const SHADOW_DIR = new THREE.Vector2(-30, -20).normalize();
const SHADOW_LEN = 0.62;
/** Sombra com o formato do corpo: a mesma figura do personagem, deitada no chão e esticada para longe do sol. */
function silhouetteShadow(tex: THREE.Texture, aspect: number, height: number) {
  const m = new THREE.MeshBasicMaterial({ color: '#000000', map: tex, transparent: true, opacity: 0.3, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(aspect, 1).translate(0, 0.5, 0), m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(height, height * SHADOW_LEN, 1);
  mesh.renderOrder = 1;
  return mesh;
}


/** Cidade de teste com personagens "de blocos" (estilo voxel): só para ver como fica. */
export const BLOCKY_CITY = ''; // estilo de blocos desligado
type BlockyParts = { legL: THREE.Object3D; legR: THREE.Object3D; armL: THREE.Object3D; armR: THREE.Object3D; body: THREE.Object3D };
const PRESET_COLORS: Record<string, { skin: string; hair: string; top: string; bottom: string; shoes: string; long?: boolean; glasses?: boolean }> = {
  lina: { skin: '#f1c7a5', hair: '#7a3e1d', top: '#ffffff', bottom: '#2f5d9b', shoes: '#f97316', long: true, glasses: true },
  menino: { skin: '#e8b48f', hair: '#3b2416', top: '#f8fafc', bottom: '#1e3a8a', shoes: '#111827' },
  andando: { skin: '#c68b62', hair: '#1f1309', top: '#22c55e', bottom: '#334155', shoes: '#f8fafc' },
};
function blockyFace(skin: string, glasses: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d')!;
  x.fillStyle = skin; x.fillRect(0, 0, 16, 16);
  x.fillStyle = '#ffffff'; x.fillRect(3, 6, 3, 2); x.fillRect(10, 6, 3, 2);
  x.fillStyle = '#1e3a8a'; x.fillRect(4, 6, 2, 2); x.fillRect(10, 6, 2, 2);
  if (glasses) { x.strokeStyle = '#b45309'; x.lineWidth = 1; x.strokeRect(2.5, 5.5, 4, 3); x.strokeRect(9.5, 5.5, 4, 3); x.fillStyle = '#b45309'; x.fillRect(6, 6, 4, 1); }
  x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(7, 9, 2, 1);
  x.fillStyle = '#7f1d1d'; x.fillRect(6, 11, 4, 1); x.fillRect(5, 10, 1, 1); x.fillRect(10, 10, 1, 1);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** Boneco de blocos: cabeça cúbica com rosto pixelado, tronco, braços e pernas que balançam ao andar. */
function makeBlockyCharacter(cfg: AvatarConfig, height: number): CharacterRig {
  const look = (cfg as { look?: { skin?: string; hairColor?: string; topColor?: string; bottomColor?: string; hair?: string } }).look;
  const pc = PRESET_COLORS[cfg.preset ?? 'menino'] ?? PRESET_COLORS.menino;
  const col = look ? { skin: look.skin ?? pc.skin, hair: look.hairColor ?? pc.hair, top: look.topColor ?? pc.top, bottom: look.bottomColor ?? pc.bottom, shoes: '#1f2937', long: ['lisolongo', 'rabo', 'trancas', 'ondulado', 'dreads'].includes(look.hair ?? ''), glasses: false, bald: look.hair === 'careca' || look.hair === 'raspado' } : { ...pc, bald: false };
  const u = height / 32; // 32 "pixels" de altura
  const M = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true });
  const box = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w * u, h * u, d * u), m); b.castShadow = true; return b; };
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const skin = M(col.skin), top = M(col.top), bottom = M(col.bottom), hair = M(col.hair), shoes = M(col.shoes);
  // pernas (pivô no quadril)
  const leg = (sx: number) => { const p = new THREE.Group(); p.position.set(sx * 2 * u, 12 * u, 0); const l = box(4, 10, 4, bottom); l.position.y = -5 * u; p.add(l); const sh = box(4.2, 2, 4.4, shoes); sh.position.set(0, -11 * u, 0.2 * u); p.add(sh); body.add(p); return p; };
  const legL = leg(-1), legR = leg(1);
  const torso = box(8, 12, 4, top); torso.position.y = 18 * u; body.add(torso);
  // braços (pivô no ombro)
  const arm = (sx: number) => { const p = new THREE.Group(); p.position.set(sx * 6 * u, 23 * u, 0); const sl = box(4, 5, 4, top); sl.position.y = -2.5 * u; p.add(sl); const a = box(3.8, 7, 3.8, skin); a.position.y = -8.5 * u; p.add(a); body.add(p); return p; };
  const armL = arm(-1), armR = arm(1);
  // cabeça com o rosto na frente (+z)
  const face = new THREE.MeshStandardMaterial({ map: blockyFace(col.skin, !!col.glasses), roughness: 0.8 });
  const head = box(8, 8, 8, [skin, skin, col.bald ? skin : hair, skin, face, col.bald ? skin : hair]); head.position.y = 28 * u; body.add(head);
  if (!col.bald) {
    const cap = box(8.6, 2.4, 8.6, hair); cap.position.y = 31.3 * u; body.add(cap);
    const back = box(8.6, col.long ? 10 : 5, 1.2, hair); back.position.set(0, (col.long ? 26 : 28.5) * u, -4.2 * u); body.add(back);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.2, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(0.9, 0.6, 1); shadow.position.y = 0.03; root.add(shadow);
  const rig: CharacterRig = { group: root, legL, legR, armL, armR, update: () => {}, sprite: null, facing: 1 };
  (rig as unknown as { blocky: BlockyParts }).blocky = { legL, legR, armL, armR, body };
  rig.update = (c) => { const n = makeBlockyCharacter(c, height); root.clear(); n.group.children.slice().forEach((ch) => root.add(ch)); Object.assign(rig, { legL: n.legL, legR: n.legR, armL: n.armL, armR: n.armR }); (rig as unknown as { blocky: BlockyParts }).blocky = (n as unknown as { blocky: BlockyParts }).blocky; };
  return rig;
}

export function makeCharacter(cfg: AvatarConfig, height = 3.0): CharacterRig {
  if (!cfg.photo && currentCityId() === BLOCKY_CITY) return makeBlockyCharacter(cfg, height);
  const root = new THREE.Group();
  const inner = new THREE.Group();
  root.add(inner);
  const dummy = () => new THREE.Object3D();
  const rig: CharacterRig = { group: root, legL: dummy(), legR: dummy(), armL: dummy(), armR: dummy(), update: () => {}, sprite: null, facing: 1 };
  let model: AvatarRig | null = null;
  const build = (c: AvatarConfig) => {
    inner.clear();
    model = null;
    rig.sprite = null;
    const preset = c.preset || c.photo ? c : { ...DEFAULT_CHARACTER, ...c, preset: DEFAULT_CHARACTER.preset };
    const holder = new THREE.Group();
    holder.visible = false;
    inner.add(holder);
    // sombra do corpo (fica fixa na direção do sol, gire o boneco como girar)
    const shadowG = new THREE.Group();
    shadowG.position.y = 0.04;
    shadowG.name = 'char-shadow';
    inner.add(shadowG);
    let bodyShadow: THREE.Mesh | null = null;
    let walkShadow: THREE.Mesh | null = null;
    rig.sprite = holder;
    rig.walk = null;
    const wdef = !preset.photo && !preset.look && preset.preset ? BASES[preset.preset]?.walk : undefined;
    const plainColors = (['skin', 'hairColor', 'shirt', 'pants', 'shoes', 'glassesColor'] as const).every((k) => !/^#[0-9a-f]{6}$/i.test(String(preset[k] ?? '')));
    if (wdef && plainColors) {
      // caminhada de verdade: folha de quadros recortada do vídeo, num plano de frente para a câmera
      const tex = new THREE.TextureLoader().load(wdef.url, (t) => {
        const fw = t.image.width / wdef.cols;
        const fh = t.image.height / wdef.rows;
        anim.geometry.dispose();
        anim.geometry = new THREE.PlaneGeometry(fw / fh, 1).translate(0, 0.5, 0);
        if (walkShadow) { walkShadow.geometry.dispose(); walkShadow.geometry = new THREE.PlaneGeometry(fw / fh, 1).translate(0, 0.5, 0); }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.repeat.set(1 / wdef.cols, 1 / wdef.rows);
      tex.offset.set(0, 1 - 1 / wdef.rows);
      const am = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.6, metalness: 0, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.38, side: THREE.DoubleSide });
      const anim = new THREE.Mesh(new THREE.PlaneGeometry(wdef.aspect, 1).translate(0, 0.5, 0), am);
      anim.scale.setScalar(height);
      anim.visible = false;
      anim.castShadow = false;
      walkShadow = silhouetteShadow(tex, wdef.aspect, height);
      walkShadow.visible = false;
      shadowG.add(walkShadow);
      anim.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
      holder.add(anim);
      rig.walk = { body: null, anim, tex, cols: wdef.cols, rows: wdef.rows, fps: wdef.fps };
    }
    renderCharacter(preset).then((art) => {
      const tex = new THREE.CanvasTexture(art);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.6, metalness: 0, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.38, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(inflateGeometry(art), m);
      mesh.scale.setScalar(height);
      mesh.castShadow = false; // a sombra é a silhueta no chão (funciona em qualquer aparelho)
      mesh.receiveShadow = false;
      bodyShadow = silhouetteShadow(tex, art.width / art.height, height);
      shadowG.add(bodyShadow);
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
      holder.add(mesh);
      if (rig.walk) rig.walk.body = mesh;
      if (walkShadow && rig.walk) rig.walk.shadow = [bodyShadow, walkShadow];
      holder.visible = true;
    });
    // sombrinha de contato bem suave sob os pés
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.16, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(0.8, 0.45, 1);
    shadow.position.y = 0.03;
    inner.add(shadow);
  };
  build(cfg);
  rig.update = (c) => build(c);
  (rig as unknown as { model: () => AvatarRig | null }).model = () => model;
  return rig;
}

/** Anima o personagem 3D inflado. `screenDx` = direção horizontal na tela (para virar para o lado certo). */
export function animateCharacter(rig: CharacterRig, t: number, moving: boolean, screenDx = 0) {
  const bk = (rig as unknown as { blocky?: BlockyParts }).blocky;
  if (bk) {
    // boneco de blocos: balança braços e pernas ao andar e respira parado
    const sw = moving ? Math.sin(t * 9) * 0.7 : 0;
    bk.legL.rotation.x = sw; bk.legR.rotation.x = -sw;
    bk.armL.rotation.x = -sw * 0.9; bk.armR.rotation.x = sw * 0.9;
    bk.body.position.y = moving ? Math.abs(Math.sin(t * 9)) * 0.06 : Math.sin(t * 2) * 0.015;
    return;
  }
  const h = rig.sprite;
  const sg = h?.parent?.getObjectByName('char-shadow');
  if (sg) {
    // a figura deitada aponta para -z do grupo: gira para a direção oposta ao sol, no mundo
    sg.rotation.y = Math.atan2(-SHADOW_DIR.x, -SHADOW_DIR.y) - rig.group.rotation.y;
    const sh = rig.walk?.shadow;
    if (sh) { sh[1].visible = moving; if (sh[0]) sh[0].visible = !moving; }
  }
  if (h) {
    if (Math.abs(screenDx) > 0.15) rig.facing = screenDx > 0 ? 1 : -1;
    // de frente para a câmera; ao andar, vira ~35° para o lado do movimento (e de costas = espelho)
    const sway = moving ? 0.6 : 0.22 + Math.sin(t * 0.7) * 0.12;
    const want = cameraYaw - rig.group.rotation.y + rig.facing * sway + (rig.facing === 1 ? 0 : 0);
    let diff = want - h.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    h.rotation.y += diff * 0.18;
    const bob = moving ? Math.abs(Math.sin(t * 9)) * 0.12 : Math.sin(t * 2) * 0.02;
    h.position.y = bob;
    h.rotation.z = moving ? Math.sin(t * 9) * 0.05 : 0;
    const w = rig.walk;
    if (w) {
      // andando: mostra a caminhada do vídeo (quadro a quadro); parado: o boneco 3D
      w.anim.visible = moving;
      if (w.body) w.body.visible = !moving;
      if (moving) {
        const f = Math.floor(t * w.fps * 1.6) % (w.cols * w.rows);
        w.tex.offset.set((f % w.cols) / w.cols, 1 - (Math.floor(f / w.cols) + 1) / w.rows);
        h.position.y = 0;
        h.rotation.z = 0;
        // sempre de frente para a câmera; o vídeo anda para a direita, então espelha ao ir para a esquerda
        w.anim.rotation.y = cameraYaw - rig.group.rotation.y - h.rotation.y;
        w.anim.scale.x = Math.abs(w.anim.scale.y) * (rig.facing === 1 ? 1 : -1);
      }
    }
    return;
  }
  const m = (rig as unknown as { model: () => AvatarRig | null }).model();
  if (m) animateWalk(m, t, moving);
}
