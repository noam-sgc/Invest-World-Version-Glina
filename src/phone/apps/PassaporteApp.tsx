import { useEffect, useMemo, useState } from 'react';
import { COUNTRY_MAP } from '../../data/countries';
import { foreignActivities, foreignKeys, homeProductName, nationByKey, nationalActivities, placeKey, priceExercise, type Activity } from '../../data/countryActivities';
import { currentNation, homeNationOf } from '../../data/places';
import { CITIES } from '../../data/worldAtlas';
import { useGame } from '../../store/game';
import { toast, useUI } from '../../store/ui';
import { money, num } from '../../utils';

/** Passaporte: atividades do SEU país (nacionais) separadas das dos países do EXTERIOR (internacionais). */
export function PassaporteApp() {
  const s = useGame();
  const home = homeNationOf(s);
  const here = currentNation(s);
  const atHome = here.name === home.name;
  const [tab, setTab] = useState<'casa' | 'fora'>(atHome ? 'casa' : 'fora');
  const [sel, setSel] = useState<string | null>(!atHome ? placeKey(here) : null);
  const done = s.countryDone ?? {};
  const national = useMemo(() => nationalActivities(home, s), [home.name, s.market.selic, s.market.inflation]); // eslint-disable-line react-hooks/exhaustive-deps
  const foreign = foreignKeys(home);
  const nDone = national.filter((a) => done[a.id] !== undefined).length;
  const homeCity = cityName(home.name, true);
  const hereCity = CITIES.find((c) => c.id === (s.city ?? ''))?.name ?? cityName(here.name);

  return (
    <div className="col" style={{ gap: 10 }}>
      <section className="card-light" aria-label="Seu passaporte" style={{ background: 'linear-gradient(135deg,#0f766e,#1e3a8a)', color: '#fff' }}>
        <div className="tiny bold" style={{ opacity: 0.85 }}>PASSAPORTE</div>
        <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 19 }}>{s.profile.name}</div>
        <div className="small">🏠 País de casa: <b>{home.name}</b> · {homeCity} · {home.curName}</div>
        <div className="small">📍 Agora em: <b>{hereCity}</b> ({here.short}){atHome ? ' · em casa' : ' · no exterior'}</div>
      </section>
      <div className="tabs" role="tablist" aria-label="Atividades">
        <button role="tab" aria-selected={tab === 'casa'} className={`tab ${tab === 'casa' ? 'active' : ''}`} onClick={() => { setTab('casa'); setSel(null); }}>
          🏠 Meu país ({nDone}/{national.length})
        </button>
        <button role="tab" aria-selected={tab === 'fora'} className={`tab ${tab === 'fora' ? 'active' : ''}`} onClick={() => setTab('fora')}>
          ✈️ Exterior ({foreign.reduce((a, id) => a + foreignActivities(id).filter((x) => done[x.id] !== undefined).length, 0)}/{foreign.length * 3})
        </button>
      </div>

      {tab === 'casa' && (
        <>
          <div className="notice info small">
            🏠 <b>Atividades nacionais</b>: acontecem em {home.name}, a nação que você escolheu. Aqui o foco é o seu país: reserva, setores da economia, importados, empresa e bolsa locais.
          </div>
          {!atHome && (
            <div className="notice warn small col" style={{ gap: 4 }}>
              <span>Você está fora de casa. Volte a {homeCity} para fazer as atividades nacionais.</span>
              <button className="btn xs yellow" onClick={() => useUI.getState().go('worldmap')}>🌍 Abrir o Planeta Lume</button>
            </div>
          )}
          {national.map((a) => (
            <ActivityCard key={a.id} a={a} present={atHome} />
          ))}
        </>
      )}

      {tab === 'fora' && (
        <>
          {s.track !== 'internacional' && <div className="notice warn small">Os países do exterior fazem parte do <b>Investimento Internacional</b>. Troque a modalidade em ⚙️ Configurações para liberar.</div>}
          {!sel && (
            <>
              <div className="notice info small">
                ✈️ <b>Atividades internacionais</b>: cada país do exterior tem as suas próprias (um cenário local, uma comparação de preços com o câmbio do dia e uma missão). Viaje até lá para fazê-las.
              </div>
              {foreign.map((id) => {
                const c = nationByKey(id);
                const acts = foreignActivities(id);
                const d = acts.filter((x) => done[x.id] !== undefined).length;
                return (
                  <button key={id} className="list-item" onClick={() => setSel(id)}>
                    <div className="asset-logo" style={{ background: `linear-gradient(90deg, ${c.flag[0]} 33%, ${c.flag[1]} 33% 66%, ${c.flag[2]} 66%)`, width: 40, height: 28, borderRadius: 6 }} aria-hidden="true" />
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="bold small">{c.name} {here.name === c.name && <span className="chip green">você está aqui</span>}</div>
                      <div className="tiny muted">{cityName(c.name, true)}{c.cityIds.length > 1 ? ` e mais ${c.cityIds.length - 1}` : ''} · {c.sectors.slice(0, 2).join(', ')} · {c.curName}</div>
                    </div>
                    <div className="right small bold">{d}/3</div>
                  </button>
                );
              })}
            </>
          )}
          {sel && <ForeignCountry id={sel} onBack={() => setSel(null)} />}
        </>
      )}
    </div>
  );
}

function cityName(nationName: string, main = false): string {
  const cs = CITIES.filter((c) => c.country === nationName);
  return (main ? cs.find((c) => c.hub) ?? cs[0] : cs[0])?.name ?? nationName;
}

function ForeignCountry({ id, onBack }: { id: string; onBack: () => void }) {
  const s = useGame();
  const n = nationByKey(id);
  const hub = n.hub ? COUNTRY_MAP[n.hub] : null;
  const acts = foreignActivities(id);
  const here = currentNation(s).name === n.name;
  const cities = CITIES.filter((c) => c.country === n.name);
  return (
    <div className="col" style={{ gap: 8 }}>
      <button className="btn xs light" style={{ alignSelf: 'flex-start' }} onClick={onBack}>← Países do exterior</button>
      <section className="card-light col" style={{ gap: 4, borderLeft: `6px solid ${n.flag[0]}` }}>
        <div className="bold">{n.name}</div>
        <div className="small">{cities.map((c) => c.name).join(' · ')}{hub ? ` · ${hub.continent} · “${hub.motto}”` : ''}</div>
        {hub && <div className="tiny muted">{hub.description}</div>}
        <div className="tiny">Moeda: <b>{n.curName}</b>{hub ? ` · Risco ${hub.risk}` : ''} · Setores: {n.sectors.join(', ')}</div>
      </section>
      {!here && (
        <div className="notice warn small col" style={{ gap: 4 }}>
          <span>Você precisa estar em {n.short} para fazer estas atividades.</span>
          <button className="btn xs yellow" onClick={() => useUI.getState().go('worldmap')}>✈️ Viajar pelo Planeta Lume</button>
        </div>
      )}
      {acts.map((a) => (
        <ActivityCard key={a.id} a={a} present={here} />
      ))}
    </div>
  );
}

function ActivityCard({ a, present }: { a: Activity; present: boolean }) {
  const s = useGame();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const state = s.countryDone?.[a.id];
  const isDone = state !== undefined;
  const px = a.kind === 'precos' ? priceExercise(s, a.country) : null;
  const c = { city: cityName(nationByKey(a.country).name, true), symbol: nationByKey(a.country).sym };

  // missão aplicada: conclui sozinha quando o jogo confere
  useEffect(() => {
    if (a.kind === 'missao' && a.check && !isDone && a.check(s)) useGame.getState().completeActivity(a.id, a.xp, true);
  });

  const pick = (i: number, best: boolean, result: string) => {
    setPicked(i);
    useGame.getState().completeActivity(a.id, a.xp, best);
    toast({ icon: best ? '🎉' : '💡', title: best ? 'Boa escolha!' : 'Veja a explicação', body: result, kind: best ? 'success' : 'info' });
  };

  const priceOpts = px
    ? [
        { text: `Aqui em ${c.city}`, best: px.cheaper === 'aqui' },
        { text: 'Na minha casa', best: px.cheaper === 'casa' },
        { text: 'Praticamente igual', best: px.cheaper === 'igual' },
      ]
    : [];

  return (
    <section className="card-light col" aria-label={a.title} style={{ gap: 6, borderLeft: `5px solid ${isDone ? '#22c55e' : '#6366f1'}` }}>
      <button className="row" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0, cursor: 'pointer' }} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span style={{ fontSize: 26 }} aria-hidden="true">{a.icon}</span>
        <div className="grow">
          <div className="bold">{a.title}</div>
          <div className="tiny muted">{a.kind === 'cenario' ? 'Decisão' : a.kind === 'precos' ? 'Comparação de preços' : 'Missão'} · +{a.xp} XP</div>
        </div>
        {isDone ? <span className="chip green">{state ? '✓ ótimo' : '✓ feita'}</span> : <span className="chip">abrir</span>}
      </button>
      {open && (
        <>
          <div className="small">{a.intro}</div>
          {a.kind === 'cenario' && a.options && (
            <>
              <div className="bold small">{a.question}</div>
              {a.options.map((o, i) => (
                <button
                  key={i}
                  className={`quiz-opt ${picked !== null || isDone ? (o.best ? 'right' : i === picked ? 'wrong' : '') : ''}`}
                  disabled={!present || picked !== null || isDone}
                  onClick={() => pick(i, !!o.best, o.result)}
                >
                  {String.fromCharCode(65 + i)}) {o.text}
                </button>
              ))}
              {picked !== null && a.options[picked] && <div className={`notice ${a.options[picked].best ? 'ok' : 'warn'} small`}>{a.options[picked].result}</div>}
            </>
          )}
          {a.kind === 'precos' && px && (
            <>
              <div className="notice info small">
                {c.city}: {px.produto} custa <b>{c.symbol} {num(px.localPrice, px.localPrice < 10 ? 2 : 0)}</b>. Na sua casa, {homeProductName(a.country)} custa <b>{money(px.homePrice)}</b>.
              </div>
              <div className="bold small">Pelo câmbio de hoje, onde é mais barato?</div>
              {priceOpts.map((o, i) => (
                <button key={i} className={`quiz-opt ${picked !== null || isDone ? (o.best ? 'right' : i === picked ? 'wrong' : '') : ''}`} disabled={!present || picked !== null || isDone} onClick={() => pick(i, o.best, `${c.symbol} ${num(px.localPrice, 0)} valem cerca de ${money(px.localInHome)} na sua moeda. Na sua casa custa ${money(px.homePrice)}: ${px.cheaper === 'aqui' ? 'sai mais barato aqui' : px.cheaper === 'casa' ? 'sai mais barato em casa' : 'dá praticamente no mesmo'}.`)}>
                  {String.fromCharCode(65 + i)}) {o.text}
                </button>
              ))}
              {(picked !== null || isDone) && <div className="notice ok small">{c.symbol} {num(px.localPrice, 0)} ≈ <b>{money(px.localInHome)}</b> na sua moeda. Lembre: ao trocar dinheiro, o spread encarece um pouco.</div>}
            </>
          )}
          {a.kind === 'missao' && (
            <>
              <div className="notice dark small">🎯 {a.todo}</div>
              {a.app && !isDone && (
                <button className="btn xs yellow" onClick={() => useUI.getState().openPhone(a.app!)}>
                  Abrir o app
                </button>
              )}
              {!present && !isDone && <div className="tiny muted">Algumas missões só contam se feitas estando no país.</div>}
            </>
          )}
          {isDone && <div className="notice ok small">💡 {a.lesson}</div>}
        </>
      )}
    </section>
  );
}
