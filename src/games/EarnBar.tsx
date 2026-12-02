import { useState } from 'react';
import { useGame } from '../store/game';
import { localSymbol } from '../utils';

const CUR = [
  { code: 'USD', name: 'Dólar americano', sym: 'US$' },
  { code: 'EUR', name: 'Euro', sym: '€' },
  { code: 'GBP', name: 'Libra esterlina', sym: '£' },
  { code: 'JPY', name: 'Iene', sym: '¥' },
] as const;

/** Contador de ganhos (com o nome do jogador) e conversor de câmbio ao lado. */
export default function EarnBar() {
  const earned = useGame((s) => s.earned ?? 0);
  const name = useGame((s) => s.profile.name);
  const fx = useGame((s) => s.market.fx);
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState('100');
  const [cur, setCur] = useState<(typeof CUR)[number]>(CUR[0]);
  const rate = fx?.[cur.code as keyof typeof fx] ?? 5;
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
          <select className="input" aria-label="Moeda de destino" value={cur.code} onChange={(e) => setCur(CUR.find((c) => c.code === e.target.value)!)}>
            {CUR.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.sym})</option>)}
          </select>
          <div className="conv-out">{a.toLocaleString('pt-BR')} {localSymbol()} ≈ <b>{cur.sym} {(a / rate).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</b></div>
          <small className="muted">1 {cur.name.toLowerCase()} = {rate.toFixed(2)} {localSymbol()}</small>
          <button className="btn xs ghost" onClick={() => setOpen(false)}>Fechar</button>
        </div>
      )}
    </>
  );
}
