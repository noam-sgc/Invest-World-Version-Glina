import { useEffect, useState } from 'react';

export const ASSET_COLOR: Record<string, string> = { cota: '#a855f7', acao: '#f97316', dolar: '#16a34a', lci: '#06b6d4', tesouro: '#2563eb' };
export const ASSET_RISK: Record<string, 1 | 2 | 3> = { tesouro: 1, lci: 1, dolar: 2, acao: 3, cota: 3 };
const RISK_TXT = ['', 'Risco baixo', 'Risco médio', 'Risco alto'];
const RISK_COL = ['', '#16a34a', '#f59e0b', '#dc2626'];

export function RiskBadge({ id }: { id: string }) {
  const r = ASSET_RISK[id] ?? 2;
  return (
    <span className="tab-risk" style={{ color: RISK_COL[r] }} title={RISK_TXT[r]}>
      {[1, 2, 3].map((i) => <i key={i} style={{ background: i <= r ? RISK_COL[r] : 'rgba(255,255,255,.18)', height: 4 + i * 3 }} />)}
      <em>{RISK_TXT[r]}</em>
    </span>
  );
}

/** Trilha das rodadas: um ícone por casa, com a atual em destaque. */
export function RoundTrack({ icons, cur, labels }: { icons: string[]; cur: number; labels: string[] }) {
  return (
    <ol className="tab-track" aria-label="Rodadas">
      {icons.map((ic, i) => (
        <li key={i} className={i < cur ? 'done' : i === cur ? 'now' : ''} title={`${i + 1}. ${labels[i]}`}>
          <span>{i < cur ? '✓' : ic}</span>
        </li>
      ))}
    </ol>
  );
}

/** Gráfico de linha do patrimônio ao longo das rodadas. */
export function Sparkline({ data, w = 220, h = 54 }: { data: number[]; w?: number; h?: number }) {
  if (data.length < 2) return <div className="tab-spark-empty">O gráfico aparece depois da 1ª rodada</div>;
  const min = Math.min(...data), max = Math.max(...data);
  const sx = (i: number) => 4 + (i / (data.length - 1)) * (w - 8);
  const sy = (v: number) => h - 6 - ((v - min) / (max - min || 1)) * (h - 14);
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const up = data[data.length - 1] >= data[0];
  const col = up ? '#4ade80' : '#f87171';
  return (
    <svg className="tab-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="tabsg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".45" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${sx(data.length - 1)},${h} L${sx(0)},${h} Z`} fill="url(#tabsg)" />
      <path d={d} fill="none" stroke={col} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={sx(data.length - 1)} cy={sy(data[data.length - 1])} r="3.5" fill="#fff" stroke={col} strokeWidth="2" />
    </svg>
  );
}

/** Barra empilhada: quanto do patrimônio está em cada ativo (e em dinheiro). */
export function AllocBar({ parts }: { parts: { id: string; label: string; icon: string; v: number }[] }) {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1;
  const vis = parts.filter((p) => p.v > 0.5);
  return (
    <div className="tab-alloc">
      <div className="tab-alloc-bar">
        {vis.map((p) => <span key={p.id} style={{ width: `${(p.v / tot) * 100}%`, background: ASSET_COLOR[p.id] ?? '#94a3b8' }} title={`${p.label}: ${Math.round((p.v / tot) * 100)}%`} />)}
      </div>
      <div className="tab-alloc-leg">
        {vis.map((p) => <span key={p.id}><i style={{ background: ASSET_COLOR[p.id] ?? '#94a3b8' }} />{p.icon} {Math.round((p.v / tot) * 100)}%</span>)}
      </div>
    </div>
  );
}

/**
 * Roleta da probabilidade: a fatia azul é a chance do evento acontecer.
 * A agulha gira e para dentro da fatia do resultado já sorteado.
 */
export function ProbWheel({ p, happened, onDone }: { p: number; happened: boolean; onDone: () => void }) {
  const [angle, setAngle] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    // fatia "acontece" vai de 0 a p*360 graus; escolhe um ponto dentro da fatia certa
    const a0 = happened ? 0 : p * 360, a1 = happened ? p * 360 : 360;
    const land = a0 + (a1 - a0) * (0.2 + Math.random() * 0.6);
    const t1 = setTimeout(() => setAngle(360 * 5 + land), 60);
    const t2 = setTimeout(() => { setDone(true); onDone(); }, 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const R = 70, C = 80;
  const end = p * Math.PI * 2;
  const x = C + R * Math.sin(end), y = C - R * Math.cos(end);
  const large = p > 0.5 ? 1 : 0;
  return (
    <div className={`tab-wheel ${done ? 'done' : ''}`}>
      <svg viewBox="0 0 160 160" width="160" height="160" aria-hidden="true">
        <circle cx={C} cy={C} r={R + 6} fill="#0b1a4a" stroke="#facc15" strokeWidth="3" />
        <circle cx={C} cy={C} r={R} fill="#64748b" />
        {p >= 0.999 ? <circle cx={C} cy={C} r={R} fill="#2563eb" /> : <path d={`M${C},${C} L${C},${C - R} A${R},${R} 0 ${large} 1 ${x},${y} Z`} fill="#2563eb" />}
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <line key={i} x1={C + (R - 8) * Math.sin(a)} y1={C - (R - 8) * Math.cos(a)} x2={C + R * Math.sin(a)} y2={C - R * Math.cos(a)} stroke="rgba(255,255,255,.5)" strokeWidth="2" />;
        })}
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '80px 80px', transition: 'transform 2.2s cubic-bezier(.17,.67,.2,1)' }}>
          <polygon points={`${C - 5},${C} ${C + 5},${C} ${C},${C - R + 4}`} fill="#facc15" stroke="#7c2d12" strokeWidth="1" />
        </g>
        <circle cx={C} cy={C} r="9" fill="#facc15" stroke="#7c2d12" strokeWidth="2" />
      </svg>
      <div className="tab-wheel-leg">
        <span><i style={{ background: '#2563eb' }} />Acontece ({Math.round(p * 100)}%)</span>
        <span><i style={{ background: '#64748b' }} />Não acontece ({100 - Math.round(p * 100)}%)</span>
      </div>
    </div>
  );
}

/** Barra de variação de um ativo na rodada (azul sobe, vermelho cai). */
export function DeltaBar({ v, max = 8 }: { v: number; max?: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 50); return () => clearTimeout(t); }, []);
  const wpc = Math.min(50, (Math.abs(v) / max) * 50);
  return (
    <div className="tab-delta">
      <span className="mid" />
      <span className="bar" style={{ background: v < 0 ? '#dc2626' : '#2563eb', width: on ? `${wpc}%` : 0, left: v < 0 ? `${50 - (on ? wpc : 0)}%` : '50%' }} />
    </div>
  );
}

export type Medal = { icon: string; name: string; desc: string; got: boolean };
export function Medals({ list }: { list: Medal[] }) {
  return (
    <div className="tab-medals">
      {list.map((m) => (
        <div key={m.name} className={`tab-medal ${m.got ? 'got' : ''}`} title={m.desc}>
          <span>{m.got ? m.icon : '🔒'}</span>
          <b>{m.name}</b>
          <small>{m.desc}</small>
        </div>
      ))}
    </div>
  );
}
