import { ASSETS, ASSET_MAP } from './assets';
import { STOREFRONTS } from './storefronts';

/**
 * O mercado local (IW Investimentos) é o da nação de casa. As empresas ganham o "sabor" da nação:
 * o setor e o código de negociação continuam, e os nomes passam a lembrar o país.
 */
const orig = new Map<string, { name: string; description: string }>();
const origStore = new Map<string, { name: string; sign: string }>();
let applied = 'República de Solara';

const clean = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z]/g, '');

const NAMES: Record<string, (short: string, stem: string) => string> = {
  ENRG3: (_s, st) => `Petro${st}`,
  BNCO4: (s) => `Banco ${s}`,
  VARJ3: (s) => `Magazine ${s}`,
  AGRO3: (_s, st) => `Agro${st}`,
  TECH3: (_s, st) => `Tech${st}`,
  SAUD3: (s) => `${s} Saúde`,
  MINR3: (_s, st) => `Mina${st}`,
  REST3: (s) => `Sabor ${s}`,
  MERC3: (s) => `Super ${s}`,
  MODA3: (s) => `Moda ${s}`,
  BRIQ3: (s) => `Brinca ${s}`,
  CONE3: (s) => `Cel ${s}`,
  IBOV11: (s) => `ETF Índice ${s}`,
  IWBR: (s) => `Índice Invest ${s}`,
};

function snapshot() {
  if (orig.size) return;
  for (const id of Object.keys(NAMES)) {
    const a = ASSET_MAP[id];
    if (a) orig.set(id, { name: a.name, description: a.description });
  }
  for (const f of STOREFRONTS) if (f.assetId && NAMES[f.assetId]) origStore.set(f.id, { name: f.name, sign: f.sign });
}

export function applyHomeNation(full: string, short: string) {
  if (full === applied) return;
  snapshot();
  applied = full;
  const solara = full === 'República de Solara';
  const stem = clean(short).slice(0, 5).replace(/^./, (c) => c.toUpperCase()).replace(/(?<=.)./g, (c) => c.toLowerCase());
  for (const [id, o] of orig) {
    const a = ASSET_MAP[id];
    if (!a) continue;
    if (solara) {
      a.name = o.name;
      a.description = o.description;
    } else {
      a.name = NAMES[id](short, stem);
      a.description = o.description.replace(/Solara/g, short).replace(/solarenses?/g, 'nacional');
    }
  }
  for (const f of STOREFRONTS) {
    const o = origStore.get(f.id);
    if (!o) continue;
    if (solara) {
      f.name = o.name;
      f.sign = o.sign;
    } else {
      f.name = ASSET_MAP[f.assetId!].name;
      f.sign = f.name.toUpperCase();
    }
  }
  void ASSETS;
}

snapshot();
/** nome original (de Solara) de uma ação, mesmo quando o mercado local foi renomeado para outra nação */
export const originalName = (id: string): string => orig.get(id)?.name ?? ASSET_MAP[id]?.name ?? id;
