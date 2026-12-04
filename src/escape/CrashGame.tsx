import { ExitButton } from '../components/HudButtons';
import { useEffect, useMemo, useRef, useState } from 'react';
import Stage3D from './Stage3D';
import { buildCrash, type CrashApi } from './scenes';
import { LumeSays, fmt, type PhaseProps } from './common';

const TICKS = 90;
const START_CASH = 5000;
const START_SHARES = 50; // 50 cotas a 100 = 5.000
/** Trajetória fictícia do índice: sobe, despenca (~-45%), fica no fundo assustando e se recupera. */
function makePath(): number[] {
  const p: number[] = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  for (let t = 0; t < TICKS; t++) {
    let base: number;
    if (t < 15) base = 100 + t * 1.2;
    else if (t < 25) base = 118 - (t - 15) * 6.2;
    else if (t < 50) base = 56 + Math.sin((t - 25) * 0.6) * 4 + (t - 25) * 0.15;
    else base = 62 + (t - 50) * 1.3;
    p.push(Math.max(40, base + rnd() * 3));
  }
  return p;
}
const NEWS: [number, string, number][] = [
  [0, 'Tudo calmo no mercado fictício. Você tem 50 cotas do Índice Solar e algum dinheiro guardado em caixa.', 0],
  [15, '🚨 BOMBA! Boatos derrubam os preços: "A bolha estourou!" Todo mundo está vendendo!', 0.6],
  [22, '😱 Pânico total nas manchetes. O medo está no máximo!', 1],
  [30, 'Os preços estão lá embaixo. Muita gente vendeu no susto. Quem tem caixa pode enxergar PREÇOS BARATOS… ou ter medo.', 0.9],
  [45, 'Alguns investidores começam a voltar. O pior parece ter passado, mas ninguém tem certeza.', 0.6],
  [60, 'Os preços sobem aos poucos. Quem ficou calmo começa a respirar.', 0.3],
  [80, 'O mercado quase recuperou o susto. Vamos ver quem manteve a calma!', 0],
];

export default function CrashGame({ onFinish, onExit }: PhaseProps) {
  const api = useRef<CrashApi | null>(null);
  const path = useMemo(makePath, []);
  const [t, setT] = useState(0);
  const [started, setStarted] = useState(false);
  const [cash, setCash] = useState(START_CASH);
  const [shares, setShares] = useState(START_SHARES);
  const [say, setSay] = useState('Sobrevivendo ao Crash! 🌪️ Uma crise fictícia vai acontecer. Vender no pânico faz perder pontos; manter a calma ou comprar mais barato rende a medalha "Mãos de Diamante" 💎. Pronto?');
  const [panic, setPanic] = useState(0);
  const [dipBuys, setDipBuys] = useState(0);
  const [flash, setFlash] = useState('');
  const price = path[Math.min(t, TICKS - 1)];
  const peak = Math.max(...path.slice(0, t + 1));
  const drop = 1 - price / peak;
  const done = useRef(false);
  const fear = useRef(0);
  useEffect(() => { api.current?.setPrice(price / 100); }, [price]);
  useEffect(() => { api.current?.setHolding(shares > 0); }, [shares]);
  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => setT((x) => Math.min(TICKS, x + 1)), 900);
    return () => clearInterval(id);
  }, [started]);
  useEffect(() => {
    const n = NEWS.find((x) => x[0] === t);
    if (n && started) { setSay(n[1]); fear.current = n[2]; api.current?.setFear(n[2]); }
  }, [t, started]);
  const wealth = cash + shares * price;
  useEffect(() => {
    if (t >= TICKS && !done.current) {
      done.current = true;
      const gain = wealth / (START_CASH + START_SHARES * 100) - 1;
      const diamond = panic === 0 && (shares > 0);
      const stars = panic > 0 ? (gain > 0 ? 2 : 1) : diamond && (dipBuys > 0 || gain > -0.02) ? 3 : 2;
      const score = Math.round(Math.max(0, wealth / 10 - panic * 150 + dipBuys * 120 + (diamond ? 150 : 0)));
      setTimeout(() => onFinish(stars, score, `${diamond ? '💎 Mãos de Diamante! ' : ''}Patrimônio final: ${fmt(wealth)} (${gain >= 0 ? '+' : ''}${(gain * 100).toFixed(1)}%). Vendas no pânico: ${panic}. Compras na baixa: ${dipBuys}.`), 600);
    }
  }, [t, wealth, panic, dipBuys, shares, onFinish]);

  const sell = (frac: number) => {
    if (shares <= 0 || !started) return;
    const q = Math.max(1, Math.round(shares * frac));
    setShares(shares - q);
    setCash(cash + q * price);
    if (drop > 0.2) { setPanic((p) => p + 1); setFlash('😰 Venda no pânico! −pontos'); setSay(`Você vendeu com o preço ${Math.round(drop * 100)}% abaixo do pico. Isso transforma uma perda de papel em perda de verdade! Respire fundo.`); }
    else setSay('Venda feita antes da crise ou depois da recuperação: faz parte do planejamento.');
  };
  const buy = (frac: number) => {
    if (cash < price || !started) return;
    const q = Math.max(1, Math.floor((cash * frac) / price));
    setShares(shares + q);
    setCash(cash - q * price);
    if (drop > 0.3) { setDipBuys((d) => d + 1); setFlash('💎 Compra na baixa! +bônus'); setSay('Comprou barato com o mercado em pânico: é a hora em que o preço está em promoção (sempre dentro do seu plano e sem exagerar).'); }
    else setSay('Compra feita. Lembre-se: comprar mais quando todo mundo está eufórico é arriscado.');
  };
  useEffect(() => { if (!flash) return; const id = setTimeout(() => setFlash(''), 1600); return () => clearTimeout(id); }, [flash]);

  const W = 300, H = 90;
  const pts = path.slice(0, t + 1).map((v, i) => `${(i / (TICKS - 1)) * W},${H - ((v - 40) / 90) * H}`).join(' ');
  return (
    <div className="escape-phase">
      <Stage3D<CrashApi> label="Cidade em crise: a torre do preço sobe e desce" build={buildCrash} onReady={(a) => { api.current = a; a.setPrice(1); a.setHolding(true); }} />
      <div className="escape-panel">
        <div className="escape-top"><ExitButton onExit={onExit} title="Sair do jogo" small esc /><span className="chip yellow">Dia {t}/{TICKS}</span>{panic > 0 && <span className="chip red">Pânico ×{panic}</span>}{dipBuys > 0 && <span className="chip blue">💎 Compras na baixa ×{dipBuys}</span>}</div>
        <LumeSays text={say} />
        {flash && <div className="escape-flash">{flash}</div>}
        <svg className="escape-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfico do preço do índice"><polyline points={pts || '0,0'} fill="none" stroke={drop > 0.3 ? '#ef4444' : '#22c55e'} strokeWidth="2.5" /></svg>
        <div className="escape-stats"><span>Preço: <b>{fmt(price, 1)}</b></span><span>Cotas: <b>{shares}</b></span><span>Caixa: <b>{fmt(cash)}</b></span><span>Patrimônio: <b>{fmt(wealth)}</b></span></div>
        {!started ? <button className="btn green big" onClick={() => { setStarted(true); setSay(NEWS[0][1]); }}>Começar ▶</button> : (
          <div className="escape-actions">
            <button className="btn red" onClick={() => sell(1)} disabled={shares <= 0}>😱 Vender tudo</button>
            <button className="btn" onClick={() => sell(0.25)} disabled={shares <= 0}>Vender 25%</button>
            <button className="btn ghost" onClick={() => { setSay('Manter a calma também é uma decisão! 💎'); }}>💎 Manter</button>
            <button className="btn green" onClick={() => buy(0.4)} disabled={cash < price}>🛒 Comprar mais</button>
          </div>
        )}
        <p className="tiny muted">Simulação fictícia e educativa. Não é recomendação de investimento.</p>
      </div>
    </div>
  );
}
