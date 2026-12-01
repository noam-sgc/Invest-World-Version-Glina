import { useState } from 'react';
import { LumeSVG } from '../components/Characters';
import type { TestResult, Track } from '../types';
import { useGame } from '../store/game';
import LumeQuiz from '../journey/LumeQuiz';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';

export default function NewWorldScreen() {
  const newWorld = useGame((s) => s.newWorld);
  const profileName = useGame((s) => s.profile.name);
  const go = useUI((s) => s.go);
  const [track, setTrack] = useState<Track>('nacional');
  // o teste do Lume é obrigatório para começar
  const [pre, setPre] = useState<TestResult | null>(null);
  const [testOpen, setTestOpen] = useState(false);

  const start = (mode: 'compacta' | 'completa') => {
    if (!pre) { setTestOpen(true); return; }
    useSaves.getState().startNewSlot();
    newWorld(mode, track);
    if (pre) {
      useGame.getState().savePreTest(pre);
      if (mode === 'compacta') useGame.getState().setJourney({ step: 1, started: true, startedAtMs: Date.now() });
    }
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
        <div className="container col newworld" style={{ gap: 16 }}>
          <section className={`test-gate ${pre ? 'done' : ''}`} aria-labelledby="tg-h">
            <div className="tg-tab">Etapa obrigatória</div>
            <h2 id="tg-h" style={{ fontSize: 18 }}>{pre ? '✅ Teste do Lume concluído' : '🧪 Teste do Lume'}</h2>
            <p className="small" style={{ margin: 0 }}>{pre ? `Você acertou ${pre.correct} de ${pre.total}. Agora é só escolher a jornada abaixo.` : 'Para começar, o Lume mede o que você já sabe. É rapidinho e sem problema errar!'}</p>
            <button className={`btn ${pre ? 'ghost' : 'yellow'} big`} onClick={() => setTestOpen(true)}>{pre ? '↻ Refazer o teste' : 'Teste seu conhecimento para iniciar'}</button>
          </section>
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <LumeSVG size={90} talking />
            <div className="speech left" style={{ marginBottom: 30 }}>
              Olá{profileName !== 'Jogador(a)' ? `, ${profileName}` : ''}! Escolha sua jornada. As duas usam o mesmo mundo e começam com um teste rápido para medir o que você já sabe.
            </div>
          </div>
          {profileName === 'Jogador(a)' && (
            <div className="notice warn">
              Dica: antes de começar, <button className="btn xs" onClick={() => go('avatar')}>personalize seu avatar e nome</button>.
            </div>
          )}
          <section className="col" aria-labelledby="mod-h" style={{ gap: 8 }}>
            <h2 id="mod-h" style={{ fontSize: 20 }}>1. Escolha a modalidade</h2>
            <div className="grid c2" role="radiogroup" aria-label="Modalidade de investimento">
              {([
                ['nacional', '🏠', 'Investimento Nacional', 'Tudo na moeda local da sua cidade: Tesouro, Selic, ações, fundos e cotas do mercado local, e sua empresa. Ideal para começar com o básico do mercado financeiro.'],
                ['internacional', '🌍', 'Investimento Internacional', 'Tudo do Nacional, mais moedas estrangeiras: Centro de Câmbio, Bolsa Mundial e Mercado de Cotas Internacional, patrimônio em várias moedas e empresas com ações no exterior.'],
              ] as [Track, string, string, string][]).map(([k, icon, title, desc]) => (
                <button key={k} role="radio" aria-checked={track === k} className={`panel col ${track === k ? 'sel-panel' : ''}`} onClick={() => setTrack(k)} style={{ textAlign: 'left', borderColor: track === k ? '#22c55e' : undefined, borderWidth: track === k ? 3 : undefined }}>
                  <div className="row">
                    <span style={{ fontSize: 34 }} aria-hidden="true">{icon}</span>
                    <b style={{ fontSize: 18 }}>{title}</b>
                    {track === k && <span className="chip green">✓ escolhida</span>}
                  </div>
                  <span className="small muted">{desc}</span>
                </button>
              ))}
            </div>
            <div className="tiny muted">O Lume te guia passo a passo dentro do celular, adaptado à modalidade. Você pode trocar depois em ⚙️ Configurações.</div>
          </section>
          <h2 style={{ fontSize: 20 }}>2. Escolha a jornada</h2>
          <div className="grid c2">
            <div className="panel col" style={{ borderColor: '#fbbf24' }}>
              <div style={{ fontSize: 44 }}>⏱️</div>
              <h3 style={{ fontSize: 24, color: 'var(--yellow)' }}>Jornada de Aprendizado Rápido</h3>
              <div className="chip" style={{ alignSelf: 'flex-start', background: '#b45309' }}>≈ 15 minutos · avaliadores</div>
              <p className="muted">
                Depois de um tutorial rápido dos controles, o Lume pergunta “vamos começar?” e te leva, edifício por edifício, com setas mostrando o que fazer: cotas, tokenização e registro digital, carteira, riscos,
                {track === 'internacional' ? ' câmbio e investimento no exterior,' : ' Tesouro e a primeira ação do mercado local,'} comparação entre ativos, com testes no começo e no fim.
              </p>
              <button className="btn yellow big block" onClick={() => start('compacta')} disabled={!pre} title={pre ? undefined : 'Faça o teste do Lume primeiro'}>
                Começar a Jornada de Aprendizado Rápido
              </button>
              <p className="tiny muted">Depois você pode continuar explorando a cidade inteira.</p>
            </div>
            <div className="panel col">
              <div style={{ fontSize: 44 }}>🌍</div>
              <h3 style={{ fontSize: 24 }}>Jornada Completa</h3>
              <div className="chip" style={{ alignSelf: 'flex-start', background: '#1d4ed8' }}>sem limite de tempo · experiência completa</div>
              <p className="muted">
                Explore livremente a cidade com 9 ambientes, 30 aulas em 25 módulos, missões, conquistas, sua própria empresa, cotas tokenizadas, bolsa, câmbio, notícias diárias e multiplayer
                com amigos. Ambientes são liberados conforme você sobe de nível.
              </p>
              <button className="btn green big block" onClick={() => start('completa')} disabled={!pre} title={pre ? undefined : 'Faça o teste do Lume primeiro'}>
                Começar jornada completa
              </button>
            </div>
          </div>
        </div>
      </div>
      {testOpen && <LumeQuiz kind="pre" onLater={() => setTestOpen(false)} onDone={(r) => { setPre(r); setTestOpen(false); }} />}
    </div>
  );
}
