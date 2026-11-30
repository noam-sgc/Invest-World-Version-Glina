import { useEffect, useMemo, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import LumeGlobe from '../components/LumeGlobe';
import { ASSET_MAP, EXCHANGES, EXCHANGE_OF } from '../data/assets';
import { COUNTRY_MAP, type Country } from '../data/countries';
import { CITIES, CITY_MAP } from '../data/worldAtlas';
import { currentCity, econOf, nationOfCity } from '../data/places';
import { originalName } from '../data/localMarket';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';
import { fxMoney, money } from '../utils';
import { realMarket } from '../lume/realMarket';
import { applyRealQuotes, currentQuotes, loadRealQuotes, REAL_MIRROR, type RealQuotes } from '../lume/realQuotes';
import { SIGNAL_LABEL, assetSignal, radarCities, radarLocal } from '../lume/radar';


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

/** Planeta Lume: um mundo com a geografia do nosso, mas com países, cidades, bolsas e empresas de nomes fictícios. */
export default function WorldMapScreen() {
  const current = useGame((s) => s.country);
  const track = useGame((s) => s.track);
  const cityNow = useGame((s) => s.city);
  const started = useGame((s) => s.started);
  const homeCity = currentCity({ country: current, city: cityNow }).id;
  const [sel, setSel] = useState<string>(homeCity);
  const [travel, setTravel] = useState(false);
  const [flat, setFlat] = useState(false);
  const [q, setQ] = useState('');
  const [countryF, setCountryF] = useState('');
  const city = CITY_MAP[sel];
  const nation = nationOfCity(city);
  const eco = econOf(nation.name);
  const ratio = eco.inc / eco.cost;
  const hubCountry = city.hub ? COUNTRY_MAP[city.hub] : null;
  const countries = useMemo(() => [...new Set(CITIES.map((c) => c.country))].sort((a, b) => a.localeCompare(b)), []);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return CITIES.filter((c) => (!countryF || c.country === countryF) && (!n || c.name.toLowerCase().includes(n) || c.country.toLowerCase().includes(n)));
  }, [q, countryF]);
  const radarOn = useGame((s) => s.settings.radarOn !== false);
  const setSettings = useGame((s) => s.setSettings);
  // na hora de viajar valem as cotações do dia real (fixas o dia todo); só ao entrar na cidade vale a escala do jogo
  const [rq, setRq] = useState<RealQuotes | null>(currentQuotes());
  const [rqTried, setRqTried] = useState(!!currentQuotes());
  useEffect(() => {
    let alive = true;
    void loadRealQuotes().then((q) => {
      if (!alive) return;
      if (q) setRq(q);
      setRqTried(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  const real = useMemo(() => applyRealQuotes(realMarket(), rq), [rq]);
  const radar = useMemo(() => radarCities(real), [real]);
  const cotas = useGame((s) => s.cotaMarket);
  const cityCotas = cotas.filter((l) => l.cityId === sel);
  const ex = EXCHANGES[city.exch];
  const ids = [...city.companies.map((c) => c.ticker), ...city.assets];
  const flag = nation.flag;

  const go = () => {
    setTravel(true);
    setTimeout(() => {
      useGame.getState().setCity(city.id);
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
              Arraste o Lume para girar o planeta e toque em uma cidade. ⭐ = cidades com identidade própria · todas são jogáveis · 🟢 Solara 🔵 Américas 🟣 Europa e África 🔴 Ásia e Oceania. A geografia lembra a do nosso mundo, mas países, cidades, bolsas, moedas e empresas são fictícios.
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
              <>
                <p className="small" style={{ margin: 0 }}>
                  {city.name} fica em <b>{city.country}</b>, uma nação de economia forte em {nation.sectors.slice(0, 3).join(', ').toLowerCase() || 'serviços'}. Você pode viajar para lá, jogar na cidade em 3D e investir nas empresas dela.
                </p>
                <div className="row wrap" style={{ gap: 6 }}>
                  <span className="chip purple">💱 {nation.curName} ({nation.sym})</span>
                  <span className="chip blue">🏙️ {nation.cityIds.length} cidade(s) no atlas</span>
                </div>
              </>
            )}
            {!radarOn && (
              <div className="card-light small row" style={{ alignItems: 'center' }}>
                <span className="grow">📡 Radar de Bolsa desligado.</span>
                <button className="btn xs yellow" onClick={() => setSettings({ radarOn: true })}>Ativar radar</button>
              </div>
            )}
            {radarOn && track === 'nacional' && (
              <div className="card-light small col" style={{ background: 'linear-gradient(135deg,#0f766e,#1e3a8a)', color: '#fff' }}>
                <div className="row"><div className="bold grow">📡 Radar do Lume · mercado local · {real.label}</div><button className="btn xs light" onClick={() => setSettings({ radarOn: false })}>Desativar</button></div>
                {radarLocal(real, 3).map((sg) => (
                  <div key={sg.id} className="tiny">{SIGNAL_LABEL[sg.level].icon} <b>{ASSET_MAP[sg.id].name}</b>: {sg.reasons.join('; ') || 'condições equilibradas'}</div>
                ))}
                <div className="tiny" style={{ opacity: 0.85 }}>Na modalidade Nacional o radar olha só o seu mercado local. Mude para Internacional para comparar bolsas de várias cidades.</div>
              </div>
            )}
            {radarOn && track !== 'nacional' && (
              <div className="card-light small col" style={{ background: 'linear-gradient(135deg,#0f766e,#1e3a8a)', color: '#fff' }}>
                <div className="row"><div className="bold grow">📡 Radar do Lume · cotações reais de {real.label}</div><button className="btn xs light" onClick={() => setSettings({ radarOn: false })}>Desativar</button></div>
                <div className="tiny" style={{ opacity: 0.9 }}>Aqui valem as cotações do dia real de hoje: não mudam com o relógio do jogo, então o conselho do Lume fica firme. Só ao entrar na cidade vale a escala do jogo. Seu dinheiro só é convertido quando você chega.</div>
                {radar.slice(0, 3).map((p, i) => {
                  const a = ASSET_MAP[p.best.id];
                  return (
                    <button key={p.city.id} className="list-item" style={{ color: '#0f172a' }} onClick={() => setSel(p.city.id)}>
                      <b>{i + 1}º</b>
                      <div className="grow" style={{ minWidth: 0 }}>
                        <div className="bold small">{p.city.name} · {a.market === 'BR' ? originalName(a.id) : a.name} ({a.ticker})</div>
                        <div className="tiny muted">{p.best.reasons.join('; ') || 'condições equilibradas'}</div>
                      </div>
                      <span className="chip green">{SIGNAL_LABEL[p.best.level].icon} {SIGNAL_LABEL[p.best.level].text}</span>
                    </button>
                  );
                })}
                <div className="tiny" style={{ opacity: 0.85 }}>Sinais simples sobre dados fictícios, só para treinar o olhar — não é recomendação.</div>
              </div>
            )}
            <div className="card-light small">
              <div className="bold">⚖️ Ganho × gasto em {nation.short}</div>
              <div className="row wrap" style={{ gap: 6, margin: '4px 0' }}>
                <span className="chip green">💼 Renda ×{eco.inc.toFixed(1)}</span>
                <span className="chip yellow">🛒 Custo de vida ×{eco.cost.toFixed(1)}</span>
                <span className={`chip ${ratio >= 1.2 ? 'green' : ratio >= 0.95 ? 'blue' : 'red'}`}>Sobra ×{ratio.toFixed(2)}</span>
              </div>
              <div className="tiny muted">Comparado com Solara (1.0). {ratio >= 1.2 ? 'A moeda é forte e tudo custa mais, mas a renda cresce mais que o custo: sobra mais dinheiro. Por isso muita gente vai para lá.' : ratio >= 0.95 ? 'Renda e custo andam juntos: sobra quase o mesmo.' : 'Tudo é mais barato, mas a renda é menor: sobra menos para investir.'} Sua empresa aqui vende e gasta nesse nível de preços.</div>
            </div>
            {ex && (
              <div className="card-light small">
                <div className="bold">📈 {ex.name} ({ex.code})</div>
                {ex.kind}. {ex.desc}
              </div>
            )}
            {sel === 'porto-solar' && (
              <div className="card-light small col" style={{ borderLeft: '5px solid #16a34a' }}>
                <div className="bold">📈 São Paulo hoje — ações da bolsa de Porto Solar com cotação real</div>
                {rq ? (
                  (() => {
                    const rows = Object.keys(REAL_MIRROR).filter((id) => rq[id]).sort((a, b) => rq[b].pct - rq[a].pct);
                    const best = rows[0];
                    return (
                      <>
                        {rows.map((id) => (
                          <div key={id} className="row" style={{ gap: 6 }}>
                            <span className="grow"><b>{originalName(id)}</b> <span className="chip blue">{ASSET_MAP[id].ticker}</span></span>
                            <span className="bold" style={{ color: rq[id].pct >= 0 ? '#16a34a' : '#dc2626' }}>{rq[id].pct >= 0 ? '▲' : '▼'} {Math.abs(rq[id].pct).toFixed(2).replace('.', ',')}%</span>
                          </div>
                        ))}
                        <div className="tiny muted">{rq[best].pct >= 0 ? `Destaque positivo de hoje: ${originalName(best)}.` : 'Nenhuma está no positivo hoje; a menos pior é ' + originalName(best) + '.'} São empresas que existem de verdade, com outro nome aqui: a variação é a real do dia (fixada na primeira consulta de hoje).</div>
                      </>
                    );
                  })()
                ) : (
                  <div className="tiny muted">{rqTried ? 'Não consegui buscar a cotação real agora (sem conexão com a fonte pública). Usando a cotação simulada do dia.' : 'Buscando a cotação real do dia…'}</div>
                )}
              </div>
            )}
            <div className="card-light small col">
              <div className="bold">🪙 Mercado de Cotas de {city.name}</div>
              {cityCotas.length === 0 && <span className="muted">Nenhuma empresa listada.</span>}
              {cityCotas.map((l) => {
                const blocked = track === 'nacional' && !!l.currency;
                return (
                  <div key={l.id} className="row wrap" style={{ gap: 6 }}>
                    <div className="grow">
                      <b>{l.name}</b>
                      <div className="tiny muted">{l.segment} · {l.available} cotas à venda · {l.currency ? fxMoney(l.price, l.currency) : money(l.price)} cada</div>
                    </div>
                    <button className="btn xs yellow" disabled={blocked} title={blocked ? 'Disponível na modalidade Internacional' : undefined} onClick={() => useUI.getState().openPhone(l.currency ? 'cotasint' : 'cotas')}>
                      {blocked ? '🔒 Internacional' : 'Ver cotas'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="card-light small col">
              <div className="bold">🏢 Empresas para investir <span className="tiny muted">· cotações reais de {real.label}</span></div>
              {ids.length === 0 && <span className="muted">Sem empresas listadas.</span>}
              {ids.map((id) => {
                const a = ASSET_MAP[id];
                if (!a) return null;
                const p = real.prices[id] ?? a.basePrice;
                const ch = p / (real.open[id] ?? p) - 1;
                const blocked = track === 'nacional' && a.market !== 'BR';
                const sig = radarOn ? assetSignal(real, id) : null;
                return (
                  <div key={id} className="row wrap" style={{ gap: 6 }}>
                    <div className="grow">
                      <b>{a.market === 'BR' ? originalName(id) : a.name}</b> <span className="chip blue">{a.ticker}</span>{sig && <span className="chip" style={{ marginLeft: 4, color: SIGNAL_LABEL[sig.level].color }}>{SIGNAL_LABEL[sig.level].icon} {SIGNAL_LABEL[sig.level].text}</span>}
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
            <button className="btn yellow big block" disabled={travel} onClick={go}>
              {travel ? `✈️ Viajando para ${city.name}…` : city.id === homeCity ? `Entrar em ${city.name}` : started ? `Viajar para ${city.name}` : `Morar em ${city.name}`}
            </button>
            {!started && <div className="notice dark small">🏠 A nação da primeira cidade que você escolher vira o seu <b>país de casa</b>: o modo Nacional usa a moeda e a economia dela.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export { Flag };
