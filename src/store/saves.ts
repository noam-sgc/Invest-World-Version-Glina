/**
 * Jornadas salvas: o jogador pode ter várias partidas, salvar quando quiser,
 * e escolher qual continuar (com nome, dia, nível e data). Tudo fica no navegador.
 */
import { create } from 'zustand';
import type { AvatarConfig, JourneyMode } from '../types';
import { repairState, useGame } from './game';
import { levelFromXp, uid } from '../utils';
import { pack, safeSet, unpack } from './safeStorage';

export interface SlotMeta {
  id: string;
  name: string;
  mode: JourneyMode;
  day: number;
  level: number;
  playerName: string;
  avatar: AvatarConfig;
  cash: number;
  createdAt: number;
  savedAt: number;
}

const INDEX_KEY = 'invest-world-slots-v1';
const slotKey = (id: string) => `invest-world-slot-${id}`;

function readIndex(): { slots: SlotMeta[]; active: string | null } {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* armazenamento indisponível */
  }
  return { slots: [], active: null };
}

function writeIndex(slots: SlotMeta[], active: string | null) {
  safeSet(INDEX_KEY, JSON.stringify({ slots, active }));
}

function snapshot() {
  const s = useGame.getState() as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) if (typeof v !== 'function') out[k] = v;
  return out;
}

interface SavesState {
  slots: SlotMeta[];
  active: string | null;
  lastSaved: number;
  /** Salva a partida atual no slot ativo (cria um se não houver). */
  saveNow: (name?: string) => string | null;
  /** guarda um ponto de salvamento (início da sessão ou salvamento manual) */
  checkpoint: () => void;
  /** descarta o progresso desde o último ponto de salvamento */
  discardToCheckpoint: () => boolean;
  /** Salva a partida atual como uma nova jornada separada. */
  saveAsNew: (name: string) => string | null;
  load: (id: string) => boolean;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  /** Chamado ao criar um novo mundo: abre um slot novo, sem apagar os outros. */
  startNewSlot: () => void;
  refresh: () => void;
}

export const useSaves = create<SavesState>((set, get) => {
  const idx = readIndex();
  const persist = (slots: SlotMeta[], active: string | null) => {
    writeIndex(slots, active);
    set({ slots, active });
  };
  const metaFrom = (id: string, name: string, createdAt: number): SlotMeta => {
    const g = useGame.getState();
    return {
      id,
      name,
      mode: g.mode,
      day: g.day,
      level: levelFromXp(g.xp),
      playerName: g.profile.name,
      avatar: g.profile.avatar,
      cash: g.cash,
      createdAt,
      savedAt: Date.now(),
    };
  };
  const writeSlot = (id: string) => {
    try {
      return safeSet(slotKey(id), pack(JSON.stringify(snapshot())));
    } catch {
      return false;
    }
  };
  return {
    slots: idx.slots,
    active: idx.active,
    lastSaved: 0,
    saveNow: (name) => {
      if (!useGame.getState().started) return null;
      const { slots, active } = get();
      const existing = slots.find((s) => s.id === active);
      const id = existing ? existing.id : uid();
      const meta = metaFrom(id, name ?? existing?.name ?? `Jornada ${slots.length + 1}`, existing?.createdAt ?? Date.now());
      if (!writeSlot(id)) return null;
      persist(existing ? slots.map((s) => (s.id === id ? meta : s)) : [meta, ...slots], id);
      set({ lastSaved: Date.now() });
      return id;
    },
    saveAsNew: (name) => {
      if (!useGame.getState().started) return null;
      const id = uid();
      if (!writeSlot(id)) return null;
      persist([metaFrom(id, name, Date.now()), ...get().slots], id);
      set({ lastSaved: Date.now() });
      return id;
    },
    load: (id) => {
      try {
        const raw = unpack(localStorage.getItem(slotKey(id)));
        if (!raw) return false;
        const data = JSON.parse(raw);
        // salva a partida atual antes de trocar
        if (get().active && get().active !== id) get().saveNow();
        useGame.setState(repairState(data));
        persist(get().slots, id);
        return true;
      } catch {
        return false;
      }
    },
    checkpoint: () => {
      const id = get().saveNow();
      if (!id) return;
      try {
        const raw = localStorage.getItem(slotKey(id));
        if (raw) safeSet(slotKey(id) + '-cp', raw);
      } catch {
        /* sem espaço: ignora */
      }
    },
    discardToCheckpoint: () => {
      const id = get().active;
      if (!id) return false;
      try {
        const raw = localStorage.getItem(slotKey(id) + '-cp');
        if (!raw) return false;
        safeSet(slotKey(id), raw);
        const json = unpack(raw);
        if (!json) return false;
        useGame.setState(repairState(JSON.parse(json)));
        return true;
      } catch {
        return false;
      }
    },
    rename: (id, name) => persist(get().slots.map((s) => (s.id === id ? { ...s, name: name.trim().slice(0, 40) || s.name } : s)), get().active),
    remove: (id) => {
      try {
        localStorage.removeItem(slotKey(id));
      } catch {
        /* ignora */
      }
      persist(
        get().slots.filter((s) => s.id !== id),
        get().active === id ? null : get().active,
      );
    },
    startNewSlot: () => {
      // guarda a jornada anterior antes de começar outra
      if (get().active) get().saveNow();
      set({ active: null });
      writeIndex(get().slots, null);
    },
    refresh: () => {
      const i = readIndex();
      set({ slots: i.slots, active: i.active });
    },
  };
});

/** Salvamento automático no slot ativo (a cada mudança, no máximo a cada 4 s) e migração do save antigo. */
export function startAutosave() {
  const g = useGame.getState();
  const sv = useSaves.getState();
  if (g.started && sv.slots.length === 0) sv.saveNow('Minha jornada');
  let timer: ReturnType<typeof setTimeout> | null = null;
  useGame.subscribe(() => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      if (useGame.getState().started) useSaves.getState().saveNow();
    }, 4000);
  });
  window.addEventListener('beforeunload', () => {
    if (useGame.getState().started) useSaves.getState().saveNow();
  });
}
