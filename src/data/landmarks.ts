import { ENVS, PLACE_MAP } from './lessons';
import { CITY_MAP, WORLD_EXCHANGES } from './worldAtlas';
import type { PlaceId } from '../types';

/** Versão Glina: cada cidade tem 5 pontos turísticos reais e a bolsa de valores, em sequência. Cada um ensina um assunto. */
export type LandmarkKind =
  | 'tower' | 'eiffel' | 'clock' | 'obelisk' | 'statue' | 'skyscraper' | 'bridge' | 'dome' | 'cathedral' | 'pyramid' | 'arch' | 'wheel'
  | 'pagoda' | 'sails' | 'castle' | 'stadium' | 'park' | 'hall' | 'mosque' | 'houses' | 'beach' | 'sphinx' | 'screens' | 'crystal';

export interface Landmark { name: string; kind: LandmarkKind; color: string }
const L = (name: string, kind: LandmarkKind, color = '#e2e8f0'): Landmark => ({ name, kind, color });

/** Ordem do passeio: o 1º ensina cotas, o 2º registro digital, o 3º riscos, o 4º investimento internacional, o 5º a biblioteca; a bolsa vem por último. */
export const SLOT_PLACES: PlaceId[] = ['empresarial', 'digital', 'conectada', 'global', 'biblioteca'];
export const EXCHANGE_PLACE: PlaceId = 'financeiro';
export const SLOT_TOPICS = ['Aprender: cotas e empresas', 'Aprender: registro digital e tokenização', 'Aprender: riscos e notícias', 'Aprender: investimento internacional', 'Aprender: explique com suas palavras'];
const NUM = ['①', '②', '③', '④', '⑤', '⑥'];

export const CITY_LANDMARKS: Record<string, Landmark[]> = {
  'nova-silicio': [L('Estátua da Liberdade', 'statue', '#6ee7b7'), L('Empire State Building', 'skyscraper', '#cbd5e1'), L('Ponte do Brooklyn', 'bridge', '#a8a29e'), L('Times Square', 'screens', '#f472b6'), L('Central Park', 'park', '#4ade80')],
  torontal: [L('CN Tower', 'tower', '#e2e8f0'), L('Casa Loma', 'castle', '#d6c7a8'), L('Rogers Centre', 'stadium', '#94a3b8'), L('Prefeitura de Toronto', 'crystal', '#7dd3fc'), L('Museu Real de Ontário', 'hall', '#fda4af')],
  'cidade-solmaya': [L('Catedral Metropolitana', 'cathedral', '#d6c7a8'), L('Pirâmide do Sol (Teotihuacán)', 'pyramid', '#d97706'), L('Palácio de Belas Artes', 'dome', '#f5f5f4'), L('Anjo da Independência', 'obelisk', '#facc15'), L('Castelo de Chapultepec', 'castle', '#fcd34d')],
  'porto-solar': [L('MASP', 'hall', '#ef4444'), L('Catedral da Sé', 'cathedral', '#a8a29e'), L('Parque Ibirapuera', 'park', '#4ade80'), L('Edifício Copan', 'skyscraper', '#e5e7eb'), L('Mercado Municipal', 'hall', '#fbbf24')],
  andelino: [L('Cerro San Cristóbal', 'statue', '#f8fafc'), L('Catedral de Santiago', 'cathedral', '#e7e5e4'), L('Palácio de La Moneda', 'hall', '#fef3c7'), L('Gran Torre Costanera', 'skyscraper', '#38bdf8'), L('Mercado Central', 'houses', '#f97316')],
  'porto-prata': [L('Obelisco', 'obelisk', '#f8fafc'), L('Casa Rosada', 'hall', '#f9a8d4'), L('Teatro Colón', 'dome', '#d6c7a8'), L('Caminito (La Boca)', 'houses', '#38bdf8'), L('Ponte da Mulher', 'bridge', '#f8fafc')],
  fiordelux: [L('Big Ben', 'clock', '#d6c7a8'), L('London Eye', 'wheel', '#e2e8f0'), L('Tower Bridge', 'bridge', '#60a5fa'), L('Palácio de Buckingham', 'hall', '#e7e5e4'), L('Catedral de São Paulo', 'dome', '#d6d3d1')],
  ferroburgo: [L('Römerberg', 'houses', '#fb923c'), L('Catedral de Frankfurt', 'cathedral', '#b45309'), L('Main Tower', 'skyscraper', '#7dd3fc'), L('Ópera Antiga', 'hall', '#e7e5e4'), L('Ponte Eiserner Steg', 'bridge', '#16a34a')],
  'capital-valor': [L('Torre Eiffel', 'eiffel', '#78716c'), L('Arco do Triunfo', 'arch', '#d6c7a8'), L('Notre-Dame', 'cathedral', '#d6d3d1'), L('Louvre', 'pyramid', '#bae6fd'), L('Sacré-Cœur', 'dome', '#fafaf9')],
  'neo-zefiro': [L('Torre de Tóquio', 'eiffel', '#ef4444'), L('Templo Senso-ji', 'pagoda', '#dc2626'), L('Cruzamento de Shibuya', 'screens', '#a78bfa'), L('Tokyo Skytree', 'tower', '#e2e8f0'), L('Palácio Imperial', 'castle', '#f5f5f4')],
  xangal: [L('Torre Pérola do Oriente', 'tower', '#f472b6'), L('The Bund', 'houses', '#d6c7a8'), L('Jardim Yu', 'pagoda', '#16a34a'), L('Shanghai Tower', 'crystal', '#38bdf8'), L('Templo do Buda de Jade', 'pagoda', '#facc15')],
  mombaia: [L('Portal da Índia', 'arch', '#d6a85c'), L('Estação Chhatrapati Shivaji', 'castle', '#fb923c'), L('Marine Drive', 'beach', '#38bdf8'), L('Mesquita Haji Ali', 'mosque', '#f8fafc'), L('Hotel Taj Mahal Palace', 'hall', '#fda4af')],
  ferrovale: [L('Museu do Apartheid', 'hall', '#78716c'), L('Constitution Hill', 'castle', '#a8a29e'), L('Carlton Centre', 'skyscraper', '#94a3b8'), L('Orlando Towers (Soweto)', 'tower', '#f97316'), L('Ponte Nelson Mandela', 'bridge', '#f8fafc')],
  lagosul: [L('Terceira Ponte do Continente', 'bridge', '#94a3b8'), L('Museu Nacional de Lagos', 'hall', '#d6c7a8'), L('Praia Tarkwa Bay', 'beach', '#fde68a'), L('Mesquita Central de Lagos', 'mosque', '#f8fafc'), L('Ilha Vitória (Torres)', 'skyscraper', '#38bdf8')],
  nilopolis: [L('Pirâmides de Gizé', 'pyramid', '#d6a85c'), L('Grande Esfinge', 'sphinx', '#d6a85c'), L('Museu Egípcio', 'hall', '#fda4af'), L('Mesquita da Cidadela', 'mosque', '#d6c7a8'), L('Torre do Cairo', 'tower', '#d6c7a8')],
  'baia-azul': [L('Ópera de Sydney', 'sails', '#f8fafc'), L('Ponte da Baía (Harbour Bridge)', 'bridge', '#64748b'), L('Praia de Bondi', 'beach', '#fde68a'), L('Sydney Tower', 'tower', '#facc15'), L('Jardim Botânico Real', 'park', '#4ade80')],
  ventoria: [L('Museu Te Papa', 'hall', '#0ea5e9'), L('Teleférico de Wellington', 'tower', '#ef4444'), L('Beehive (Parlamento)', 'dome', '#d6c7a8'), L('Mirante do Monte Victoria', 'park', '#4ade80'), L('Parque Zealandia', 'park', '#16a34a')],
  suvana: [L('Mercado Municipal de Suva', 'houses', '#f59e0b'), L('Parque Albert', 'park', '#4ade80'), L('Museu de Fiji', 'hall', '#fda4af'), L('Casa do Governo', 'hall', '#f8fafc'), L('Catedral do Sagrado Coração', 'cathedral', '#e7e5e4')],
};

let currentCity: string | undefined;
const originalNames = new Map<string, { name: string; subtitle: string; icon: string }>();

/** Landmark do lugar (porta) na cidade atual; a bolsa vira o 6º ponto. */
export function landmarkOf(place: string): Landmark | undefined {
  const i = SLOT_PLACES.indexOf(place as PlaceId);
  return i >= 0 && currentCity ? CITY_LANDMARKS[currentCity]?.[i] : undefined;
}
export const slotNumber = (place: string) => NUM[SLOT_PLACES.indexOf(place as PlaceId) >= 0 ? SLOT_PLACES.indexOf(place as PlaceId) : place === EXCHANGE_PLACE ? 5 : 0];

/** Troca os nomes dos lugares pelos pontos turísticos da cidade atual (nomes lidos por toda a interface). */
export function applyLandmarks(cityId: string | undefined) {
  if (!cityId || !CITY_LANDMARKS[cityId]) return;
  currentCity = cityId;
  const city = CITY_MAP[cityId];
  const apply = (place: string, name: string, subtitle: string, icon: string) => {
    if (!originalNames.has(place)) originalNames.set(place, { name: PLACE_MAP[place]?.name ?? '', subtitle: PLACE_MAP[place]?.subtitle ?? '', icon: PLACE_MAP[place]?.icon ?? '' });
    const def = PLACE_MAP[place];
    if (def) { def.name = name; def.subtitle = subtitle; def.icon = icon; }
    const env = ENVS.find((e) => e.id === place);
    if (env) { env.name = name; env.subtitle = subtitle; env.icon = icon; }
  };
  CITY_LANDMARKS[cityId].forEach((lm, i) => apply(SLOT_PLACES[i], `${NUM[i]} ${lm.name}`, SLOT_TOPICS[i], '📍'));
  const ex = WORLD_EXCHANGES[city?.exch ?? ''];
  apply(EXCHANGE_PLACE, `${NUM[5]} ${ex?.name ?? 'Bolsa de valores'}`, 'Aprender: como funciona a bolsa de valores', '🏛️');
}
