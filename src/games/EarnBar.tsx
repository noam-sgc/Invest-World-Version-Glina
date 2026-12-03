import { useState } from 'react';
import { useGame } from '../store/game';
import { CURRENCY_NAME, CURRENCY_SYMBOL, localRate, localSymbol, localTie } from '../utils';
import { BASE_FX } from '../data/fx';

/** todas as moedas das cidades (menos a da cidade onde você está) */
const allCur = () => {
  const tie = localTie();
  const inBrazil = localSymbol() === 'R$';
  return Object.keys(BASE_FX)
    .filter((c) => c !== tie && !(c === 'BRX' && inBrazil))
    .map((code) => ({ code, name: (CURRENCY_NAME[code] ?? code).split(' (')[0], sym: CURRENCY_SYMBOL[code] ?? code }));
};

/** Contador de ganhos (com o nome do jogador) e conversor de câmbio ao lado. */
export default function EarnBar() {
  const earned = useGame((s) => s.earned ?? 0);
  const name = useGame((s) => s.profile.name);
  const fx = useGame((s) => s.market.fx);
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState('100');
  const CUR = allCur();
  const [code, setCode] = useState(CUR[0]?.code ?? 'USD');
  const cur = CUR.find((c) => c.code === code) ?? CUR[0];
  // quanto vale 1 unidade da moeda escolhida na moeda da cidade
  const rate = (fx?.[cur.code as keyof typeof fx] ?? 5) / localRate();
  const a = Number(amt.replace(',', '.')) || 0;
  return (
    <>
      <div className="hud-day earn-chip" title="Tudo o que você ganhou nos jogos; vai para o simulador de investimentos">🏆 {name}: <b>{earned.toLocaleString('pt-BR')}</b> ganhos</div>
      <button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Conversor de câmbio" aria-expanded={open} title="Conversor de câmbio">💱</button>
      {open && (
        <div className="conv-panel" role="dialog" aria-label="Conversor de câmbio">
          <b>💱 Conversor de moedas</b>
          <label className="tiny">Valor em {localSymbol()}
            <input className="input" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} />
          </label>
          <select className="input" aria-label="Moeda de destino" value={cur.code} onChange={(e) => setCode(e.target.value)}>
            {CUR.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.sym})</option>)}
          </select>
          <div className="conv-out">{a.toLocaleString('pt-BR')} {localSymbol()} ≈ <b>{cur.sym} {(a / rate).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</b></div>
          <small className="muted">1 {cur.name.toLowerCase()} = {rate.toLocaleString('pt-BR', { maximumFractionDigits: rate < 0.1 ? 4 : 2 })} {localSymbol()}</small>
          <button className="btn xs ghost" onClick={() => setOpen(false)}>Fechar</button>
        </div>
      )}
    </>
  );
}
