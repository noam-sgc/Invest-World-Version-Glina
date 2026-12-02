import { useEffect } from 'react';
import { create } from 'zustand';
import type { AppId, PlaceId } from '../types';

export type Screen = 'title' | 'avatar' | 'newworld' | 'games' | 'worldmap' | 'world' | 'library' | 'friends' | 'journey' | 'pretest' | 'report';

export interface Toast {
  id: number;
  icon: string;
  title: string;
  body?: string;
  kind: 'info' | 'success' | 'warn' | 'achievement' | 'news' | 'chat';
}

interface UIState {
  screen: Screen;
  prevScreen: Screen;
  history: Screen[];
  building: PlaceId | null;
  /** loja/empresa visitada por dentro (empresa da cidade, do shopping ou sua) */
  store: { id: string; from: PlaceId | null } | null;
  phoneOpen: boolean;
  phoneApp: AppId | null;
  phoneParams: Record<string, string>;
  lumeOpen: boolean;
  lumeHint: string | null;
  chatOpen: boolean;
  mapOpen: boolean;
  settingsOpen: boolean;
  exitOpen: boolean;
  /** câmera em primeira pessoa na cidade */
  firstPerson: boolean;
  /** a abertura cinematográfica já passou nesta visita */
  introDone: boolean;
  finishIntro: () => void;
  toggleFirstPerson: () => void;
  setFirstPerson: (v: boolean) => void;
  /** destino escolhido conversando com o Lume (substitui o farol da missão até chegar) */
  guideGoal: { place: string; label: string } | null;
  /** pedido para o personagem andar até um lugar (cidade) ou ponto (dentro do prédio) */
  walkRequest: { place?: string; station?: string; n: number } | null;
  /** botões rápidos no balão do Lume */
  hintChips: string[];
  /** aula a abrir na Biblioteca */
  libraryLesson: string | null;
  setGuideGoal: (g: { place: string; label: string } | null) => void;
  requestWalk: (w: { place?: string; station?: string }) => void;
  setHintChips: (c: string[]) => void;
  setExit: (open: boolean) => void;
  libraryTopic: string | null;
  libraryTab: string;
  toasts: Toast[];
  achievementPopup: string | null;
  levelUp: number | null;
  paused: boolean;
  /** quantos testes/quizzes estão abertos (o relógio do jogo para) */
  testing: number;
  /** muda quando a cena 3D precisa ser recriada */
  glEpoch: number;
  bumpGl: () => void;
  setTesting: (delta: number) => void;
  go: (s: Screen) => void;
  back: () => void;
  home: () => void;
  enterBuilding: (e: PlaceId | null) => void;
  enterStore: (id: string, from?: PlaceId | null) => void;
  leaveStore: () => void;
  openPhone: (app?: AppId | null, params?: Record<string, string>) => void;
  closePhone: () => void;
  setLume: (open: boolean, hint?: string | null) => void;
  setHint: (hint: string | null) => void;
  setChat: (open: boolean) => void;
  setMap: (open: boolean) => void;
  setSettings: (open: boolean) => void;
  openLibrary: (topic?: string | null, tab?: string) => void;
  toast: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
  showAchievement: (id: string | null) => void;
  showLevelUp: (lvl: number | null) => void;
}

let tid = 1;

export const useUI = create<UIState>((set, get) => ({
  screen: 'title',
  prevScreen: 'title',
  history: [],
  building: null,
  store: null,
  phoneOpen: false,
  phoneApp: null,
  phoneParams: {},
  lumeOpen: false,
  lumeHint: null,
  chatOpen: false,
  mapOpen: false,
  settingsOpen: false,
  libraryTopic: null,
  libraryTab: 'modulos',
  toasts: [],
  achievementPopup: null,
  levelUp: null,
  paused: false,
  testing: 0,
  glEpoch: 0,
  bumpGl: () => set((st) => ({ glEpoch: st.glEpoch + 1 })),
  setTesting: (delta) => set((st) => ({ testing: Math.max(0, st.testing + delta) })),
  // navegação com histórico: "Voltar" sempre retorna para a tela de origem
  go: (screen) => {
    const cur = get().screen;
    if (cur === screen) return;
    set({ prevScreen: cur, history: [...get().history, cur].slice(-20), screen, phoneOpen: false, mapOpen: false, building: null, store: null });
  },
  back: () => {
    const h = [...get().history];
    let prev = h.pop() ?? 'title';
    while (prev === get().screen && h.length) prev = h.pop()!;
    set({ screen: prev, prevScreen: h[h.length - 1] ?? 'title', history: h, phoneOpen: false, mapOpen: false });
  },
  home: () => set({ screen: 'title', prevScreen: 'title', history: [], phoneOpen: false, mapOpen: false, building: null, store: null }),
  enterStore: (id, from = null) => set({ store: { id, from }, building: from ?? 'shopping', phoneOpen: false, mapOpen: false }),
  leaveStore: () => set((st) => ({ store: null, building: st.store?.from ?? null })),
  enterBuilding: (building) => set((st) => ({ building, store: null, phoneOpen: false, mapOpen: false, guideGoal: building && st.guideGoal?.place === building ? null : st.guideGoal })),
  openPhone: (app = null, params = {}) => set({ phoneOpen: true, phoneApp: app, phoneParams: params }),
  closePhone: () => set({ phoneOpen: false, phoneApp: null }),
  setLume: (lumeOpen, hint) => set({ lumeOpen, ...(hint !== undefined ? { lumeHint: hint } : {}) }),
  setHint: (lumeHint) => set({ lumeHint }),
  setChat: (chatOpen) => set({ chatOpen }),
  setMap: (mapOpen) => set({ mapOpen }),
  setSettings: (settingsOpen) => set({ settingsOpen }),
  exitOpen: false,
  firstPerson: false,
  introDone: false,
  finishIntro: () => set({ introDone: true }),
  toggleFirstPerson: () => set((st) => ({ firstPerson: !st.firstPerson })),
  setFirstPerson: (v) => set({ firstPerson: v }),
  guideGoal: null,
  walkRequest: null,
  hintChips: [],
  libraryLesson: null,
  setGuideGoal: (guideGoal) => set({ guideGoal }),
  requestWalk: (w) => set((st) => ({ walkRequest: { ...w, n: (st.walkRequest?.n ?? 0) + 1 } })),
  setHintChips: (hintChips) => set({ hintChips }),
  setExit: (exitOpen) => set({ exitOpen, settingsOpen: false }),
  openLibrary: (topic = null, tab = 'modulos') => {
    const cur = get().screen;
    set({
      prevScreen: cur,
      history: cur === 'library' ? get().history : [...get().history, cur].slice(-20),
      screen: 'library',
      libraryTopic: topic,
      libraryTab: tab,
      phoneOpen: false,
    });
  },
  toast: (t) => {
    const id = tid++;
    set({ toasts: [...get().toasts, { ...t, id }].slice(-4) });
    setTimeout(() => get().dismiss(id), t.kind === 'achievement' ? 5000 : 3800);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  showAchievement: (achievementPopup) => set({ achievementPopup }),
  showLevelUp: (levelUp) => set({ levelUp }),
}));

export const toast = (t: Omit<Toast, 'id'>) => useUI.getState().toast(t);

/** Para o relógio do jogo enquanto o componente (teste/quiz) estiver aberto. */
export function usePauseClock() {
  useEffect(() => {
    useUI.getState().setTesting(1);
    return () => useUI.getState().setTesting(-1);
  }, []);
}

/** Ritmo do relógio: normal na cidade, mais lento em prédios e no celular, parado durante testes. */
export const SLOW_FACTOR = 3;
export function clockSpeed(ui: { testing: number; building: unknown; phoneOpen: boolean }) {
  if (ui.testing > 0) return 0;
  if (ui.building || ui.phoneOpen) return 1 / SLOW_FACTOR;
  return 1;
}

/** Rótulo curto do ritmo atual do relógio. */
export function useClockBadge() {
  const sp = useUI((u) => clockSpeed(u));
  return sp === 0 ? '⏸ pausado no teste' : sp < 1 ? `🐢 ${SLOW_FACTOR}× mais lento` : null;
}
