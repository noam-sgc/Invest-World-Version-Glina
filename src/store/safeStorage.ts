/**
 * Armazenamento à prova de "cheio": os saves são compactados (deflate) e,
 * se o navegador ficar sem espaço, liberamos os pontos de salvamento antigos
 * em vez de travar a tela com erro.
 */
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

const TAG = 'z1:';

export function pack(json: string): string {
  return TAG + strFromU8(deflateSync(strToU8(json), { level: 6 }), true);
}

export function unpack(raw: string | null): string | null {
  if (raw == null) return null;
  if (!raw.startsWith(TAG)) return raw;
  try {
    return strFromU8(inflateSync(strToU8(raw.slice(TAG.length), true)));
  } catch {
    return null;
  }
}

/** libera espaço: primeiro os checkpoints, depois compacta saves antigos ainda sem compactar */
export function freeSpace(keep: string[] = []): void {
  try {
    const keys = Object.keys(localStorage);
    for (const k of keys) if (k.endsWith('-cp') && !keep.includes(k)) localStorage.removeItem(k);
    for (const k of keys) {
      if (keep.includes(k) || !k.startsWith('invest-world-')) continue;
      const v = localStorage.getItem(k);
      if (v && !v.startsWith(TAG) && v.length > 4000) {
        try { localStorage.setItem(k, pack(v)); } catch { /* segue */ }
      }
    }
    // cotações em cache são descartáveis
    for (const k of Object.keys(localStorage)) if (/quote|cotac/i.test(k) && !k.startsWith('invest-world-slot')) localStorage.removeItem(k);
  } catch {
    /* armazenamento indisponível */
  }
}

/** grava sem nunca lançar erro; tenta liberar espaço uma vez se estiver cheio */
export function safeSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    freeSpace([key]);
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }
}

const raw: StateStorage = {
  getItem: (k) => {
    try {
      return unpack(localStorage.getItem(k));
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    safeSet(k, v.length > 4000 ? pack(v) : v);
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignora */
    }
  },
};

/** storage para o persist do zustand: compacta, não lança erro quando cheio */
export const safeJSONStorage = createJSONStorage(() => raw);

/** ao abrir o jogo: compacta saves antigos para recuperar espaço */
export function compactOldSaves(): void {
  try {
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith('invest-world-')) continue;
      const v = localStorage.getItem(k);
      if (v && !v.startsWith(TAG) && v.length > 4000) {
        try { localStorage.setItem(k, pack(v)); } catch { /* segue */ }
      }
    }
  } catch {
    /* ignora */
  }
}
