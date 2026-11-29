import { useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { COUNTRIES, COUNTRY_MAP, type Country, type CountryId } from '../data/countries';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';

function Flag({ c, size = 34 }: { c: Country; size?: number }) {
  return (
    <svg width={size} height={size * 0.68} viewBox="0 0 30 20" style={{ borderRadius: 4, boxShadow: '0 1px 3px rgba(0,0,0,0.3)', flexShrink: 0 }} aria-hidden>
      <rect width="30" height="20" fill={c.flag[0]} />
      <rect y="6.6" width="30" height="6.8" fill={c.flag[1]} />
      <circle cx="9" cy="10" r="4" fill={c.flag[2]} />
    </svg>
  );
}

const RISK_CHIP = { baixo: 'green', médio: 'yellow', alto: 'red' } as const;

/** Mapa-múndi de países fictícios: escolha onde sua jornada de investidor acontece. */
export default function WorldMapScreen() {
  const current = useGame((s) => s.country);
  const mode = useGame((s) => s.mode);
  const preTest = useGame((s) => s.preTest);
  const [sel, setSel] = useState<CountryId>(current ?? 'solara');
  const [travel, setTravel] = useState(false);
  const c = COUNTRY_MAP[sel];

  const go = () => {
    setTravel(true);
    setTimeout(() => {
      useGame.getState().setCountry(sel);
      const ui = useUI.getState();
      ui.enterBuilding(null);
      if (mode === 'completa' && !preTest) ui.go('pretest');
      else ui.go('world');
    }, 1400);
  };

  return (
    <div className="page worldmap-page">
      <div className="page-head">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h2 className="grow">🌍 Mapa do Mundo — escolha seu destino</h2>
      </div>
      <div className="page-body">
        <div className="container worldmap-grid">
          <div className="worldmap-box">
            <svg viewBox="0 0 100 80" className="worldmap-svg" role="img" aria-label="Mapa-múndi de países fictícios">
              <defs>
                <radialGradient id="ocean" cx="50%" cy="45%" r="75%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#1e3a8a" />
                </radialGradient>
                <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#86efac" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>
              </defs>
              <rect width="100" height="80" fill="url(#ocean)" />
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={`h${i}`} x1="0" x2="100" y1={i * 10} y2={i * 10} stroke="#bae6fd" strokeOpacity="0.15" strokeWidth="0.2" />
              ))}
              {Array.from({ length: 11 }).map((_, i) => (
                <line key={`v${i}`} y1="0" y2="80" x1={i * 10} x2={i * 10} stroke="#bae6fd" strokeOpacity="0.15" strokeWidth="0.2" />
              ))}
              {/* continentes fictícios */}
              <path d="M6 22 Q12 12 26 15 Q34 20 30 32 Q24 42 14 40 Q4 34 6 22 Z" fill="url(#land)" stroke="#166534" strokeWidth="0.4" />
              <path d="M22 50 Q32 46 38 54 Q40 66 34 76 Q26 72 24 64 Q20 56 22 50 Z" fill="url(#land)" stroke="#166534" strokeWidth="0.4" />
              <path d="M42 18 Q54 12 62 20 Q60 30 52 34 Q44 32 42 18 Z" fill="url(#land)" stroke="#166534" strokeWidth="0.4" />
              <path d="M52 52 Q64 48 72 56 Q70 70 62 74 Q54 70 52 52 Z" fill="url(#land)" stroke="#166534" strokeWidth="0.4" />
              <path d="M70 20 Q86 14 94 26 Q92 42 82 44 Q72 38 70 20 Z" fill="url(#land)" stroke="#166534" strokeWidth="0.4" />
              <ellipse cx="84" cy="70" rx="7" ry="4" fill="url(#land)" stroke="#166534" strokeWidth="0.4" />
              <ellipse cx="90" cy="62" rx="2.5" ry="1.6" fill="url(#land)" />
              {/* rota de viagem */}
              {current && current !== sel && (
                <path
                  d={`M${COUNTRY_MAP[current].map.x} ${COUNTRY_MAP[current].map.y} Q ${(COUNTRY_MAP[current].map.x + c.map.x) / 2} ${Math.min(COUNTRY_MAP[current].map.y, c.map.y) - 14} ${c.map.x} ${c.map.y}`}
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="0.6"
                  strokeDasharray="1.5 1"
                />
              )}
              {COUNTRIES.map((k) => (
                <g key={k.id} onClick={() => setSel(k.id)} style={{ cursor: 'pointer' }}>
                  {sel === k.id && (
                    <circle cx={k.map.x} cy={k.map.y} r="5" fill="#fde047" opacity="0.35">
                      <animate attributeName="r" values="3.5;6;3.5" dur="1.6s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <circle cx={k.map.x} cy={k.map.y} r="3" fill={k.flag[0]} stroke="#fff" strokeWidth="0.7" />
                  <circle cx={k.map.x} cy={k.map.y} r="1.2" fill={k.flag[2]} />
                  <rect x={k.map.x - 9} y={k.map.y + 3.6} width="18" height="4.4" rx="2" fill="#0b1a4a" opacity="0.85" />
                  <text x={k.map.x} y={k.map.y + 6.8} textAnchor="middle" fontSize="2.6" fontWeight={800} fill="#fff">{k.city}</text>
                </g>
              ))}
              {travel && (
                <text x={c.map.x} y={c.map.y - 5} textAnchor="middle" fontSize="6">
                  ✈️
                  <animate attributeName="y" values={`${c.map.y - 14};${c.map.y - 4}`} dur="1.3s" fill="freeze" />
                </text>
              )}
            </svg>
            <div className="tiny muted" style={{ padding: '6px 10px' }}>Toque em um país. Todos os países, empresas, moedas e números são fictícios.</div>
          </div>
          <div className="panel col country-card">
            <div className="row">
              <Flag c={c} size={46} />
              <div className="grow">
                <div className="tiny bold" style={{ color: 'var(--yellow)' }}>{c.continent.toUpperCase()}</div>
                <h2 style={{ fontSize: 22 }}>{c.name}</h2>
                <div className="small muted">Cidade: <b style={{ color: '#fff' }}>{c.city}</b> · “{c.motto}”</div>
              </div>
            </div>
            <p className="small" style={{ margin: 0 }}>{c.description}</p>
            <div className="row wrap" style={{ gap: 6 }}>
              <span className="chip blue">👥 Investidores: {c.profile}</span>
              <span className={`chip ${RISK_CHIP[c.risk]}`}>⚠️ Risco {c.risk}</span>
              <span className="chip purple">💱 {c.currency}</span>
            </div>
            <div className="card-light small">
              <div className="bold">🏛️ Capital e economia</div>
              {c.capital}
              <div className="tiny muted mt">{c.gdp}</div>
            </div>
            <div className="card-light small">
              <div className="bold">🏢 Empresas de lá</div>
              {c.companies.map((e) => (
                <div key={e.name} className="row">
                  <span className="grow">{e.name}</span>
                  <span className="chip blue">{e.ticker ?? e.sector}</span>
                </div>
              ))}
            </div>
            <div className="card-light small">
              <div className="bold">💡 O que há para investir</div>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                {c.invest.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <LumeSVG size={56} talking />
              <div className="speech left small" style={{ flex: 1 }}>
                Em {c.city}, o perfil dos investidores é <b>{c.profile}</b>. Lembre: nenhum lugar é sempre melhor — compare riscos e objetivos!
              </div>
            </div>
            <button className="btn yellow big block" disabled={travel} onClick={go}>
              {travel ? `✈️ Viajando para ${c.city}…` : `Viajar para ${c.city}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Flag };
