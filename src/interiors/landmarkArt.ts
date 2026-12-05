import { translate } from '../i18n';
import * as THREE from 'three';
import type { Landmark } from '../data/landmarks';
import { bigPhoto, lookupCached } from '../data/wikiPhoto';

/**
 * Desenho do ponto turístico para o quadro "Desenho do ponto turístico" dentro dos prédios.
 * É uma ilustração feita no próprio navegador (canvas), no estilo de um quadro pintado,
 * com moldura e legenda. Há um desenho para cada tipo de ponto turístico e variações
 * para os mais famosos (ex.: Pérola Oriental, Harbour Bridge, Louvre, MASP).
 */
const W = 1024, H = 576;
type Ctx = CanvasRenderingContext2D;
type Rnd = () => number;
type Painter = (c: Ctx, lm: Landmark, r: Rnd) => void;

function rng(seed: string): Rnd {
  let a = 0;
  for (let i = 0; i < seed.length; i++) a = (Math.imul(a ^ seed.charCodeAt(i), 2654435761) + i) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Clareia (amt > 0) ou escurece (amt < 0) uma cor #rrggbb. */
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const f = (v: number) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
const has = (lm: Landmark, ...words: string[]) => words.some((w) => lm.name.includes(w));

function poly(c: Ctx, pts: number[], fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fill();
}
function circle(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function rect(c: Ctx, x: number, y: number, w: number, h: number, fill: string) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function windows(c: Ctx, x: number, y: number, w: number, h: number, col = 'rgba(255,255,255,.4)', gx = 12, gy = 16) {
  // janelas com pequenas variações (umas acesas, outras apagadas) para não parecer carimbo
  let k = Math.floor(x * 7 + y * 13);
  for (let wy = y + 8; wy < y + h - 8; wy += gy) for (let wx = x + 5; wx < x + w - 8; wx += gx) {
    k = (k * 1103515245 + 12345) & 0x7fffffff;
    const v = (k % 100) / 100;
    c.globalAlpha = 0.55 + v * 0.45;
    c.fillStyle = col;
    c.fillRect(wx, wy, gx / 2, gy / 2);
    if (v > 0.8) { c.fillStyle = 'rgba(255,240,180,.35)'; c.fillRect(wx, wy, gx / 2, gy / 2); }
  }
  c.globalAlpha = 1;
}

function sky(c: Ctx, top: string, bottom: string) {
  const g = c.createLinearGradient(0, 0, 0, H * 0.7);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function cloud(c: Ctx, x: number, y: number, s: number) {
  const parts = [[0, 0, 28], [30, -12, 34], [64, 0, 26], [30, 8, 30], [-22, 8, 18], [86, 8, 16]];
  // sombra da base
  c.fillStyle = 'rgba(148,163,184,.35)';
  for (const [dx, dy, r] of parts) { c.beginPath(); c.arc(x + dx * s, y + (dy + 6) * s, r * s, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.96)';
  for (const [dx, dy, r] of parts) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,1)';
  c.beginPath(); c.arc(x + 24 * s, y - 20 * s, 16 * s, 0, Math.PI * 2); c.fill();
}
function tree(c: Ctx, x: number, y: number, s: number, leaf = '#4c9a2a', dark = '#2e6b30') {
  // sombra no chão
  c.fillStyle = 'rgba(0,0,0,.18)';
  c.beginPath(); c.ellipse(x + 8 * s, y + 2 * s, 34 * s, 8 * s, 0, 0, Math.PI * 2); c.fill();
  const tg = c.createLinearGradient(x - 6 * s, 0, x + 6 * s, 0);
  tg.addColorStop(0, '#7a5230'); tg.addColorStop(1, '#4a2f17');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(x - 7 * s, y + 2 * s); c.lineTo(x - 4 * s, y - 40 * s); c.lineTo(x + 4 * s, y - 40 * s); c.lineTo(x + 7 * s, y + 2 * s); c.fill();
  const blobs = [[0, -64, 34], [-26, -46, 26], [26, -48, 27], [0, -38, 24], [-14, -80, 20], [16, -78, 20], [-34, -60, 16], [34, -62, 16]];
  for (const [dx, dy, rr] of blobs) circle(c, x + dx * s, y + dy * s, rr * s, dark);
  for (const [dx, dy, rr] of blobs) circle(c, x + (dx - 4) * s, y + (dy - 5) * s, rr * 0.82 * s, leaf);
  c.fillStyle = 'rgba(255,255,255,.2)';
  for (const [dx, dy, rr] of blobs.slice(0, 5)) { c.beginPath(); c.arc(x + (dx - 10) * s, y + (dy - 12) * s, rr * 0.35 * s, 0, Math.PI * 2); c.fill(); }
}
function palm(c: Ctx, x: number, y: number, s: number) {
  c.strokeStyle = '#8b5a2b'; c.lineWidth = 9 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18 * s, y - 70 * s, x + 8 * s, y - 140 * s); c.stroke();
  c.strokeStyle = '#2f8f3a'; c.lineWidth = 10 * s;
  for (const a of [-2.6, -2.1, -1.5, -1, -0.5]) { c.beginPath(); c.moveTo(x + 8 * s, y - 140 * s); c.quadraticCurveTo(x + 8 * s + Math.cos(a) * 50 * s, y - 160 * s + Math.sin(a) * 20 * s, x + 8 * s + Math.cos(a) * 80 * s, y - 120 * s + Math.sin(a) * 10 * s); c.stroke(); }
}
function person(c: Ctx, x: number, y: number, col: string, s = 1) {
  circle(c, x, y - 26 * s, 6 * s, '#f1c27d');
  rect(c, x - 6 * s, y - 20 * s, 12 * s, 14 * s, col);
  rect(c, x - 5 * s, y - 6 * s, 4 * s, 8 * s, '#334155');
  rect(c, x + 1 * s, y - 6 * s, 4 * s, 8 * s, '#334155');
}

type Mood = 'day' | 'warm' | 'sunset' | 'night' | 'desert';
function backdrop(c: Ctx, r: Rnd, mood: Mood, opts: { skyline?: boolean; horizon?: number; ground?: string; groundB?: string } = {}) {
  const hz = opts.horizon ?? 380;
  const skies: Record<Mood, [string, string]> = { day: ['#4fa8ea', '#e3f3fd'], warm: ['#5fb3ef', '#fdf0d2'], sunset: ['#f472b6', '#fde68a'], night: ['#070d2e', '#3b2a6b'], desert: ['#6cc0f2', '#fbe2b0'] };
  sky(c, ...skies[mood]);
  const sx = mood === 'sunset' ? 820 : 880, sy = mood === 'sunset' ? hz - 70 : 90;
  if (mood === 'night') {
    for (let i = 0; i < 140; i++) circle(c, r() * W, r() * hz * 0.85, r() * 1.6 + 0.4, `rgba(255,255,255,${0.4 + r() * 0.6})`);
    const mg = c.createRadialGradient(860, 90, 20, 860, 90, 120); mg.addColorStop(0, 'rgba(254,249,195,.35)'); mg.addColorStop(1, 'rgba(254,249,195,0)');
    c.fillStyle = mg; c.fillRect(700, 0, 324, 240);
    circle(c, 860, 90, 34, '#fef9c3'); circle(c, 874, 82, 30, '#0d1540');
  } else {
    // brilho do sol
    const sg = c.createRadialGradient(sx, sy, 10, sx, sy, mood === 'sunset' ? 320 : 230);
    sg.addColorStop(0, 'rgba(255,250,215,.6)'); sg.addColorStop(1, 'rgba(255,250,215,0)');
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    circle(c, sx, sy, mood === 'sunset' ? 58 : 38, mood === 'sunset' ? 'rgba(255,247,200,.95)' : '#fffbe6');
    for (let i = 0; i < 3; i++) cloud(c, 60 + r() * 760, 50 + r() * 90, 0.6 + r() * 0.5);
    // nuvens finas ao longe
    c.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(r() * W, hz - 120 - r() * 80, 120 + r() * 80, 6, 0, 0, Math.PI * 2); c.fill(); }
  }
  // montanhas suaves no horizonte (perspectiva aérea)
  if (mood !== 'night') {
    c.fillStyle = mood === 'desert' ? 'rgba(214,180,130,.45)' : 'rgba(120,150,190,.28)';
    c.beginPath(); c.moveTo(0, hz);
    for (let x = 0; x <= W; x += 64) c.lineTo(x, hz - 40 - Math.abs(Math.sin(x * 0.006 + r())) * 50);
    c.lineTo(W, hz); c.fill();
  }
  if (opts.skyline) {
    let x = -10, i = 0;
    while (x < W) {
      const w = 40 + r() * 50, h = 60 + r() * 110;
      const col = mood === 'night' ? '#1e2a5a' : ['#a9b6c6', '#bcc6d2', '#97a6b9'][i % 3];
      rect(c, x, hz - h, w - 4, h, col);
      rect(c, x, hz - h, (w - 4) * 0.35, h, mood === 'night' ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.18)');
      if (r() < 0.3) rect(c, x + w / 2 - 3, hz - h - 14, 3, 14, col);
      windows(c, x, hz - h, w - 4, h, mood === 'night' ? 'rgba(253,230,138,.6)' : 'rgba(255,255,255,.35)');
      x += w; i++;
    }
  }
  // neblina no horizonte
  const hg = c.createLinearGradient(0, hz - 170, 0, hz);
  hg.addColorStop(0, 'rgba(255,255,255,0)');
  hg.addColorStop(1, mood === 'night' ? 'rgba(99,102,241,.18)' : mood === 'sunset' ? 'rgba(254,215,170,.35)' : 'rgba(255,255,255,.22)');
  c.fillStyle = hg; c.fillRect(0, hz - 170, W, 170);
  const g = c.createLinearGradient(0, hz, 0, H);
  const g0 = opts.ground ?? (mood === 'desert' ? '#e9c98a' : mood === 'night' ? '#334155' : '#6cb84f');
  g.addColorStop(0, g0);
  g.addColorStop(1, opts.groundB ?? (mood === 'desert' ? '#c99a52' : mood === 'night' ? '#1e293b' : '#3f8f2f'));
  c.fillStyle = g;
  c.fillRect(0, hz, W, H - hz);
  // textura do chão: tufos de grama, ondinhas de areia ou juntas do piso
  if (g0 === '#6cb84f') {
    c.strokeStyle = 'rgba(30,90,30,.35)'; c.lineWidth = 1.5;
    for (let i = 0; i < 260; i++) { const gx = r() * W, gy = hz + 6 + r() * (H - hz); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 2, gy - 6); c.moveTo(gx, gy); c.lineTo(gx + 3, gy - 7); c.stroke(); }
    for (let i = 0; i < 40; i++) circle(c, r() * W, hz + 20 + r() * (H - hz), 2.2, ['#fde047', '#f9fafb', '#f472b6'][i % 3]);
  } else if (mood === 'desert') {
    c.strokeStyle = 'rgba(160,110,50,.25)'; c.lineWidth = 2;
    for (let i = 0; i < 30; i++) { const gy = hz + 10 + r() * (H - hz), gx = r() * W; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 40, gy - 6, gx + 90, gy); c.stroke(); }
  } else {
    c.strokeStyle = 'rgba(0,0,0,.07)'; c.lineWidth = 1;
    for (let y = hz + 14; y < H; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  }
}
function water(c: Ctx, y: number, h: number, col = '#2f86c9') {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, shade(col, 0.35));
  g.addColorStop(0.4, col);
  g.addColorStop(1, shade(col, -0.25));
  c.fillStyle = g;
  c.fillRect(0, y, W, h);
  // reflexo do céu e ondinhas
  c.fillStyle = 'rgba(255,255,255,.18)';
  c.fillRect(0, y, W, 4);
  for (let k = 0; k < 60; k++) {
    const wy = y + 6 + ((k * 37) % Math.max(10, h - 10));
    const wx = (k * 97 + wy * 3) % W;
    const len = 14 + ((k * 13) % 30) * (0.5 + (wy - y) / h);
    c.fillStyle = `rgba(255,255,255,${0.18 + ((k * 7) % 10) / 40})`;
    c.fillRect(wx, wy, len, 2);
  }
  // reflexo do sol
  const sg = c.createLinearGradient(820, y, 940, y);
  sg.addColorStop(0, 'rgba(255,250,215,0)'); sg.addColorStop(0.5, 'rgba(255,250,215,.35)'); sg.addColorStop(1, 'rgba(255,250,215,0)');
  c.fillStyle = sg; c.fillRect(820, y, 120, h);
}
function boat(c: Ctx, x: number, y: number, s: number, col = '#b45309', sail?: string) {
  poly(c, [x, y, x + 70 * s, y, x + 56 * s, y + 16 * s, x + 12 * s, y + 16 * s], col);
  if (sail) { rect(c, x + 34 * s, y - 60 * s, 3 * s, 60 * s, '#475569'); poly(c, [x + 37 * s, y - 58 * s, x + 37 * s, y - 4 * s, x + 66 * s, y - 4 * s], sail); }
}
function columns(c: Ctx, x: number, y: number, w: number, h: number, n: number, col: string) {
  const step = w / n;
  for (let k = 0; k < n; k++) { rect(c, x + k * step + step * 0.25, y, step * 0.5, h, shade(col, 0.35)); rect(c, x + k * step + step * 0.25, y, step * 0.12, h, 'rgba(0,0,0,.08)'); }
}

// ----------------------------------------------------------------- desenhos por tipo

const drawPark: Painter = (c, lm, r) => {
  const cp = has(lm, 'Central Park');
  backdrop(c, r, 'day', { skyline: cp, horizon: 310 });
  for (let k = 0; k < 22; k++) circle(c, k * 50, 308, 42, k % 2 ? '#3f8f3a' : '#2f7d32');
  const hills = has(lm, 'Victoria', 'Cerro', 'Monte');
  const tropical = has(lm, 'Thurston', 'Colo-i-Suva', 'Lekki', 'Botânico', 'Ibirapuera');
  const forest = has(lm, 'Zealandia', 'Lekki', 'Colo-i-Suva', 'Meiji');
  if (hills) poly(c, [0, 330, 260, 190, 520, 320, 760, 220, 1024, 330, 1024, 576, 0, 576], '#4f9a3d');
  if (has(lm, 'Albert')) { rect(c, 150, 120, 10, 190, '#cbd5e1'); c.fillStyle = '#94a3b8'; c.beginPath(); c.ellipse(155, 170, 22, 10, 0, 0, Math.PI * 2); c.fill(); rect(c, 153, 70, 4, 50, '#e2e8f0'); }
  if (has(lm, 'Botânico')) for (const [x, s2] of [[700, 1], [760, 0.8], [810, 0.65]] as const) poly(c, [x, 300, x + 60 * s2, 230, x + 90 * s2, 300], '#f8fafc');
  rect(c, 0, 320, W, H - 320, '#5fae46');
  if (forest) for (let k = 0; k < 30; k++) circle(c, r() * W, 320 + r() * 40, 26 + r() * 20, ['#2f7d32', '#276b2a', '#3f8f3a'][k % 3]);
  // lago (posição varia de parque para parque)
  const lx = 420 + r() * 220;
  c.fillStyle = '#3b8fd1';
  c.beginPath(); c.ellipse(lx, 420, 230 + r() * 60, 62, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  for (let k = 0; k < 7; k++) c.fillRect(lx - 180 + k * 55, 405 + (k % 3) * 12, 30, 3);
  if (!has(lm, 'Colo-i-Suva', 'Zealandia')) { boat(c, lx + 40, 418, 1, '#b45309'); circle(c, lx + 80, 404, 9, '#f97316'); }
  if (cp) {
    // ponte em arco (Bow Bridge) e fonte do anjo (Bethesda)
    c.strokeStyle = '#f1ead9'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(300, 400); c.quadraticCurveTo(420, 345, 540, 380); c.stroke();
    c.lineWidth = 3;
    for (let k = 0; k <= 10; k++) { const t = k / 10; const bx = 300 + 240 * t; const by = (1 - t) * (1 - t) * 400 + 2 * (1 - t) * t * 345 + t * t * 380; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - 18); c.stroke(); }
    c.beginPath(); c.moveTo(300, 382); c.quadraticCurveTo(420, 327, 540, 362); c.stroke();
    c.fillStyle = '#d6cfc0';
    c.beginPath(); c.ellipse(860, 440, 70, 18, 0, 0, Math.PI * 2); c.fill();
    rect(c, 848, 380, 24, 60, '#d6cfc0');
    poly(c, [860, 330, 846, 380, 874, 380], '#5e8c78');
    circle(c, 860, 326, 8, '#5e8c78');
    poly(c, [856, 345, 826, 300, 858, 352], '#5e8c78');
    poly(c, [864, 345, 894, 300, 862, 352], '#5e8c78');
  } else if (has(lm, 'Meiji')) {
    // torii de madeira
    rect(c, 790, 300, 14, 150, '#7c4a1e'); rect(c, 900, 300, 14, 150, '#7c4a1e');
    rect(c, 770, 290, 164, 16, '#5b3511'); rect(c, 780, 320, 144, 10, '#7c4a1e');
  } else if (has(lm, 'Ibirapuera')) {
    // Oca branca e a marquise curva
    c.fillStyle = '#f8fafc'; c.beginPath(); c.ellipse(820, 400, 120, 90, 0, Math.PI, 0); c.fill();
    for (let k = 0; k < 6; k++) circle(c, 740 + k * 32, 360 - Math.sin((k / 5) * Math.PI) * 26, 7, '#cbd5e1');
    c.strokeStyle = '#f8fafc'; c.lineWidth = 14; c.beginPath(); c.moveTo(420, 350); c.quadraticCurveTo(560, 320, 690, 370); c.stroke();
    for (let k = 0; k < 6; k++) rect(c, 440 + k * 45, 350 - k * 2, 6, 30, '#e2e8f0');
  } else if (has(lm, 'Lekki')) {
    // passarela suspensa entre as árvores
    for (const x of [640, 940]) rect(c, x, 200, 16, 200, '#6b4423');
    c.strokeStyle = '#a16207'; c.lineWidth = 6; c.beginPath(); c.moveTo(648, 230); c.quadraticCurveTo(800, 300, 948, 230); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(648, 200); c.quadraticCurveTo(800, 270, 948, 200); c.stroke();
    for (let k = 1; k < 12; k++) { const t = k / 12, x = 648 + 300 * t, y = 230 + 4 * 70 * t * (1 - t); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30); c.stroke(); }
    circle(c, 780, 280, 8, '#f1c27d'); rect(c, 774, 286, 12, 10, '#ef4444');
  } else if (has(lm, 'Freedom')) {
    // monumento com chama e bandeira
    rect(c, 790, 250, 60, 180, '#cbd5e1'); rect(c, 770, 420, 100, 20, '#94a3b8');
    c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(800, 250); c.quadraticCurveTo(820, 190, 840, 250); c.fill();
    rect(c, 900, 230, 4, 200, '#475569'); rect(c, 904, 230, 60, 36, '#16a34a'); rect(c, 924, 230, 20, 36, '#f8fafc');
  } else if (has(lm, 'Colo-i-Suva')) {
    // cachoeira
    poly(c, [680, 420, 700, 230, 900, 230, 940, 420], '#7c6f64');
    rect(c, 760, 230, 70, 190, '#bfdbfe');
    for (let k = 0; k < 8; k++) rect(c, 765 + k * 8, 232, 3, 186, 'rgba(255,255,255,.7)');
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(795, 425, 70, 14, 0, 0, Math.PI * 2); c.fill();
  } else if (has(lm, 'Zealandia')) {
    // cerca do santuário e um kiwi
    for (let x = 0; x < W; x += 30) rect(c, x, 360, 4, 50, '#64748b');
    rect(c, 0, 360, W, 3, '#64748b');
    c.fillStyle = '#7c5a3a'; c.beginPath(); c.ellipse(820, 480, 30, 22, 0, 0, Math.PI * 2); c.fill();
    circle(c, 850, 470, 10, '#7c5a3a'); c.strokeStyle = '#d6b98a'; c.lineWidth = 3; c.beginPath(); c.moveTo(858, 472); c.lineTo(884, 486); c.stroke();
  } else if (has(lm, 'Albert')) {
    // fonte e canteiros de flores
    c.fillStyle = '#d6cfc0'; c.beginPath(); c.ellipse(820, 440, 80, 20, 0, 0, Math.PI * 2); c.fill();
    rect(c, 810, 380, 20, 60, '#d6cfc0'); c.fillStyle = 'rgba(191,219,254,.9)'; c.beginPath(); c.arc(820, 380, 30, Math.PI, 0); c.fill();
    for (let k = 0; k < 12; k++) circle(c, 640 + k * 30, 500, 9, ['#ef4444', '#facc15', '#ec4899'][k % 3]);
  } else if (has(lm, 'Cerro')) {
    // terraços de pedra e escadaria no morro
    rect(c, 420, 210, 160, 60, '#c9b28a'); for (let k = 0; k < 160; k += 20) rect(c, 420 + k, 198, 12, 12, '#c9b28a');
    for (let k = 0; k < 8; k++) rect(c, 470 - k * 6, 270 + k * 10, 60 + k * 12, 6, '#d6c7a8');
  } else if (has(lm, 'Victoria')) {
    // mirante no topo
    rect(c, 250, 170, 30, 30, '#94a3b8'); rect(c, 230, 160, 70, 10, '#475569');
    for (let k = 0; k < 3; k++) person(c, 245 + k * 20, 196, ['#ef4444', '#3b82f6', '#22c55e'][k], 0.7);
  } else {
    // estufa de vidro (casa das palmeiras)
    c.fillStyle = 'rgba(224,242,254,.85)'; c.beginPath(); c.ellipse(820, 420, 130, 110, 0, Math.PI, 0); c.fill();
    c.strokeStyle = '#64748b'; c.lineWidth = 3;
    for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(820 + k * 36, 420); c.quadraticCurveTo(820 + k * 20, 330, 820, 310); c.stroke(); }
    for (const x of [780, 860]) palm(c, x, 420, 0.5);
  }
  // trilha, banco e poste
  c.strokeStyle = '#e3d7bd'; c.lineWidth = 26; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-20, 560); c.quadraticCurveTo(180, 470, 300, 520); c.quadraticCurveTo(420, 570, 560, 530); c.stroke();
  rect(c, 150, 470, 70, 8, '#166534'); rect(c, 150, 452, 70, 6, '#166534');
  rect(c, 154, 478, 5, 16, '#1f2937'); rect(c, 211, 478, 5, 16, '#1f2937');
  rect(c, 256, 410, 5, 90, '#1f2937'); circle(c, 258, 406, 9, '#fde68a');
  if (tropical) { palm(c, 70, 540, 1.2); palm(c, 960, 560, 1.1); for (let k = 0; k < 8; k++) circle(c, 330 + k * 22, 470 + (k % 2) * 8, 8, '#ef4444'); }
  else {
    const autumn = r() < 0.5;
    tree(c, 70, 520, 1.3);
    tree(c, 330, 460, 0.9, autumn ? '#d97706' : '#4c9a2a', autumn ? '#c2410c' : '#2e6b30');
    tree(c, 960, 540, 1.4, '#3f8f3a', '#2f7d32');
  }
  tree(c, 600 + r() * 100, 520, 0.8);
};

const drawTower: Painter = (c, lm, r) => {
  if (has(lm, 'Teleférico')) {
    backdrop(c, r, 'day', { horizon: 420 });
    poly(c, [0, 420, 0, 250, 300, 160, 620, 300, 1024, 220, 1024, 420], '#5a9e45');
    water(c, 420, 80, '#2b7bb9');
    rect(c, 0, 500, W, 76, '#94a3b8');
    c.strokeStyle = '#334155'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(120, 470); c.lineTo(820, 190); c.stroke();
    poly(c, [430, 330, 520, 296, 534, 336, 444, 370], '#dc2626');
    for (let k = 0; k < 3; k++) rect(c, 452 + k * 24, 330 - k * 9, 16, 16, '#e0f2fe');
    windows(c, 150, 380, 120, 80, 'rgba(255,255,255,.5)');
    rect(c, 150, 380, 120, 80, 'rgba(148,163,184,.6)');
    rect(c, 780, 170, 80, 50, '#e2e8f0');
    return;
  }
  backdrop(c, r, has(lm, 'Pérola') ? 'sunset' : 'day', { skyline: true, horizon: 420 });
  if (has(lm, 'Pérola', 'Skytree')) water(c, 420, 156, '#3b7bb0');
  const col = lm.color;
  if (has(lm, 'Pérola')) {
    // Torre Pérola Oriental: pernas, esferas rosas e mastro
    c.strokeStyle = shade(col, -0.3); c.lineWidth = 16;
    for (const dx of [-60, 0, 60]) { c.beginPath(); c.moveTo(512 + dx, 410); c.lineTo(512, 290); c.stroke(); }
    rect(c, 504, 120, 16, 300, shade(col, -0.2));
    circle(c, 512, 300, 54, '#ec4899'); circle(c, 496, 284, 18, 'rgba(255,255,255,.35)');
    circle(c, 512, 170, 36, '#ec4899'); circle(c, 502, 160, 12, 'rgba(255,255,255,.35)');
    circle(c, 512, 110, 14, '#f472b6');
    rect(c, 509, 30, 6, 80, '#cbd5e1');
    return;
  }
  // CN Tower / Skytree: haste afinando, cápsula e antena
  poly(c, [470, 420, 554, 420, 522, 120, 502, 120], shade(col, -0.05));
  poly(c, [470, 420, 494, 420, 507, 120, 502, 120], 'rgba(255,255,255,.25)');
  c.fillStyle = shade(col, -0.25);
  c.beginPath(); c.ellipse(512, 200, 56, 20, 0, 0, Math.PI * 2); c.fill();
  rect(c, 460, 186, 104, 18, shade(col, -0.25));
  c.fillStyle = '#93c5fd';
  c.beginPath(); c.ellipse(512, 194, 50, 8, 0, 0, Math.PI * 2); c.fill();
  if (has(lm, 'Skytree')) { rect(c, 478, 150, 68, 14, shade(col, -0.25)); }
  rect(c, 508, 30, 8, 92, '#e2e8f0');
  circle(c, 512, 30, 5, '#ef4444');
};

const drawEiffel: Painter = (c, lm, r) => {
  backdrop(c, r, has(lm, 'Tóquio') ? 'sunset' : 'warm', { skyline: has(lm, 'Tóquio'), horizon: 430 });
  const col = has(lm, 'Tóquio') ? '#f97316' : '#8b6f4e';
  const stroke = (pts: number[], w: number, s = col) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); };
  // pernas curvas
  c.fillStyle = col;
  c.beginPath(); c.moveTo(380, 430); c.quadraticCurveTo(470, 300, 498, 100); c.lineTo(526, 100); c.quadraticCurveTo(554, 300, 644, 430); c.lineTo(600, 430); c.quadraticCurveTo(540, 340, 512, 330); c.quadraticCurveTo(484, 340, 424, 430); c.closePath(); c.fill();
  // treliça
  for (let y = 120; y < 420; y += 22) {
    const half = 14 + Math.pow((y - 100) / 330, 1.8) * 118;
    stroke([512 - half, y, 512 + half, y + 22], 2, shade(col, -0.35));
    stroke([512 + half, y, 512 - half, y + 22], 2, shade(col, -0.35));
  }
  if (has(lm, 'Tóquio')) for (let y = 120; y < 420; y += 44) { const half = 14 + Math.pow((y - 100) / 330, 1.8) * 118; rect(c, 512 - half, y, half * 2, 10, '#ffffff'); }
  rect(c, 440, 330, 144, 14, shade(col, -0.3));
  rect(c, 476, 230, 72, 12, shade(col, -0.3));
  rect(c, 494, 140, 36, 10, shade(col, -0.3));
  stroke([512, 100, 512, 40], 6);
  // jardim e árvores (Champ de Mars)
  rect(c, 0, 470, W, 106, '#62ad48');
  c.strokeStyle = '#e3d7bd'; c.lineWidth = 30;
  c.beginPath(); c.moveTo(512, 440); c.lineTo(512, 600); c.stroke();
  for (const x of [80, 200, 820, 940]) tree(c, x, 500, 0.9);
};

const drawClock: Painter = (c, _lm, r) => {
  backdrop(c, r, 'warm', { horizon: 400 });
  water(c, 430, 146, '#3d7aa8');
  // palácio comprido
  rect(c, 80, 290, 520, 140, '#cfae7a');
  windows(c, 80, 290, 520, 140, 'rgba(120,80,30,.35)', 18, 24);
  for (let x = 90; x < 600; x += 40) poly(c, [x, 290, x + 8, 270, x + 16, 290], '#b08d57');
  // torre do relógio
  rect(c, 620, 140, 90, 290, '#d9b882');
  windows(c, 620, 260, 90, 170, 'rgba(120,80,30,.35)', 15, 22);
  rect(c, 612, 150, 106, 100, '#c9a46b');
  circle(c, 665, 200, 38, '#fffbeb'); c.strokeStyle = '#1f2937'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(665, 200); c.lineTo(665, 172); c.moveTo(665, 200); c.lineTo(686, 206); c.stroke();
  poly(c, [612, 150, 665, 60, 718, 150], '#4b5563');
  rect(c, 662, 30, 6, 32, '#b8860b');
  // ponte e ônibus vermelho
  rect(c, 720, 410, 304, 22, '#94a3b8');
  for (let x = 740; x < 1024; x += 70) rect(c, x, 432, 18, 40, '#64748b');
  rect(c, 800, 372, 90, 38, '#dc2626'); rect(c, 806, 378, 78, 12, '#bfdbfe');
  circle(c, 820, 412, 7, '#111827'); circle(c, 870, 412, 7, '#111827');
};

const drawObelisk: Painter = (c, _lm, r) => {
  backdrop(c, r, 'day', { skyline: true, horizon: 400, ground: '#9ca3af', groundB: '#6b7280' });
  rect(c, 0, 400, W, 176, '#6b7280');
  for (let k = 0; k < 9; k++) rect(c, k * 120, 480, 60, 8, '#f8fafc');
  poly(c, [480, 420, 544, 420, 528, 90, 496, 90], '#f5f5f4');
  poly(c, [496, 90, 528, 90, 512, 50], '#e7e5e4');
  poly(c, [480, 420, 500, 420, 504, 90, 496, 90], 'rgba(0,0,0,.08)');
  c.fillStyle = '#4ade80';
  c.beginPath(); c.ellipse(512, 430, 120, 20, 0, 0, Math.PI * 2); c.fill();
  for (const [x, col] of [[200, '#facc15'], [780, '#facc15']] as const) { rect(c, x, 470, 80, 30, col); circle(c, x + 16, 502, 7, '#111'); circle(c, x + 64, 502, 7, '#111'); }
};

const drawStatue: Painter = (c, lm, r) => {
  if (has(lm, 'Cerro')) {
    backdrop(c, r, 'day', { skyline: true, horizon: 460 });
    poly(c, [0, 160, 200, 120, 330, 170, 0, 200], '#e2e8f0');
    poly(c, [700, 170, 900, 110, 1024, 160, 1024, 200], '#e2e8f0');
    poly(c, [120, 460, 420, 230, 600, 230, 900, 460], '#5d9b48');
    rect(c, 500, 200, 24, 34, '#e2e8f0');
    poly(c, [492, 200, 532, 200, 520, 120, 504, 120], '#f8fafc');
    circle(c, 512, 112, 10, '#f8fafc');
    poly(c, [499, 140, 470, 130, 500, 152], '#f8fafc'); poly(c, [525, 140, 554, 130, 524, 152], '#f8fafc');
    c.strokeStyle = '#334155'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(300, 470); c.lineTo(490, 240); c.stroke();
    rect(c, 380, 360, 26, 18, '#dc2626');
    return;
  }
  backdrop(c, r, 'day', { horizon: 420 });
  water(c, 420, 156, '#2f78b4');
  rect(c, 0, 380, W, 20, 'rgba(148,163,184,.0)');
  // ilha e pedestal em estrela
  c.fillStyle = '#6cb84f'; c.beginPath(); c.ellipse(512, 470, 260, 40, 0, 0, Math.PI * 2); c.fill();
  poly(c, [420, 470, 604, 470, 580, 400, 444, 400], '#c9b28a');
  rect(c, 460, 300, 104, 100, '#d6c29b');
  windows(c, 460, 300, 104, 100, 'rgba(0,0,0,.08)', 26, 30);
  const g = '#5fae96', gd = '#3f8f78';
  // corpo e manto
  poly(c, [476, 300, 548, 300, 534, 160, 490, 160], g);
  poly(c, [490, 300, 500, 300, 506, 160, 498, 160], gd);
  circle(c, 512, 146, 18, g);
  for (let k = -3; k <= 3; k++) poly(c, [512 + k * 6, 132, 512 + k * 9, 116, 512 + k * 7, 134], g);
  // braço e tocha
  poly(c, [530, 170, 548, 170, 560, 90, 546, 88], g);
  rect(c, 546, 72, 18, 18, gd);
  c.fillStyle = '#fbbf24'; c.beginPath(); c.moveTo(546, 72); c.quadraticCurveTo(555, 40, 564, 72); c.fill();
  rect(c, 476, 196, 22, 30, gd);
  boat(c, 140, 470, 1.1, '#f8fafc');
  rect(c, 160, 452, 50, 18, '#f97316');
};

const drawSkyscraper: Painter = (c, lm, r) => {
  backdrop(c, r, has(lm, 'Paulista') ? 'warm' : 'day', { skyline: true, horizon: 450 });
  rect(c, 0, 450, W, 126, '#6b7280');
  for (let k = 0; k < 9; k++) rect(c, k * 120, 510, 60, 6, '#f8fafc');
  if (has(lm, 'Paulista')) {
    let x = 0, i = 0;
    while (x < W) { const w = 90 + r() * 40, h = 180 + r() * 200; rect(c, x, 450 - h, w - 8, h, ['#cbd5e1', '#94a3b8', '#e2e8f0', '#a5b4fc'][i % 4]); windows(c, x, 450 - h, w - 8, h, 'rgba(30,64,175,.35)'); x += w; i++; }
    rect(c, 380, 320, 260, 70, '#dc2626'); rect(c, 390, 390, 18, 60, '#dc2626'); rect(c, 612, 390, 18, 60, '#dc2626');
    windows(c, 380, 320, 260, 70, 'rgba(0,0,0,.35)', 20, 24);
    return;
  }
  const col = lm.color;
  if (has(lm, 'Empire')) {
    const levels: [number][] = [[200], [150], [110], [70], [40]];
    let top = 450;
    levels.forEach(([w], i) => { const y = i === 0 ? 300 : top - (i === 1 ? 100 : i === 2 ? 70 : i === 3 ? 40 : 30); rect(c, 512 - w / 2, y, w, top - y, shade('#b9ad94', -0.06 * i)); rect(c, 512 - w / 2, y, w * 0.3, top - y, 'rgba(255,255,255,.18)'); windows(c, 512 - w / 2, y, w, top - y, 'rgba(30,41,59,.45)', 10, 14); top = y; });
    rect(c, 504, top - 30, 16, 30, '#b9ad94'); rect(c, 508, 40, 8, top - 70, '#94a3b8');
    return;
  }
  // torre moderna de vidro
  poly(c, [430, 450, 594, 450, 570, 90, 454, 90], shade(col, -0.1));
  poly(c, [430, 450, 512, 450, 512, 90, 454, 90], shade(col, 0.15));
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
  for (let y = 100; y < 450; y += 14) { c.beginPath(); c.moveTo(430 + (450 - y) * 0.06, y); c.lineTo(594 - (450 - y) * 0.06, y); c.stroke(); }
  rect(c, 506, 40, 12, 52, '#e2e8f0');
};

const drawBridge: Painter = (c, lm, r) => {
  const harbour = has(lm, 'Harbour'), madero = has(lm, 'Madero');
  backdrop(c, r, harbour ? 'day' : 'warm', { skyline: true, horizon: 360 });
  water(c, 360, 216, '#2d7fbf');
  if (harbour) {
    c.strokeStyle = '#64748b'; c.lineWidth = 18;
    c.beginPath(); c.moveTo(150, 400); c.quadraticCurveTo(512, 40, 874, 400); c.stroke();
    c.lineWidth = 3;
    for (let k = 1; k < 16; k++) { const t = k / 16; const x = 150 + 724 * t; const y = (1 - t) * (1 - t) * 400 + 2 * (1 - t) * t * 40 + t * t * 400; c.beginPath(); c.moveTo(x, y); c.lineTo(x, 330); c.stroke(); }
    rect(c, 40, 330, 944, 16, '#475569');
    for (const x of [110, 870]) rect(c, x, 270, 60, 130, '#c9b28a');
    // ópera ao lado
    for (const [x, s] of [[90, 1], [140, 0.8]] as const) poly(c, [x, 470, x + 60 * s, 400, x + 90 * s, 470], '#f8fafc');
    return;
  }
  if (madero) {
    rect(c, 0, 330, W, 30, '#a8a29e');
    c.strokeStyle = '#f8fafc'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(520, 420); c.lineTo(640, 150); c.stroke();
    c.lineWidth = 2;
    for (let k = 0; k < 10; k++) { c.beginPath(); c.moveTo(640 - k * 12, 150 + k * 27); c.lineTo(320 + k * 22, 410); c.stroke(); }
    rect(c, 260, 404, 520, 14, '#e2e8f0');
    for (const x of [120, 820]) { rect(c, x, 300, 90, 40, '#b91c1c'); windows(c, x, 300, 90, 40, 'rgba(255,255,255,.4)'); }
    return;
  }
  // ponte pênsil com torres góticas (Brooklyn)
  rect(c, 0, 400, W, 16, '#7c6f64');
  for (const x of [280, 700]) {
    rect(c, x, 170, 60, 240, '#a8927a');
    c.fillStyle = '#1e3a5f'; c.beginPath(); c.moveTo(x + 10, 250); c.lineTo(x + 10, 205); c.quadraticCurveTo(x + 20, 190, x + 28, 205); c.lineTo(x + 28, 250); c.fill();
    c.beginPath(); c.moveTo(x + 34, 250); c.lineTo(x + 34, 205); c.quadraticCurveTo(x + 42, 190, x + 50, 205); c.lineTo(x + 50, 250); c.fill();
  }
  c.strokeStyle = '#475569'; c.lineWidth = 4;
  for (const [a, b] of [[-20, 280], [340, 700], [760, 1044]] as const) { c.beginPath(); c.moveTo(a, a < 0 ? 400 : 175); c.quadraticCurveTo((a + b) / 2, 390, b, b > 1000 ? 400 : 175); c.stroke(); }
  c.lineWidth = 1.5;
  for (let x = 345; x < 700; x += 14) { c.beginPath(); c.moveTo(x, 400); c.lineTo(310, 175); c.stroke(); }
  boat(c, 820, 470, 1, '#f8fafc', '#fde68a');
};

const drawDome: Painter = (c, lm, r) => {
  backdrop(c, r, 'warm', { horizon: 430, ground: '#d6d3d1', groundB: '#a8a29e' });
  const col = lm.color;
  if (has(lm, 'Beehive')) {
    for (let k = 0; k < 8; k++) { const w = 340 - k * 34, y = 420 - k * 34; rect(c, 512 - w / 2, y - 34, w, 34, k % 2 ? '#e7e5e4' : '#d6d3d1'); windows(c, 512 - w / 2, y - 34, w, 34, 'rgba(30,41,59,.4)', 14, 34); }
    circle(c, 512, 140, 30, '#d6d3d1');
    rect(c, 140, 330, 180, 100, '#e7e5e4'); columns(c, 140, 340, 180, 90, 6, '#d6d3d1');
    return;
  }
  // escadaria
  for (let k = 0; k < 5; k++) rect(c, 260 - k * 20, 420 + k * 10, 504 + k * 40, 10, shade('#d6d3d1', -0.04 * k));
  // corpo com colunas
  rect(c, 290, 300, 444, 120, shade(col, -0.05));
  columns(c, 300, 310, 424, 110, 10, col);
  poly(c, [280, 300, 744, 300, 512, 250], shade(col, -0.12));
  // tambor e cúpula
  rect(c, 432, 200, 160, 60, shade(col, -0.08));
  columns(c, 436, 204, 152, 56, 8, col);
  const domeCol = has(lm, 'Belas Artes') ? '#f59e0b' : has(lm, 'Colón') ? '#64748b' : shade(col, 0.1);
  c.fillStyle = domeCol; c.beginPath(); c.arc(512, 200, 84, Math.PI, 0); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 3;
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(512 + k * 24, 200); c.quadraticCurveTo(512 + k * 10, 130, 512, 116); c.stroke(); }
  rect(c, 504, 86, 16, 30, domeCol); circle(c, 512, 82, 8, '#fde68a');
  if (has(lm, 'Sacré')) for (const x of [350, 674]) { rect(c, x - 26, 230, 52, 70, shade(col, -0.05)); c.fillStyle = shade(col, 0.1); c.beginPath(); c.arc(x, 230, 30, Math.PI, 0); c.fill(); }
  for (const x of [120, 900]) tree(c, x, 470, 1);
};

const drawCathedral: Painter = (c, lm, r) => {
  backdrop(c, r, 'warm', { horizon: 450, ground: '#d6d3d1', groundB: '#a8a29e' });
  const col = has(lm, 'Frankfurt') ? '#b45a3c' : lm.color;
  if (has(lm, 'Frankfurt')) {
    rect(c, 300, 300, 424, 150, col); windows(c, 300, 300, 424, 150, 'rgba(0,0,0,.18)', 30, 40);
    poly(c, [290, 300, 734, 300, 512, 240], shade(col, -0.25));
    rect(c, 460, 120, 104, 330, shade(col, 0.05));
    windows(c, 460, 140, 104, 300, 'rgba(0,0,0,.2)', 26, 40);
    c.fillStyle = '#4b6b58'; c.beginPath(); c.moveTo(452, 120); c.quadraticCurveTo(512, 20, 572, 120); c.fill();
    rect(c, 509, 20, 6, 40, '#b8860b');
    return;
  }
  // fachada gótica com duas torres e rosácea
  rect(c, 340, 220, 344, 230, col);
  for (const x of [300, 624]) { rect(c, x, 110, 100, 340, shade(col, -0.05)); windows(c, x + 10, 130, 80, 300, 'rgba(0,0,0,.18)', 20, 46); }
  circle(c, 512, 270, 48, '#7c3aed'); c.strokeStyle = shade(col, -0.3); c.lineWidth = 3;
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; c.beginPath(); c.moveTo(512, 270); c.lineTo(512 + Math.cos(a) * 48, 270 + Math.sin(a) * 48); c.stroke(); }
  for (const x of [380, 470, 560]) { c.fillStyle = '#3f3f46'; c.beginPath(); c.moveTo(x, 450); c.lineTo(x, 380); c.quadraticCurveTo(x + 42, 330, x + 84, 380); c.lineTo(x + 84, 450); c.fill(); }
  rect(c, 340, 330, 344, 10, shade(col, -0.2));
  if (has(lm, 'Notre')) { c.strokeStyle = '#64748b'; c.lineWidth = 5; c.beginPath(); c.moveTo(512, 220); c.lineTo(512, 90); c.stroke(); }
  if (has(lm, 'Plaza')) { for (const x of [100, 220, 820, 930]) palm(c, x, 520, 0.9); }
  else for (const x of [120, 910]) tree(c, x, 500, 1);
  for (let k = 0; k < 6; k++) person(c, 200 + k * 130 + r() * 30, 520, ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'][k % 4]);
};

const drawPyramid: Painter = (c, lm, r) => {
  if (has(lm, 'Louvre')) {
    backdrop(c, r, 'warm', { horizon: 420, ground: '#d6d3d1', groundB: '#a8a29e' });
    rect(c, 0, 220, W, 200, '#d9c7a0'); windows(c, 0, 230, W, 180, 'rgba(90,70,40,.35)', 24, 34);
    for (let x = 0; x < W; x += 34) rect(c, x, 210, 20, 12, '#c9b48a');
    rect(c, 0, 210, W, 6, '#4b5563');
    poly(c, [330, 470, 694, 470, 512, 250], 'rgba(147,197,253,.75)');
    c.strokeStyle = 'rgba(30,41,59,.5)'; c.lineWidth = 1.5;
    for (let k = 1; k < 12; k++) { const t = k / 12; c.beginPath(); c.moveTo(330 + 182 * t, 470 - 220 * t); c.lineTo(694 - 182 * t, 470 - 220 * t); c.stroke(); c.beginPath(); c.moveTo(330 + 364 * t, 470); c.lineTo(512, 250); c.stroke(); }
    water(c, 480, 40, '#60a5fa');
    return;
  }
  if (has(lm, 'Elephanta')) {
    backdrop(c, r, 'warm', { horizon: 460 });
    poly(c, [0, 460, 0, 120, 300, 70, 760, 80, 1024, 140, 1024, 460], '#8a7a66');
    rect(c, 180, 220, 660, 240, '#2b2118');
    for (let k = 0; k < 6; k++) rect(c, 200 + k * 120, 220, 54, 240, '#9c8b76');
    circle(c, 512, 330, 60, '#a08e78'); circle(c, 452, 340, 40, '#9a8770'); circle(c, 572, 340, 40, '#9a8770');
    for (const x of [60, 960]) palm(c, x, 520, 1);
    return;
  }
  backdrop(c, r, 'desert', { horizon: 430 });
  for (const [x, w, h] of [[150, 300, 200], [420, 420, 290], [760, 240, 160]] as const) {
    poly(c, [x, 430, x + w, 430, x + w / 2, 430 - h], '#e0b56a');
    poly(c, [x + w / 2, 430 - h, x + w, 430, x + w / 2 + w * 0.12, 430], '#c4924a');
  }
  for (let k = 0; k < 3; k++) { const x = 120 + k * 50; rect(c, x, 480, 34, 16, '#b07a3c'); rect(c, x + 8, 470, 12, 10, '#b07a3c'); rect(c, x + 28, 466, 6, 20, '#b07a3c'); }
  palm(c, 950, 540, 1);
};

const drawArch: Painter = (c, lm, r) => {
  const india = has(lm, 'Índia');
  backdrop(c, r, india ? 'sunset' : 'day', { skyline: !india, horizon: 450, ground: '#cbd5e1', groundB: '#94a3b8' });
  if (india) water(c, 430, 146, '#3b82b0');
  const col = india ? '#d9a96a' : '#e7dcc6';
  rect(c, 350, 160, 324, 290, col);
  c.fillStyle = india ? '#7c4a1e' : '#94a3b8';
  c.beginPath(); c.moveTo(450, 450); c.lineTo(450, 300); c.arc(512, 300, 62, Math.PI, 0); c.lineTo(574, 450); c.fill();
  rect(c, 340, 150, 344, 26, shade(col, -0.15));
  rect(c, 360, 210, 70, 70, 'rgba(0,0,0,.08)'); rect(c, 594, 210, 70, 70, 'rgba(0,0,0,.08)');
  if (india) { for (const x of [350, 646]) { rect(c, x, 110, 28, 50, col); circle(c, x + 14, 108, 16, col); } c.fillStyle = col; c.beginPath(); c.arc(512, 150, 40, Math.PI, 0); c.fill(); boat(c, 160, 460, 1.1, '#f59e0b', '#fef3c7'); }
  else { c.strokeStyle = '#64748b'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 520); c.lineTo(450, 450); c.moveTo(1024, 520); c.lineTo(574, 450); c.stroke(); rect(c, 498, 120, 28, 30, '#2563eb'); rect(c, 498, 120, 10, 30, '#1d4ed8'); rect(c, 516, 120, 10, 30, '#dc2626'); }
};

const drawWheel: Painter = (c, lm, r) => {
  const eye = has(lm, 'London');
  backdrop(c, r, eye ? 'day' : 'warm', { skyline: eye, horizon: 450 });
  if (eye) water(c, 450, 126, '#3d7aa8');
  const cx = 512, cy = 250, R = 190;
  c.strokeStyle = eye ? '#e2e8f0' : '#f97316'; c.lineWidth = 8;
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 2;
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); }
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; if (eye) { c.fillStyle = '#bae6fd'; c.beginPath(); c.ellipse(x, y, 14, 10, 0, 0, Math.PI * 2); c.fill(); } else rect(c, x - 10, y, 20, 18, ['#ef4444', '#facc15', '#22c55e', '#3b82f6'][k % 4]); }
  circle(c, cx, cy, 16, '#94a3b8');
  c.strokeStyle = '#64748b'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - 120, 460); c.moveTo(cx, cy); c.lineTo(cx + 120, 460); c.stroke();
  if (!eye) { // montanha-russa do parque
    c.strokeStyle = '#7c3aed'; c.lineWidth = 6; c.beginPath(); c.moveTo(740, 450); c.quadraticCurveTo(820, 260, 880, 420); c.quadraticCurveTo(930, 330, 1024, 400); c.stroke();
    for (const x of [100, 220]) { poly(c, [x, 450, x + 80, 450, x + 40, 380], '#ec4899'); rect(c, x + 10, 450, 60, 40, '#fde68a'); }
  }
};

const drawPagoda: Painter = (c, lm, r) => {
  const garden = has(lm, 'Yuyuan');
  backdrop(c, r, 'warm', { horizon: 450 });
  const roof = garden ? '#475569' : '#7f1d1d';
  const wall = garden ? '#b91c1c' : '#dc2626';
  if (garden) water(c, 450, 126, '#4b9b8f');
  const tiers = garden ? 2 : 5;
  let y = 450;
  for (let k = 0; k < tiers; k++) {
    const w = 260 - k * 36, h = garden ? 70 : 46;
    rect(c, 512 - w / 2 + 14, y - h, w - 28, h, wall);
    windows(c, 512 - w / 2 + 14, y - h, w - 28, h, 'rgba(253,230,138,.5)', 22, 30);
    y -= h;
    c.fillStyle = roof;
    c.beginPath(); c.moveTo(512 - w / 2 - 30, y + 6); c.quadraticCurveTo(512 - w / 2, y - 8, 512 - w / 2 + 20, y - 22); c.lineTo(512 + w / 2 - 20, y - 22); c.quadraticCurveTo(512 + w / 2, y - 8, 512 + w / 2 + 30, y + 6); c.closePath(); c.fill();
    y -= 22;
  }
  rect(c, 508, y - 50, 8, 50, '#b8860b');
  if (!garden) {
    rect(c, 120, 330, 180, 120, wall); poly(c, [100, 334, 320, 334, 210, 280], roof);
    circle(c, 820, 400, 30, '#ef4444'); rect(c, 812, 360, 16, 12, '#7f1d1d');
  } else {
    c.strokeStyle = '#a8a29e'; c.lineWidth = 10; c.beginPath(); c.moveTo(80, 520); c.lineTo(300, 470); c.lineTo(360, 520); c.stroke();
  }
  for (const x of [880, 960]) tree(c, x, 470, 0.8, '#ec4899', '#db2777');
};

const drawSails: Painter = (c, _lm, r) => {
  backdrop(c, r, 'day', { skyline: true, horizon: 380 });
  water(c, 380, 196, '#1f7fbf');
  rect(c, 250, 370, 560, 40, '#d6b98a');
  const sail = (x: number, s: number) => { c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(x, 370); c.quadraticCurveTo(x + 10 * s, 230 * (1 / s) + 120, x + 110 * s, 220 + (1 - s) * 120); c.quadraticCurveTo(x + 90 * s, 300, x + 130 * s, 370); c.closePath(); c.fill(); c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.stroke(); };
  sail(300, 1); sail(400, 0.9); sail(500, 0.8); sail(600, 0.7); sail(680, 0.6);
  boat(c, 150, 460, 1.2, '#f8fafc', '#fef3c7');
  boat(c, 820, 470, 1, '#facc15');
};

const drawCastle: Painter = (c, lm, r) => {
  const onHill = has(lm, 'Chapultepec', 'Cidadela', 'Constitution');
  backdrop(c, r, 'day', { horizon: 450 });
  if (onHill) poly(c, [80, 450, 300, 330, 724, 330, 944, 450], '#4f9a3d');
  const col = lm.color, base = onHill ? 340 : 450;
  const tower = (x: number, w: number, h: number) => {
    rect(c, x, base - h, w, h, shade(col, -0.05));
    for (let k = 0; k < w; k += 16) rect(c, x + k, base - h - 12, 10, 12, shade(col, -0.05));
    rect(c, x + w / 2 - 6, base - h + 30, 12, 20, '#1f2937');
  };
  rect(c, 280, base - 140, 464, 140, col);
  windows(c, 280, base - 140, 464, 140, 'rgba(30,41,59,.35)', 30, 40);
  for (let k = 0; k < 464; k += 22) rect(c, 280 + k, base - 152, 14, 12, col);
  tower(240, 80, 220); tower(704, 80, 220); tower(462, 100, 270);
  if (has(lm, 'Londres', 'Casa Loma', 'Shivaji')) for (const x of [280, 744, 512]) poly(c, [x - 30, base - (x === 512 ? 270 : 220) - 12, x + 30, base - (x === 512 ? 270 : 220) - 12, x, base - (x === 512 ? 340 : 280)], '#475569');
  c.fillStyle = '#3f2a1a'; c.beginPath(); c.moveTo(482, base); c.lineTo(482, base - 60); c.arc(512, base - 60, 30, Math.PI, 0); c.lineTo(542, base); c.fill();
  rect(c, 510, base - 330, 4, 50, '#475569'); poly(c, [514, base - 330, 560, base - 318, 514, base - 306], '#dc2626');
  for (const x of [90, 940]) tree(c, x, 500, 1);
};

const drawStadium: Painter = (c, lm, r) => {
  backdrop(c, r, 'day', { skyline: true, horizon: 420 });
  c.fillStyle = shade(lm.color, -0.1); c.beginPath(); c.ellipse(512, 400, 360, 110, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4ade80'; c.beginPath(); c.ellipse(512, 410, 260, 60, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.ellipse(512, 410, 40, 14, 0, 0, Math.PI * 2); c.stroke();
};

const drawHall: Painter = (c, lm, r) => {
  backdrop(c, r, 'warm', { horizon: 450, ground: '#d6d3d1', groundB: '#a8a29e' });
  if (has(lm, 'MASP')) {
    rect(c, 180, 220, 664, 120, '#4b5563'); windows(c, 180, 220, 664, 120, 'rgba(186,230,253,.6)', 24, 30);
    rect(c, 170, 210, 684, 12, '#dc2626'); rect(c, 170, 340, 684, 12, '#dc2626');
    rect(c, 170, 210, 22, 240, '#dc2626'); rect(c, 832, 210, 22, 240, '#dc2626');
    for (let k = 0; k < 6; k++) person(c, 280 + k * 90, 450, ['#ef4444', '#3b82f6', '#22c55e'][k % 3]);
    return;
  }
  if (has(lm, 'Mercad')) {
    rect(c, 200, 240, 624, 210, '#d9b882'); windows(c, 200, 260, 624, 180, 'rgba(255,255,255,.35)', 40, 50);
    c.fillStyle = '#b45309'; c.beginPath(); c.arc(512, 240, 100, Math.PI, 0); c.fill();
    for (let k = 0; k < 5; k++) { c.fillStyle = ['#7c3aed', '#16a34a', '#f59e0b', '#2563eb', '#dc2626'][k]; c.beginPath(); c.arc(512, 240, 90, Math.PI + k * 0.628, Math.PI + (k + 1) * 0.628); c.lineTo(512, 240); c.fill(); }
    for (let k = 0; k < 5; k++) { rect(c, 230 + k * 120, 420, 80, 30, '#f97316'); for (let j = 0; j < 4; j++) circle(c, 245 + k * 120 + j * 16, 418, 7, ['#ef4444', '#facc15', '#22c55e'][j % 3]); }
    return;
  }
  const col = lm.color;
  const palace = has(lm, 'Palácio', 'Casa Rosada');
  const body = has(lm, 'Casa Rosada') ? '#f9a8d4' : col;
  for (let k = 0; k < 4; k++) rect(c, 220 - k * 16, 420 + k * 8, 584 + k * 32, 8, shade('#d6d3d1', -0.05 * k));
  rect(c, palace ? 120 : 240, 260, palace ? 784 : 544, 160, body);
  windows(c, palace ? 120 : 240, 270, palace ? 784 : 544, 150, 'rgba(30,41,59,.3)', 30, 42);
  rect(c, 340, 240, 344, 180, shade(body, -0.04));
  columns(c, 350, 260, 324, 160, 8, body);
  poly(c, [320, 244, 704, 244, 512, 170], shade(body, -0.15));
  poly(c, [360, 238, 664, 238, 512, 186], shade(body, 0.15));
  if (has(lm, 'Buckingham')) { for (let k = 0; k < 4; k++) { const x = 380 + k * 80; rect(c, x, 470, 14, 30, '#dc2626'); rect(c, x - 2, 456, 18, 16, '#111827'); } rect(c, 508, 130, 4, 44, '#475569'); rect(c, 512, 130, 36, 22, '#1d4ed8'); }
  else if (has(lm, 'Te Papa', 'ROM', 'Royal Ontario')) { poly(c, [700, 420, 860, 420, 900, 230, 760, 280], 'rgba(186,230,253,.85)'); }
  else for (const x of [80, 950]) tree(c, x, 500, 0.9);
};

const drawMosque: Painter = (c, lm, r) => {
  backdrop(c, r, 'desert', { horizon: 450 });
  rect(c, 300, 300, 424, 150, '#e7dcc6');
  c.fillStyle = shade(lm.color, -0.1); c.beginPath(); c.arc(512, 300, 110, Math.PI, 0); c.fill();
  for (const x of [250, 774]) { rect(c, x - 12, 120, 24, 330, '#e7dcc6'); poly(c, [x - 14, 120, x + 14, 120, x, 80], shade(lm.color, -0.1)); }
};

const drawHouses: Painter = (c, lm, r) => {
  const market = has(lm, 'Mercado', 'Khalili', 'Dhobi');
  backdrop(c, r, 'warm', { horizon: 440, ground: '#a8a29e', groundB: '#78716c' });
  const palette = has(lm, 'Caminito') ? ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#f97316', '#a855f7']
    : has(lm, 'Frida', 'Azul') ? ['#2563eb', '#1d4ed8', '#3b82f6', '#2563eb', '#1e40af']
    : has(lm, 'Römerberg', 'Goethe') ? ['#fde68a', '#fecaca', '#e9d5ff', '#bbf7d0', '#fed7aa']
    : has(lm, 'Bund') ? ['#d6c7a8', '#cbb894', '#e2d6bc', '#c0ac87']
    : has(lm, 'Zócalo') ? ['#d6c7a8', '#c9a46b', '#e7dcc6', '#b45309']
    : ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#a78bfa', '#fb923c'];
  const tudor = has(lm, 'Römerberg', 'Goethe');
  let x = -20, i = 0;
  while (x < W) {
    const w = 110 + r() * 50, h = 160 + r() * 130, col = palette[i % palette.length];
    rect(c, x, 440 - h, w - 6, h, col);
    if (tudor) { poly(c, [x - 4, 440 - h, x + w - 2, 440 - h, x + w / 2 - 3, 440 - h - 70], shade(col, -0.35)); c.strokeStyle = '#5b3a1a'; c.lineWidth = 4; c.strokeRect(x + 4, 440 - h + 6, w - 14, h - 12); c.beginPath(); c.moveTo(x + 4, 440 - h + 6); c.lineTo(x + w - 10, 440 - 6); c.stroke(); }
    else rect(c, x - 4, 440 - h - 12, w + 2, 14, shade(col, -0.3));
    for (let wy = 440 - h + 26; wy < 380; wy += 54) for (let wx = x + 16; wx < x + w - 40; wx += 42) { rect(c, wx, wy, 24, 32, '#1e3a5f'); rect(c, wx - 3, wy + 30, 30, 5, '#f8fafc'); }
    rect(c, x + w / 2 - 18, 380, 30, 60, '#5b3a1a');
    x += w; i++;
  }
  if (has(lm, 'Batman', 'Maboneng', 'Distillery')) for (let k = 0; k < 6; k++) { c.fillStyle = ['#ec4899', '#22d3ee', '#a3e635', '#facc15'][k % 4]; c.beginPath(); c.arc(80 + k * 170, 400 - (k % 2) * 30, 34, 0, Math.PI * 2); c.fill(); }
  if (market) for (let k = 0; k < 6; k++) { const sx = 40 + k * 170; poly(c, [sx, 440, sx + 140, 440, sx + 120, 400, sx + 20, 400], ['#dc2626', '#f59e0b', '#16a34a'][k % 3]); rect(c, sx + 10, 440, 120, 40, '#92400e'); }
  if (has(lm, 'Dhobi')) { c.strokeStyle = '#334155'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, 300 + k * 30); c.lineTo(W, 310 + k * 30); c.stroke(); for (let j = 0; j < 20; j++) rect(c, 20 + j * 50, 302 + k * 30, 22, 26, ['#fef3c7', '#bfdbfe', '#fecaca', '#bbf7d0'][(j + k) % 4]); } }
  for (let k = 0; k < 7; k++) person(c, 80 + k * 140 + r() * 40, 520, ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6'][k % 5]);
};

const drawBeach: Painter = (c, lm, r) => {
  if (has(lm, 'Xochimilco')) {
    backdrop(c, r, 'day', { horizon: 330 });
    for (let k = 0; k < 22; k++) circle(c, k * 50, 330, 40, k % 2 ? '#3f8f3a' : '#2f7d32');
    water(c, 340, 236, '#3f8f7a');
    for (let k = 0; k < 3; k++) {
      const x = 90 + k * 310, y = 420 + (k % 2) * 50;
      poly(c, [x, y, x + 220, y, x + 200, y + 30, x + 20, y + 30], '#1d4ed8');
      rect(c, x + 20, y - 70, 180, 14, ['#ef4444', '#f59e0b', '#22c55e'][k]);
      for (let j = 0; j < 9; j++) rect(c, x + 22 + j * 20, y - 56, 14, 10, ['#fde047', '#f472b6', '#38bdf8'][j % 3]);
      rect(c, x + 30, y - 56, 6, 56, '#7c2d12'); rect(c, x + 184, y - 56, 6, 56, '#7c2d12');
    }
    return;
  }
  backdrop(c, r, has(lm, 'Marine') ? 'sunset' : 'day', { skyline: has(lm, 'Marine', 'Toronto'), horizon: 320 });
  water(c, 320, 150, '#1e88c9');
  c.fillStyle = 'rgba(255,255,255,.8)';
  for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(k * 140 + 40, 462, 70, 8, 0, 0, Math.PI * 2); c.fill(); }
  const g = c.createLinearGradient(0, 460, 0, H); g.addColorStop(0, '#fde7b0'); g.addColorStop(1, '#f2c879');
  c.fillStyle = g; c.fillRect(0, 466, W, H - 466);
  for (const [x, col] of [[300, '#ef4444'], [640, '#3b82f6']] as const) { c.fillStyle = col; c.beginPath(); c.arc(x, 470, 50, Math.PI, 0); c.fill(); rect(c, x - 2, 470, 4, 50, '#475569'); }
  palm(c, 120, 540, 1.2); palm(c, 900, 540, 1);
  boat(c, 560, 380, 1, '#f8fafc', '#fde68a');
  for (let k = 0; k < 4; k++) person(c, 380 + k * 90, 540, ['#f59e0b', '#22c55e', '#ec4899', '#3b82f6'][k]);
};

const drawSphinx: Painter = (c, _lm, r) => {
  backdrop(c, r, 'desert', { horizon: 430 });
  poly(c, [560, 430, 900, 430, 730, 200], '#e0b56a'); poly(c, [730, 200, 900, 430, 760, 430], '#c4924a');
  // esfinge deitada
  rect(c, 160, 360, 380, 80, '#c99a52');
  rect(c, 120, 410, 140, 30, '#c99a52');
  rect(c, 400, 250, 110, 130, '#d4a960');
  poly(c, [390, 250, 520, 250, 540, 360, 370, 360], '#b98c48');
  rect(c, 420, 270, 70, 90, '#d4a960');
  rect(c, 432, 300, 14, 6, '#5b3a1a'); rect(c, 464, 300, 14, 6, '#5b3a1a');
  for (let k = 0; k < 6; k++) rect(c, 390 + k * 22, 250, 10, 110, 'rgba(37,99,235,.25)');
};

const drawScreens: Painter = (c, _lm, r) => {
  backdrop(c, r, 'night', { horizon: 470, ground: '#374151', groundB: '#1f2937' });
  const neonCols = ['#f472b6', '#22d3ee', '#facc15', '#a3e635', '#fb923c', '#c084fc', '#ef4444'];
  let x = -20, i = 0;
  while (x < W) {
    const w = 130 + r() * 60, h = 250 + r() * 170;
    rect(c, x, 470 - h, w - 8, h, '#1e293b');
    windows(c, x, 470 - h, w - 8, h, 'rgba(253,230,138,.35)');
    for (let k = 0; k < 3; k++) {
      const by = 470 - h + 30 + k * (h / 3.2), bh = 40 + r() * 40, bc = neonCols[(i * 3 + k) % neonCols.length];
      rect(c, x + 10, by, w - 28, bh, bc);
      rect(c, x + 18, by + 8, (w - 44) * (0.4 + r() * 0.5), 8, 'rgba(255,255,255,.75)');
      rect(c, x + 18, by + 22, (w - 44) * (0.3 + r() * 0.4), 6, 'rgba(0,0,0,.25)');
    }
    x += w; i++;
  }
  // faixa de pedestres e multidão
  for (let k = 0; k < 12; k++) rect(c, 60 + k * 80, 500, 46, 60, 'rgba(248,250,252,.85)');
  for (let k = 0; k < 14; k++) person(c, 50 + k * 70 + r() * 30, 540 - (k % 2) * 20, neonCols[k % neonCols.length]);
  rect(c, 470, 470, 90, 34, '#facc15'); circle(c, 488, 506, 7, '#111'); circle(c, 542, 506, 7, '#111');
};

const drawCrystal: Painter = (c, lm, r) => {
  backdrop(c, r, 'sunset', { horizon: 430 });
  water(c, 430, 146, '#3b6fa0');
  // vizinhos: "abridor de garrafa" e Jin Mao
  poly(c, [640, 430, 740, 430, 720, 130, 660, 130], '#94a3b8');
  rect(c, 672, 150, 36, 24, '#f9a8d4');
  poly(c, [280, 430, 360, 430, 344, 170, 296, 170], '#a3a3a3');
  poly(c, [296, 170, 344, 170, 320, 120], '#a3a3a3');
  // Torre de Xangai: torcida, azul vidro
  c.fillStyle = shade(lm.color, -0.05);
  c.beginPath(); c.moveTo(440, 430); c.bezierCurveTo(430, 300, 480, 160, 500, 40); c.lineTo(540, 60); c.bezierCurveTo(560, 180, 590, 300, 584, 430); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.beginPath(); c.moveTo(440, 430); c.bezierCurveTo(430, 300, 480, 160, 500, 40); c.lineTo(512, 46); c.bezierCurveTo(500, 200, 480, 320, 486, 430); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1;
  for (let y = 70; y < 430; y += 16) { c.beginPath(); c.moveTo(440 + (430 - y) * 0.15, y); c.lineTo(584 - (430 - y) * 0.1, y); c.stroke(); }
  boat(c, 150, 480, 1.1, '#f8fafc');
};

const PAINTERS: Record<Landmark['kind'], Painter> = {
  park: drawPark, palmengarten: drawPark, xochimilco: drawBeach, ibirapuera: drawPark, centralpark: drawPark, tower: drawTower, eiffel: drawEiffel, clock: drawClock, obelisk: drawObelisk, statue: drawStatue,
  skyscraper: drawSkyscraper, bridge: drawBridge, dome: drawDome, cathedral: drawCathedral, kaiserdom: drawCathedral, pyramid: drawPyramid,
  arch: drawArch, wheel: drawWheel, pagoda: drawPagoda, sails: drawSails, castle: drawCastle, stadium: drawStadium,
  hall: drawHall, buckingham: drawHall, liberty: drawStatue, mosque: drawMosque, houses: drawHouses, beach: drawBeach, sphinx: drawSphinx, screens: drawScreens,
  crystal: drawCrystal, mercadao: drawHall, beco: drawHouses, paulista: drawSkyscraper,
  cntower: drawTower, masp: drawHall, giza: drawPyramid, costanera: drawSkyscraper, obeliscoba: drawObelisk, bigben: drawClock,
  romer: drawHouses, pearl: drawTower, tokyotower: drawEiffel, apartheid: drawHall, lekki: drawPark, opera: drawSails,
  fijimuseum: drawHall, gateway: drawArch, beehive: drawDome, toweroflondon: drawCastle, casarosada: drawHall,
  empire: drawSkyscraper, brooklyn: drawBridge, louvre: drawPyramid, arctriomphe: drawArch, notredame: drawCathedral, sacrecoeur: drawDome, chapultepec: drawCastle, bellasartes: drawDome,
};

/** Desenha o quadro completo (desenho + textura de tela + legenda + moldura) num canvas novo. */
export function paintLandmark(lm: Landmark, photo?: HTMLImageElement, target?: HTMLCanvasElement): HTMLCanvasElement | null {
  const paint = PAINTERS[lm.kind];
  if (!paint && !photo) return null;
  const S = 2; // desenha em dobro de resolução para ficar nítido de perto
  const cv = target ?? document.createElement('canvas');
  cv.width = W * S;
  cv.height = H * S;
  const c = cv.getContext('2d')!;
  c.setTransform(S, 0, 0, S, 0, 0);
  c.lineJoin = 'round';
  const r = rng(lm.name);
  c.save();
  if (photo) {
    // foto real do monumento, recortada para preencher o quadro sem distorcer
    const k = Math.max(W / photo.naturalWidth, H / photo.naturalHeight);
    const pw = photo.naturalWidth * k, ph = photo.naturalHeight * k;
    c.imageSmoothingQuality = 'high';
    c.drawImage(photo, (W - pw) / 2, (H - ph) / 2.6, pw, ph);
  } else paint!(c, lm, r);
  c.restore();
  // luz quente vinda do sol (canto superior direito) e vinheta suave
  const lg = c.createRadialGradient(W * 0.85, H * 0.1, 40, W * 0.85, H * 0.1, W * 0.9);
  lg.addColorStop(0, 'rgba(255,236,190,.16)'); lg.addColorStop(1, 'rgba(255,236,190,0)');
  c.fillStyle = lg; c.fillRect(0, 0, W, H);
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,20,0,.28)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  // efeito "pintado": pinceladas leves e textura de tela (só no desenho)
  c.globalAlpha = photo ? 0 : 0.05;
  for (let i = 0; i < 900; i++) {
    c.strokeStyle = i % 2 ? '#000' : '#fff'; c.lineWidth = 1 + r() * 2;
    const x = r() * W, y = r() * H, a = r() * Math.PI;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.stroke();
  }
  c.globalAlpha = 1;
  // legenda numa plaquinha
  const name = lm.name.replace(/\s*\(.*\)/, '');
  let size = 40;
  c.font = `bold ${size}px Georgia, serif`;
  while (c.measureText(name).width > W - 160 && size > 22) { size -= 2; c.font = `bold ${size}px Georgia, serif`; }
  const tw = c.measureText(name).width;
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
  const pg = c.createLinearGradient(0, H - 80, 0, H - 20);
  pg.addColorStop(0, '#fffbeb'); pg.addColorStop(1, '#fde9b8');
  c.fillStyle = pg;
  c.beginPath(); c.roundRect(W / 2 - tw / 2 - 32, H - 80, tw + 64, 60, 14); c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = '#b45309'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = 'rgba(180,83,9,.4)'; c.lineWidth = 1;
  c.beginPath(); c.roundRect(W / 2 - tw / 2 - 25, H - 73, tw + 50, 46, 10); c.stroke();
  c.fillStyle = '#7c2d12';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(translate(name), W / 2, H - 49);
  // moldura dourada com relevo
  const fg = c.createLinearGradient(0, 0, W, H);
  fg.addColorStop(0, '#f5d27a'); fg.addColorStop(0.3, '#b8860b'); fg.addColorStop(0.55, '#f8e08e'); fg.addColorStop(0.8, '#a0700a'); fg.addColorStop(1, '#e8c060');
  c.lineWidth = 24;
  c.strokeStyle = fg;
  c.strokeRect(12, 12, W - 24, H - 24);
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(80,50,0,.6)';
  c.strokeRect(24, 24, W - 48, H - 48);
  c.strokeStyle = 'rgba(255,255,255,.5)';
  c.strokeRect(2, 2, W - 4, H - 4);
  c.lineWidth = 4;
  c.strokeStyle = '#fde68a';
  c.strokeRect(28, 28, W - 56, H - 56);
  for (const [x, y] of [[12, 12], [W - 12, 12], [12, H - 12], [W - 12, H - 12]]) { circle(c, x, y, 14, '#d4a52a'); circle(c, x - 3, y - 3, 6, '#fff3c4'); }
  return cv;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => ok(im);
    im.onerror = fail;
    im.src = url;
  });
}
/** Foto real do monumento (Wikipédia) em alta resolução; null se estiver sem internet ou sem foto. */
async function landmarkPhoto(lm: Landmark, city: string): Promise<HTMLImageElement | null> {
  const info = await lookupCached(lm.name, city);
  if (!info.img) return null;
  for (const url of [bigPhoto(info.img), info.img]) {
    try { return await loadImage(url); } catch { /* tenta a miniatura original */ }
  }
  return null;
}

/**
 * Textura do quadro para o 3D. Mostra o desenho na hora e, assim que a foto real do
 * monumento chega da Wikipédia, troca pela foto (com a mesma moldura e plaquinha).
 */
/** Foto real no quadro: desligada até a aprovação (por enquanto só o desenho). */
export const USE_REAL_PHOTO = false;

export function landmarkArtTexture(lm: Landmark | undefined, city = '', photo = USE_REAL_PHOTO): THREE.CanvasTexture | null {
  if (!lm) return null;
  const cv = paintLandmark(lm);
  if (!cv) return null;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (photo) landmarkPhoto(lm, city).then((im) => {
    if (!im) return;
    try { paintLandmark(lm, im, cv); t.needsUpdate = true; } catch { /* mantém o desenho */ }
  });
  return t;
}
