import { useEffect, useState } from 'react';
import type { PhotoAvatar } from '../types';

/**
 * Avatar a partir de uma foto enviada pela própria pessoa: a foto vira a cabeça de um boneco
 * (estilo "cabeçudo") e dá para customizar zoom, enquadramento, filtro, moldura, roupa e acessórios.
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
};

export const PHOTO_FILTERS: { id: PhotoAvatar['filter']; label: string }[] = [
  { id: 'original', label: '📷 Original' },
  { id: 'desenho', label: '🎨 Desenho' },
  { id: 'pop', label: '🌈 Pop' },
  { id: 'vintage', label: '📜 Vintage' },
  { id: 'pb', label: '⚫ Preto e branco' },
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

export const photoKey = (p: PhotoAvatar) => [p.src.length, p.src.slice(-24), p.zoom, p.ox, p.oy, p.filter, p.frame, p.shirt, p.pants, p.shoes, p.accessory].join('|');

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
    return { src: shrink(640, 0.82), thumb: shrink(120, 0.8), aspect: img.naturalHeight / img.naturalWidth };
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

function applyFilter(ctx: CanvasRenderingContext2D, size: number, f: PhotoAvatar['filter']) {
  if (f === 'original') return;
  const im = ctx.getImageData(0, 0, size, size);
  const d = im.data;
  const copy = f === 'desenho' ? new Uint8ClampedArray(d) : null;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    if (f === 'pb') r = g = b = Math.min(255, (l - 128) * 1.1 + 128);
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
    for (let y = 1; y < size - 1; y++)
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

function drawAccessory(ctx: CanvasRenderingContext2D, a: PhotoAvatar['accessory'], frame: string) {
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

/** Monta o boneco com a foto na cabeça (canvas com fundo transparente). */
export function renderPhoto(p: PhotoAvatar): Promise<HTMLCanvasElement> {
  const key = photoKey(p);
  if (!renderCache.has(key)) {
    if (renderCache.size > 24) renderCache.delete(renderCache.keys().next().value as string);
    renderCache.set(
      key,
      loadImg(p.src).then((img) => {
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
        hx.drawImage(img, S / 2 - dw / 2 + p.ox * 90, S / 2 - dh / 2 + p.oy * 90, dw, dh);
        applyFilter(hx, S, p.filter);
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
      }),
    );
  }
  return renderCache.get(key)!;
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
