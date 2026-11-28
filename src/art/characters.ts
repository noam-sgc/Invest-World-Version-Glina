/**
 * Personagens ilustrados do Invest World.
 *
 * As três ilustrações enviadas são a base. O editor muda detalhes diretamente na arte:
 * cor da pele, do cabelo, da camisa, da calça, dos sapatos e dos óculos — por segmentação
 * de cores (calibrada para cada ilustração) e recoloração que preserva luz e sombra.
 */
import { useEffect, useState } from 'react';
import type { AvatarConfig, CharacterPreset } from '../types';

export type Region = 'skin' | 'hair' | 'shirt' | 'pants' | 'shoes' | 'glasses';

interface BaseDef {
  url: string;
  label: string;
  /** retângulo do rosto (normalizado) — pixels escuros ali são olhos/boca, não cabelo */
  face: [number, number, number, number];
}

export const BASES: Record<CharacterPreset, BaseDef> = {
  cacheada: { url: '/art/char-cacheada.webp', label: 'Cacheado Grande', face: [0.28, 0.7, 0.1, 0.26] },
  trancas: { url: '/art/char-trancas.webp', label: 'Tranças', face: [0.2, 0.86, 0.08, 0.245] },
  cacheado: { url: '/art/char-cacheado.webp', label: 'Cacheado', face: [0.14, 0.74, 0.1, 0.27] },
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

/** Personagens prontos: as três ilustrações originais e variações no mesmo estilo. */
export const CHARACTERS: CharacterDef[] = [
  mk('cg', 'Cacheado Grande', 'cacheada'),
  mk('tr', 'Tranças', 'trancas'),
  mk('cc', 'Cacheado', 'cacheado'),
  mk('cg-ruivo', 'Cacheado Grande Ruivo', 'cacheada', { skin: '#f6d2b8', hair: '#b5651d', shirt: '#93c5fd', glasses: '#111827' }),
  mk('tr-loiras', 'Tranças Loiras', 'trancas', { skin: '#e9b48f', hair: '#d9a441', shirt: '#16a34a', glasses: '#ec4899' }),
  mk('cc-esporte', 'Cacheado Esporte', 'cacheado', { skin: '#8d5a36', hair: '#1a120d', shirt: '#ef4444', pants: '#334155', shoes: '#0f172a' }),
  mk('cg-noite', 'Cacheado Grande Noite', 'cacheada', { skin: '#5f3a22', hair: '#1a120d', shirt: '#7c3aed', pants: '#0f172a', glasses: '#facc15' }),
  mk('tr-sol', 'Tranças Sol', 'trancas', { skin: '#8d5a36', hair: '#1a120d', shirt: '#facc15', pants: '#1d4ed8', shoes: '#ef4444' }),
  mk('cc-claro', 'Cacheado Castanho-claro', 'cacheado', { skin: '#f6d2b8', hair: '#7a4a24', shirt: '#14b8a6', pants: '#c2a878', shoes: '#a16207' }),
  mk('cg-rosa', 'Cacheado Grande Rosa', 'cacheada', { hair: '#db2777', shirt: '#1f2937', pants: '#9ca3af', shoes: '#ec4899', glasses: '#ec4899' }),
  mk('tr-azul', 'Tranças Azuis', 'trancas', { skin: '#d49a6a', hair: '#2563eb', shirt: '#ffffff', pants: '#0f172a', glasses: '#111827' }),
  mk('cc-grafite', 'Cacheado Grafite', 'cacheado', { skin: '#b97a4c', hair: '#3b2314', shirt: '#1f2937', pants: '#9ca3af', shoes: '#facc15' }),
];

export const DEFAULT_CHARACTER = CHARACTERS[0].avatar;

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
  if (yn < 0.25 && h >= 190 && h <= 235 && s > 0.45 && v > 0.45) return R_CODE.glasses;
  if (yn > 0.84 && s < 0.2 && v > 0.62) return R_CODE.shoes;
  if (h >= 205 && h <= 260 && v < 0.55 && s > 0.25 && yn > 0.4) return R_CODE.pants;
  if (s < 0.22 && v > 0.55 && yn > 0.15 && yn < 0.7) return R_CODE.shirt;
  if (h >= 225 && h <= 290 && s < 0.3 && v > 0.45 && yn > 0.15 && yn < 0.7) return R_CODE.shirt;
  if ((h <= 40 || h >= 345) && s >= 0.18 && s <= 0.62 && v >= 0.5) return R_CODE.skin;
  const inFace = xn > face[0] && xn < face[1] && yn > face[2] && yn < face[3];
  if (!inFace && (h <= 45 || h >= 340) && v < 0.62 && yn < 0.6) return R_CODE.hair;
  return R_CODE.other;
}

interface LoadedBase {
  w: number;
  h: number;
  data: Uint8ClampedArray;
  cls: Uint8Array;
  refLum: Record<Region, number>;
}

const baseCache = new Map<CharacterPreset, Promise<LoadedBase>>();

const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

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
          const sum: Record<number, [number, number]> = {};
          const face = BASES[p].face;
          for (let y = 0; y < c.height; y++)
            for (let x = 0; x < c.width; x++) {
              const i = y * c.width + x;
              if (data[i * 4 + 3] < 40) continue;
              const k = classify(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], x / c.width, y / c.height, face);
              cls[i] = k;
              const L = lum(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
              sum[k] ??= [0, 0];
              sum[k][0] += L;
              sum[k][1]++;
            }
          const refLum = {} as Record<Region, number>;
          REGIONS.forEach((r) => {
            const sv = sum[R_CODE[r]];
            refLum[r] = sv ? sv[0] / sv[1] : 128;
          });
          resolve({ w: c.width, h: c.height, data, cls, refLum });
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

/** Gera a ilustração recolorida (canvas) para a configuração do avatar. */
export function renderCharacter(a: AvatarConfig): Promise<HTMLCanvasElement> {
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
        const targets: (number[] | null)[] = [null];
        REGIONS.forEach((r) => {
          const col = regionColor(a, r);
          targets[R_CODE[r]] = isHex(col) ? hexToRgb(col) : null;
        });
        for (let i = 0; i < b.cls.length; i++) {
          const k = b.cls[i];
          const t = targets[k];
          if (!k || !t) continue;
          const r = REGIONS[k - 1];
          const L = lum(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
          // preserva luz e sombra: escala a cor-alvo pela luminância relativa do pixel
          const ratio = L / Math.max(1, b.refLum[r]);
          const lift = r === 'hair' || r === 'pants' ? 0.25 : 0;
          const f = Math.min(1.6, ratio * (1 - lift) + lift);
          d[i * 4] = Math.min(255, t[0] * f);
          d[i * 4 + 1] = Math.min(255, t[1] * f);
          d[i * 4 + 2] = Math.min(255, t[2] * f);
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
  const p = a?.preset;
  const key = a && p ? avatarKey(a) : '';
  const plain = !!a && !!p && REGIONS.every((r) => !isHex(regionColor(a, r)));
  const [url, setUrl] = useState<string | null>(() => (p ? (plain ? BASES[p].url : urlCache.get(key) ?? BASES[p].url) : null));
  useEffect(() => {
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
  }, [key]);
  return url;
}

export const isIllustrated = (a: AvatarConfig | undefined) => !!a?.preset;
