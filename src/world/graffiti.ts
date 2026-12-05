import * as THREE from 'three';

/** Muros de grafite (Beco do Batman): manchas, ondas, folhas, borboletas, losangos e olhos, tudo bem colorido. */
const COLS = ['#ec4899', '#22d3ee', '#a3e635', '#f97316', '#8b5cf6', '#facc15', '#ef4444', '#10b981', '#3b82f6', '#f472b6'];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const cache = new Map<number, THREE.CanvasTexture>();

export function graffitiTexture(seed = 1, w = 1024, h = 512): THREE.CanvasTexture {
  const key = seed * 100000 + w + h;
  const hit = cache.get(key);
  if (hit) return hit;
  const r = rng(seed * 977 + 13);
  const pick = () => COLS[Math.floor(r() * COLS.length)];
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  // fundo: faixas largas de tinta
  const bands = 3 + Math.floor(r() * 3);
  for (let i = 0; i < bands; i++) { x.fillStyle = pick(); x.fillRect((i / bands) * w, 0, w / bands + 2, h); }
  // ondas grandes (como chamas/gotas)
  for (let i = 0; i < 7; i++) {
    x.fillStyle = pick();
    const bx = r() * w, by = h * (0.2 + r() * 0.8), rw = 80 + r() * 220;
    x.beginPath(); x.moveTo(bx - rw, h);
    x.bezierCurveTo(bx - rw, by, bx - rw * 0.2, by - 160 * r(), bx, by - 120);
    x.bezierCurveTo(bx + rw * 0.3, by - 40, bx + rw, by + 20, bx + rw, h);
    x.closePath(); x.fill();
    x.strokeStyle = '#111827'; x.lineWidth = 5; x.stroke();
  }
  // círculos concêntricos (olhos/alvos)
  for (let i = 0; i < 4; i++) {
    const cx = r() * w, cy = r() * h, rr = 30 + r() * 60;
    for (let k = 4; k > 0; k--) { x.fillStyle = k % 2 ? pick() : '#ffffff'; x.beginPath(); x.arc(cx, cy, (rr * k) / 4, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#111827'; x.beginPath(); x.arc(cx, cy, rr * 0.15, 0, Math.PI * 2); x.fill();
  }
  // losangos em grade (como o mural de diamantes)
  { const cx = r() * w * 0.8, cy = r() * h * 0.5, s = 22; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e9d5ff' : '#6d28d9'; x.beginPath(); const px = cx + i * s, py = cy + j * s * 1.4 + (i % 2) * s * 0.7; x.moveTo(px, py - s * 0.7); x.lineTo(px + s / 2, py); x.lineTo(px, py + s * 0.7); x.lineTo(px - s / 2, py); x.closePath(); x.fill(); } }
  // folhas tropicais
  for (let i = 0; i < 6; i++) {
    const lx = r() * w, ly = h * (0.4 + r() * 0.6), a = -1.2 + r() * 2.4, L = 60 + r() * 90;
    x.save(); x.translate(lx, ly); x.rotate(a);
    x.fillStyle = ['#16a34a', '#22c55e', '#84cc16'][i % 3];
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.4, -L * 0.35, 0, -L); x.quadraticCurveTo(-L * 0.4, -L * 0.35, 0, 0); x.fill();
    x.strokeStyle = '#14532d'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L); x.stroke();
    x.restore();
  }
  // borboletas
  for (let i = 0; i < 3; i++) {
    const bx = r() * w, by = r() * h * 0.7, s = 18 + r() * 26, col = pick();
    x.fillStyle = col;
    for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(bx + sd * s * 0.6, by - s * 0.3, s * 0.6, s * 0.8, sd * 0.5, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(bx + sd * s * 0.45, by + s * 0.5, s * 0.4, s * 0.5, -sd * 0.4, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#111827'; x.fillRect(bx - 3, by - s, 6, s * 1.9);
  }
  // rabiscos e "tags"
  x.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    x.strokeStyle = i % 3 === 0 ? '#111827' : '#ffffff'; x.lineWidth = 4 + r() * 6;
    x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py);
    for (let k = 0; k < 4; k++) { const nx = px + (r() - 0.5) * 160, ny = py + (r() - 0.5) * 90; x.quadraticCurveTo(px + (r() - 0.5) * 120, py + (r() - 0.5) * 120, nx, ny); px = nx; py = ny; }
    x.stroke();
  }
  // respingos
  for (let i = 0; i < 160; i++) { x.fillStyle = pick(); x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

/** paralelepípedo cinza (chão do beco) */
export function cobbleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.fillStyle = '#4b5563'; x.fillRect(0, 0, 256, 256);
  const r = rng(5);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) {
    const ox = (j % 2) * 16;
    const g = 120 + Math.floor(r() * 50);
    x.fillStyle = `rgb(${g},${g - 4},${g - 10})`;
    x.beginPath(); x.roundRect?.(i * 32 - ox + 2, j * 32 + 2, 28, 28, 6); if (!x.roundRect) x.rect(i * 32 - ox + 2, j * 32 + 2, 28, 28); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
