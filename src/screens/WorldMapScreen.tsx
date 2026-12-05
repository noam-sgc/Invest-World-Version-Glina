import { ExitButton } from '../components/HudButtons';
import { useMemo, useState } from 'react';
import LumeGlobe from '../components/LumeGlobe';
import { type Country } from '../data/countries';
import { CITIES, CITY_MAP } from '../data/worldAtlas';
import { currentCity, nationOfCity } from '../data/places';
import { useGame } from '../store/game';
import { translate } from '../i18n';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';
import TravelProfile, { GUIDE } from '../components/TravelProfile';
import { toast } from '../store/ui';


function Flag({ c, size = 34 }: { c: Country | { flag: [string, string, string] }; size?: number }) {
  return (
    <svg width={size} height={size * 0.68} viewBox="0 0 30 20" style={{ borderRadius: 4, boxShadow: '0 1px 3px rgba(0,0,0,0.3)', flexShrink: 0 }} aria-hidden>
      <rect width="30" height="20" fill={c.flag[0]} />
      <rect y="6.6" width="30" height="6.8" fill={c.flag[1]} />
      <circle cx="9" cy="10" r="4" fill={c.flag[2]} />
    </svg>
  );
}

/** Planeta Lume: o planeta de um lado e a lista de cidades do outro. */
export default function WorldMapScreen() {
  const current = useGame((s) => s.country);
  const cityNow = useGame((s) => s.city);
  const started = useGame((s) => s.started);
  const homeCity = currentCity({ country: current, city: cityNow }).id;
  const [sel, setSel] = useState<string>(homeCity);
  const [travel, setTravel] = useState(false);
  const [ask, setAsk] = useState(false);
  const [flat, setFlat] = useState(false);
  const [q, setQ] = useState('');
  const [countryF, setCountryF] = useState('');
  const city = CITY_MAP[sel];
  const nation = nationOfCity(city);
  const countries = useMemo(() => [...new Set(CITIES.map((c) => c.country))].sort((a, b) => a.localeCompare(b)), []);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return CITIES.filter((c) => (!countryF || c.country === countryF) && (!n || c.name.toLowerCase().includes(n) || c.country.toLowerCase().includes(n)));
  }, [q, countryF]);

  const go = () => {
    setAsk(false);
    setTravel(true);
    const inv = useGame.getState().investor;
    if (inv) setTimeout(() => toast({ icon: '🧭', title: `Perfil ${inv.profile}: sua orientação`, body: GUIDE[inv.profile][inv.age], kind: 'info' }), 3200);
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
      {ask && <TravelProfile cityName={city.name} nation={{ name: nation.name, sym: nation.sym }} onGo={go} onClose={() => setAsk(false)} />}
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h1 className="grow">🌍 Planeta Lume — {CITIES.length} cidades para conhecer</h1>
        <ExitButton onExit={() => useUI.getState().setExit(true)} title="Sair para a tela inicial" small esc />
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
          </div>
          <div className="panel col worldmap-cities">
            <div className="row" style={{ gap: 10 }}>
              <Flag c={{ flag: nation.flag }} size={46} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="tiny bold" style={{ color: 'var(--yellow)' }}>{translate(city.country).toUpperCase()}</div>
                <h2 style={{ margin: 0 }}>{city.name}</h2>
              </div>
            </div>
            <button className="btn yellow big block" disabled={travel} onClick={() => setAsk(true)}>
              {travel ? `✈️ Viajando para ${city.name}…` : city.id === homeCity ? `Entrar em ${city.name}` : started ? `Viajar para ${city.name}` : `Morar em ${city.name}`}
            </button>
            <div className="row wrap" style={{ gap: 6 }}>
              <input className="input grow" aria-label="Buscar cidade" placeholder="🔎 Buscar cidade ou país" value={q} onChange={(e) => setQ(e.target.value)} style={{ minWidth: 140 }} />
              <select className="input" aria-label="Filtrar por país" value={countryF} onChange={(e) => setCountryF(e.target.value)} style={{ maxWidth: 190 }}>
                <option value="">Todos os países</option>
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="worldmap-list" role="list" aria-label="Cidades">
              {list.map((k) => (
                <button key={k.id} role="listitem" className={`btn xs ${k.id === sel ? 'yellow' : 'light'}`} onClick={() => setSel(k.id)}>
                  {k.hub ? '⭐ ' : ''}{k.name}
                </button>
              ))}
              {!list.length && <span className="small muted">Nenhuma cidade encontrada.</span>}
            </div>
            <div className="tiny muted">
              Arraste o Lume para girar o planeta e toque em uma cidade. ⭐ = cidades com identidade própria · todas são jogáveis · 🟢 Brasil 🔵 Américas 🟣 Europa e África 🔴 Ásia e Oceania.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Flag };
