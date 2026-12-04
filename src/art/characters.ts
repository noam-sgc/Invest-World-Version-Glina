/**
 * Personagens ilustrados do Invest World.
 *
 * As três ilustrações enviadas são a base. O editor muda detalhes diretamente na arte:
 * cor da pele, do cabelo, da camisa, da calça, dos sapatos e dos óculos — por segmentação
 * de cores (calibrada para cada ilustração) e recoloração que preserva luz e sombra.
 */
import { useEffect, useState } from 'react';
import type { AvatarConfig, CharacterPreset } from '../types';
import { lookKey, lookUrl, renderLook } from './look';
import { photoKey, renderPhoto, usePhotoImage } from './photoAvatar';

export type Region = 'skin' | 'hair' | 'shirt' | 'pants' | 'shoes' | 'glasses';

interface BaseDef {
  url: string;
  label: string;
  /** retângulo do rosto (normalizado) — pixels escuros ali são olhos/boca, não cabelo */
  face: [number, number, number, number];
  /** folha de quadros da caminhada (vídeo recortado), usada no 3D enquanto o personagem anda */
  walk?: { url: string; cols: number; rows: number; fps: number; aspect: number };
}

export const BASES: Record<CharacterPreset, BaseDef> = {
  cacheada: { url: '/art/char-cacheada.webp', label: 'Cacheado Grande', face: [0.28, 0.7, 0.1, 0.26] },
  trancas: { url: '/art/char-trancas.webp', label: 'Tranças', face: [0.2, 0.86, 0.08, 0.245] },
  cacheado: { url: '/art/char-cacheado.webp', label: 'Cacheado', face: [0.14, 0.74, 0.1, 0.27] },
  cruzado: { url: '/art/char-cruzado.webp', label: 'Braços cruzados', face: [0.22, 0.63, 0.1, 0.27] },
  /** recortado do vídeo de fundo verde da pessoa caminhando (anda de verdade no mundo 3D) */
  andando: { url: '/art/char-andando.webp', label: 'Caminhando', face: [0.3, 0.68, 0.07, 0.2], walk: { url: '/art/char-andando-walk.webp', cols: 4, rows: 4, fps: 8, aspect: 0.533 } },
  /** a Lina caminhando (recorte do vídeo de fundo branco) */
  lina: { url: '/art/char-lina.webp', label: 'Lina', face: [0.3, 0.8, 0.05, 0.25], walk: { url: '/art/char-lina-walk.webp', cols: 4, rows: 4, fps: 8, aspect: 0.588 } },
};

/** '' = cor original da ilustração. */
export const PALETTES: Record<Region, { label: string; colors: string[] }> = {
  skin: { label: 'Tom de pele', colors: ['', '#f6d2b8', '#e9b48f', '#d49a6a', '#b97a4c', '#8d5a36', '#5f3a22'] },
  hair: { label: 'Cor do cabelo', colors: ['', '#1a120d', '#3b2314', '#7a4a24', '#b5651d', '#d9a441', '#e8d27c', '#9b9b9b', '#7c3aed', '#2563eb', '#db2777'] },
  shirt: { label: 'Camisa', colors: ['', '#ffffff', '#93c5fd', '#2563eb', '#16a34a', '#facc15', '#f97316', '#ef4444', '#ec4899', '#7c3aed', '#14b8a6', '#1f2937'] },
  pants: { label: 'Calça', colors: ['', '#0f172a', '#334155', '#9ca3af', '#78350f', '#c2a878', '#166534', '#7f1d1d', '#1d4ed8'] },
  shoes: { label: 'Tênis', colors: ['', '#0f172a', '#ef4444', '#2563eb', '#facc15', '#16a34a', '#ec4899', '#a16207'] },
  glasses: { label: 'Óculos', colors: ['', '#111827', '#ef4444', '#16a34a', '#facc15', '#ec4899', '#7c3aed'] },
};

export interface CharacterDef {
  id: string;
  label: string;
  avatar: AvatarConfig;
}

const mk = (id: string, label: string, base: CharacterPreset, c: Partial<Record<Region, string>> = {}): CharacterDef => ({
  id,
  label,
  avatar: {
    preset: base,
    skin: c.skin ?? '',
    hairColor: c.hair ?? '',
    shirt: c.shirt ?? '',
    pants: c.pants ?? '',
    shoes: c.shoes ?? '',
    glassesColor: c.glasses ?? '',
    hairStyle: base === 'trancas' ? 'trancas' : 'cacheado',
    accessory: base === 'cacheado' ? 'nenhum' : 'oculos',
  },
});

/** Personagens prontos: as ilustrações originais e variações no mesmo estilo (as de tranças e de braços cruzados foram retiradas). */
export const CHARACTERS: CharacterDef[] = [
  mk('cg', 'Cacheado Grande', 'cacheada'),
  mk('cc', 'Cacheado', 'cacheado'),
  mk('andando', 'Caminhando (animado)', 'andando'),
  mk('lina', 'Lina (caminhando)', 'lina'),
  mk('cg-ruivo', 'Cacheado Grande Ruivo', 'cacheada', { skin: '#f6d2b8', hair: '#b5651d', shirt: '#93c5fd', glasses: '#111827' }),
  mk('cc-esporte', 'Cacheado Esporte', 'cacheado', { skin: '#8d5a36', hair: '#1a120d', shirt: '#ef4444', pants: '#334155', shoes: '#0f172a' }),
  mk('cg-noite', 'Cacheado Grande Noite', 'cacheada', { skin: '#5f3a22', hair: '#1a120d', shirt: '#7c3aed', pants: '#0f172a', glasses: '#facc15' }),
  mk('cc-claro', 'Cacheado Castanho-claro', 'cacheado', { skin: '#f6d2b8', hair: '#7a4a24', shirt: '#14b8a6', pants: '#c2a878', shoes: '#a16207' }),
  mk('cg-rosa', 'Cacheado Grande Rosa', 'cacheada', { hair: '#db2777', shirt: '#1f2937', pants: '#9ca3af', shoes: '#ec4899', glasses: '#ec4899' }),
  mk('cc-grafite', 'Cacheado Grafite', 'cacheado', { skin: '#b97a4c', hair: '#3b2314', shirt: '#1f2937', pants: '#9ca3af', shoes: '#facc15' }),
];

export const DEFAULT_CHARACTER = CHARACTERS[0].avatar;
/** estilos de cabelo que aparecem para escolher (as ilustrações de tranças e de braços cruzados foram retiradas) */
export const PICKABLE_BASES = (Object.keys(BASES) as CharacterPreset[]).filter((p) => p !== 'trancas' && p !== 'cruzado');

export const regionColor = (a: AvatarConfig, r: Region): string =>
  ({ skin: a.skin, hair: a.hairColor, shirt: a.shirt, pants: a.pants, shoes: a.shoes, glasses: a.glassesColor ?? '' })[r] ?? '';

/** Apenas cores válidas (#rrggbb) são aplicadas; qualquer outra coisa = original. */
const isHex = (c: string | undefined) => !!c && /^#[0-9a-f]{6}$/i.test(c);

// ---------------- segmentação ----------------

const R_CODE: Record<Region | 'other', number> = { other: 0, skin: 1, hair: 2, shirt: 3, pants: 4, shoes: 5, glasses: 6 };
const REGIONS: Region[] = ['skin', 'hair', 'shirt', 'pants', 'shoes', 'glasses'];

function rgb2hsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}

function classify(r: number, g: number, b: number, xn: number, yn: number, face: BaseDef['face']): number {
  const [h, s, v] = rgb2hsv(r / 255, g / 255, b / 255);
  const inFace = xn > face[0] && xn < face[1] && yn > face[2] && yn < face[3];
  const warm = h <= 50 || h >= 335;
  if (yn < 0.25 && h >= 190 && h <= 235 && s > 0.4 && v > 0.35) return R_CODE.glasses;
  // rosto: pele inclui sombras e luzes; dentes e branco dos olhos (pouca saturação) ficam intocados
  if (inFace) return warm && s >= 0.12 && v >= 0.2 ? R_CODE.skin : R_CODE.other;
  if (yn > 0.84 && s < 0.22 && v > 0.55) return R_CODE.shoes;
  if (h >= 200 && h <= 265 && v < 0.6 && s > 0.2 && yn > 0.4) return R_CODE.pants;
  if (yn > 0.15 && yn < 0.72 && ((s < 0.2 && v > 0.5) || (h >= 220 && h <= 295 && s < 0.32 && v > 0.42))) return R_CODE.shirt;
  if (warm && yn < 0.62 && v < 0.45) return R_CODE.hair;
  if (warm && s >= 0.12 && s <= 0.78 && v >= 0.42) return R_CODE.skin;
  if (warm && yn < 0.6 && v < 0.62 && s > 0.3) return R_CODE.hair;
  return R_CODE.other;
}

// ---------------- conversão RGB ↔ Lab (para recolorir preservando luz e sombra) ----------------

const srgbToLin = (c: number) => {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const linToSrgb = (c: number) => {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(v * 255)));
};
const fLab = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const fInv = (t: number) => (t * t * t > 0.008856 ? t * t * t : (t - 16 / 116) / 7.787);

function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const R = srgbToLin(r);
  const G = srgbToLin(g);
  const B = srgbToLin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const fx = fLab(x);
  const fy = fLab(y);
  const fz = fLab(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function labToRgb(L: number, a: number, bb: number): [number, number, number] {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - bb / 200;
  const x = fInv(fx) * 0.95047;
  const y = fInv(fy);
  const z = fInv(fz) * 1.08883;
  const R = x * 3.2406 + y * -1.5372 + z * -0.4986;
  const G = x * -0.9689 + y * 1.8758 + z * 0.0415;
  const B = x * 0.0557 + y * -0.204 + z * 1.057;
  return [linToSrgb(R), linToSrgb(G), linToSrgb(B)];
}

interface LoadedBase {
  w: number;
  h: number;
  data: Uint8ClampedArray;
  cls: Uint8Array;
  /** média Lab de cada região na ilustração original */
  mean: Record<Region, [number, number, number]>;
}

const baseCache = new Map<CharacterPreset, Promise<LoadedBase>>();

function loadBase(p: CharacterPreset): Promise<LoadedBase> {
  if (!baseCache.has(p)) {
    baseCache.set(
      p,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true })!;
          ctx.drawImage(img, 0, 0);
          const { data } = ctx.getImageData(0, 0, c.width, c.height);
          const cls = new Uint8Array(c.width * c.height);
          const sum: Record<number, [number, number, number, number]> = {};
          const face = BASES[p].face;
          for (let y = 0; y < c.height; y++)
            for (let x = 0; x < c.width; x++) {
              const i = y * c.width + x;
              if (data[i * 4 + 3] < 40) continue;
              const k = classify(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], x / c.width, y / c.height, face);
              cls[i] = k;
              if (!k) continue;
              const [L, A, B] = rgbToLab(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
              sum[k] ??= [0, 0, 0, 0];
              sum[k][0] += L;
              sum[k][1] += A;
              sum[k][2] += B;
              sum[k][3]++;
            }
          // fios de cabelo que caem sobre o rosto: cresce a região do cabelo por pixels escuros conectados
          {
            const W = c.width;
            const H = c.height;
            const cand = (i: number) => {
              if (cls[i] !== R_CODE.other && cls[i] !== R_CODE.skin) return false;
              if (data[i * 4 + 3] < 40) return false;
              const [hh, ss, vv] = rgb2hsv(data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255);
              return vv < 0.42 && (hh <= 50 || hh >= 335 || ss < 0.15) && Math.floor(i / W) < 0.3 * H;
            };
            const q: number[] = [];
            for (let i = 0; i < cls.length; i++) if (cls[i] === R_CODE.hair) q.push(i);
            while (q.length) {
              const i = q.pop()!;
              const x = i % W;
              for (const j of [i - 1, i + 1, i - W, i + W]) {
                if (j < 0 || j >= cls.length || Math.abs((j % W) - x) > 1) continue;
                if (cand(j)) {
                  cls[j] = R_CODE.hair;
                  const [L, A, B] = rgbToLab(data[j * 4], data[j * 4 + 1], data[j * 4 + 2]);
                  sum[R_CODE.hair] ??= [0, 0, 0, 0];
                  const hs = sum[R_CODE.hair];
                  hs[0] += L; hs[1] += A; hs[2] += B; hs[3]++;
                  q.push(j);
                }
              }
            }
          }
          const mean = {} as Record<Region, [number, number, number]>;
          REGIONS.forEach((r) => {
            const sv = sum[R_CODE[r]];
            mean[r] = sv ? [sv[0] / sv[3], sv[1] / sv[3], sv[2] / sv[3]] : [50, 0, 0];
          });
          resolve({ w: c.width, h: c.height, data, cls, mean });
        };
        img.onerror = reject;
        img.src = BASES[p].url;
      }),
    );
  }
  return baseCache.get(p)!;
}

const hexToRgb = (hex: string) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

export const avatarKey = (a: AvatarConfig) =>
  [a.preset, a.skin, a.hairColor, a.shirt, a.pants, a.shoes, a.glassesColor ?? ''].map((x) => (isHex(x as string) || x === a.preset ? x : '')).join('|');

const renderCache = new Map<string, Promise<HTMLCanvasElement>>();

/**
 * Gera a ilustração recolorida (canvas). Usa transferência de cor no espaço Lab:
 * - pele: desloca suavemente o tom (mantém traços, sombras e brilho do rosto);
 * - cabelo, roupas, tênis e óculos: troca a cor média preservando o sombreado original.
 */
export function renderCharacter(a: AvatarConfig): Promise<HTMLCanvasElement> {
  if (a.photo) return renderPhoto(a.photo);
  if (a.look) return renderLook(a.look);
  const p = a.preset ?? 'cacheada';
  const key = avatarKey({ ...a, preset: p });
  if (!renderCache.has(key)) {
    renderCache.set(
      key,
      loadBase(p).then((b) => {
        const c = document.createElement('canvas');
        c.width = b.w;
        c.height = b.h;
        const ctx = c.getContext('2d')!;
        const out = new ImageData(new Uint8ClampedArray(b.data), b.w, b.h);
        const d = out.data;
        const targets: ([number, number, number] | null)[] = [null];
        REGIONS.forEach((r) => {
          const col = regionColor(a, r);
          if (!isHex(col)) {
            targets[R_CODE[r]] = null;
            return;
          }
          const [rr, gg, bb] = hexToRgb(col);
          targets[R_CODE[r]] = rgbToLab(rr, gg, bb);
        });
        for (let i = 0; i < b.cls.length; i++) {
          const k = b.cls[i];
          const t = k ? targets[k] : null;
          if (!t) continue;
          const r = REGIONS[k - 1];
          const m = b.mean[r];
          const [L, A, B] = rgbToLab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
          let nL: number;
          let nA: number;
          let nB: number;
          if (r === 'skin') {
            nL = L + (t[0] - m[0]) * 0.85;
            nA = A + (t[1] - m[1]);
            nB = B + (t[2] - m[2]);
          } else {
            // contraste do sombreado ajustado ao brilho da cor-alvo
            const k2 = r === 'hair' ? 0.9 : t[0] < 35 ? 0.7 : 1;
            nL = t[0] + (L - m[0]) * k2;
            nA = t[1] + (A - m[1]) * 0.35;
            nB = t[2] + (B - m[2]) * 0.35;
          }
          const [R2, G2, B2] = labToRgb(Math.max(0, Math.min(100, nL)), nA, nB);
          d[i * 4] = R2;
          d[i * 4 + 1] = G2;
          d[i * 4 + 2] = B2;
        }
        ctx.putImageData(out, 0, 0);
        return c;
      }),
    );
  }
  return renderCache.get(key)!;
}

const urlCache = new Map<string, string>();

/** Hook: URL da ilustração do avatar (recolorida quando necessário). */
export function useCharacterImage(a: AvatarConfig | undefined): string | null {
  const photoUrl = usePhotoImage(a?.photo);
  const lk = a?.look ? lookKey(a.look) : '';
  const p = a?.look || a?.photo ? undefined : a?.preset;
  const key = a && p ? avatarKey(a) : '';
  const plain = !!a && !!p && REGIONS.every((r) => !isHex(regionColor(a, r)));
  const [url, setUrl] = useState<string | null>(() => (p ? (plain ? BASES[p].url : urlCache.get(key) ?? BASES[p].url) : null));
  useEffect(() => {
    if (a?.photo) return;
    if (a?.look) return setUrl(lookUrl(a.look));
    if (!a || !p) return setUrl(null);
    if (plain) return setUrl(BASES[p].url);
    if (urlCache.has(key)) return setUrl(urlCache.get(key)!);
    let alive = true;
    renderCharacter(a).then((c) => {
      const u = c.toDataURL('image/png');
      urlCache.set(key, u);
      if (alive) setUrl(u);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, lk]);
  if (a?.photo) return photoUrl;
  return a?.look ? lookUrl(a.look) : url;
}

export const isIllustrated = (a: AvatarConfig | undefined) => !!a?.preset || !!a?.look || !!a?.photo;
export { photoKey };
