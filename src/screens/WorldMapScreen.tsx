import { useState } from 'react';
import { LumeSVG } from '../components/Characters';
import LumeGlobe from '../components/LumeGlobe';
import { COUNTRIES, COUNTRY_MAP, type Country, type CountryId } from '../data/countries';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';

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
  const [sel, setSel] = useState<CountryId>(current ?? 'solara');
  const [travel, setTravel] = useState(false);
  const [flat, setFlat] = useState(false);
  const c = COUNTRY_MAP[sel];

  const go = () => {
    setTravel(true);
    setTimeout(() => {
      useGame.getState().setCountry(sel);
      const ui = useUI.getState();
      ui.enterBuilding(null);
      ui.go('world');
      setTimeout(() => useSaves.getState().checkpoint(), 500);
    }, 1400);
  };

  return (
    <div className="page worldmap-page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h1 className="grow">🌍 Planeta Lume — escolha sua cidade</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container worldmap-grid">
          <div className="worldmap-box">
            <div className="globe-wrap">
              <LumeGlobe countries={COUNTRIES} selected={sel} current={current} onSelect={setSel} flat={flat} />
              <button className="btn sm yellow globe-toggle" onClick={() => setFlat(!flat)}>
                {flat ? '🌍 Ver como globo' : '🗺️ Ver como mapa'}
              </button>
              {travel && <div className="globe-travel">✈️ Viajando para {c.city}…</div>}
            </div>
            <div className="row wrap" style={{ gap: 6, padding: '8px 10px' }}>
              {COUNTRIES.map((k) => (
                <button key={k.id} className={`btn xs ${k.id === sel ? 'yellow' : 'light'}`} onClick={() => setSel(k.id)}>
                  <Flag c={k} size={16} /> {k.city}
                </button>
              ))}
            </div>
            <div className="tiny muted" style={{ padding: '0 10px 8px' }}>Arraste o Lume para girar o planeta e toque em uma cidade. Todos os países, empresas, moedas e números são fictícios.</div>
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
