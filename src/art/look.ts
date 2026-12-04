/**
 * Personagens montados peça por peça, no mesmo estilo das ilustrações
 * (cabeça grande, olhos expressivos, sorriso largo, volume com luz e sombra).
 * Cada elemento é escolhido separadamente e a arte vira imagem para a cidade 3D.
 */

export interface Look {
  face: 'redondo' | 'oval' | 'quadrado';
  skin: string;
  eyes: 'grandes' | 'amendoados' | 'sorridentes';
  eyeColor: string;
  brows: 'finas' | 'grossas' | 'arqueadas';
  mouth: 'sorrisao' | 'sorriso' | 'tranquilo' | 'surpreso';
  cheeks: 'rosadas' | 'sardas' | 'nenhum';
  hair: 'blackpower' | 'cacheadocurto' | 'trancas' | 'rabo' | 'coque' | 'lisolongo' | 'lisocurto' | 'raspado' | 'moicano' | 'dreads' | 'ondulado' | 'careca';
  hairColor: string;
  top: 'camisa' | 'camiseta' | 'moletom' | 'jaqueta' | 'regata' | 'vestido' | 'polo';
  topColor: string;
  top2: string;
  bottom: 'calca' | 'jeans' | 'shorts' | 'saia' | 'legging';
  bottomColor: string;
  shoes: 'tenis' | 'bota' | 'sandalia' | 'sapato';
  shoesColor: string;
  glasses: 'nenhum' | 'redondo' | 'quadrado' | 'gatinho';
  glassesColor: string;
  hat: 'nenhum' | 'bone' | 'gorro' | 'tiara' | 'fone' | 'sombrero' | 'flor' | 'tiroles';
  hatColor: string;
  acc: 'nenhum' | 'mochila' | 'colar' | 'relogio' | 'brincos' | 'sarape' | 'bordado' | 'lederhosen' | 'dirndl';
  pose: 'relaxado' | 'joinha' | 'cruzados' | 'aceno';
}

type Opt<K extends keyof Look> = { key: K; label: string; options: { v: Look[K]; label: string }[] };

/** Elementos com formatos (o editor mostra um botão para cada). */
export const LOOK_PARTS: { group: string; items: Opt<keyof Look>[] }[] = [
  {
    group: '🙂 Rosto',
    items: [
      { key: 'face', label: 'Formato do rosto', options: [{ v: 'redondo', label: 'Redondo' }, { v: 'oval', label: 'Oval' }, { v: 'quadrado', label: 'Quadrado' }] },
      { key: 'eyes', label: 'Olhos', options: [{ v: 'grandes', label: 'Grandes' }, { v: 'amendoados', label: 'Amendoados' }, { v: 'sorridentes', label: 'Sorridentes' }] },
      { key: 'brows', label: 'Sobrancelhas', options: [{ v: 'finas', label: 'Finas' }, { v: 'grossas', label: 'Grossas' }, { v: 'arqueadas', label: 'Arqueadas' }] },
      { key: 'mouth', label: 'Boca', options: [{ v: 'sorrisao', label: 'Sorrisão' }, { v: 'sorriso', label: 'Sorriso' }, { v: 'tranquilo', label: 'Tranquilo' }, { v: 'surpreso', label: 'Surpreso' }] },
      { key: 'cheeks', label: 'Bochechas', options: [{ v: 'rosadas', label: 'Rosadas' }, { v: 'sardas', label: 'Sardas' }, { v: 'nenhum', label: 'Nada' }] },
    ] as Opt<keyof Look>[],
  },
  {
    group: '💇 Cabelo e cabeça',
    items: [
      {
        key: 'hair',
        label: 'Cabelo',
        options: [
          { v: 'blackpower', label: 'Black power' },
          { v: 'cacheadocurto', label: 'Cacheado curto' },
          { v: 'trancas', label: 'Tranças' },
          { v: 'dreads', label: 'Dreads' },
          { v: 'rabo', label: 'Rabo de cavalo' },
          { v: 'coque', label: 'Coque' },
          { v: 'lisolongo', label: 'Liso longo' },
          { v: 'lisocurto', label: 'Liso curto' },
          { v: 'ondulado', label: 'Ondulado' },
          { v: 'moicano', label: 'Moicano' },
          { v: 'raspado', label: 'Raspado' },
          { v: 'careca', label: 'Careca' },
        ],
      },
      { key: 'hat', label: 'Na cabeça', options: [{ v: 'nenhum', label: 'Nada' }, { v: 'bone', label: 'Boné' }, { v: 'gorro', label: 'Gorro' }, { v: 'tiara', label: 'Tiara' }, { v: 'fone', label: 'Fone' }, { v: 'sombrero', label: 'Sombrero' }, { v: 'flor', label: 'Flores' }, { v: 'tiroles', label: 'Chapéu tirolês' }] },
      { key: 'glasses', label: 'Óculos', options: [{ v: 'nenhum', label: 'Sem óculos' }, { v: 'redondo', label: 'Redondo' }, { v: 'quadrado', label: 'Quadrado' }, { v: 'gatinho', label: 'Gatinho' }] },
    ] as Opt<keyof Look>[],
  },
  {
    group: '👕 Roupa',
    items: [
      { key: 'top', label: 'Parte de cima', options: [{ v: 'camisa', label: 'Camisa' }, { v: 'camiseta', label: 'Camiseta' }, { v: 'polo', label: 'Polo' }, { v: 'moletom', label: 'Moletom' }, { v: 'jaqueta', label: 'Jaqueta' }, { v: 'regata', label: 'Regata' }, { v: 'vestido', label: 'Vestido' }] },
      { key: 'bottom', label: 'Parte de baixo', options: [{ v: 'calca', label: 'Calça' }, { v: 'jeans', label: 'Jeans' }, { v: 'legging', label: 'Legging' }, { v: 'shorts', label: 'Bermuda' }, { v: 'saia', label: 'Saia' }] },
      { key: 'shoes', label: 'Calçado', options: [{ v: 'tenis', label: 'Tênis' }, { v: 'sapato', label: 'Sapato' }, { v: 'bota', label: 'Bota' }, { v: 'sandalia', label: 'Sandália' }] },
      { key: 'acc', label: 'Acessório', options: [{ v: 'nenhum', label: 'Nada' }, { v: 'mochila', label: 'Mochila' }, { v: 'colar', label: 'Colar' }, { v: 'relogio', label: 'Relógio' }, { v: 'brincos', label: 'Brincos' }, { v: 'sarape', label: 'Sarape' }, { v: 'bordado', label: 'Bordado' }, { v: 'lederhosen', label: 'Suspensório (lederhosen)' }, { v: 'dirndl', label: 'Avental (dirndl)' }] },
      { key: 'pose', label: 'Pose', options: [{ v: 'relaxado', label: 'Relaxado' }, { v: 'joinha', label: 'Joinha' }, { v: 'cruzados', label: 'Braços cruzados' }, { v: 'aceno', label: 'Acenando' }] },
    ] as Opt<keyof Look>[],
  },
];

export const SKINS = ['#fbe0cc', '#f6d2b8', '#e9b48f', '#d49a6a', '#b97a4c', '#9a6440', '#7a4a2c', '#5f3a22'];
export const HAIR_COLORS = ['#120c08', '#2b1a10', '#4a2c18', '#7a4a24', '#a85a22', '#d9a441', '#ead08a', '#9b9b9b', '#e5e7eb', '#7c3aed', '#2563eb', '#db2777', '#16a34a'];
export const EYE_COLORS = ['#3b2314', '#6b4423', '#1f6f8b', '#3f7d3a', '#5b5b5b', '#111827'];
export const CLOTH_COLORS = ['#f8fafc', '#e0e7ff', '#93c5fd', '#2563eb', '#1e2a5a', '#0f172a', '#334155', '#9ca3af', '#16a34a', '#14b8a6', '#facc15', '#f97316', '#ef4444', '#ec4899', '#7c3aed', '#78350f', '#c2a878'];

/** Elementos com cor (o editor mostra uma paleta para cada). */
export const LOOK_COLORS: { key: keyof Look; label: string; colors: string[] }[] = [
  { key: 'skin', label: 'Tom de pele', colors: SKINS },
  { key: 'eyeColor', label: 'Cor dos olhos', colors: EYE_COLORS },
  { key: 'hairColor', label: 'Cor do cabelo', colors: HAIR_COLORS },
  { key: 'topColor', label: 'Cor da parte de cima', colors: CLOTH_COLORS },
  { key: 'top2', label: 'Cor dos detalhes', colors: CLOTH_COLORS },
  { key: 'bottomColor', label: 'Cor da parte de baixo', colors: CLOTH_COLORS },
  { key: 'shoesColor', label: 'Cor do calçado', colors: CLOTH_COLORS },
  { key: 'glassesColor', label: 'Cor dos óculos', colors: ['#111827', '#2563eb', '#ef4444', '#16a34a', '#facc15', '#ec4899', '#7c3aed', '#a16207'] },
  { key: 'hatColor', label: 'Cor do boné/gorro/fone', colors: CLOTH_COLORS },
];

export const DEFAULT_LOOK: Look = {
  face: 'redondo',
  skin: '#d49a6a',
  eyes: 'grandes',
  eyeColor: '#3b2314',
  brows: 'grossas',
  mouth: 'sorrisao',
  cheeks: 'rosadas',
  hair: 'blackpower',
  hairColor: '#2b1a10',
  top: 'camiseta',
  topColor: '#facc15',
  top2: '#1e2a5a',
  bottom: 'jeans',
  bottomColor: '#2563eb',
  shoes: 'tenis',
  shoesColor: '#f8fafc',
  glasses: 'nenhum',
  glassesColor: '#111827',
  hat: 'nenhum',
  hatColor: '#ef4444',
  acc: 'nenhum',
  pose: 'relaxado',
};

/** Personagens novos (diferentes das ilustrações), no mesmo estilo. */
export const LOOK_PRESETS: { id: string; label: string; look: Look }[] = [
  { id: 'n-maya', label: 'Maya', look: { ...DEFAULT_LOOK } },
  { id: 'n-theo', label: 'Theo', look: { ...DEFAULT_LOOK, skin: '#f6d2b8', hair: 'lisocurto', hairColor: '#a85a22', cheeks: 'sardas', eyes: 'amendoados', eyeColor: '#1f6f8b', top: 'moletom', topColor: '#16a34a', top2: '#f8fafc', bottom: 'calca', bottomColor: '#334155', shoes: 'tenis', shoesColor: '#ef4444', pose: 'joinha', mouth: 'sorriso' } },
  { id: 'n-lia', label: 'Lia', look: { ...DEFAULT_LOOK, skin: '#7a4a2c', face: 'oval', hair: 'trancas', hairColor: '#120c08', top: 'vestido', topColor: '#ec4899', top2: '#facc15', shoes: 'sandalia', shoesColor: '#facc15', acc: 'brincos', pose: 'aceno', glasses: 'gatinho', glassesColor: '#7c3aed' } },
  { id: 'n-davi', label: 'Davi', look: { ...DEFAULT_LOOK, skin: '#9a6440', hair: 'dreads', hairColor: '#2b1a10', top: 'jaqueta', topColor: '#1e2a5a', top2: '#f97316', bottom: 'jeans', bottomColor: '#334155', shoes: 'bota', shoesColor: '#78350f', hat: 'fone', hatColor: '#0f172a', pose: 'cruzados', mouth: 'sorriso' } },
  { id: 'n-yuki', label: 'Yuki', look: { ...DEFAULT_LOOK, skin: '#fbe0cc', face: 'oval', eyes: 'sorridentes', hair: 'coque', hairColor: '#120c08', top: 'polo', topColor: '#14b8a6', top2: '#f8fafc', bottom: 'saia', bottomColor: '#1e2a5a', shoes: 'sapato', shoesColor: '#0f172a', acc: 'relogio', pose: 'joinha' } },
  { id: 'n-rafa', label: 'Rafa', look: { ...DEFAULT_LOOK, skin: '#e9b48f', face: 'quadrado', hair: 'moicano', hairColor: '#7c3aed', top: 'regata', topColor: '#f97316', bottom: 'shorts', bottomColor: '#0f172a', shoes: 'tenis', shoesColor: '#2563eb', hat: 'nenhum', acc: 'colar', mouth: 'sorrisao' } },
  { id: 'n-bia', label: 'Bia', look: { ...DEFAULT_LOOK, skin: '#b97a4c', hair: 'rabo', hairColor: '#4a2c18', top: 'camisa', topColor: '#e0e7ff', top2: '#1e2a5a', bottom: 'legging', bottomColor: '#7c3aed', shoes: 'tenis', shoesColor: '#f8fafc', glasses: 'redondo', glassesColor: '#ef4444', acc: 'mochila', pose: 'relaxado' } },
  { id: 'n-leo', label: 'Leo', look: { ...DEFAULT_LOOK, skin: '#5f3a22', hair: 'raspado', hairColor: '#120c08', top: 'camiseta', topColor: '#ef4444', bottom: 'shorts', bottomColor: '#c2a878', shoes: 'tenis', shoesColor: '#0f172a', hat: 'bone', hatColor: '#2563eb', pose: 'aceno', mouth: 'sorrisao' } },
  { id: 'n-nina', label: 'Nina', look: { ...DEFAULT_LOOK, skin: '#f6d2b8', face: 'oval', hair: 'lisolongo', hairColor: '#ead08a', eyeColor: '#3f7d3a', top: 'moletom', topColor: '#ec4899', top2: '#f8fafc', bottom: 'jeans', bottomColor: '#93c5fd', shoes: 'bota', shoesColor: '#78350f', hat: 'tiara', hatColor: '#facc15', pose: 'cruzados' } },
  { id: 'n-caio', label: 'Caio', look: { ...DEFAULT_LOOK, skin: '#d49a6a', hair: 'ondulado', hairColor: '#4a2c18', top: 'jaqueta', topColor: '#78350f', top2: '#f8fafc', bottom: 'calca', bottomColor: '#0f172a', shoes: 'sapato', shoesColor: '#78350f', glasses: 'quadrado', glassesColor: '#111827', pose: 'relaxado', mouth: 'sorriso' } },
  { id: 'n-ze', label: 'Seu Zé', look: { ...DEFAULT_LOOK, skin: '#9a6440', face: 'quadrado', hair: 'careca', hairColor: '#9b9b9b', brows: 'grossas', top: 'polo', topColor: '#facc15', top2: '#0f172a', bottom: 'calca', bottomColor: '#c2a878', shoes: 'sapato', shoesColor: '#0f172a', glasses: 'redondo', glassesColor: '#a16207', hat: 'gorro', hatColor: '#16a34a', pose: 'joinha', mouth: 'sorrisao' } },
  { id: 'n-ivy', label: 'Ivy', look: { ...DEFAULT_LOOK, skin: '#e9b48f', hair: 'cacheadocurto', hairColor: '#db2777', top: 'camiseta', topColor: '#0f172a', top2: '#facc15', bottom: 'saia', bottomColor: '#ec4899', shoes: 'tenis', shoesColor: '#facc15', acc: 'colar', pose: 'aceno', eyes: 'sorridentes' } },
];

// ---------------- sorteio (NPCs variados) ----------------

function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Visual aleatório (mas fixo para cada semente) para moradores e atendentes. */
export function randomLook(seed: number): Look {
  const r = rng(seed + 7);
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
  const opt = <K extends keyof Look>(k: K): Look[K] => {
    for (const g of LOOK_PARTS) for (const it of g.items) if (it.key === k) return pick(it.options).v as Look[K];
    return DEFAULT_LOOK[k];
  };
  const natural = ['#120c08', '#2b1a10', '#4a2c18', '#7a4a24', '#a85a22', '#d9a441', '#ead08a', '#9b9b9b'];
  return {
    face: opt('face'),
    skin: pick(SKINS),
    eyes: opt('eyes'),
    eyeColor: pick(EYE_COLORS),
    brows: opt('brows'),
    mouth: pick(['sorrisao', 'sorriso', 'sorriso', 'tranquilo'] as const),
    cheeks: opt('cheeks'),
    hair: opt('hair'),
    hairColor: r() < 0.85 ? pick(natural) : pick(HAIR_COLORS),
    top: opt('top'),
    topColor: pick(CLOTH_COLORS),
    top2: pick(CLOTH_COLORS),
    bottom: opt('bottom'),
    bottomColor: pick(['#1e2a5a', '#0f172a', '#334155', '#2563eb', '#93c5fd', '#c2a878', '#78350f', '#9ca3af', '#16a34a', '#7c3aed']),
    shoes: opt('shoes'),
    shoesColor: pick(CLOTH_COLORS),
    glasses: r() < 0.3 ? pick(['redondo', 'quadrado', 'gatinho'] as const) : 'nenhum',
    glassesColor: pick(['#111827', '#2563eb', '#ef4444', '#a16207', '#7c3aed']),
    hat: r() < 0.25 ? pick(['bone', 'gorro', 'tiara', 'fone'] as const) : 'nenhum',
    hatColor: pick(CLOTH_COLORS),
    acc: r() < 0.4 ? pick(['mochila', 'colar', 'relogio', 'brincos'] as const) : 'nenhum',
    pose: opt('pose'),
  };
}

/** Moradores com cara de mexicanos: pele morena, cabelo escuro e roupas típicas bem coloridas. */
export function mexicanLook(seed: number): Look {
  const base = randomLook(seed);
  const r = rng(seed + 101);
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
  const vivid = ['#dc2626', '#ec4899', '#f97316', '#facc15', '#16a34a', '#2563eb', '#7c3aed', '#14b8a6', '#f8fafc'];
  const woman = r() < 0.5;
  const look: Look = {
    ...base,
    skin: pick(['#d49a6a', '#b97a4c', '#9a6440', '#c58a5a', '#a86d45', '#7a4a2c']),
    hairColor: pick(['#120c08', '#120c08', '#2b1a10', '#2b1a10', '#4a2c18']),
    eyeColor: pick(['#3b2314', '#6b4423', '#111827']),
    glasses: r() < 0.12 ? 'redondo' : 'nenhum',
    pose: pick(['relaxado', 'aceno', 'joinha', 'relaxado'] as const),
  };
  if (woman) {
    look.hair = pick(['trancas', 'trancas', 'lisolongo', 'coque', 'rabo'] as const);
    look.face = pick(['oval', 'redondo'] as const);
    look.top = r() < 0.7 ? 'vestido' : 'camisa';
    look.topColor = look.top === 'vestido' ? pick(['#f8fafc', '#dc2626', '#ec4899', '#7c3aed', '#facc15', '#14b8a6']) : '#f8fafc';
    look.top2 = pick(vivid);
    look.bottom = 'saia';
    look.bottomColor = pick(['#dc2626', '#16a34a', '#2563eb', '#ec4899', '#7c3aed']);
    look.shoes = pick(['sandalia', 'sapato'] as const);
    look.shoesColor = pick(['#78350f', '#dc2626', '#0f172a']);
    look.hat = r() < 0.65 ? 'flor' : 'nenhum';
    look.hatColor = pick(['#facc15', '#f97316', '#ec4899', '#7c3aed']);
    look.acc = r() < 0.75 ? 'bordado' : 'brincos';
  } else {
    look.hair = pick(['lisocurto', 'ondulado', 'cacheadocurto', 'raspado'] as const);
    look.face = pick(['quadrado', 'redondo', 'oval'] as const);
    look.top = pick(['camisa', 'camisa', 'camiseta', 'polo'] as const);
    look.topColor = pick(['#f8fafc', '#f8fafc', '#dc2626', '#2563eb', '#16a34a', '#facc15']);
    look.top2 = pick(vivid);
    look.bottom = pick(['calca', 'jeans'] as const);
    look.bottomColor = pick(['#0f172a', '#334155', '#c2a878', '#78350f', '#1e2a5a']);
    look.shoes = pick(['bota', 'sapato'] as const);
    look.shoesColor = pick(['#78350f', '#0f172a', '#a16207']);
    look.hat = r() < 0.6 ? 'sombrero' : 'nenhum';
    look.hatColor = pick(['#e8c27a', '#d9a441', '#0f172a', '#f5e6c4', '#7c2d12']);
    look.acc = r() < 0.55 ? 'sarape' : 'nenhum';
  }
  return look;
}

/** Moradores com aparência do Leste Asiático (Tóquio e Xangai): pele clara a morena clara, olhos amendoados, cabelo preto liso, roupas urbanas. */
export function eastAsianLook(seed: number): Look {
  const base = randomLook(seed);
  const r = rng(seed + 211);
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
  const woman = r() < 0.5;
  const look: Look = {
    ...base,
    skin: pick(['#fbe3cf', '#f6dcc2', '#f2d2b0', '#ecc8a4', '#e4bb92', '#f8e1c8']),
    eyes: r() < 0.75 ? 'amendoados' : 'sorridentes',
    eyeColor: pick(['#1a120c', '#2b1a10', '#111827']),
    brows: pick(['finas', 'finas', 'grossas'] as const),
    hairColor: pick(['#0d0907', '#0d0907', '#120c08', '#1f140c', '#3b2416']),
    cheeks: r() < 0.35 ? 'rosadas' : 'nenhum',
    glasses: r() < 0.28 ? pick(['redondo', 'quadrado'] as const) : 'nenhum',
    glassesColor: pick(['#111827', '#78350f', '#94a3b8']),
    pose: pick(['relaxado', 'aceno', 'joinha', 'relaxado'] as const),
  };
  if (woman) {
    look.hair = pick(['lisolongo', 'lisolongo', 'coque', 'rabo', 'lisocurto'] as const);
    look.face = pick(['oval', 'redondo'] as const);
    look.top = pick(['camisa', 'jaqueta', 'moletom', 'vestido', 'camiseta'] as const);
    look.topColor = pick(['#f8fafc', '#e2e8f0', '#fbcfe8', '#1e293b', '#c7d2fe', '#fde68a', '#a7f3d0']);
    look.top2 = pick(['#f8fafc', '#1e293b', '#f472b6', '#38bdf8']);
    look.bottom = pick(['saia', 'calca', 'legging', 'jeans'] as const);
    look.bottomColor = pick(['#1e293b', '#334155', '#e2e8f0', '#78716c', '#1e2a5a']);
    look.shoes = pick(['tenis', 'sapato'] as const);
    look.shoesColor = pick(['#f8fafc', '#0f172a', '#e2e8f0']);
    look.hat = r() < 0.15 ? 'tiara' : 'nenhum';
    look.acc = pick(['mochila', 'relogio', 'nenhum', 'brincos'] as const);
  } else {
    look.hair = pick(['lisocurto', 'lisocurto', 'raspado', 'ondulado'] as const);
    look.face = pick(['oval', 'quadrado', 'redondo'] as const);
    look.top = pick(['camisa', 'jaqueta', 'polo', 'moletom', 'camiseta'] as const);
    look.topColor = pick(['#f8fafc', '#1e293b', '#334155', '#e2e8f0', '#93c5fd', '#0f172a']);
    look.top2 = pick(['#f8fafc', '#1e293b', '#ef4444', '#38bdf8']);
    look.bottom = pick(['calca', 'jeans', 'calca'] as const);
    look.bottomColor = pick(['#0f172a', '#1e293b', '#334155', '#78716c']);
    look.shoes = pick(['sapato', 'tenis'] as const);
    look.shoesColor = pick(['#0f172a', '#f8fafc', '#334155']);
    look.hat = r() < 0.12 ? 'bone' : r() < 0.1 ? 'fone' : 'nenhum';
    look.acc = pick(['mochila', 'relogio', 'nenhum', 'nenhum'] as const);
  }
  return look;
}

/**
 * Moradores de Frankfurt em estilo alemão: parte em traje típico (lederhosen com suspensório, meias até o joelho
 * e chapéu tirolês com pena; dirndl com blusa branca, corpete e avental), parte com a roupa social do centro financeiro.
 */
export function germanLook(seed: number): Look {
  const base = randomLook(seed);
  const r = rng(seed + 307);
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length];
  const woman = r() < 0.5;
  const tracht = r() < 0.65;
  const look: Look = {
    ...base,
    skin: pick(['#fbe3d3', '#f6d2b8', '#f3cfb3', '#eec1a0', '#f8dcc8', '#e9b48f']),
    hairColor: pick(['#e8d27c', '#d9b65a', '#c8a050', '#7a4a24', '#5a3a1e', '#b5651d', '#3b2314', '#e8d9a8']),
    eyeColor: pick(['#2563eb', '#3b82f6', '#4b7f52', '#6b4423', '#64748b']),
    cheeks: r() < 0.5 ? 'rosadas' : 'nenhum',
    glasses: r() < 0.22 ? pick(['redondo', 'quadrado'] as const) : 'nenhum',
    glassesColor: pick(['#111827', '#78350f', '#94a3b8']),
    pose: pick(['relaxado', 'aceno', 'joinha', 'relaxado'] as const),
  };
  if (woman) {
    look.face = pick(['oval', 'redondo'] as const);
    if (tracht) {
      look.hair = pick(['trancas', 'coque', 'trancas', 'rabo'] as const);
      look.top = 'vestido';
      look.topColor = pick(['#166534', '#1e3a8a', '#7f1d1d', '#be185d', '#0f766e', '#6b21a8']);
      look.top2 = pick(['#fbcfe8', '#bfdbfe', '#fef3c7', '#f8fafc', '#fecaca', '#ddd6fe']);
      look.acc = 'dirndl';
      look.shoes = 'sapato';
      look.shoesColor = pick(['#0f172a', '#3b2314']);
      look.hat = r() < 0.35 ? 'flor' : 'nenhum';
      look.hatColor = pick(['#f8fafc', '#fde68a', '#f9a8d4']);
    } else {
      look.hair = pick(['lisolongo', 'coque', 'rabo', 'lisocurto', 'ondulado'] as const);
      look.top = pick(['jaqueta', 'camisa', 'jaqueta'] as const);
      look.topColor = pick(['#1e293b', '#334155', '#0f172a', '#e2e8f0', '#78716c']);
      look.top2 = pick(['#f8fafc', '#e2e8f0', '#bfdbfe']);
      look.bottom = pick(['calca', 'saia', 'calca'] as const);
      look.bottomColor = pick(['#1e293b', '#0f172a', '#334155', '#78716c']);
      look.shoes = 'sapato';
      look.shoesColor = pick(['#0f172a', '#78350f']);
      look.hat = 'nenhum';
      look.acc = pick(['relogio', 'nenhum', 'brincos'] as const);
    }
  } else {
    look.face = pick(['quadrado', 'oval', 'redondo'] as const);
    look.hair = pick(['lisocurto', 'ondulado', 'raspado', 'lisocurto', 'careca'] as const);
    if (tracht) {
      look.top = 'camisa';
      look.topColor = pick(['#f8fafc', '#f8fafc', '#dbeafe', '#fee2e2', '#dcfce7']);
      look.top2 = '#f8fafc';
      look.bottom = 'shorts';
      look.bottomColor = pick(['#6b4423', '#5a3a1e', '#7c4a21', '#4a3020']);
      look.acc = 'lederhosen';
      look.shoes = 'bota';
      look.shoesColor = pick(['#3b2314', '#5a3a1e']);
      look.hat = r() < 0.7 ? 'tiroles' : 'nenhum';
      look.hatColor = pick(['#166534', '#14532d', '#3f6212', '#57534e']);
    } else {
      look.top = pick(['jaqueta', 'jaqueta', 'camisa'] as const);
      look.topColor = pick(['#1e293b', '#0f172a', '#334155', '#1e3a8a']);
      look.top2 = pick(['#f8fafc', '#dbeafe']);
      look.bottom = 'calca';
      look.bottomColor = pick(['#1e293b', '#0f172a', '#334155']);
      look.shoes = 'sapato';
      look.shoesColor = pick(['#0f172a', '#78350f']);
      look.hat = 'nenhum';
      look.acc = pick(['relogio', 'nenhum', 'mochila'] as const);
    }
  }
  return look;
}

// ---------------- desenho ----------------

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
function mix(hex: string, amt: number) {
  // amt > 0 clareia, < 0 escurece
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt >= 0) {
    r += (255 - r) * amt;
    g += (255 - g) * amt;
    b += (255 - b) * amt;
  } else {
    r *= 1 + amt;
    g *= 1 + amt;
    b *= 1 + amt;
  }
  return `#${((clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).padStart(6, '0')}`;
}

/** Gera o SVG do personagem (300 × 900). */
export function lookSvg(L: Look): string {
  const defs: string[] = [];
  let gid = 0;
  // gradiente com luz vinda da esquerda (como nas ilustrações)
  const g = (c: string, kind: 'h' | 'v' | 'r' = 'h', light = 0.28, dark = -0.3) => {
    const id = `g${gid++}`;
    if (kind === 'r') defs.push(`<radialGradient id="${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${mix(c, light)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, dark)}"/></radialGradient>`);
    else defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${kind === 'h' ? 1 : 0}" y2="${kind === 'v' ? 1 : 0}"><stop offset="0" stop-color="${mix(c, light)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, dark)}"/></linearGradient>`);
    return `url(#${id})`;
  };
  const S = L.skin;
  const skinF = g(S, 'h', 0.18, -0.22);
  const skinR = g(S, 'r', 0.2, -0.25);
  const H = L.hairColor;
  const back: string[] = []; // cabelo atrás da cabeça
  const packs: string[] = []; // mochila (atrás do corpo)
  const body: string[] = [];
  const front: string[] = [];

  // ---------- cabelo de trás ----------
  const curls = (cx: number, cy: number, rx: number, ry: number, n: number, r0: number, from = 0, to = Math.PI * 2, jitter = 1) => {
    const parts: string[] = [];
    const rg = rng(Math.round(cx * 13 + cy * 7 + n));
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n + (rg() - 0.5) * 0.12;
      const rr = r0 * (0.8 + rg() * 0.45);
      const x = cx + Math.cos(a) * rx * (0.92 + rg() * 0.12 * jitter);
      const y = cy + Math.sin(a) * ry * (0.92 + rg() * 0.12 * jitter);
      parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${g(H, 'r', 0.35, -0.4)}"/>`);
    }
    return parts.join('');
  };
  if (L.hair === 'blackpower') {
    back.push(`<ellipse cx="150" cy="160" rx="116" ry="116" fill="${mix(H, -0.25)}"/>`);
    back.push(curls(150, 160, 108, 106, 34, 25));
    back.push(curls(150, 165, 92, 90, 22, 22));
  } else if (L.hair === 'lisolongo') {
    back.push(`<path d="M64 170 C60 90 105 62 150 62 C195 62 240 90 236 170 L246 430 C220 452 80 452 54 430 Z" fill="${g(H, 'h')}"/>`);
  } else if (L.hair === 'ondulado') {
    back.push(`<path d="M62 170 C58 90 105 62 150 62 C195 62 242 90 238 170 C250 220 236 262 222 300 C200 312 100 312 78 300 C64 262 50 220 62 170 Z" fill="${g(H, 'h')}"/>`);
  } else if (L.hair === 'trancas') {
    for (const side of [-1, 1]) {
      const x0 = 150 + side * 78;
      for (let i = 0; i < 9; i++) back.push(`<ellipse cx="${x0 + side * (i % 2 ? 4 : -2)}" cy="${235 + i * 27}" rx="19" ry="17" fill="${g(H, 'r', 0.3, -0.4)}"/>`);
      back.push(`<circle cx="${x0}" cy="${235 + 9 * 27 - 4}" r="8" fill="${L.top2}"/>`);
    }
  } else if (L.hair === 'dreads') {
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * (0.05 + (0.9 * i) / 11);
      const x = 150 - Math.cos(a) * 92;
      back.push(`<path d="M${x.toFixed(0)} 150 Q${(x + (i % 2 ? 8 : -8)).toFixed(0)} 260 ${(x + (x < 150 ? -6 : 6)).toFixed(0)} ${330 + (i % 3) * 18}" stroke="${g(H, 'h')}" stroke-width="17" stroke-linecap="round" fill="none"/>`);
    }
  } else if (L.hair === 'rabo') {
    back.push(`<path d="M200 110 C270 120 276 220 250 330 C244 350 226 352 228 330 C238 250 236 170 196 140 Z" fill="${g(H, 'h')}"/>`);
  } else if (L.hair === 'coque') {
    back.push(`<circle cx="150" cy="62" r="40" fill="${g(H, 'r', 0.3, -0.35)}"/>`);
  }
  if (L.acc === 'mochila') packs.push(`<rect x="68" y="300" width="164" height="190" rx="40" fill="${g(L.top2, 'h')}"/>`);
  if (L.hat === 'fone') back.push(`<path d="M66 175 C64 70 236 70 234 175" stroke="${L.hatColor}" stroke-width="12" fill="none" stroke-linecap="round"/>`);

  // ---------- pernas e calçados ----------
  const legTop = 515;
  const legBot = 832;
  const legs = (color: string, to = legBot, slim = 0) => {
    const f = g(color, 'h');
    return `<path d="M${96 + slim} ${legTop} L${150} ${legTop} L${146} ${to} L${104 + slim} ${to} Z" fill="${f}"/><path d="M150 ${legTop} L${204 - slim} ${legTop} L${196 - slim} ${to} L154 ${to} Z" fill="${f}"/>`;
  };
  const skinLegs = (from: number) => `<path d="M108 ${from} L144 ${from} L142 ${legBot} L110 ${legBot} Z" fill="${skinF}"/><path d="M156 ${from} L192 ${from} L190 ${legBot} L158 ${legBot} Z" fill="${skinF}"/>`;
  const dress = L.top === 'vestido';
  if (dress || L.bottom === 'saia') body.push(skinLegs(600));
  else if (L.bottom === 'shorts') {
    body.push(skinLegs(620));
    if (L.acc === 'lederhosen') body.push(`<path d="M108 730 L144 730 L142 ${legBot} L110 ${legBot} Z M156 730 L192 730 L190 ${legBot} L158 ${legBot} Z" fill="#e7e5e4"/><path d="M108 738 L144 738 M156 738 L192 738" stroke="#166534" stroke-width="5"/>`);
    body.push(legs(L.bottomColor, 650));
  } else {
    body.push(legs(L.bottomColor, legBot, L.bottom === 'legging' ? 8 : 0));
    if (L.bottom === 'jeans') body.push(`<path d="M138 ${legTop + 20} L134 ${legBot - 10} M162 ${legTop + 20} L166 ${legBot - 10}" stroke="${mix(L.bottomColor, 0.35)}" stroke-width="2" stroke-dasharray="6 5"/>`);
    else body.push(`<path d="M124 ${legTop + 30} L124 ${legBot - 10} M176 ${legTop + 30} L176 ${legBot - 10}" stroke="${mix(L.bottomColor, -0.25)}" stroke-width="2" opacity="0.6"/>`);
  }
  const shoe = (x: number, dir: number) => {
    const c = L.shoesColor;
    if (L.shoes === 'sandalia')
      return `<ellipse cx="${x}" cy="862" rx="34" ry="14" fill="${skinF}"/><rect x="${x - 32}" y="868" width="64" height="9" rx="4" fill="${mix(c, -0.3)}"/><path d="M${x - 22} 858 L${x + 22} 858" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
    if (L.shoes === 'bota')
      return `<path d="M${x - 24} 780 L${x + 22} 780 L${x + 24} 846 C${x + 24 + dir * 16} 850 ${x + dir * 40} 858 ${x + dir * 38} 872 L${x - 30} 874 Z" fill="${g(c, 'h')}"/><rect x="${x - 32}" y="868" width="${70}" height="10" rx="4" fill="${mix(c, -0.45)}"/>`;
    const sole = L.shoes === 'tenis' ? '#f8fafc' : mix(c, -0.5);
    return `<path d="M${x - 26} 826 C${x - 30} 846 ${x - 34} 860 ${x - 32} 868 L${x + 36} 868 C${x + 38} 850 ${x + 22} 840 ${x + 18} 826 Z" fill="${g(c, 'h', 0.3, -0.25)}"/><rect x="${x - 34}" y="862" width="72" height="14" rx="6" fill="${sole}"/>${L.shoes === 'tenis' ? `<path d="M${x - 14} 838 L${x + 8} 838 M${x - 16} 846 L${x + 10} 846" stroke="${mix(c, -0.4)}" stroke-width="3" stroke-linecap="round"/>` : ''}`;
  };
  body.push(shoe(122, -1), shoe(178, 1));
  if (L.bottom === 'saia' && !dress) body.push(`<path d="M96 ${legTop - 5} L204 ${legTop - 5} L232 640 L68 640 Z" fill="${g(L.bottomColor, 'h')}"/>`);

  // ---------- tronco ----------
  const T = L.topColor;
  const torsoBottom = dress ? 650 : 528;
  const torso = dress
    ? `<path d="M82 292 C96 280 120 276 150 276 C180 276 204 280 218 292 L214 470 L246 ${torsoBottom} L54 ${torsoBottom} L86 470 Z" fill="${g(T, 'h')}"/>`
    : `<path d="M80 292 C96 280 120 276 150 276 C180 276 204 280 220 292 L214 ${torsoBottom} L86 ${torsoBottom} Z" fill="${g(T, 'h')}"/>`;
  body.push(`<path d="M132 238 L168 238 L170 290 L130 290 Z" fill="${mix(S, -0.18)}"/>`); // pescoço
  if (L.top === 'regata') {
    body.push(`<path d="M86 300 C96 284 118 280 150 282 C182 280 204 284 214 300 L210 ${torsoBottom} L90 ${torsoBottom} Z" fill="${skinF}"/>`);
    body.push(`<path d="M104 292 L116 290 C124 330 176 330 184 290 L196 292 L206 ${torsoBottom} L94 ${torsoBottom} Z" fill="${g(T, 'h')}"/>`);
  } else body.push(torso);
  if (!dress && L.bottom !== 'saia') body.push(`<rect x="88" y="${legTop - 6}" width="124" height="22" rx="6" fill="${mix(L.bottomColor, -0.35)}"/><rect x="138" y="${legTop - 4}" width="24" height="18" rx="3" fill="none" stroke="#cbd5e1" stroke-width="4"/>`);
  if (L.bottom === 'saia' && !dress) body.push(`<rect x="90" y="${legTop - 10}" width="120" height="16" rx="6" fill="${mix(L.bottomColor, -0.25)}"/>`);
  // detalhes da roupa
  if (L.top === 'camisa' || L.top === 'polo') {
    body.push(`<path d="M126 278 L150 304 L136 318 L114 286 Z M174 278 L150 304 L164 318 L186 286 Z" fill="${mix(T, 0.35)}" stroke="${mix(T, -0.2)}" stroke-width="2"/>`);
    const n = L.top === 'camisa' ? 6 : 2;
    for (let i = 0; i < n; i++) body.push(`<circle cx="150" cy="${322 + i * 32}" r="4" fill="${mix(T, -0.3)}"/>`);
    if (L.top === 'camisa') body.push(`<path d="M168 340 L196 340 L196 370 L168 370 Z" fill="none" stroke="${mix(T, -0.18)}" stroke-width="2"/>`);
  } else if (L.top === 'camiseta' || L.top === 'vestido') {
    body.push(`<path d="M128 280 C134 300 166 300 172 280" fill="${skinF}" stroke="${mix(T, -0.25)}" stroke-width="5"/>`);
    if (L.top === 'camiseta') body.push(`<circle cx="150" cy="380" r="28" fill="${L.top2}" opacity="0.92"/><text x="150" y="392" font-size="34" text-anchor="middle" font-family="Arial" font-weight="bold" fill="${mix(L.top2, 0.6)}">$</text>`);
    else body.push(`<rect x="86" y="${legTop - 30}" width="128" height="16" rx="6" fill="${L.top2}"/>`);
  } else if (L.top === 'moletom') {
    body.push(`<path d="M104 282 C110 252 190 252 196 282 C184 300 116 300 104 282 Z" fill="${mix(T, -0.22)}"/>`);
    body.push(`<path d="M140 296 L138 350 M160 296 L162 350" stroke="${L.top2}" stroke-width="4" stroke-linecap="round"/>`);
    body.push(`<path d="M110 430 L190 430 L200 500 L100 500 Z" fill="${mix(T, -0.12)}"/>`);
  } else if (L.top === 'jaqueta') {
    body.push(`<path d="M132 282 L168 282 L164 ${torsoBottom} L136 ${torsoBottom} Z" fill="${g(L.top2, 'h')}"/>`);
    body.push(`<path d="M132 282 L112 330 L132 360 Z M168 282 L188 330 L168 360 Z" fill="${mix(T, -0.2)}"/>`);
    body.push(`<path d="M136 284 L136 ${torsoBottom} M164 284 L164 ${torsoBottom}" stroke="${mix(T, -0.35)}" stroke-width="3"/>`);
  }
  if (L.acc === 'colar') body.push(`<path d="M126 284 C134 320 166 320 174 284" stroke="#facc15" stroke-width="4" fill="none"/><circle cx="150" cy="318" r="8" fill="#facc15"/>`);
  if (L.acc === 'sarape') {
    const st = ['#dc2626', '#facc15', '#16a34a', '#2563eb', '#ec4899', '#f97316'];
    st.forEach((c, i) => body.push(`<path d="M${82 + i * 9} 286 L${190 + i * 9} ${torsoBottom - 4}" stroke="${c}" stroke-width="10"/>`));
    body.push(`<path d="M190 ${torsoBottom - 2} l0 22 M200 ${torsoBottom - 2} l0 22 M210 ${torsoBottom - 2} l0 22 M220 ${torsoBottom - 2} l0 22 M230 ${torsoBottom - 2} l0 22" stroke="#facc15" stroke-width="3"/>`);
  }
  if (L.acc === 'bordado') {
    const fl = (x: number, y: number, c: string) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="7" ry="12" cy="-10" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#facc15"/></g>`;
    body.push(`<path d="M110 300 C130 330 170 330 190 300" stroke="#f8fafc" stroke-width="16" fill="none" opacity=".9"/>`);
    body.push(fl(118, 330, '#dc2626'), fl(150, 346, '#2563eb'), fl(182, 330, '#ec4899'));
    if (dress) body.push(`<path d="M60 ${torsoBottom - 22} L240 ${torsoBottom - 22}" stroke="#f8fafc" stroke-width="12"/>`, fl(90, torsoBottom - 22, '#16a34a'), fl(150, torsoBottom - 22, '#dc2626'), fl(210, torsoBottom - 22, '#7c3aed'));
  }
  if (L.acc === 'lederhosen') {
    // suspensório de couro com a barra no peito (com edelweiss) e bordado na bermuda
    const lc = L.bottomColor;
    body.push(`<path d="M108 288 L118 ${legTop} M192 288 L182 ${legTop}" stroke="${mix(lc, -0.1)}" stroke-width="16" stroke-linecap="round"/>`);
    body.push(`<rect x="104" y="372" width="92" height="24" rx="6" fill="${mix(lc, -0.05)}" stroke="${mix(lc, -0.35)}" stroke-width="3"/>`);
    body.push(`<g transform="translate(150 384)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="3.5" ry="8" cy="-6" fill="#f8fafc" transform="rotate(${a})"/>`).join('')}<circle r="3.5" fill="#facc15"/></g>`);
    body.push(`<path d="M112 560 C124 580 138 580 146 560 M154 560 C162 580 176 580 188 560" stroke="#86efac" stroke-width="3" fill="none"/>`);
  }
  if (L.acc === 'dirndl') {
    // blusa branca de manga bufante, corpete com cordão, avental colorido com laço
    body.push(`<path d="M100 290 C118 340 182 340 200 290 L200 300 C182 330 118 330 100 300 Z" fill="#f8fafc"/><path d="M104 288 C120 322 180 322 196 288" fill="#f8fafc"/>`);
    body.push(`<path d="M132 340 L168 360 M168 340 L132 360 M132 370 L168 390 M168 370 L132 390 M132 400 L168 420 M168 400 L132 420" stroke="#facc15" stroke-width="3"/>`);
    body.push(`<path d="M104 ${legTop - 40} L196 ${legTop - 40} L214 ${torsoBottom - 6} L86 ${torsoBottom - 6} Z" fill="${g(L.top2, 'h')}" opacity="0.96"/>`);
    body.push(`<rect x="96" y="${legTop - 48}" width="108" height="12" rx="5" fill="${mix(L.top2, -0.15)}"/><path d="M186 ${legTop - 42} l16 -14 l2 22 Z M186 ${legTop - 42} l18 10 l-14 14 Z" fill="${mix(L.top2, -0.2)}"/>`);
  }
  if (L.acc === 'mochila') body.push(`<path d="M100 290 L108 470 M200 290 L192 470" stroke="${mix(L.top2, -0.25)}" stroke-width="12" stroke-linecap="round"/>`);

  // ---------- braços ----------
  const long = L.top === 'camisa' || L.top === 'moletom' || L.top === 'jaqueta';
  const sleeveCol = L.top === 'regata' ? S : T;
  const arm = (pts: [number, number][], hand: string) => {
    const d = `M${pts[0][0]} ${pts[0][1]} Q${pts[1][0]} ${pts[1][1]} ${pts[2][0]} ${pts[2][1]}`;
    const upper = `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]}`;
    let s = `<path d="${d}" stroke="${long ? g(sleeveCol, 'h') : skinF}" stroke-width="34" stroke-linecap="round" fill="none"/>`;
    if (!long) s += `<path d="${upper}" stroke="${g(sleeveCol, 'h')}" stroke-width="38" stroke-linecap="round" fill="none" ${L.top === 'regata' ? 'opacity="0"' : ''}/>`;
    if (long) s += `<path d="${d}" stroke="${mix(sleeveCol, 0.2)}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.35" transform="translate(-6 0)"/>`;
    return s + hand;
  };
  const fist = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="17" fill="${skinR}"/>`;
  const thumbUp = (x: number, y: number) => `<rect x="${x - 17}" y="${y - 12}" width="34" height="30" rx="12" fill="${skinR}"/><rect x="${x - 7}" y="${y - 40}" width="14" height="32" rx="7" fill="${skinR}"/>`;
  const palm = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="22" fill="${skinR}"/>${[-12, -4, 4, 12].map((dx) => `<rect x="${x + dx - 4}" y="${y - 40}" width="8" height="24" rx="4" fill="${skinR}"/>`).join('')}<rect x="${x + 14}" y="${y - 12}" width="20" height="9" rx="4" fill="${skinR}" transform="rotate(-25 ${x + 14} ${y})"/>`;
  const watch = (x: number, y: number) => (L.acc === 'relogio' ? `<rect x="${x - 15}" y="${y - 6}" width="30" height="12" rx="4" fill="#0f172a"/><rect x="${x - 7}" y="${y - 8}" width="14" height="16" rx="3" fill="#facc15"/>` : '');
  const arms: string[] = [];
  if (L.pose === 'cruzados') {
    arms.push(arm([[88, 304], [70, 400], [86, 420]], ''));
    arms.push(arm([[212, 304], [230, 400], [214, 420]], ''));
    arms.push(`<path d="M86 420 L214 392" stroke="${long ? g(sleeveCol, 'v') : skinF}" stroke-width="34" stroke-linecap="round"/>`);
    arms.push(`<path d="M214 420 L86 396" stroke="${long ? g(mix(sleeveCol, -0.08), 'v') : skinF}" stroke-width="34" stroke-linecap="round"/>`);
    arms.push(fist(214, 392), fist(86, 396), watch(196, 392));
  } else {
    arms.push(arm([[88, 304], [66, 400], [80, 486]], fist(80, 492) + watch(80, 468)));
    if (L.pose === 'joinha') arms.push(arm([[212, 304], [246, 400], [196, 390]], thumbUp(192, 384)));
    else if (L.pose === 'aceno') arms.push(arm([[212, 304], [262, 262], [246, 190]], palm(246, 176)));
    else arms.push(arm([[212, 304], [234, 400], [220, 486]], fist(220, 492)));
  }
  body.push(...arms);

  // ---------- cabeça ----------
  const head =
    L.face === 'oval'
      ? `<ellipse cx="150" cy="172" rx="74" ry="90" fill="${skinR}"/>`
      : L.face === 'quadrado'
        ? `<path d="M78 120 C78 86 110 78 150 78 C190 78 222 86 222 120 L224 200 C224 244 196 262 150 262 C104 262 76 244 76 200 Z" fill="${skinR}"/>`
        : `<ellipse cx="150" cy="172" rx="80" ry="86" fill="${skinR}"/>`;
  front.push(`<ellipse cx="72" cy="186" rx="15" ry="22" fill="${mix(S, -0.12)}"/><ellipse cx="228" cy="186" rx="15" ry="22" fill="${mix(S, -0.12)}"/>`);
  if (L.acc === 'brincos') front.push(`<circle cx="70" cy="214" r="7" fill="#facc15"/><circle cx="230" cy="214" r="7" fill="#facc15"/>`);
  front.push(head);
  // olhos
  const eye = (x: number) => {
    const ry = L.eyes === 'grandes' ? 21 : L.eyes === 'amendoados' ? 14 : 13;
    const rx = L.eyes === 'amendoados' ? 20 : 17;
    const y = 184;
    if (L.eyes === 'sorridentes')
      return `<path d="M${x - 18} ${y + 4} Q${x} ${y - 18} ${x + 18} ${y + 4}" stroke="#2b1a10" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 2}" r="${ry * 0.62}" fill="${g(L.eyeColor, 'r', 0.35, -0.35)}"/><circle cx="${x + 2}" cy="${y + 2}" r="${ry * 0.3}" fill="#0b0b0b"/><circle cx="${x - 3}" cy="${y - 4}" r="${ry * 0.22}" fill="#fff"/><path d="M${x - rx - 2} ${y - 2} Q${x} ${y - ry - 9} ${x + rx + 2} ${y - 4}" stroke="#1a120d" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  };
  front.push(eye(119), eye(181));
  // sobrancelhas
  const bw = L.brows === 'grossas' ? 9 : 5;
  const by = L.brows === 'arqueadas' ? 146 : 152;
  const bc = mix(H === '#e5e7eb' ? '#9b9b9b' : H, -0.15);
  front.push(`<path d="M100 ${by + 6} Q118 ${by - (L.brows === 'arqueadas' ? 10 : 4)} 136 ${by + 4}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/><path d="M164 ${by + 4} Q182 ${by - (L.brows === 'arqueadas' ? 10 : 4)} 200 ${by + 6}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`);
  // nariz
  front.push(`<path d="M146 200 Q150 214 158 212" stroke="${mix(S, -0.3)}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  // bochechas
  if (L.cheeks === 'rosadas') front.push(`<ellipse cx="104" cy="214" rx="16" ry="10" fill="#f472b6" opacity="0.28"/><ellipse cx="196" cy="214" rx="16" ry="10" fill="#f472b6" opacity="0.28"/>`);
  if (L.cheeks === 'sardas') for (const [x, y] of [[102, 206], [110, 214], [96, 216], [198, 206], [190, 214], [204, 216], [106, 222], [194, 222]]) front.push(`<circle cx="${x}" cy="${y}" r="2.4" fill="${mix(S, -0.4)}"/>`);
  // boca
  if (L.mouth === 'sorrisao')
    front.push(`<path d="M116 226 Q150 270 184 226 Z" fill="#7f1d1d"/><path d="M120 228 Q150 240 180 228 L178 236 Q150 246 122 236 Z" fill="#fff"/><path d="M134 252 Q150 262 166 252 Q150 246 134 252 Z" fill="#f87171"/>`);
  else if (L.mouth === 'sorriso') front.push(`<path d="M122 228 Q150 254 178 228" stroke="#7f1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  else if (L.mouth === 'tranquilo') front.push(`<path d="M134 234 Q150 242 166 234" stroke="#7f1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  else front.push(`<ellipse cx="150" cy="236" rx="11" ry="13" fill="#7f1d1d"/>`);

  // ---------- cabelo da frente ----------
  const cap = `<path d="M70 196 C64 112 108 70 150 70 C192 70 236 112 230 196 C222 156 204 126 150 120 C96 126 78 156 70 196 Z" fill="${g(H, 'h')}"/>`;
  if (L.hair === 'blackpower') front.push(curls(150, 108, 72, 40, 14, 22, Math.PI * 1.02, Math.PI * 1.98));
  else if (L.hair === 'cacheadocurto') {
    front.push(curls(150, 128, 86, 64, 18, 20, Math.PI * 0.95, Math.PI * 2.05));
    front.push(curls(150, 112, 60, 36, 10, 18, Math.PI * 1.05, Math.PI * 1.95));
  } else if (L.hair === 'trancas' || L.hair === 'dreads' || L.hair === 'rabo' || L.hair === 'coque') {
    front.push(cap);
    if (L.hair === 'trancas') front.push(`<path d="M150 72 L150 122" stroke="${mix(H, -0.4)}" stroke-width="3"/>`);
  } else if (L.hair === 'lisolongo' || L.hair === 'ondulado') {
    front.push(cap);
    front.push(`<path d="M76 196 C70 150 96 116 150 112 C130 140 104 160 90 230 Z" fill="${g(H, 'h')}"/><path d="M224 196 C230 150 204 116 150 112 C176 136 200 170 212 230 Z" fill="${g(H, 'h')}"/>`);
  } else if (L.hair === 'lisocurto') {
    front.push(cap);
    front.push(`<path d="M80 150 C100 96 180 84 226 140 C190 120 150 130 112 156 Z" fill="${g(H, 'h', 0.35)}"/>`);
  } else if (L.hair === 'raspado') front.push(`<path d="M72 178 C66 108 108 76 150 76 C192 76 234 108 228 178 C218 146 198 120 150 116 C102 120 82 146 72 178 Z" fill="${H}" opacity="0.75"/>`);
  else if (L.hair === 'moicano') {
    front.push(`<path d="M76 176 C70 112 108 80 150 80 C192 80 230 112 224 176 C214 146 196 124 150 120 C104 124 86 146 76 176 Z" fill="${H}" opacity="0.45"/>`);
    for (let i = 0; i < 6; i++) front.push(`<path d="M${130 + (i % 2) * 4} ${58 + i * 14} L150 ${20 + i * 16} L${170 - (i % 2) * 4} ${58 + i * 14} Z" fill="${g(H, 'h')}"/>`);
  }
  // chapéus e afins
  if (L.hat === 'bone') front.push(`<path d="M68 150 C66 80 234 80 232 150 Z" fill="${g(L.hatColor, 'h')}"/><path d="M60 148 C110 136 190 136 262 150 C250 166 120 164 60 160 Z" fill="${mix(L.hatColor, -0.25)}"/><circle cx="150" cy="86" r="7" fill="${mix(L.hatColor, -0.3)}"/>`);
  if (L.hat === 'gorro') front.push(`<path d="M64 156 C58 60 242 60 236 156 Z" fill="${g(L.hatColor, 'h')}"/><rect x="60" y="140" width="180" height="28" rx="12" fill="${mix(L.hatColor, -0.2)}"/><circle cx="150" cy="58" r="18" fill="${mix(L.hatColor, 0.4)}"/>`);
  if (L.hat === 'tiara') front.push(`<path d="M74 150 C80 92 220 92 226 150" stroke="${L.hatColor}" stroke-width="12" fill="none" stroke-linecap="round"/>`);
  if (L.hat === 'sombrero') {
    const hc = L.hatColor;
    front.push(`<path d="M96 132 C92 40 208 40 204 132 Z" fill="${g(hc, 'h')}"/><path d="M98 112 C130 104 170 104 202 112 L203 126 C170 118 130 118 97 126 Z" fill="#dc2626"/><path d="M100 118 l10 -6 l10 6 l10 -6 l10 6 l10 -6 l10 6 l10 -6 l10 6 l10 -6 l10 6" stroke="#facc15" stroke-width="3" fill="none"/>`);
    front.push(`<ellipse cx="150" cy="134" rx="128" ry="26" fill="${mix(hc, -0.12)}"/><ellipse cx="150" cy="130" rx="118" ry="19" fill="${g(hc, 'h')}"/><ellipse cx="150" cy="134" rx="126" ry="24" fill="none" stroke="#dc2626" stroke-width="4"/>`);
  }
  if (L.hat === 'tiroles') {
    // chapéu tirolês de feltro verde, com cordão e pena
    const hc = L.hatColor;
    front.push(`<path d="M98 128 C96 66 122 52 150 52 C178 52 204 66 202 128 Z" fill="${g(hc, 'h')}"/><path d="M128 60 C140 70 160 70 172 60" stroke="${mix(hc, -0.3)}" stroke-width="5" fill="none"/>`);
    front.push(`<path d="M99 112 C130 104 170 104 201 112 L202 126 C170 118 130 118 98 126 Z" fill="#7c2d12"/><path d="M100 118 C130 112 170 112 200 118" stroke="#f8fafc" stroke-width="2" stroke-dasharray="4 4"/>`);
    front.push(`<ellipse cx="150" cy="130" rx="86" ry="14" fill="${mix(hc, -0.15)}"/><path d="M188 112 C206 80 222 56 236 40 C226 70 212 96 196 118 Z" fill="#78716c"/><path d="M190 114 C204 90 218 66 234 44" stroke="#e7e5e4" stroke-width="2"/>`);
  }
  if (L.hat === 'flor') {
    const fl = (x: number, y: number, r: number, c: string) => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="${r * 0.55}" ry="${r}" cy="${-r * 0.8}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.5}" fill="#facc15"/></g>`;
    front.push(fl(84, 112, 15, '#dc2626'), fl(108, 90, 12, L.hatColor), fl(70, 140, 11, '#ec4899'));
  }
  if (L.hat === 'fone') front.push(`<rect x="52" y="160" width="28" height="50" rx="12" fill="${g(L.hatColor, 'h')}"/><rect x="220" y="160" width="28" height="50" rx="12" fill="${g(L.hatColor, 'h')}"/>`);
  // óculos
  if (L.glasses !== 'nenhum') {
    const c = L.glassesColor;
    const lens = 'fill="#dbeafe" fill-opacity="0.25"';
    if (L.glasses === 'redondo') front.push(`<circle cx="119" cy="186" r="28" ${lens} stroke="${c}" stroke-width="6"/><circle cx="181" cy="186" r="28" ${lens} stroke="${c}" stroke-width="6"/>`);
    else if (L.glasses === 'quadrado') front.push(`<rect x="89" y="162" width="60" height="48" rx="12" ${lens} stroke="${c}" stroke-width="7"/><rect x="151" y="162" width="60" height="48" rx="12" ${lens} stroke="${c}" stroke-width="7"/>`);
    else front.push(`<path d="M90 172 L146 168 L144 200 C130 214 100 210 94 196 Z" ${lens} stroke="${c}" stroke-width="6"/><path d="M210 172 L154 168 L156 200 C170 214 200 210 206 196 Z" ${lens} stroke="${c}" stroke-width="6"/>`);
    front.push(`<path d="M146 180 Q150 174 154 180" stroke="${c}" stroke-width="5" fill="none"/><path d="M90 178 L74 176 M210 178 L226 176" stroke="${c}" stroke-width="5"/>`);
  }

  // proporções das ilustrações: cabeça grande, tronco mais largo
  const headT = 'translate(150 200) scale(1.14) translate(-150 -200)';
  const bodyT = 'translate(150 0) scale(1.2 1) translate(-150 0)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="900" viewBox="-20 0 ${W} 900"><defs>${defs.join('')}</defs><g stroke-linejoin="round"><g transform="${bodyT}">${packs.join('')}</g><g transform="${headT}">${back.join('')}</g><g transform="${bodyT}">${body.join('')}</g><g transform="${headT}">${front.join('')}</g></g></svg>`;
}

const cache = new Map<string, Promise<HTMLCanvasElement>>();

export const lookKey = (l: Look) => JSON.stringify(l);
const W = 340;

/** Desenha o personagem num canvas 300 × 900 (mesmo formato das ilustrações). */
export function renderLook(l: Look): Promise<HTMLCanvasElement> {
  const key = lookKey(l);
  if (!cache.has(key)) {
    cache.set(
      key,
      new Promise((resolve) => {
        const img = new Image();
        const c = document.createElement('canvas');
        c.width = W;
        c.height = 900;
        img.onload = () => {
          c.getContext('2d')!.drawImage(img, 0, 0, W, 900);
          resolve(c);
        };
        img.onerror = () => resolve(c);
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(lookSvg(l))}`;
      }),
    );
  }
  return cache.get(key)!;
}

/** URL direta (SVG) para mostrar nas telas sem esperar o canvas. */
const urls = new Map<string, string>();
export const lookUrl = (l: Look) => {
  const k = lookKey(l);
  if (!urls.has(k)) urls.set(k, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(lookSvg(l))}`);
  return urls.get(k)!;
};
