import { useEffect, useState } from 'react';
import type { PhotoAvatar } from '../types';

/**
 * Avatar a partir de uma foto enviada pela própria pessoa, de dois jeitos:
 * - "rosto": a foto vira a cabeça de um boneco (estilo "cabeçudo"), com roupa e acessórios customizáveis;
 * - "corpo": a foto de corpo inteiro vira o próprio boneco — o fundo é retirado automaticamente,
 *   a pessoa é enquadrada de pé (pés no chão) e ganha um contorno de figurinha.
 * Dá para ajustar zoom, posição (arrastando), giro, brilho, contraste, filtro, moldura e acessórios.
 * Tudo acontece no aparelho: a foto não sai do navegador (só uma miniatura vai para os amigos no multiplayer).
 */
export const DEFAULT_PHOTO_STYLE: Omit<PhotoAvatar, 'src' | 'thumb'> = {
  zoom: 1,
  ox: 0,
  oy: 0,
  filter: 'original',
  frame: '#facc15',
  shirt: '#2563eb',
  pants: '#1f2937',
  shoes: '#0f172a',
  accessory: 'nenhum',
  kind: 'rosto',
  rot: 0,
  turn: 0,
  light: 0,
  contrast: 0,
  bgRemove: true,
  bgTol: 40,
};

export const PHOTO_FILTERS: { id: PhotoAvatar['filter']; label: string }[] = [
  { id: 'original', label: '📷 Original' },
  { id: 'desenho', label: '🎨 Desenho' },
  { id: 'pop', label: '🌈 Pop' },
  { id: 'vintage', label: '📜 Vintage' },
  { id: 'pb', label: '⚫ Preto e branco' },
  { id: 'quente', label: '🌅 Quente' },
  { id: 'frio', label: '❄️ Frio' },
];

export const PHOTO_ACCESSORIES: { id: PhotoAvatar['accessory']; label: string }[] = [
  { id: 'nenhum', label: 'Nenhum' },
  { id: 'oculos', label: '👓 Óculos' },
  { id: 'sol', label: '🕶️ Óculos escuros' },
  { id: 'bone', label: '🧢 Boné' },
  { id: 'coroa', label: '👑 Coroa' },
  { id: 'fone', label: '🎧 Fone' },
  { id: 'festa', label: '🎉 Chapéu de festa' },
  { id: 'laco', label: '🎀 Laço' },
];

export const photoKey = (p: PhotoAvatar) =>
  [p.src.length, p.src.slice(-24), p.zoom, p.ox, p.oy, p.filter, p.frame, p.shirt, p.pants, p.shoes, p.accessory, p.kind ?? 'rosto', p.rot ?? 0, p.turn ?? 0, p.light ?? 0, p.contrast ?? 0, p.bgRemove ?? true, p.bgTol ?? 40].join('|');

/** Lê o arquivo enviado e devolve a foto reduzida (JPEG) e uma miniatura para os amigos. */
export async function processUpload(file: File): Promise<{ src: string; thumb: string; aspect: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url);
    const shrink = (maxSide: number, q: number) => {
      const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', q);
    };
    return { src: shrink(820, 0.84), thumb: shrink(160, 0.78), aspect: img.naturalHeight / img.naturalWidth };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const imgCache = new Map<string, Promise<HTMLImageElement>>();
function loadImg(src: string): Promise<HTMLImageElement> {
  if (!imgCache.has(src) || src.startsWith('blob:')) {
    const p = new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('Não deu para abrir a imagem.'));
      i.src = src;
    });
    if (src.startsWith('blob:')) return p;
    imgCache.set(src, p);
  }
  return imgCache.get(src)!;
}

const W = 420;
const H = 660;
const HX = 210;
const HY = 190;
const HR = 150;

function applyFilter(ctx: CanvasRenderingContext2D, size: number, f: PhotoAvatar['filter'], light = 0, contrast = 0, hgt = size) {
  if (f === 'original' && !light && !contrast) return;
  const im = ctx.getImageData(0, 0, size, hgt);
  const d = im.data;
  const copy = f === 'desenho' ? new Uint8ClampedArray(d) : null;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];
    if (light || contrast) {
      const k = 1 + contrast * 1.4;
      const add = light * 160;
      r = (r - 128) * k + 128 + add;
      g = (g - 128) * k + 128 + add;
      b = (b - 128) * k + 128 + add;
    }
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    if (f === 'quente') {
      r = r * 1.08 + 14;
      g = g * 1.02 + 4;
      b = b * 0.86;
    } else if (f === 'frio') {
      r = r * 0.88;
      g = g * 1.0 + 4;
      b = b * 1.1 + 16;
    } else if (f === 'pb') r = g = b = Math.min(255, (l - 128) * 1.1 + 128);
    else if (f === 'vintage') {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b;
      const sg = 0.349 * r + 0.686 * g + 0.168 * b;
      const sb = 0.272 * r + 0.534 * g + 0.131 * b;
      r = Math.min(255, sr * 0.9 + 20);
      g = Math.min(255, sg * 0.9 + 14);
      b = Math.min(255, sb * 0.85 + 6);
    } else if (f === 'pop') {
      r = l + (r - l) * 1.7;
      g = l + (g - l) * 1.7;
      b = l + (b - l) * 1.7;
      r = (r - 128) * 1.18 + 128;
      g = (g - 128) * 1.18 + 128;
      b = (b - 128) * 1.18 + 128;
    } else if (f === 'desenho') {
      const q = (v: number) => Math.round(v / 51) * 51;
      r = q(l + (r - l) * 1.35);
      g = q(l + (g - l) * 1.35);
      b = q(l + (b - l) * 1.35);
    }
    d[i] = Math.max(0, Math.min(255, r));
    d[i + 1] = Math.max(0, Math.min(255, g));
    d[i + 2] = Math.max(0, Math.min(255, b));
  }
  if (copy) {
    // contorno de quadrinhos: escurece onde há mudança forte de luz
    const lum = (x: number, y: number) => {
      const k = (y * size + x) * 4;
      return 0.299 * copy[k] + 0.587 * copy[k + 1] + 0.114 * copy[k + 2];
    };
    for (let y = 1; y < hgt - 1; y++)
      for (let x = 1; x < size - 1; x++) {
        const gx = lum(x + 1, y - 1) + 2 * lum(x + 1, y) + lum(x + 1, y + 1) - lum(x - 1, y - 1) - 2 * lum(x - 1, y) - lum(x - 1, y + 1);
        const gy = lum(x - 1, y + 1) + 2 * lum(x, y + 1) + lum(x + 1, y + 1) - lum(x - 1, y - 1) - 2 * lum(x, y - 1) - lum(x + 1, y - 1);
        const e = Math.min(1, Math.hypot(gx, gy) / 260);
        if (e > 0.28) {
          const k = (y * size + x) * 4;
          const m = 1 - e * 0.85;
          d[k] *= m;
          d[k + 1] *= m;
          d[k + 2] *= m;
        }
      }
  }
  ctx.putImageData(im, 0, 0);
}

function darker(hex: string, k = 0.78) {
  const n = (i: number) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k);
  return `rgb(${n(1)},${n(3)},${n(5)})`;
}

export function drawAccessory(ctx: CanvasRenderingContext2D, a: PhotoAvatar['accessory'], frame: string) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (a === 'oculos' || a === 'sol') {
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#111827';
    ctx.fillStyle = a === 'sol' ? 'rgba(15,23,42,0.88)' : 'rgba(186,230,253,0.25)';
    for (const x of [HX - 62, HX + 62]) {
      ctx.beginPath();
      ctx.roundRect(x - 48, HY - 22, 96, 70, 24);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(HX - 14, HY + 6);
    ctx.lineTo(HX + 14, HY + 6);
    ctx.stroke();
  } else if (a === 'bone') {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(HX, HY - 30, HR - 6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(HX + 70, HY - 30, 120, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (a === 'coroa') {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 7;
    ctx.beginPath();
    const y = HY - HR + 22;
    ctx.moveTo(HX - 80, y);
    ctx.lineTo(HX - 90, y - 76);
    ctx.lineTo(HX - 45, y - 36);
    ctx.lineTo(HX, y - 92);
    ctx.lineTo(HX + 45, y - 36);
    ctx.lineTo(HX + 90, y - 76);
    ctx.lineTo(HX + 80, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(HX, y - 24, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (a === 'fone') {
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(HX, HY + 6, HR + 8, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = frame;
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 6;
    for (const x of [HX - HR - 8, HX + HR + 8]) {
      ctx.beginPath();
      ctx.roundRect(x - 20, HY - 28, 40, 84, 16);
      ctx.fill();
      ctx.stroke();
    }
  } else if (a === 'festa') {
    ctx.fillStyle = '#ec4899';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(HX - 62, HY - HR + 34);
    ctx.lineTo(HX + 6, HY - HR - 120);
    ctx.lineTo(HX + 70, HY - HR + 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(HX + 6, HY - HR - 122, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    for (const [dx, dy] of [[-18, -50], [18, -80], [34, -36]]) {
      ctx.beginPath();
      ctx.arc(HX + dx, HY - HR + dy + 34, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (a === 'laco') {
    ctx.fillStyle = '#ec4899';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 6;
    const cx = HX + 92;
    const cy = HY - HR + 34;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + s * 70, cy - 54, cx + s * 78, cy + 6);
      ctx.quadraticCurveTo(cx + s * 60, cy + 40, cx, cy);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

const renderCache = new Map<string, Promise<HTMLCanvasElement>>();

/** Monta o boneco com a foto (canvas com fundo transparente): cabeça = foto, ou a foto de corpo inteiro. */
export function renderPhoto(p: PhotoAvatar): Promise<HTMLCanvasElement> {
  const key = photoKey(p);
  if (!renderCache.has(key)) {
    if (renderCache.size > 24) renderCache.delete(renderCache.keys().next().value as string);
    renderCache.set(
      key,
      loadImg(p.src).then((img) => (p.kind === 'corpo' ? renderBody(img, p) : renderHead(img, p))),
    );
  }
  return renderCache.get(key)!;
}

/** Só o rosto: a foto vira a cabeça redonda de um boneco desenhado. */
function renderHead(img: HTMLImageElement, p: PhotoAvatar): HTMLCanvasElement {
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d')!;
        ctx.lineJoin = 'round';
        // cabeça: recorte da foto
        const S = 300;
        const hc = document.createElement('canvas');
        hc.width = S;
        hc.height = S;
        const hx = hc.getContext('2d')!;
        hx.fillStyle = '#fff';
        hx.fillRect(0, 0, S, S);
        const base = S / Math.min(img.naturalWidth, img.naturalHeight);
        const sc = base * Math.max(0.6, p.zoom);
        const dw = img.naturalWidth * sc;
        const dh = img.naturalHeight * sc;
        hx.save();
        hx.translate(S / 2 + p.ox * 90, S / 2 + p.oy * 90);
        hx.rotate(((p.rot ?? 0) * Math.PI) / 180);
        hx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        hx.restore();
        applyFilter(hx, S, p.filter, p.light ?? 0, p.contrast ?? 0);
        // cor aproximada da pele (centro do rosto) para mãos
        const px = hx.getImageData(S / 2 - 20, S / 2 - 6, 40, 40).data;
        let r = 0;
        let g = 0;
        let b = 0;
        for (let i = 0; i < px.length; i += 4) {
          r += px[i];
          g += px[i + 1];
          b += px[i + 2];
        }
        const n = px.length / 4;
        const skin = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`;
        // pernas e tênis
        ctx.fillStyle = p.pants;
        for (const x of [HX - 52, HX + 6]) {
          ctx.beginPath();
          ctx.roundRect(x, 500, 46, 110, 18);
          ctx.fill();
        }
        ctx.fillStyle = p.shoes;
        for (const x of [HX - 62, HX + 2]) {
          ctx.beginPath();
          ctx.ellipse(x + 32, 618, 42, 20, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // braços e mãos
        ctx.fillStyle = p.shirt;
        ctx.strokeStyle = darker(p.shirt.startsWith('#') ? p.shirt : '#2563eb');
        ctx.lineWidth = 5;
        for (const x of [HX - 130, HX + 98]) {
          ctx.beginPath();
          ctx.roundRect(x, 350, 32, 140, 16);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = skin;
        for (const x of [HX - 114, HX + 114]) {
          ctx.beginPath();
          ctx.arc(x, 500, 19, 0, Math.PI * 2);
          ctx.fill();
        }
        // tronco
        ctx.fillStyle = p.shirt;
        ctx.beginPath();
        ctx.roundRect(HX - 100, 340, 200, 190, 36);
        ctx.fill();
        ctx.stroke();
        // cinto
        ctx.fillStyle = 'rgba(15,23,42,0.28)';
        ctx.fillRect(HX - 98, 500, 196, 14);
        // cabeça com moldura
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(HX, HY, HR + 8, 0, Math.PI * 2);
        ctx.fillStyle = p.frame;
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.arc(HX, HY, HR, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(hc, HX - HR, HY - HR, HR * 2, HR * 2);
        ctx.restore();
        drawAccessory(ctx, p.accessory, p.frame);
        return c;
}

/**
 * Tira o fundo da foto: "inunda" a partir das bordas tudo o que tem cor parecida com o fundo
 * (cada borda com a sua cor, para funcionar com paredes, céu, chão…), fica só com a maior figura
 * e suaviza o contorno. Devolve a máscara (1 = pessoa).
 */
function cutBackground(d: Uint8ClampedArray, w: number, h: number, tol: number): Uint8Array {
  const n = w * h;
  const bg = new Uint8Array(n);
  const seed = new Int32Array(n);
  const q = new Int32Array(n);
  let qh = 0;
  let qt = 0;
  const T = tol * tol * 3;
  const TL = T * 0.35;
  const push = (i: number, s: number) => {
    bg[i] = 1;
    seed[i] = s;
    q[qt++] = i;
  };
  for (let x = 0; x < w; x++) {
    push(x, x);
    const b = (h - 1) * w + x;
    if (!bg[b]) push(b, b);
  }
  for (let y = 1; y < h - 1; y++) {
    push(y * w, y * w);
    push(y * w + w - 1, y * w + w - 1);
  }
  const dist = (a: number, b: number) => {
    const dr = d[a * 4] - d[b * 4];
    const dg = d[a * 4 + 1] - d[b * 4 + 1];
    const db = d[a * 4 + 2] - d[b * 4 + 2];
    return dr * dr + dg * dg + db * db;
  };
  while (qh < qt) {
    const i = q[qh++];
    const x = i % w;
    const s = seed[i];
    const tryN = (j: number) => {
      if (bg[j]) return;
      if (dist(j, s) < T && dist(j, i) < TL) push(j, s);
    };
    if (x > 0) tryN(i - 1);
    if (x < w - 1) tryN(i + 1);
    if (i >= w) tryN(i - w);
    if (i < n - w) tryN(i + w);
  }
  // fica só com a maior figura (e as partes grandes, como um braço separado)
  const lab = new Int32Array(n);
  const sizes: number[] = [0];
  for (let i = 0; i < n; i++) {
    if (bg[i] || lab[i]) continue;
    const id = sizes.length;
    let cnt = 0;
    qh = qt = 0;
    q[qt++] = i;
    lab[i] = id;
    while (qh < qt) {
      const k = q[qh++];
      cnt++;
      const x = k % w;
      const nb = [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w];
      for (const j of nb) if (j >= 0 && j < n && !bg[j] && !lab[j]) { lab[j] = id; q[qt++] = j; }
    }
    sizes.push(cnt);
  }
  const big = Math.max(...sizes);
  const mask = new Uint8Array(n);
  if (big < n * 0.02) {
    // não achou ninguém: mantém a foto inteira
    mask.fill(1);
    return mask;
  }
  for (let i = 0; i < n; i++) if (lab[i] && sizes[lab[i]] >= big * 0.12) mask[i] = 1;
  return mask;
}

/** Corpo inteiro: a foto recortada do fundo, de pé, com contorno de figurinha. */
function renderBody(img: HTMLImageElement, p: PhotoAvatar): HTMLCanvasElement {
  const turn = (((p.turn ?? 0) % 4) + 4) % 4;
  const iw = turn % 2 ? img.naturalHeight : img.naturalWidth;
  const ih = turn % 2 ? img.naturalWidth : img.naturalHeight;
  // recorte (zoom) dentro da foto; ox/oy movem a janela
  const z = Math.max(1, p.zoom);
  const cw = iw / z;
  const ch = ih / z;
  const cx = iw / 2 + p.ox * (iw - cw) / 2;
  const cy = ih / 2 + p.oy * (ih - ch) / 2;
  const k = Math.min(1, 560 / Math.max(cw, ch));
  const w = Math.max(8, Math.round(cw * k));
  const h = Math.max(8, Math.round(ch * k));
  const src = document.createElement('canvas');
  src.width = w;
  src.height = h;
  const sx = src.getContext('2d', { willReadFrequently: true })!;
  sx.fillStyle = '#fff';
  sx.fillRect(0, 0, w, h);
  sx.save();
  sx.scale(k, k);
  sx.translate(-(cx - cw / 2), -(cy - ch / 2));
  // gira a foto inteira em passos de 90°
  sx.translate(iw / 2, ih / 2);
  sx.rotate((turn * Math.PI) / 2);
  sx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  sx.restore();
  const cut = p.bgRemove !== false;
  const im = sx.getImageData(0, 0, w, h);
  const mask = cut ? cutBackground(im.data, w, h, p.bgTol ?? 40) : null;
  applyFilter(sx, w, p.filter, p.light ?? 0, p.contrast ?? 0, h);
  // contorno suave: aplica a máscara no canal alfa (com 1 px de suavização)
  let bx0 = 0;
  let by0 = 0;
  let bx1 = w - 1;
  let by1 = h - 1;
  if (mask) {
    const out = sx.getImageData(0, 0, w, h);
    const d = out.data;
    bx0 = w;
    by0 = h;
    bx1 = -1;
    by1 = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let a = 0;
        if (mask[i]) {
          let s = 0;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const xx = x + dx;
              const yy = y + dy;
              s += xx >= 0 && yy >= 0 && xx < w && yy < h && mask[yy * w + xx] ? 1 : 0;
            }
          a = Math.round((s / 9) * 255);
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
        d[i * 4 + 3] = a;
      }
    sx.putImageData(out, 0, 0);
    if (bx1 < 0) { bx0 = 0; by0 = 0; bx1 = w - 1; by1 = h - 1; }
  }
  const bw = bx1 - bx0 + 1;
  const bh = by1 - by0 + 1;
  // enquadra de pé: pés no chão, centralizado
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const m = 18;
  const s = Math.min((W - 2 * m) / bw, (H - 2 * m) / bh);
  const dw = bw * s;
  const dh = bh * s;
  const dx = (W - dw) / 2;
  const dy = H - m - dh;
  if (cut) {
    // figurinha: contorno grosso na cor da moldura, por trás da pessoa
    const fig = document.createElement('canvas');
    fig.width = W;
    fig.height = H;
    const fx = fig.getContext('2d')!;
    fx.drawImage(src, bx0, by0, bw, bh, dx, dy, dw, dh);
    const ol = document.createElement('canvas');
    ol.width = W;
    ol.height = H;
    const ox = ol.getContext('2d')!;
    const R = 9;
    for (let a = 0; a < 24; a++) ox.drawImage(fig, Math.cos((a / 24) * Math.PI * 2) * R, Math.sin((a / 24) * Math.PI * 2) * R);
    ox.globalCompositeOperation = 'source-in';
    ox.fillStyle = p.frame;
    ox.fillRect(0, 0, W, H);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 12;
    ctx.drawImage(ol, 0, 0);
    ctx.restore();
    ctx.drawImage(fig, 0, 0);
    // acessório na cabeça: estima a cabeça pelo alto da figura
    if (p.accessory !== 'nenhum') {
      const fd = fx.getImageData(0, 0, W, H).data;
      let top = -1;
      for (let y = 0; y < H && top < 0; y++) for (let x = 0; x < W; x++) if (fd[(y * W + x) * 4 + 3] > 120) { top = y; break; }
      if (top >= 0) {
        const band = Math.max(12, Math.round(dh * 0.11));
        let sum = 0;
        let cnt = 0;
        let minX = W;
        let maxX = 0;
        for (let y = top; y < Math.min(H, top + band); y++)
          for (let x = 0; x < W; x++)
            if (fd[(y * W + x) * 4 + 3] > 120) { sum += x; cnt++; if (x < minX) minX = x; if (x > maxX) maxX = x; }
        if (cnt) {
          const r = Math.max(14, Math.min((maxX - minX) / 2 + 4, dh * 0.09));
          ctx.save();
          ctx.translate(sum / cnt, top + r * 1.05);
          ctx.scale(r / HR, r / HR);
          ctx.translate(-HX, -HY);
          drawAccessory(ctx, p.accessory, p.frame);
          ctx.restore();
        }
      }
    }
  } else {
    // sem tirar o fundo: vira um cartaz de pé, com moldura
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = p.frame;
    ctx.beginPath();
    ctx.roundRect(dx - 10, dy - 10, dw + 20, dh + 20, 22);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(dx, dy, dw, dh, 14);
    ctx.clip();
    ctx.drawImage(src, bx0, by0, bw, bh, dx, dy, dw, dh);
    ctx.restore();
  }
  return c;
}

const urlCache = new Map<string, string>();

/** Hook: URL (PNG) do boneco feito com a foto. */
export function usePhotoImage(p: PhotoAvatar | undefined): string | null {
  const key = p ? photoKey(p) : '';
  const [url, setUrl] = useState<string | null>(() => (key ? urlCache.get(key) ?? null : null));
  useEffect(() => {
    if (!p) return setUrl(null);
    if (urlCache.has(key)) return setUrl(urlCache.get(key)!);
    let alive = true;
    renderPhoto(p).then((c) => {
      const u = c.toDataURL('image/png');
      if (urlCache.size > 24) urlCache.delete(urlCache.keys().next().value as string);
      urlCache.set(key, u);
      if (alive) setUrl(u);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return p ? url : null;
}

/** Versão leve do avatar para a rede: a foto vira só a miniatura. */
export const lightAvatar = <T extends { photo?: PhotoAvatar }>(a: T): T => (a.photo ? { ...a, photo: { ...a.photo, src: a.photo.thumb } } : a);
