import { useState } from 'react';
import type { TestResult } from '../types';
import { useGame } from '../store/game';
import LumeQuiz from '../journey/LumeQuiz';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';
import { LEAN } from '../edition';

export default function NewWorldScreen() {
  const newWorld = useGame((s) => s.newWorld);
  const go = useUI((s) => s.go);
  // o teste do Lume é obrigatório para começar
  const [pre, setPre] = useState<TestResult | null>(null);
  const [testOpen, setTestOpen] = useState(false);

  const start = () => {
    // na Glina o único teste obrigatório é o Teste inicial do Novo Invest Games
    const result: TestResult = pre ?? { answers: [], correct: 0, total: 0, day: 0 };
    if (!LEAN && !pre) { setTestOpen(true); return; }
    useSaves.getState().startNewSlot();
    newWorld('compacta', 'internacional');
    useGame.getState().savePreTest(result);
    useGame.getState().setJourney({ step: 1, started: true, startedAtMs: Date.now() });
    useGame.getState().award('primeiro-passo');
    useUI.getState().setHint(null);
    go('worldmap');
  };

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h1>Novo Mundo de Investidor</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container col newworld" style={{ gap: 16, alignItems: 'center' }}>
          {!LEAN && <section className={`test-gate ${pre ? 'done' : ''}`} aria-labelledby="tg-h" style={{ maxWidth: 560, width: '100%' }}>
            <div className="tg-tab">Etapa obrigatória</div>
            <h2 id="tg-h" style={{ fontSize: 18 }}>{pre ? '✅ Teste do Lume concluído' : '🧪 Teste do Lume'}</h2>
            <p className="small" style={{ margin: 0 }}>{pre ? `Você acertou ${pre.correct} de ${pre.total}. Agora é só começar a jornada abaixo.` : 'Para começar, o Lume mede o que você já sabe. É rapidinho e sem problema errar!'}</p>
            <button className={`btn ${pre ? 'ghost' : 'yellow'} big`} onClick={() => setTestOpen(true)}>{pre ? '↻ Refazer o teste' : 'Teste seu conhecimento para iniciar'}</button>
          </section>}
          <div className="panel col" style={{ borderColor: '#fbbf24', maxWidth: 560, width: '100%', alignItems: 'center' }}>
            <div style={{ fontSize: 44 }}>🌍</div>
            <h2 style={{ fontSize: 24, color: 'var(--yellow)' }}>Jornada de Aprendizado Rápido</h2>
            <div className="chip" style={{ background: '#b45309' }}>≈ 15 minutos · investimento internacional</div>
            <p className="muted">
              O Lume te leva, lugar por lugar, com setas mostrando o que fazer: cotas, tokenização e registro digital, carteira, riscos, câmbio e o seu primeiro investimento no exterior.
            </p>
            <button className="btn yellow big block" onClick={start} disabled={!LEAN && !pre} title={LEAN || pre ? undefined : 'Faça o teste do Lume primeiro'}>
              Começar a jornada
            </button>
            <p className="tiny muted">Depois você pode continuar explorando a cidade.</p>
          </div>
        </div>
      </div>
      {testOpen && <LumeQuiz kind="pre" mandatory onLater={() => setTestOpen(false)} onDone={(r) => { setPre(r); setTestOpen(false); }} />}
    </div>
  );
}
