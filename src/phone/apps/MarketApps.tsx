import { currentCity, currentNation, homeNationOf } from '../../data/places';
import { SIGNAL_LABEL, assetSignal, radarCities, radarLocal } from '../../lume/radar';
import { EXCHANGE_FEES, tradeFee } from '../../data/exchange';
import { useState } from 'react';
import { LineChart, MultiLine, Sparkline } from '../../components/Charts';
import { NumberInput, RadarToggle } from '../../components/Common';
import { ASSETS, ASSET_MAP, EXCHANGES, EXCHANGE_OF, FIXED_INCOME, FI_MAP, KIND_LABEL, MARKET_LABEL } from '../../data/assets';
import { fxAsk, fxBid, nationRate, priceBRL, useGame } from '../../store/game';
import { toast, useUI } from '../../store/ui';
import type { AssetDef, Currency, Market } from '../../types';
import { GlobalExchangeGuide, MiniCard } from './Explainers';
import { localize, CURRENCY_SYMBOL, CURRENCY_CODE, CURRENCY_FLAG, CURRENCY_NAME, dateLabel, fromLocal, fxMoney, localRate, localSymbol, localTie, money, num, pct, priceMoney } from '../../utils';

const MARKET_COLOR: Record<Market, string> = { BR: '#16a34a', EUA: '#2563eb', EUROPA: '#7c3aed', ASIA: '#dc2626' };

const localFmt = (a: AssetDef, v: number) => (a.currency === 'BRL' ? money(v) : fxMoney(v, a.currency));

export function BolsaApp({ scope = 'local' }: { scope?: 'local' | 'global' } = {}) {
  const params = useUI((s) => s.phoneParams);
  const global = scope === 'global';
  const [sel, setSel] = useState<string | null>(params.asset ?? null);
  const [search, setSearch] = useState('');
  const radarOn = useGame((s) => s.settings.radarOn === true);
  const [tab, setTab] = useState<Market | 'fundos' | 'indices' | 'comparar' | 'ensina'>(global ? 'EUA' : 'BR');
  const fxBalance = useGame((s) => s.fxBalance);
  const market = useGame((s) => s.market);
  const positions = useGame((s) => s.positions);
  const myCo = useGame((s) => s.company);
  const myOthers = useGame((s) => s.otherCompanies);
  const myListed = [myCo, ...(myOthers ?? [])].filter((c): c is NonNullable<typeof c> => !!c && !!c.ipo && !!c.ipo.currency === global);

  if (sel) return <AssetDetail id={sel} onBack={() => setSel(null)} />;

  // moeda da cidade onde você está: os ativos nela são do mercado local (sem câmbio); a Bolsa Mundial mostra só os de outras moedas
  const homeCur = currentNation(useGame.getState()).tie;
  const isLocal = (a: AssetDef) => a.market === 'BR' || (!!homeCur && a.currency === homeCur);
  const list = ASSETS.filter((a) => {
    if (tab === 'comparar' || tab === 'ensina') return false;
    if (global && isLocal(a)) return false;
    if (tab === 'indices') return a.kind === 'indice' && (global || isLocal(a));
    if (tab === 'fundos') return (a.kind === 'etf' || a.kind === 'fii') && (global || isLocal(a));
    if (tab === 'BR') return isLocal(a) && a.kind !== 'indice' && a.kind !== 'etf' && a.kind !== 'fii';
    return a.market === tab && a.kind !== 'indice';
  }).filter((a) => { const n = search.trim().toLowerCase(); return !n || `${a.name} ${a.ticker} ${a.sector}`.toLowerCase().includes(n); });

  return (
    <>
      {global ? (
        <>
          <div className="card-light row" style={{ background: 'linear-gradient(135deg,#0e7490,#1e1b4b)', color: '#fff', alignItems: 'center' }}>
            <span style={{ fontSize: 30 }}>🌐</span>
            <div className="grow">
              <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 18 }}>Bolsa Mundial · corretora internacional</div>
              <div className="tiny" style={{ opacity: 0.85 }}>Compre ações e ETFs de dezenas de empresas das bolsas do Planeta Lume (veja todas as cidades no Mapa). Você paga na moeda de cada bolsa: compre-a antes no Câmbio.</div>
            </div>
          </div>
          <div className="card-light row wrap small" style={{ gap: 8 }}>
            <b>Seus saldos:</b>
            {(Object.keys(fxBalance) as Currency[]).filter((c) => (fxBalance[c] ?? 0) > 0.001).map((c) => (
              <span key={c} className="chip">{CURRENCY_FLAG[c]} {fxMoney(fxBalance[c] ?? 0, c)}</span>
            ))}
            {(Object.keys(fxBalance) as Currency[]).every((c) => (fxBalance[c] ?? 0) <= 0.001) && <span className="muted">nenhuma moeda estrangeira ainda</span>}
            <button className="btn xs yellow" onClick={() => useUI.getState().openPhone('cambio')}>💱 Ir ao Câmbio</button>
          </div>
        </>
      ) : (
        <div className="card-light row" style={{ background: 'linear-gradient(135deg,#6d28d9,#1e1b4b)', color: '#fff', alignItems: 'center' }}>
          <span style={{ fontSize: 30 }}>💹</span>
          <div className="grow">
            <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 18 }}>IW Investimentos</div>
            <div className="tiny" style={{ opacity: 0.85 }}>{localize('Sua corretora no mercado local: leva suas ordens à B3 — Bolsa do Brasil. A IW também tem ações na Bolsa: IWIN3.')}</div>
          </div>
          <button className="btn xs yellow" onClick={() => setSel('IWIN3')}>IWIN3</button>
        </div>
      )}
      {myListed.length > 0 && (
        <div className="card-light col" style={{ gap: 6 }}>
          <div className="bold small">⭐ Minhas empresas na Bolsa</div>
          {myListed.map((c) => (
            <button key={c.id} className="list-item" onClick={() => { const g = useGame.getState(); if (g.company?.id !== c.id) g.switchCompany(c.id); useUI.getState().openPhone('empresa'); }}>
              <div className="asset-logo" style={{ background: c.color }}>⭐</div>
              <div className="grow">
                <div className="bold small">{c.ipo!.ticker} · {c.name}</div>
                <div className="tiny muted">Você tem {((c.ipo!.ownerShares / c.ipo!.totalShares) * 100).toFixed(0)}% · {c.ipo!.totalShares} ações</div>
              </div>
              <div className="right small bold">{priceMoney(c.ipo, c.ipo!.price)}</div>
            </button>
          ))}
        </div>
      )}
      <RadarToggle />
      {radarOn && <section className="card-light col" aria-label="Radar do Lume" style={{ gap: 6, background: 'linear-gradient(135deg,#0f766e,#1e3a8a)', color: '#fff' }}>
        <div className="row"><div className="bold grow">📡 Radar do Lume · dia {useGame.getState().day} do jogo</div><button className="btn xs light" onClick={() => useGame.getState().setSettings({ radarOn: false })}>Desativar</button></div>
        {(global ? radarCities(market).slice(0, 3).map((p) => ({ id: p.best.id, sub: p.city.name, level: p.best.level, why: p.best.reasons[0] })) : radarLocal(market, 3).map((x) => ({ id: x.id, sub: 'mercado local', level: x.level, why: x.reasons[0] }))).map((r) => (
          <button key={r.id} className="list-item" style={{ color: '#0f172a' }} onClick={() => setSel(r.id)}>
            <span aria-hidden="true">{SIGNAL_LABEL[r.level].icon}</span>
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="bold small">{ASSET_MAP[r.id].name} ({ASSET_MAP[r.id].ticker})</div>
              <div className="tiny muted">{r.sub}{r.why ? ` · ${r.why}` : ''}</div>
            </div>
          </button>
        ))}
        <div className="tiny" style={{ opacity: 0.85 }}>{global ? 'As melhores oportunidades do dia entre as bolsas das cidades (veja no Mapa para onde ir). ' : ''}Os sinais mudam todo dia.</div>
      </section>}
      <div className="tabs" role="tablist" aria-label="Seções">
        {((global ? ['EUA', 'EUROPA', 'ASIA', 'fundos', 'indices', 'ensina'] : ['BR', 'fundos', 'indices', 'comparar', 'ensina']) as ('BR' | 'EUA' | 'EUROPA' | 'ASIA' | 'fundos' | 'indices' | 'comparar' | 'ensina')[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'fundos' ? '🧺 ETFs/FIIs' : t === 'indices' ? '🌡️ Índices' : t === 'comparar' ? '⚖️ Comparar' : t === 'ensina' ? '🎓 Como funciona' : MARKET_LABEL[t]}
          </button>
        ))}
      </div>
      {tab === 'ensina' && (global ? <GlobalExchangeGuide /> : <div className="col" style={{ gap: 10 }}><MiniCard id="mercado" open /><MiniCard id="comprar" /></div>)}
      {tab !== 'BR' && tab !== 'fundos' && tab !== 'indices' && tab !== 'comparar' && tab !== 'ensina' && (
        <div className="notice info small">
          Ativos {tab === 'EUA' ? 'das Américas' : tab === 'EUROPA' ? 'da Europa e da África' : 'da Ásia e da Oceania'}: cada um é negociado na moeda do seu país ({[...new Set(list.map((a) => a.currency))].map((c) => CURRENCY_CODE[c] ?? c).join(', ')}). Compre a moeda no app Câmbio antes de comprar.
          {global && homeCur && <> Os ativos em {CURRENCY_NAME[homeCur]?.split(' (')[0] ?? homeCur}, a moeda de onde você está, ficam no IW Investimentos: não faz sentido fazer câmbio para a moeda que você já tem.</>}
        </div>
      )}
      {tab === 'indices' && <div className="notice info small">Índices são "termômetros" do mercado. Não dá para comprar um índice diretamente: compra-se um ETF que o acompanha.</div>}
      {tab === 'comparar' && <CompareAssets />}
      {tab !== 'ensina' && tab !== 'comparar' && (
        <input className="input" placeholder="🔎 Buscar empresa, setor ou código" aria-label="Buscar ativo" value={search} onChange={(e) => setSearch(e.target.value)} />
      )}
      {list.map((a) => {
        const p = market.prices[a.id];
        const ch = p / market.open[a.id] - 1;
        return (
          <button key={a.id} className="list-item" onClick={() => setSel(a.id)}>
            <div className="asset-logo" style={{ background: MARKET_COLOR[a.market] }}>{a.ticker.slice(0, 4)}</div>
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="bold small">{a.ticker} <span className="chip blue">{KIND_LABEL[a.kind]}</span>{(() => { const sg = a.kind === 'indice' || !radarOn ? null : assetSignal(market, a.id); return sg ? <span className="chip" style={{ marginLeft: 4, color: SIGNAL_LABEL[sg.level].color }}>{SIGNAL_LABEL[sg.level].icon}</span> : null; })()}{positions[a.id] && <span className="chip green">✓ {positions[a.id].qty}</span>}</div>
              <div className="tiny muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.name} · {a.sector}</div>
            </div>
            <Sparkline data={market.history[a.id].slice(-20)} />
            <div className="right" style={{ minWidth: 78 }}>
              <div className="small bold">{a.kind === 'indice' ? num(p, 0) : localFmt(a, p)}</div>
              <div className={`tiny bold ${ch >= 0 ? 'up' : 'down'}`}>{ch >= 0 ? '▲' : '▼'} {pct(ch)}</div>
            </div>
          </button>
        );
      })}
    </>
  );
}

function AssetDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const a = ASSET_MAP[id];
  const s = useGame();
  const [qty, setQty] = useState(1);
  const p = s.market.prices[id];
  const hist = s.market.history[id];
  const ch = p / s.market.open[id] - 1;
  const ch30 = p / hist[Math.max(0, hist.length - 30)] - 1;
  const pos = s.positions[id];
  const brl = priceBRL(s, id);
  const cost = p * qty;
  const isLocalFx = a.currency !== 'BRL' && currentNation(s).tie === a.currency;
  const balance = a.currency === 'BRL' ? s.cash : isLocalFx ? s.cash / (s.homeRate ?? 1) : s.fxBalance[a.currency];

  const trade = (side: 'buy' | 'sell') => {
    const r = side === 'buy' ? s.buyAsset(id, qty) : s.sellAsset(id, qty);
    toast({ icon: r.ok ? (side === 'buy' ? '🛒' : '💰') : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
  };

  return (
    <>
      <button className="btn xs light" style={{ alignSelf: 'flex-start' }} onClick={onBack}>
        ← Voltar à lista
      </button>
      {(() => {
        const sg = a.kind === 'indice' || s.settings.radarOn !== true ? null : assetSignal(s.market, id);
        if (!sg) return null;
        const L = SIGNAL_LABEL[sg.level];
        return (
          <div className="notice info small" style={{ borderLeft: `5px solid ${L.color}` }}>
            📡 <b>Radar do Lume: {L.icon} {L.text}.</b> {sg.reasons.length ? sg.reasons.join('; ') + '.' : 'Preço perto da média e da referência.'} <span className="muted">É um sinal simples sobre dados fictícios, não uma recomendação.</span>
          </div>
        );
      })()}
      <div className="card-light">
        <div className="row">
          <div className="asset-logo" style={{ background: MARKET_COLOR[a.market], width: 46, height: 46 }}>{a.ticker.slice(0, 4)}</div>
          <div className="grow">
            <div className="bold">{a.name}</div>
            <div className="tiny muted">{a.ticker} · {KIND_LABEL[a.kind]} · {MARKET_LABEL[a.market]} · {a.sector}</div>
          </div>
        </div>
        <div className="row mt" style={{ alignItems: 'baseline' }}>
          <div className="big-number">{a.kind === 'indice' ? num(p, 0) + ' pts' : localFmt(a, p)}</div>
          <div className={`bold ${ch >= 0 ? 'up' : 'down'}`}>{ch >= 0 ? '▲' : '▼'} {pct(ch)} hoje</div>
        </div>
        {a.currency !== 'BRL' && <div className="tiny muted">≈ {money(brl)} pela cotação fictícia de hoje</div>}
        {EXCHANGE_OF[id] && <div className="tiny muted">🏛️ Listada na {EXCHANGES[EXCHANGE_OF[id]].code} · {EXCHANGES[EXCHANGE_OF[id]].name}</div>}
        <LineChart data={hist} height={130} labels format={(v) => (a.kind === 'indice' ? num(v, 0) : v.toFixed(2))} />
        <div className="row tiny muted">
          <span className="grow">Últimos {hist.length} dias</span>
          <span className={ch30 >= 0 ? 'up' : 'down'}>{pct(ch30)} no período</span>
        </div>
      </div>
      <div className="card-light small">
        <p>{a.description}</p>
        <div className="row wrap" style={{ gap: 4 }}>
          <span className={`chip ${a.risk === 'alto' ? 'red' : a.risk === 'médio' ? 'yellow' : 'green'}`}>Risco {a.risk}</span>
          <span className="chip blue">Oscilação diária ~{(a.volatility * 100).toFixed(1)}%</span>
          {a.dividendYield > 0 && <span className="chip green">{a.kind === 'fii' ? 'Rendimentos' : 'Dividendos'} ~{(a.dividendYield * 100).toFixed(1)}% a.a.</span>}
        </div>
        <div className="tiny muted mt">Desempenho passado não garante resultados futuros. Ativo fictício.</div>
      </div>
      {a.kind !== 'indice' ? (
        <div className="card-light col">
          {pos && (
            <div className="notice ok small">
              Você tem <b>{pos.qty}</b> · preço médio {money(pos.avgPrice)} · resultado <b className={brl >= pos.avgPrice ? 'up' : 'down'}>{pct(brl / pos.avgPrice - 1)}</b>
            </div>
          )}
          <div className="row">
            <button className="btn xs light" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <NumberInput value={qty} onChange={(v) => setQty(Math.max(1, Math.round(v)))} />
            <button className="btn xs light" onClick={() => setQty(qty + 1)}>+</button>
          </div>
          <div className="small">
            Valor: <b>{localFmt(a, cost)}</b> · Taxa da Bolsa ({(EXCHANGE_FEES.trade * 100).toFixed(2)}%): <b>{localFmt(a, tradeFee(cost))}</b>
            <br />
            Na compra você paga <b>{localFmt(a, cost + tradeFee(cost))}</b>; na venda recebe <b>{localFmt(a, cost - tradeFee(cost))}</b>. Seu saldo {a.currency === 'BRL' || isLocalFx ? 'na moeda local' : `em ${CURRENCY_SYMBOL[a.currency]}`}: <b>{localFmt(a, balance)}</b>
          </div>
          <div className="row">
            <button className="btn green grow" onClick={() => trade('buy')}>
              Comprar
            </button>
            <button className="btn red grow" disabled={!pos} onClick={() => trade('sell')}>
              Vender
            </button>
          </div>
          {a.currency !== 'BRL' && !isLocalFx && balance < cost && (
            <button className="btn sm yellow" onClick={() => useUI.getState().openPhone('cambio')}>
              💱 Converter moeda no Câmbio
            </button>
          )}
        </div>
      ) : (
        <div className="notice info small">Para "investir no índice", procure um ETF que o replica na aba 🧺 ETFs/FIIs.</div>
      )}
    </>
  );
}

function CompareAssets() {
  const market = useGame((s) => s.market);
  const choices = ASSETS.filter((a) => a.kind !== 'indice');
  const [a, setA] = useState('TECH3');
  const [b, setB] = useState('IBOV11');
  const A = ASSET_MAP[a];
  const B = ASSET_MAP[b];
  const norm = (id: string) => {
    const h = market.history[id];
    return h.map((v) => (v / h[0]) * 100);
  };
  const ret = (id: string) => market.prices[id] / market.history[id][0] - 1;
  const vol = (id: string) => {
    const h = market.history[id];
    const r = h.slice(1).map((v, i) => v / h[i] - 1);
    const m = r.reduce((x, y) => x + y, 0) / r.length;
    return Math.sqrt(r.reduce((x, y) => x + (y - m) ** 2, 0) / r.length);
  };
  return (
    <div className="card-light col">
      <div className="bold">⚖️ Comparar dois ativos</div>
      <div className="row">
        <select className="input" value={a} onChange={(e) => setA(e.target.value)} aria-label="Ativo A">
          {choices.map((c) => (
            <option key={c.id} value={c.id}>{c.ticker} – {c.name}</option>
          ))}
        </select>
        <select className="input" value={b} onChange={(e) => setB(e.target.value)} aria-label="Ativo B">
          {choices.map((c) => (
            <option key={c.id} value={c.id}>{c.ticker} – {c.name}</option>
          ))}
        </select>
      </div>
      <MultiLine series={[{ data: norm(a), color: '#2563eb' }, { data: norm(b), color: '#f59e0b' }]} height={120} format={(v) => v.toFixed(0)} />
      <div className="tiny muted">Base 100 no início do período: mostra quanto cada um variou, independentemente do preço.</div>
      <table className="tbl">
        <thead>
          <tr>
            <th></th>
            <th style={{ color: '#2563eb' }}>{A.ticker}</th>
            <th style={{ color: '#b45309' }}>{B.ticker}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Tipo</td><td>{KIND_LABEL[A.kind]}</td><td>{KIND_LABEL[B.kind]}</td></tr>
          <tr><td>Mercado</td><td>{MARKET_LABEL[A.market]}</td><td>{MARKET_LABEL[B.market]}</td></tr>
          <tr><td>Setor</td><td>{A.sector}</td><td>{B.sector}</td></tr>
          <tr><td>Moeda</td><td>{A.currency}</td><td>{B.currency}</td></tr>
          <tr><td>Variação no período</td><td className={ret(a) >= 0 ? 'up' : 'down'}>{pct(ret(a))}</td><td className={ret(b) >= 0 ? 'up' : 'down'}>{pct(ret(b))}</td></tr>
          <tr><td>Oscilação diária medida</td><td>{(vol(a) * 100).toFixed(2)}%</td><td>{(vol(b) * 100).toFixed(2)}%</td></tr>
          <tr><td>Proventos</td><td>{(A.dividendYield * 100).toFixed(1)}% a.a.</td><td>{(B.dividendYield * 100).toFixed(1)}% a.a.</td></tr>
          <tr><td>Risco</td><td>{A.risk}</td><td>{B.risk}</td></tr>
        </tbody>
      </table>
      <div className="notice warn small">A comparação mostra características e resultados simulados passados. Nenhuma opção é sempre melhor que a outra.</div>
    </div>
  );
}

// ------------------------------------------------------------------

/** Comparação dos títulos de renda fixa (usada no app Tesouro e nos Comparadores da Biblioteca) */
export function RendaFixaCompare() {
  const s = useGame();
  const annual = (id: string) => {
    const f = FI_MAP[id];
    if (f.kind === 'prefixado' || f.kind === 'tbond') return f.rate * 100;
    if (f.kind === 'ipca') return s.market.inflation + f.rate * 100;
    if (f.kind === 'poupanca' || f.kind === 'selic') return s.market.selic * f.rate;
    return (s.market.selic - 0.1) * f.rate;
  };
  return (
        <div className="card-light tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Título</th>
                <th>Tipo</th>
                <th>Taxa hoje</th>
                <th>Liquidez</th>
                <th>IR</th>
                <th>Risco</th>
              </tr>
            </thead>
            <tbody>
              {FIXED_INCOME.map((f) => (
                <tr key={f.id}>
                  <td className="bold">{f.name}</td>
                  <td>{f.rateType}</td>
                  <td>{annual(f.id).toFixed(2)}%</td>
                  <td>{f.liquidity}</td>
                  <td>{f.taxFree ? 'Isento*' : 'Sim*'}</td>
                  <td>{f.risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="tiny muted mt">*Regras simplificadas e fictícias. Compare taxa, prazo, liquidez, impostos e garantia — não só a maior taxa.</div>
        </div>
  );
}

export function TesouroApp() {
  const s = useGame();
  const [sel, setSel] = useState<string>('tselic');
  const [amount, setAmount] = useState(1000);
  const [view, setView] = useState<'aplicar' | 'comparar' | 'minhas'>('aplicar');
  const d = FI_MAP[sel];
  const annual = (id: string) => {
    const f = FI_MAP[id];
    if (f.kind === 'prefixado' || f.kind === 'tbond') return f.rate * 100;
    if (f.kind === 'ipca') return s.market.inflation + f.rate * 100;
    if (f.kind === 'poupanca' || f.kind === 'selic') return s.market.selic * f.rate;
    return (s.market.selic - 0.1) * f.rate;
  };
  const oneYear = amount * (1 + annual(sel) / 100);

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['aplicar', 'comparar', 'minhas'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={view === t} className={`tab ${view === t ? 'active' : ''}`} onClick={() => setView(t)}>
            {{ aplicar: 'Aplicar', comparar: 'Comparar', minhas: `Minhas (${s.fixedIncome.length})` }[t]}
          </button>
        ))}
      </div>
      <div className="notice info small">Selic fictícia hoje: <b>{s.market.selic.toFixed(2)}% a.a.</b> · Inflação: <b>{s.market.inflation.toFixed(2)}% a.a.</b></div>
      {view === 'aplicar' && (
        <>
          <div className="col" style={{ gap: 6 }}>
            {FIXED_INCOME.filter((f) => f.id !== 'poup').map((f) => (
              <button key={f.id} className="list-item" style={{ outline: sel === f.id ? '3px solid #2563eb' : 'none' }} onClick={() => setSel(f.id)}>
                <div className="asset-logo" style={{ background: f.issuer.includes('Tesouro') ? '#0f766e' : '#1d4ed8' }}>{f.kind.toUpperCase().slice(0, 4)}</div>
                <div className="grow">
                  <div className="bold small">{f.name}</div>
                  <div className="tiny muted">{f.rateType} · {f.rateLabel} · liquidez: {f.liquidity}</div>
                </div>
                <div className="bold small up">{annual(f.id).toFixed(2)}%</div>
              </button>
            ))}
          </div>
          <div className="card-light col">
            <div className="bold">{d.name}</div>
            <div className="small">
              Emissor: <b>{d.issuer}</b> · Garantia: {d.guarantee}<br />
              Prazo: {d.termDays ? `${Math.round(d.termDays / 365)} ano(s)` : 'sem vencimento'} · Carência: {d.graceDays ? `${d.graceDays} dias` : 'nenhuma'} · IR: {d.taxFree ? 'isento (regra simulada)' : 'regressivo (simulado)'} · Mínimo: {d.currency ? fxMoney(d.minAmount, d.currency) : money(d.minAmount)}
            </div>
            <label className="field">
              Valor da aplicação {d.currency ? `(${d.currency} fictícios — saldo ${fxMoney(s.fxBalance[d.currency], d.currency)})` : `(saldo ${money(s.cash)})`}
              <NumberInput money value={amount} onChange={setAmount} />
            </label>
            <div className="notice ok small">
              Simulação: em 1 ano, com a taxa de hoje, {d.currency ? fxMoney(amount, d.currency) : money(amount)} viraria cerca de <b>{d.currency ? fxMoney(oneYear, d.currency) : money(oneYear)}</b> (antes de impostos). Taxas pós-fixadas mudam com a Selic.
            </div>
            {(d.kind === 'prefixado' || d.kind === 'ipca') && <div className="notice warn small">Títulos prefixados e IPCA+ podem valer menos se vendidos antes do vencimento (marcação a mercado).</div>}
            {d.currency && <div className="notice warn small">Rende em dólar: se o dólar cair frente ao real, o valor em R$ diminui (risco cambial).</div>}
            <button
              className="btn green"
              onClick={() => {
                const r = s.investFixed(sel, amount);
                toast({ icon: r.ok ? '📜' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
              }}
            >
              Aplicar
            </button>
          </div>
        </>
      )}
      {view === 'comparar' && <RendaFixaCompare />}
      {view === 'minhas' && (
        <>
          {s.fixedIncome.length === 0 && <div className="small muted">Nenhuma aplicação ainda.</div>}
          {s.fixedIncome.map((h) => {
            const f = FI_MAP[h.defId];
            const elapsed = s.day - h.startDay;
            return (
              <div key={h.id} className="card-light col" style={{ gap: 4 }}>
                <div className="row">
                  <div className="grow bold small">{f.name}</div>
                  <span className="chip green">+{(((h.value / h.principal) - 1) * 100).toFixed(3)}%</span>
                </div>
                <div className="small">
                  Aplicado: {f.currency ? fxMoney(h.principal, f.currency) : money(h.principal)} → hoje: <b>{f.currency ? fxMoney(h.value, f.currency) : money(h.value)}</b>
                </div>
                <div className="tiny muted">{dateLabel(h.startDay)} · {elapsed} dias {f.graceDays > elapsed ? `· carência até ${dateLabel(h.startDay + f.graceDays)}` : ''}</div>
                <button
                  className="btn xs light"
                  onClick={() => {
                    const r = s.redeemFixed(h.id);
                    toast({ icon: r.ok ? '💵' : '🔒', title: r.msg, kind: r.ok ? 'success' : 'warn' });
                  }}
                >
                  Resgatar
                </button>
              </div>
            );
          })}
        </>
      )}
    </>
  );
}

// ------------------------------------------------------------------

export function CambioApp() {
  const s = useGame();
  const place = currentCity(s);
  const nation = currentNation(s);
  const away = nation.name !== homeNationOf(s).name;
  const tie = localTie() as Currency | null;
  const rate = localRate(); // R$ por 1 unidade local
  // moedas que dá para comprar aqui: todas menos a própria moeda local
  // todas as moedas das 18 cidades, menos a da cidade onde você está (o Real, BRX, aparece fora do Brasil)
  const list = (Object.keys(s.market.fx) as Currency[]).filter((c) => c !== tie && !(c === 'BRX' && nation.name === 'Brasil'));
  const [curSel, setCur] = useState<Currency>('USD');
  const cur = list.includes(curSel) ? curSel : list[0];
  const [dir, setDir] = useState<'comprar' | 'vender'>('comprar');
  const [amountLocal, setAmountLocal] = useState(500);
  const [amountFx, setAmountFx] = useState(100);
  const ask = fxAsk(s, cur) / rate; // unidades locais por 1 moeda estrangeira
  const bid = fxBid(s, cur) / rate;
  const dec = (v: number) => (v < 0.1 ? 4 : v < 10 ? 3 : 2);
  const preview = dir === 'comprar' ? amountLocal / ask : amountFx * bid;
  const product = 50; // produto importado de T$ 50
  const sym = localSymbol();

  return (
    <>
      <div className="notice info small">
        📍 Você está em <b>{place.name}</b> ({nation.short}): a moeda local é o <b>{nation.curName}</b>.
        {away && <> Seu saldo e seu patrimônio em {sym} ficam fixos (todo o seu dinheiro foi convertido na chegada, pela cotação do dia); o que muda todo dia é o câmbio com as outras moedas.</>} As cotações abaixo estão em {sym}.
      </div>
      {away && <HomeCurrency />}
      <div className="col" style={{ gap: 6 }}>
        {list.map((c) => {
          const v = s.market.fx[c] / rate;
          const ch = s.market.fx[c] / s.market.fxOpen[c] - 1;
          return (
            <button key={c} className="list-item" style={{ outline: cur === c ? '3px solid #ca8a04' : 'none' }} onClick={() => setCur(c)}>
              <span style={{ fontSize: 26 }} aria-hidden="true">{CURRENCY_FLAG[c]}</span>
              <div className="grow">
                <div className="bold small">1 {CURRENCY_CODE[c]} = {sym} {num(v, dec(v))}</div>
                <div className="tiny muted">{CURRENCY_NAME[c]} · compra {num(fxAsk(s, c) / rate, dec(v))} / venda {num(fxBid(s, c) / rate, dec(v))}</div>
              </div>
              <Sparkline data={s.market.fxHistory[c].slice(-20).map((x) => x / rate)} />
              <div className={`tiny bold ${ch >= 0 ? 'up' : 'down'}`} style={{ minWidth: 46, textAlign: 'right' }}>{pct(ch)}</div>
            </button>
          );
        })}
      </div>
      <div className="card-light col">
        <div className="bold">{CURRENCY_FLAG[cur]} {CURRENCY_NAME[cur]} — em {sym}, últimos dias</div>
        <LineChart data={s.market.fxHistory[cur].map((x) => x / rate)} height={90} labels format={(v) => num(v, dec(v))} />
      </div>
      <div className="card-light col">
        <div className="tabs" role="tablist" aria-label="Comprar ou vender">
          <button role="tab" aria-selected={dir === 'comprar'} className={`tab ${dir === 'comprar' ? 'active' : ''}`} onClick={() => setDir('comprar')}>
            {sym} → {CURRENCY_CODE[cur]}
          </button>
          <button role="tab" aria-selected={dir === 'vender'} className={`tab ${dir === 'vender' ? 'active' : ''}`} onClick={() => setDir('vender')}>
            {CURRENCY_CODE[cur]} → {sym}
          </button>
        </div>
        {dir === 'comprar' ? (
          <label className="field">
            Quanto em {sym} (saldo {money(s.cash)})
            <NumberInput value={amountLocal} onChange={setAmountLocal} />
          </label>
        ) : (
          <label className="field">
            Quanto em {CURRENCY_CODE[cur]} (saldo {fxMoney(s.fxBalance[cur], cur)})
            <NumberInput value={amountFx} onChange={setAmountFx} />
          </label>
        )}
        <div className="notice info small">
          {dir === 'comprar' ? `Você recebe ≈ ${fxMoney(preview, cur)} (cotação de compra: ${sym} ${num(ask, dec(ask))}).` : `Você recebe ≈ ${sym} ${num(preview, 2)} (cotação de venda: ${sym} ${num(bid, dec(bid))}).`} Spread: {((ask / bid - 1) * 100).toFixed(1)}% — é o custo da conversão.
        </div>
        <button
          className="btn yellow"
          onClick={() => {
            const r = dir === 'comprar' ? s.convert('BRL', cur, fromLocal(amountLocal)) : s.convert(cur, 'BRL', amountFx);
            toast({ icon: r.ok ? '💱' : '⚠️', title: r.ok ? (dir === 'comprar' ? `Você comprou ≈ ${fxMoney(preview, cur)}.` : `Você recebeu ≈ ${sym} ${num(preview, 2)}.`) : r.msg, kind: r.ok ? 'success' : 'warn' });
          }}
        >
          Converter
        </button>
      </div>
      <div className="card-light small">
        <div className="bold">📦 Impacto no preço de importados</div>
        Um fone importado dos Estados Unidos custa US$ {product} lá. Aqui, pela cotação de compra, ele sai por <b>{money(product * fxAsk(s, 'USD'))}</b>. Se o Dólar americano subir 10%, iria para <b>{money(product * fxAsk(s, 'USD') * 1.1)}</b>. Por isso o câmbio mexe com a inflação!
      </div>
      <div className="card-light small">
        <div className="bold">Seus saldos em outras moedas (fictícios)</div>
        {(Object.keys(s.fxBalance) as Currency[]).map((c) => (
          <div key={c} className="row">
            <span aria-hidden="true">{CURRENCY_FLAG[c]}</span>
            <span className="grow">{fxMoney(s.fxBalance[c], c)}</span>
            <span className="muted">≈ {money(s.fxBalance[c] * fxBid(s, c))}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** No exterior: trocar moeda local por Real (a moeda de casa) também é câmbio. */
function HomeCurrency() {
  const cash = useGame((s) => s.cash);
  const homeCash = useGame((s) => s.homeCash ?? 0);
  const hn = useGame((s) => homeNationOf(s));
  const day = useGame((s) => s.day);
  const marketFx = useGame((s) => s.market);
  const [amt, setAmt] = useState(() => fromLocal(200));
  const rate = localRate();
  const sym = localSymbol();
  const hr = nationRate({ market: marketFx, day }, hn); // R$ por 1 unidade da moeda da casa
  const perHome = hr / rate; // unidades locais por 1 unidade da casa
  return (
    <section className="card-light col" aria-label="Moeda da casa">
      <div className="bold">🏠 {hn.curName} — sua moeda de casa</div>
      <div className="small">
        1 {hn.sym} = {sym} {num(perHome, perHome < 0.1 ? 4 : 3)} · você tem <b>{hn.sym} {num(homeCash / hr, 2)}</b> guardados. Comprar a moeda da casa aqui também é câmbio: paga spread.
      </div>
      <label className="field">
        Valor em {sym} (saldo {money(cash)})
        <NumberInput money value={amt} onChange={setAmt} />
      </label>
      <div className="row wrap">
        <button className="btn sm yellow" onClick={() => { const r = useGame.getState().exchangeHome(true, amt); toast({ icon: r.ok ? '💱' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' }); }}>
          {sym} → {hn.sym}
        </button>
        <button className="btn sm light" disabled={homeCash <= 0} onClick={() => { const r = useGame.getState().exchangeHome(false, Math.min(homeCash, amt)); toast({ icon: r.ok ? '💱' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' }); }}>
          {hn.sym} → {sym}
        </button>
      </div>
      <div className="tiny muted">Ao voltar para {hn.short}, a moeda da casa guardada volta a ser dinheiro comum.</div>
    </section>
  );
}
