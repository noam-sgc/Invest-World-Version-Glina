import { useState } from 'react';
import { ALT, altKey } from '../data/adapt';
import { useGame } from '../store/game';
import { useLearn, weakConcepts } from '../store/learn';
import { useUI } from '../store/ui';

/** conceitos fracos (teste inicial + erros nas aulas), já agrupados nos reforços que existem */
export function useWeak(): string[] {
  const pre = useGame((s) => s.preTest);
  useLearn((s) => s.miss); // re-renderiza quando a pessoa erra ou acerta
  useLearn((s) => s.hit);
  return [...new Set(weakConcepts(pre).map(altKey).filter((k) => ALT[k]))];
}

/**
 * Trilha adaptativa: se a pessoa errou um destes conceitos, a etapa ganha um reforço
 * com a Lina explicando de outro jeito (no Modo Escola, com exemplos da idade dela).
 */
export function Reforco({ concepts }: { concepts: string[] }) {
  const weak = useWeak();
  const escola = useLearn((s) => s.escola);
  const [ok, setOk] = useState<string[]>([]);
  const list = concepts.filter((c) => weak.includes(c) && !ok.includes(c));
  if (!list.length) return null;
  return (
    <div className="card-light col reforco" role="note">
      <div className="chip orange" style={{ alignSelf: 'flex-start' }}>🎯 Reforço para você{escola ? ' · Modo Escola' : ''}</div>
      {list.map((c) => (
        <div key={c} className="col" style={{ gap: 6 }}>
          <b>Você errou perguntas sobre {ALT[c].nome}. A Lina explica de outro jeito:</b>
          <p style={{ margin: 0 }}>{escola ? ALT[c].escola : ALT[c].geral}</p>
          <div className="row wrap" style={{ gap: 6 }}>
            <button className="btn sm green" onClick={() => { useLearn.getState().note(c, true); setOk((o) => [...o, c]); }}>👍 Agora entendi</button>
            <button className="btn sm ghost" onClick={() => useUI.getState().openLibrary(ALT[c].topic)}>📚 Se quiser, veja na Biblioteca</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/** resumo da trilha adaptada (mostrado depois do teste inicial) */
export function TrilhaAdaptada() {
  const weak = useWeak();
  if (!weak.length) return null;
  return (
    <div className="notice info small">
      🎯 <b>Sua trilha foi adaptada:</b> pelos seus erros, a Lina vai reforçar {weak.map((c) => ALT[c].nome).join(', ')} ao longo da missão, explicando de outro jeito.
    </div>
  );
}
