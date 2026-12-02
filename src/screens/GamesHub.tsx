import { Suspense, lazy, useEffect, useState } from 'react';
import { useUI } from '../store/ui';
import { useGame } from '../store/game';
import DuoDialog from '../components/DuoDialog';
import { Stars } from '../escape/common';

const TesteInicial = lazy(() => import('../games/TesteInicial'));
const LabirintoCotas = lazy(() => import('../games/LabirintoCotas'));
const BatalhaFinanceira = lazy(() => import('../games/BatalhaFinanceira'));
const PacGame = lazy(() => import('../escape/PacGame'));
const ExchangeGame = lazy(() => import('../escape/ExchangeGame'));

type Key = 'teste' | 'cidades' | 'pacman' | 'labirinto' | 'cambio' | 'tabuleiro';
const TILES: { key: Key; icon: string; title: string; sub: string; color: string }[] = [
  { key: 'teste', icon: '🧪', title: 'Teste inicial', sub: 'Veja o que você já sabe', color: '#7c3aed' },
  { key: 'cidades', icon: '🏙️', title: 'Cidades do Dinheiro', sub: 'Passeie, aprenda e invista', color: '#0ea5e9' },
  { key: 'pacman', icon: '🟡', title: 'Pac-Man dos Impostos', sub: 'Colete e fuja dos impostos', color: '#f59e0b' },
  { key: 'labirinto', icon: '🚪', title: 'Labirinto das Cotas', sub: 'Uma porta por alternativa', color: '#16a34a' },
  { key: 'cambio', icon: '👾', title: 'Monstro do Câmbio', sub: 'Dólar, IOF e spread', color: '#db2777' },
  { key: 'tabuleiro', icon: '⚓', title: 'Tabuleiro do Investidor', sub: 'Batalha financeira vs bot', color: '#2563eb' },
];

const HUB_DLG = [
  { who: 'lina' as const, text: 'Aqui no Novo Invest Games você escolhe como quer aprender.' },
  { who: 'lume' as const, text: 'E de forma divertida! Vamos testar nossos conhecimentos para começar.' },
];

/** Novo Invest Games: seis jogos clicáveis, com a Lina e o Lume dando as boas-vindas. */
export default function GamesHub() {
  const [intro, setIntro] = useState(() => !(useGame.getState().dlgSeen ?? []).includes('games-hub'));
  const [playing, setPlaying] = useState<Key | null>(null);
  const [res, setRes] = useState<{ stars: number; summary: string } | null>(null);
  useEffect(() => { if (!intro) useGame.getState().markDlg('games-hub'); }, [intro]);
  const back = () => { setPlaying(null); setRes(null); };
  const open = (k: Key) => { if (k === 'cidades') { useUI.getState().go('newworld'); return; } setRes(null); setPlaying(k); };
  const fin = (stars: number, _s: number, summary: string) => setRes({ stars, summary });

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => (playing ? back() : useUI.getState().back())} aria-label="Voltar">←</button>
        <h1>Novo Invest Games</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        {!playing && (
          <div className="container games-grid" aria-label="Jogos">
            {TILES.map((t) => (
              <button key={t.key} className="game-tile" style={{ ['--tile' as string]: t.color }} onClick={() => open(t.key)}>
                <span className="game-ico" aria-hidden="true">{t.icon}</span>
                <b>{t.title}</b>
                <small>{t.sub}</small>
              </button>
            ))}
          </div>
        )}
        <Suspense fallback={<div className="escape-loading">Carregando…</div>}>
          {playing === 'teste' && <TesteInicial onExit={back} />}
          {playing === 'labirinto' && <LabirintoCotas onExit={back} />}
          {playing === 'tabuleiro' && <BatalhaFinanceira onExit={back} />}
          {playing === 'pacman' && !res && <div className="escape-root"><PacGame onFinish={fin} onExit={back} /></div>}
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
      {intro && <DuoDialog lines={HUB_DLG} title="Novo Invest Games" doneLabel="Bora!" onDone={() => setIntro(false)} />}
    </div>
  );
}
