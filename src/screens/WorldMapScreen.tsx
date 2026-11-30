import { useMemo, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import LumeGlobe from '../components/LumeGlobe';
import { ASSET_MAP, EXCHANGES, EXCHANGE_OF } from '../data/assets';
import { COUNTRY_MAP, type Country } from '../data/countries';
import { CITIES, CITY_MAP } from '../data/worldAtlas';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';
import { fxMoney, money } from '../utils';

const PALETTE = ['#16a34a', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#0891b2', '#f97316', '#e5e7eb', '#0f172a', '#db2777'];
const hashStr = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
const flagOf = (country: string): [string, string, string] => {
  const h = hashStr(country);
  return [PALETTE[h % 10], PALETTE[(h >> 3) % 10], PALETTE[(h >> 6) % 10]];
};

function Flag({ c, size = 34 }: { c: Country | { flag: [string, string, string] }; size?: number }) {
  return (
    <svg width={size} height={size * 0.68} viewBox="0 0 30 20" style={{ borderRadius: 4, boxShadow: '0 1px 3px rgba(0,0,0,0.3)', flexShrink: 0 }} aria-hidden>
      <rect width="30" height="20" fill={c.flag[0]} />
      <rect y="6.6" width="30" height="6.8" fill={c.flag[1]} />
      <circle cx="9" cy="10" r="4" fill={c.flag[2]} />
    </svg>
  );
}

const RISK_CHIP = { baixo: 'green', médio: 'yellow', alto: 'red' } as const;
const MARKET_NAME = { BR: 'Real Solario (SR$)', EUA: 'Dólar Siliciano (SD$)', EUROPA: 'Euro Valoriano (EV€) ou Libra Boreal (LB£)', ASIA: 'Iene Zefírio (Z¥)' } as const;

/** Planeta Lume: um mundo com a geografia do nosso, mas com países, cidades, bolsas e empresas de nomes fictícios. */
export default function WorldMapScreen() {
  const current = useGame((s) => s.country);
  const track = useGame((s) => s.track);
  const market = useGame((s) => s.market);
  const homeCity = CITIES.find((c) => c.hub === current)?.id ?? 'porto-solar';
  const [sel, setSel] = useState<string>(homeCity);
  const [travel, setTravel] = useState(false);
  const [flat, setFlat] = useState(false);
  const [q, setQ] = useState('');
  const [countryF, setCountryF] = useState('');
  const city = CITY_MAP[sel];
  const hubCountry = city.hub ? COUNTRY_MAP[city.hub] : null;
  const countries = useMemo(() => [...new Set(CITIES.map((c) => c.country))].sort((a, b) => a.localeCompare(b)), []);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return CITIES.filter((c) => (!countryF || c.country === countryF) && (!n || c.name.toLowerCase().includes(n) || c.country.toLowerCase().includes(n)));
  }, [q, countryF]);
  const ex = EXCHANGES[city.exch];
  const ids = [...city.companies.map((c) => c.ticker), ...city.assets];
  const flag = hubCountry?.flag ?? flagOf(city.country);

  const go = () => {
    if (!city.hub) return;
    setTravel(true);
    setTimeout(() => {
      useGame.getState().setCountry(city.hub!);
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
        <h1 className="grow">🌍 Planeta Lume — {CITIES.length} cidades para conhecer</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container worldmap-grid">
          <div className="worldmap-box">
            <div className="globe-wrap">
              <LumeGlobe cities={CITIES} selected={sel} current={homeCity} onSelect={setSel} flat={flat} />
              <button className="btn sm yellow globe-toggle" onClick={() => setFlat(!flat)}>
                {flat ? '🌍 Ver como globo' : '🗺️ Ver como mapa'}
              </button>
              {travel && <div className="globe-travel">✈️ Viajando para {city.name}…</div>}
            </div>
            <div className="row wrap" style={{ gap: 6, padding: '8px 10px' }}>
              <input className="input grow" style={{ minWidth: 130 }} placeholder="🔎 Buscar cidade ou país" aria-label="Buscar cidade ou país" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="input" aria-label="Filtrar por país" value={countryF} onChange={(e) => setCountryF(e.target.value)} style={{ maxWidth: 190 }}>
                <option value="">Todos os países</option>
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="row wrap" style={{ gap: 5, padding: '0 10px 8px', maxHeight: 120, overflowY: 'auto' }} role="list" aria-label="Cidades">
              {list.map((k) => (
                <button key={k.id} role="listitem" className={`btn xs ${k.id === sel ? 'yellow' : 'light'}`} onClick={() => setSel(k.id)}>
                  {k.hub ? '⭐ ' : ''}{k.name}
                </button>
              ))}
              {!list.length && <span className="small muted">Nenhuma cidade encontrada.</span>}
            </div>
            <div className="tiny muted" style={{ padding: '0 10px 8px' }}>
              Arraste o Lume para girar o planeta e toque em uma cidade. ⭐ = cidades para morar e jogar · 🟢 Solara 🔵 Américas 🟣 Europa e África 🔴 Ásia e Oceania. A geografia lembra a do nosso mundo, mas países, cidades, bolsas, moedas e empresas são fictícios.
            </div>
          </div>
          <div className="panel col country-card">
            <div className="row">
              <Flag c={{ flag }} size={46} />
              <div className="grow">
                <div className="tiny bold" style={{ color: 'var(--yellow)' }}>{(hubCountry?.continent ?? city.country).toUpperCase()}</div>
                <h2 style={{ fontSize: 22 }}>{city.name}</h2>
                <div className="small muted">{city.country}{hubCountry ? ` · “${hubCountry.motto}”` : ''}</div>
              </div>
            </div>
            {hubCountry ? (
              <>
                <p className="small" style={{ margin: 0 }}>{hubCountry.description}</p>
                <div className="row wrap" style={{ gap: 6 }}>
                  <span className="chip blue">👥 Investidores: {hubCountry.profile}</span>
                  <span className={`chip ${RISK_CHIP[hubCountry.risk]}`}>⚠️ Risco {hubCountry.risk}</span>
                  <span className="chip purple">💱 {hubCountry.currency}</span>
                </div>
                <div className="card-light small">
                  <div className="bold">🏛️ Capital e economia</div>
                  {hubCountry.capital}
                  <div className="tiny muted mt">{hubCountry.gdp}</div>
                </div>
              </>
            ) : (
              <p className="small" style={{ margin: 0 }}>
                {city.name} fica em <b>{city.country}</b>. Você ainda não mora aqui, mas pode conhecer a economia da cidade e investir nas empresas dela pela Bolsa. A bolsa de {city.name} negocia em {MARKET_NAME[city.market]}.
              </p>
            )}
            {ex && (
              <div className="card-light small">
                <div className="bold">📈 {ex.name} ({ex.code})</div>
                {ex.kind}. {ex.desc}
              </div>
            )}
            <div className="card-light small col">
              <div className="bold">🏢 Empresas para investir</div>
              {ids.length === 0 && <span className="muted">Sem empresas listadas.</span>}
              {ids.map((id) => {
                const a = ASSET_MAP[id];
                if (!a) return null;
                const p = market.prices[id] ?? a.basePrice;
                const ch = p / (market.open[id] ?? p) - 1;
                const blocked = track === 'nacional' && a.market !== 'BR';
                return (
                  <div key={id} className="row wrap" style={{ gap: 6 }}>
                    <div className="grow">
                      <b>{a.name}</b> <span className="chip blue">{a.ticker}</span>
                      <div className="tiny muted">
                        {a.sector}{EXCHANGE_OF[id] ? ` · ${EXCHANGE_OF[id]}` : ''} · {a.currency === 'BRL' ? money(p) : fxMoney(p, a.currency)}{' '}
                        <span style={{ color: ch >= 0 ? '#16a34a' : '#dc2626' }}>{ch >= 0 ? '▲' : '▼'}{Math.abs(ch * 100).toFixed(2)}%</span>
                      </div>
                    </div>
                    <button
                      className="btn xs yellow"
                      disabled={blocked}
                      title={blocked ? 'Disponível na modalidade Internacional' : undefined}
                      onClick={() => useUI.getState().openPhone(a.market === 'BR' ? 'bolsa' : 'bolsaint', { asset: id })}
                    >
                      {blocked ? '🔒 Internacional' : 'Ver e investir'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <LumeSVG size={56} talking />
              <div className="speech left small" style={{ flex: 1 }}>
                {hubCountry
                  ? <>Em {city.name}, o perfil dos investidores é <b>{hubCountry.profile}</b>. Lembre: nenhum lugar é sempre melhor — compare riscos e objetivos!</>
                  : <>Empresas de países diferentes pagam em moedas diferentes: o <b>câmbio</b> entra na conta do seu ganho. Compare antes de investir!</>}
              </div>
            </div>
            {city.hub ? (
              <button className="btn yellow big block" disabled={travel} onClick={go}>
                {travel ? `✈️ Viajando para ${city.name}…` : city.hub === current ? `Voltar a ${city.name}` : `Viajar para ${city.name}`}
              </button>
            ) : (
              <div className="notice dark small">🧭 Para morar e jogar numa cidade em 3D, escolha uma das cidades com ⭐. As outras você explora aqui e investe pelas bolsas.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export { Flag };
