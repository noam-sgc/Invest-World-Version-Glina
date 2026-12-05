import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { safeJSONStorage } from './safeStorage';

/**
 * Fichas anônimas de teste com participantes (P01, P02…): tempo, acertos antes/depois por conceito,
 * dificuldade observada e ajuste feito. Nunca guarda nome nem informação financeira real.
 */
export interface Ficha {
  code: string;
  createdAt: number;
  minutes: number | null;
  pre: Record<string, string>; // conceito → "certo" | "errado"
  post: Record<string, string>;
  preScore: string;
  postScore: string;
  keyQuestion: string;
  explanation: string;
  difficulty: string;
  adjustment: string;
  device: string;
}

interface FichasState {
  fichas: Ficha[];
  add: (f: Omit<Ficha, 'code' | 'createdAt'>) => string;
  update: (code: string, patch: Partial<Ficha>) => void;
  remove: (code: string) => void;
}

export const useFichas = create<FichasState>()(
  persist(
    (set, get) => ({
      fichas: [],
      add: (f) => {
        const n = get().fichas.reduce((m, x) => Math.max(m, parseInt(x.code.slice(1)) || 0), 0) + 1;
        const code = `P${String(n).padStart(2, '0')}`;
        set({ fichas: [...get().fichas, { ...f, code, createdAt: Date.now() }] });
        return code;
      },
      update: (code, patch) => set({ fichas: get().fichas.map((x) => (x.code === code ? { ...x, ...patch } : x)) }),
      remove: (code) => set({ fichas: get().fichas.filter((x) => x.code !== code) }),
    }),
    { name: 'invest-world-fichas-v1', storage: safeJSONStorage },
  ),
);

export function fichasCsv(fichas: Ficha[]) {
  const concepts = [...new Set(fichas.flatMap((f) => [...Object.keys(f.pre), ...Object.keys(f.post)]))];
  const head = ['codigo', 'minutos', 'acertos_antes', 'acertos_depois', ...concepts.flatMap((c) => [`${c}_antes`, `${c}_depois`]), 'pergunta_chave', 'explicacao', 'dificuldade_observada', 'ajuste_feito', 'dispositivo'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = fichas.map((f) => [f.code, f.minutes ?? '', f.preScore, f.postScore, ...concepts.flatMap((c) => [f.pre[c] ?? '', f.post[c] ?? '']), f.keyQuestion, f.explanation, f.difficulty, f.adjustment, f.device].map(esc).join(','));
  return [head.join(','), ...rows].join('\n');
}
