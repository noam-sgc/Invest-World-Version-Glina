import { create } from 'zustand';
import type { AppId, EnvId } from '../types';

export type Screen = 'title' | 'avatar' | 'newworld' | 'world' | 'library' | 'friends' | 'journey' | 'pretest' | 'report';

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
  building: EnvId | null;
  phoneOpen: boolean;
  phoneApp: AppId | null;
  phoneParams: Record<string, string>;
  lumeOpen: boolean;
  lumeHint: string | null;
  chatOpen: boolean;
  mapOpen: boolean;
  settingsOpen: boolean;
  libraryTopic: string | null;
  libraryTab: string;
  toasts: Toast[];
  achievementPopup: string | null;
  levelUp: number | null;
  paused: boolean;
  go: (s: Screen) => void;
  back: () => void;
  enterBuilding: (e: EnvId | null) => void;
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
  building: null,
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
  go: (screen) => set({ prevScreen: get().screen, screen, phoneOpen: false, mapOpen: false }),
  back: () => set({ screen: get().prevScreen === get().screen ? 'title' : get().prevScreen }),
  enterBuilding: (building) => set({ building, phoneOpen: false, mapOpen: false }),
  openPhone: (app = null, params = {}) => set({ phoneOpen: true, phoneApp: app, phoneParams: params }),
  closePhone: () => set({ phoneOpen: false, phoneApp: null }),
  setLume: (lumeOpen, hint) => set({ lumeOpen, ...(hint !== undefined ? { lumeHint: hint } : {}) }),
  setHint: (lumeHint) => set({ lumeHint }),
  setChat: (chatOpen) => set({ chatOpen }),
  setMap: (mapOpen) => set({ mapOpen }),
  setSettings: (settingsOpen) => set({ settingsOpen }),
  openLibrary: (topic = null, tab = 'modulos') =>
    set({ prevScreen: get().screen, screen: 'library', libraryTopic: topic, libraryTab: tab, phoneOpen: false }),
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
