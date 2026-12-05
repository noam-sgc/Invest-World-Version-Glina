import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { safeJSONStorage } from './safeStorage';

/**
 * Aprendizagem adaptativa: Modo Escola (versão da Lina para adolescentes) e
 * o registro de acertos e erros por conceito, que adapta a trilha e a explicação.
 */
interface LearnState {
  /** Modo Escola: falas e exemplos da Lina na linguagem de adolescentes */
  escola: boolean;
  /** erros e acertos por conceito (aulas, perguntas e testes) */
  miss: Record<string, number>;
  hit: Record<string, number>;
  setEscola: (on: boolean) => void;
  note: (concept: string | null | undefined, ok: boolean) => void;
}

export const useLearn = create<LearnState>()(
  persist(
    (set) => ({
      escola: false,
      miss: {},
      hit: {},
      setEscola: (on) => set({ escola: on }),
      note: (c, ok) => {
        if (!c) return;
        set((s) => (ok ? { hit: { ...s.hit, [c]: (s.hit[c] ?? 0) + 1 } } : { miss: { ...s.miss, [c]: (s.miss[c] ?? 0) + 1 } }));
      },
    }),
    { name: 'invest-world-learn-v1', storage: safeJSONStorage },
  ),
);

/** conceitos em que a pessoa errou mais do que acertou (somando o teste inicial, se houver) */
export function weakConcepts(pre?: { items?: { concept: string; ok: boolean }[] } | null): string[] {
  const { miss, hit } = useLearn.getState();
  const m: Record<string, number> = { ...miss };
  const h: Record<string, number> = { ...hit };
  for (const it of pre?.items ?? []) (it.ok ? h : m)[it.concept] = ((it.ok ? h : m)[it.concept] ?? 0) + 1;
  return Object.keys(m).filter((k) => (m[k] ?? 0) > (h[k] ?? 0));
}
