import { CHEERS } from '../data/cheers';
import { Suspense, lazy, useEffect, useState } from 'react';
import { useUI } from '../store/ui';
import { useGame } from '../store/game';
import { useSaves } from '../store/saves';
import { speak, stopSpeaking, useSpeech } from '../components/Common';
import { Stars } from '../escape/common';
import { earn } from '../games/earn';
import { LumeSVG } from '../components/Characters';
import LinaVideo from '../components/LinaVideo';
import TravelProfile from '../components/TravelProfile';
import { currentNation } from '../data/places';

const TesteFinal = lazy(() => import('../games/TesteFinal'));
const Tabuleiro = lazy(() => import('../games/Tabuleiro'));
const TesteInicial = lazy(() => import('../games/TesteInicial'));
const LabirintoCotas = lazy(() => import('../games/LabirintoCotas'));
const PacGame = lazy(() => import('../escape/PacGame'));
const ExchangeGame = lazy(() => import('../escape/ExchangeGame'));
const CrashGame = lazy(() => import('../escape/CrashGame'));

type Key = 'teste' | 'perfil' | 'cidades' | 'pacman' | 'labirinto' | 'cambio' | 'torre' | 'tabuleiro' | 'final';
const TILES: { key: Key; icon: string; title: string; sub: string; color: string }[] = [
  { key: 'teste', icon: '🧪', title: 'Teste inicial', sub: 'Veja o que você já sabe', color: '#7c3aed' },
  { key: 'perfil', icon: '🧭', title: 'Perfil de Investidor', sub: 'Descubra ou mude o seu perfil', color: '#ea580c' },
  { key: 'cidades', icon: '🏙️', title: 'Cidades do Dinheiro', sub: 'Passeie, aprenda e invista', color: '#0ea5e9' },
  { key: 'pacman', icon: '🟡', title: 'Pac-Man dos Impostos', sub: 'Colete e fuja dos impostos', color: '#f59e0b' },
  { key: 'labirinto', icon: '🚪', title: 'Labirinto das Cotas', sub: 'Uma porta por alternativa', color: '#16a34a' },
  { key: 'cambio', icon: '👾', title: 'Monstro do Câmbio', sub: 'Dólar, IOF e spread', color: '#db2777' },
  { key: 'torre', icon: '💎', title: 'Torre da Grande Crise', sub: 'Mãos de Diamante contra o pânico', color: '#0891b2' },
  { key: 'tabuleiro', icon: '📈', title: 'Tabuleiro do Investidor', sub: 'Pronto para investir', color: '#2563eb' },
  { key: 'final', icon: '🎓', title: 'Teste final', sub: 'Veja o quanto você aprendeu', color: '#9333ea' },
];

/**
 * Falas do game center. Na 1ª visita, Lina e Lume dão as boas-vindas juntos;
 * depois, a cada volta de um jogo, só um deles fala, revezando: Lina, Lume, Lina…
 */
const HUB_WELCOME: [string, string] = ['Aqui no Invest World Games você escolhe como quer aprender.', 'E vamos aprender sobre investimento nos divertindo!'];
const HUB_LINES: { who: 'lina' | 'lume'; text: string }[] = [
  { who: 'lina', text: 'Que bom ter você de volta! Que tal viver uma nova experiência?' },
  { who: 'lume', text: 'Tem muito mais para explorar no nosso game center.' },
  { who: 'lina', text: 'Foi muito legal jogar com você. Vamos conhecer outro jogo?' },
  { who: 'lume', text: 'Cada jogo traz uma descoberta diferente.' },
  { who: 'lina', text: 'Com calma, cada jogo ensina um pouquinho mais.' },
  { who: 'lume', text: 'Escolha o que chamar a sua atenção.' },
  { who: 'lina', text: 'Aprender jogando fica bem mais leve, não acha?' },
  { who: 'lume', text: 'Vamos juntos para o próximo?' },
  { who: 'lina', text: 'Que tal colocar em prática o que você aprendeu?' },
  { who: 'lume', text: 'Tenho certeza de que você vai gostar.' },
];
// falas animadas (as mesmas da página inicial), intercaladas com as do hub e em ordem diferente
[2, 1, 0, 5, 4, 3].forEach((c, k) => HUB_LINES.splice(k * 2, 0, CHEERS[c]));
let hubVisit = 0;
let hubStamp = 0;
/** próxima visita ao hub (ignora chamadas repetidas no mesmo instante, como o modo estrito do React) */
const nextVisit = () => { const now = Date.now(); if (now - hubStamp > 800) { hubStamp = now; hubVisit += 1; } return hubVisit - 1; };

/** Novo Invest Games: seis jogos clicáveis, com a Lina e o Lume dando as boas-vindas. */
export default function GamesHub() {
  // quem está falando agora nos balões (segue a voz: o Lume só fala depois que a Lina termina)
  const sp = useSpeech();
  const [quietTalk, setQuietTalk] = useState<'lina' | 'lume' | null>('lina');
  const [playing, setPlaying] = useState<Key | null>(null);
  const testDone = useGame((g) => (g.dlgSeen ?? []).includes('games-test-done'));
  const [res, setRes] = useState<{ stars: number; summary: string } | null>(null);
  const investor = useGame((g) => g.investor);
  const [perfilOpen, setPerfilOpen] = useState(false);
  const voiceOn = useGame((g) => g.settings.lumeSpeaks !== false);
  // visita atual ao hub: 0 = boas-vindas; depois, uma fala por volta
  const [visit, setVisit] = useState(hubVisit);
  const line = visit === 0 ? null : HUB_LINES[(visit - 1) % HUB_LINES.length];
  const LINA_SAYS = visit === 0 ? HUB_WELCOME[0] : line?.who === 'lina' ? line.text : '';
  const LUME_SAYS = visit === 0 ? HUB_WELCOME[1] : line?.who === 'lume' ? line.text : '';
  useEffect(() => {
    if (playing) { stopSpeaking(); return; }
    const v = nextVisit();
    setVisit(v);
    const one = v === 0 ? null : HUB_LINES[(v - 1) % HUB_LINES.length];
    const first = one ? one.who : 'lina';
    setQuietTalk(first);
    if (!voiceOn) { // sem voz: os balões se revezam pelo tempo de leitura
      if (one) { const t = setTimeout(() => setQuietTalk(null), 4500); return () => clearTimeout(t); }
      const t1 = setTimeout(() => setQuietTalk('lume'), 3500);
      const t2 = setTimeout(() => setQuietTalk(null), 6000);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    const t = setTimeout(() => {
      if (one) speak(one.text, true, 'main', { character: one.who });
      else { speak(HUB_WELCOME[0], true, 'main', { character: 'lina' }); speak(HUB_WELCOME[1], true, 'main', { character: 'lume' }); }
    }, 300);
    return () => { clearTimeout(t); stopSpeaking(); };
  }, [playing, voiceOn]);
  const talk = voiceOn ? (sp.speaking && (sp.who === 'lina' || sp.who === 'lume') ? sp.who : null) : quietTalk;
  const back = () => { setPlaying(null); setRes(null); };
  // Cidades do Dinheiro: vai direto para o mapa, sem janela intermediária
  const startCity = () => {
    const g = useGame.getState();
    useSaves.getState().startNewSlot();
    g.newWorld('compacta', 'internacional');
    const pre = useGame.getState();
    pre.savePreTest({ answers: [], correct: 0, total: 0, day: 0 });
    pre.setJourney({ step: 1, started: true, startedAtMs: Date.now() });
    pre.award('primeiro-passo');
    useUI.getState().setHint(null);
    useUI.getState().go('worldmap');
  };
  const open = (k: Key) => { if (k !== 'teste' && !testDone) return; if (k === 'cidades') { startCity(); return; } if (k === 'perfil') { setPerfilOpen(true); return; } setRes(null); setPlaying(k); };
  const fin = (stars: number, _s: number, summary: string) => { earn(30 + stars * 40, 'Jogo concluído'); setRes({ stars, summary }); };

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => (playing ? back() : useUI.getState().back())} aria-label="Voltar">←</button>
        <h1>Novo Invest Games</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        {!playing && !testDone && <div className="notice dark" style={{ maxWidth: 560, margin: '12px auto 0' }}>🧪 Comece pelo <b>Teste inicial</b>: ele é obrigatório e libera todos os jogos.</div>}
        {!playing && (
          <div className="games-stage">
          <div className={`games-char lina ${talk === 'lina' ? 'talking' : ''}`}>
            {LINA_SAYS && <div className="games-say lina-say" role="status">{LINA_SAYS}</div>}
            <LinaVideo clip="inteira" />
          </div>
          <div className="container games-grid" aria-label="Jogos">
            {TILES.map((t) => (
              <button key={t.key} className={`game-tile ${t.key !== 'teste' && !testDone ? 'locked' : ''}`} style={{ ['--tile' as string]: t.color }} onClick={() => open(t.key)} disabled={t.key !== 'teste' && !testDone}>
                <span className="game-ico" aria-hidden="true">{t.key !== 'teste' && !testDone ? '🔒' : t.icon}</span>
                <b>{t.title}</b>
                <small>{t.key === 'teste' ? (testDone ? '✅ Concluído' : 'Obrigatório: faça primeiro') : !testDone ? 'Faça o teste inicial' : t.key === 'perfil' && investor ? `✅ ${investor.profile} · toque para mudar` : t.sub}</small>
              </button>
            ))}
          </div>
          <div className={`games-char lume ${talk === 'lume' ? 'talking' : ''}`}>
            {LUME_SAYS && <div className="games-say lume-say" role="status">{LUME_SAYS}</div>}
            <LumeSVG size={300} talking={talk === 'lume'} />
          </div>
          </div>
        )}
        {perfilOpen && (() => { const n = currentNation(useGame.getState()); return <TravelProfile nation={{ name: n.name, sym: n.sym }} onGo={() => setPerfilOpen(false)} onClose={() => setPerfilOpen(false)} />; })()}
        <Suspense fallback={<div className="escape-loading">Carregando…</div>}>
          {playing === 'teste' && <TesteInicial onExit={back} onDone={() => useGame.getState().markDlg('games-test-done')} />}
          {playing === 'labirinto' && <LabirintoCotas onExit={back} />}
          {playing === 'tabuleiro' && <Tabuleiro onExit={back} />}
          {playing === 'final' && <TesteFinal onExit={back} />}
          {playing === 'pacman' && !res && <div className="escape-root"><PacGame onFinish={fin} onExit={back} /></div>}
          {playing === 'torre' && !res && <div className="escape-root"><CrashGame onFinish={fin} onExit={back} /></div>}
          {playing === 'cambio' && !res && <div className="escape-root"><ExchangeGame onFinish={fin} onExit={back} /></div>}
        </Suspense>
        {res && (
          <div className="panel col" style={{ alignItems: 'center', maxWidth: 480, margin: '20px auto' }}>
            <h2>Fim de jogo!</h2>
            <div><Stars n={res.stars} /></div>
            <p>{res.summary}</p>
            <button className="btn yellow" onClick={() => { const k = playing; setRes(null); setPlaying(null); setTimeout(() => setPlaying(k), 0); }}>↻ Jogar de novo</button>
            <button className="btn ghost" onClick={back}>← Voltar aos jogos</button>
          </div>
        )}
      </div>
    </div>
  );
}
