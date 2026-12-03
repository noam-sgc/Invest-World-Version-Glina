import * as THREE from 'three';
import type { Landmark } from '../data/landmarks';

/**
 * Desenho do ponto turístico para a tela "Foto do ponto turístico" dentro dos prédios.
 * É uma ilustração feita no próprio navegador (canvas), no estilo de um quadro pintado,
 * com moldura e legenda. Por enquanto: Central Park (exemplo para aprovação).
 */
const W = 1024, H = 576;

function sky(c: CanvasRenderingContext2D, top: string, bottom: string) {
  const g = c.createLinearGradient(0, 0, 0, H * 0.6);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function cloud(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.fillStyle = 'rgba(255,255,255,.92)';
  for (const [dx, dy, r] of [[0, 0, 28], [30, -12, 34], [64, 0, 26], [30, 8, 30]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill(); }
}
function tree(c: CanvasRenderingContext2D, x: number, y: number, s: number, leaf: string, dark: string) {
  c.fillStyle = '#6b4423';
  c.fillRect(x - 5 * s, y - 34 * s, 10 * s, 36 * s);
  for (const [dx, dy, r, col] of [[0, -62, 34, leaf], [-24, -44, 26, dark], [24, -46, 26, leaf], [0, -36, 24, dark]] as const) {
    c.fillStyle = col;
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.18)';
  c.beginPath(); c.arc(x - 10 * s, y - 72 * s, 12 * s, 0, Math.PI * 2); c.fill();
}

function drawPark(c: CanvasRenderingContext2D) {
  sky(c, '#7cc4f5', '#dff1fd');
  cloud(c, 120, 80, 1.1);
  cloud(c, 640, 60, 0.9);
  cloud(c, 860, 110, 0.7);
  // prédios de Manhattan ao fundo, atrás das árvores
  const cols = ['#9aa7b8', '#b6c0cc', '#8796aa', '#c4ccd6', '#a3aebd'];
  let x = 0;
  let i = 0;
  while (x < W) {
    const w = 46 + ((i * 37) % 50);
    const h = 120 + ((i * 53) % 150);
    c.fillStyle = cols[i % cols.length];
    c.fillRect(x, 300 - h, w - 4, h);
    c.fillStyle = 'rgba(255,255,255,.35)';
    for (let wy = 300 - h + 10; wy < 290; wy += 16) for (let wx = x + 6; wx < x + w - 12; wx += 12) c.fillRect(wx, wy, 6, 8);
    if (i % 4 === 1) { c.fillStyle = '#7c6a58'; c.fillRect(x + w / 2 - 10, 300 - h - 18, 20, 18); c.beginPath(); c.moveTo(x + w / 2 - 12, 300 - h - 18); c.lineTo(x + w / 2, 300 - h - 30); c.lineTo(x + w / 2 + 12, 300 - h - 18); c.fill(); }
    x += w;
    i++;
  }
  // linha de árvores do fundo
  for (let k = 0; k < 22; k++) { c.fillStyle = k % 2 ? '#3f8f3a' : '#2f7d32'; c.beginPath(); c.arc(k * 50, 305, 42, 0, Math.PI * 2); c.fill(); }
  // gramado
  const g = c.createLinearGradient(0, 300, 0, H);
  g.addColorStop(0, '#6cb84f');
  g.addColorStop(1, '#3f8f2f');
  c.fillStyle = g;
  c.fillRect(0, 310, W, H - 310);
  // lago
  c.fillStyle = '#3b8fd1';
  c.beginPath(); c.ellipse(560, 420, 280, 70, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  for (let k = 0; k < 7; k++) c.fillRect(380 + k * 55, 405 + (k % 3) * 12, 30, 3);
  // barquinho com remador
  c.fillStyle = '#b45309';
  c.beginPath(); c.moveTo(600, 418); c.lineTo(680, 418); c.lineTo(664, 434); c.lineTo(614, 434); c.closePath(); c.fill();
  c.fillStyle = '#f97316';
  c.beginPath(); c.arc(640, 404, 9, 0, Math.PI * 2); c.fill();
  c.fillRect(634, 410, 12, 10);
  c.strokeStyle = '#78350f'; c.lineWidth = 3; c.beginPath(); c.moveTo(616, 424); c.lineTo(668, 412); c.stroke();
  // ponte em arco (Bow Bridge)
  c.strokeStyle = '#f1ead9'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(300, 400); c.quadraticCurveTo(420, 345, 540, 380); c.stroke();
  c.lineWidth = 3;
  for (let k = 0; k <= 10; k++) { const t = k / 10; const bx = 300 + 240 * t; const by = (1 - t) * (1 - t) * 400 + 2 * (1 - t) * t * 345 + t * t * 380; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - 18); c.stroke(); }
  c.beginPath(); c.moveTo(300, 382); c.quadraticCurveTo(420, 327, 540, 362); c.stroke();
  // fonte do anjo (Bethesda) na beira do lago
  c.fillStyle = '#d6cfc0';
  c.beginPath(); c.ellipse(860, 440, 70, 18, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(848, 380, 24, 60);
  c.fillStyle = '#5e8c78';
  c.beginPath(); c.moveTo(860, 330); c.lineTo(846, 380); c.lineTo(874, 380); c.fill();
  c.beginPath(); c.arc(860, 326, 8, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(856, 345); c.quadraticCurveTo(820, 320, 826, 300); c.quadraticCurveTo(846, 330, 858, 352); c.fill();
  c.beginPath(); c.moveTo(864, 345); c.quadraticCurveTo(900, 320, 894, 300); c.quadraticCurveTo(874, 330, 862, 352); c.fill();
  // trilha e banco
  c.strokeStyle = '#e3d7bd'; c.lineWidth = 26; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-20, 560); c.quadraticCurveTo(180, 470, 300, 520); c.quadraticCurveTo(420, 570, 560, 530); c.stroke();
  c.fillStyle = '#166534'; c.fillRect(150, 470, 70, 8); c.fillRect(150, 452, 70, 6);
  c.fillStyle = '#1f2937'; c.fillRect(154, 478, 5, 16); c.fillRect(211, 478, 5, 16);
  // poste antigo
  c.fillStyle = '#1f2937'; c.fillRect(256, 410, 5, 90);
  c.fillStyle = '#fde68a'; c.beginPath(); c.arc(258, 406, 9, 0, Math.PI * 2); c.fill();
  // árvores da frente (uma já de outono)
  tree(c, 70, 520, 1.3, '#4c9a2a', '#2e6b30');
  tree(c, 330, 460, 0.9, '#d97706', '#c2410c');
  tree(c, 960, 540, 1.4, '#3f8f3a', '#2f7d32');
  tree(c, 760, 500, 0.8, '#4c9a2a', '#2e6b30');
}

const PAINTERS: Partial<Record<Landmark['kind'], (c: CanvasRenderingContext2D) => void>> = { park: drawPark };

/** Textura do quadro (moldura + desenho + legenda) ou null se ainda não há desenho para esse tipo. */
export function landmarkArtTexture(lm: Landmark | undefined, only?: string): THREE.CanvasTexture | null {
  if (!lm) return null;
  if (only && lm.name !== only) return null;
  const paint = PAINTERS[lm.kind];
  if (!paint) return null;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  paint(c);
  // efeito "pintado": textura leve de tela
  c.globalAlpha = 0.06;
  for (let i = 0; i < 1800; i++) { c.fillStyle = i % 2 ? '#000' : '#fff'; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  c.globalAlpha = 1;
  // legenda
  const name = lm.name.replace(/\s*\(.*\)/, '');
  c.font = 'bold 40px Georgia, serif';
  const tw = c.measureText(name).width;
  c.fillStyle = 'rgba(255,251,235,.94)';
  c.beginPath(); c.roundRect(W / 2 - tw / 2 - 30, H - 78, tw + 60, 58, 14); c.fill();
  c.strokeStyle = '#b45309'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#7c2d12';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(name, W / 2, H - 48);
  // moldura dourada
  c.lineWidth = 22;
  c.strokeStyle = '#b8860b';
  c.strokeRect(11, 11, W - 22, H - 22);
  c.lineWidth = 6;
  c.strokeStyle = '#fde68a';
  c.strokeRect(24, 24, W - 48, H - 48);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
