import { useState } from 'react';
import { Bars, LineChart, MultiLine } from '../../components/Charts';
import { NumberInput } from '../../components/Common';
import { LOT_MAP, lotValue } from '../../data/lots';
import { customProductDef, FACTORY, LOCATIONS, OWN_POINT_UPKEEP, type PointMode, PRODUCTION, PRODUCTS, productsOf, SEGMENTS, SEGMENT_MAP, UPGRADES, type ProductionMode } from '../../data/company';
import { EXCHANGE_FEES, ipoFees, tradeFee } from '../../data/exchange';
import { useNet } from '../../net/multiplayer';
import { companyValuation, useGame } from '../../store/game';
import { toast, useUI } from '../../store/ui';
import type { CotaListing, Product, Segment } from '../../types';
import { localSymbol, CURRENCY_FLAG, CURRENCY_NAME, dateLabel, fxMoney, money, pct, priceMoney } from '../../utils';
import { MiniCard } from './Explainers';
import type { Currency } from '../../types';

const COLORS = ['#f97316', '#2563eb', '#16a34a', '#a855f7', '#dc2626', '#0891b2', '#eab308', '#ec4899'];

export function CotaGrid({ total, owner, mine, others, size = 10 }: { total: number; owner: number; mine: number; others: number; size?: number }) {
  // Representa a empresa em 100 quadradinhos (cada um = 1% se total≠100)
  const cells = 100;
  const scale = cells / total;
  const o = Math.round(owner * scale);
  const m = Math.round(mine * scale);
  const x = Math.round(others * scale);
  return (
    <div className="cota-grid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }} aria-label="Distribuição das cotas">
      {Array.from({ length: cells }).map((_, i) => (
        <div key={i} className={`cota-cell ${i < o ? 'owner' : i < o + m ? 'mine' : i < o + m + x ? 'others' : 'avail'}`} />
      ))}
    </div>
  );
}

export function CotaLegend() {
  return (
    <div className="row wrap tiny" style={{ gap: 10 }}>
      <span className="row" style={{ gap: 4 }}><span className="legend-dot" style={{ background: '#f59e0b' }} />Dono</span>
      <span className="row" style={{ gap: 4 }}><span className="legend-dot" style={{ background: '#22c55e' }} />Você</span>
      <span className="row" style={{ gap: 4 }}><span className="legend-dot" style={{ background: '#a855f7' }} />Outros sócios</span>
      <span className="row" style={{ gap: 4 }}><span className="legend-dot" style={{ background: '#93c5fd' }} />Disponível</span>
    </div>
  );
}

function CreateCompany({ onDone, onCancel, initialLot }: { onDone?: () => void; onCancel?: () => void; initialLot?: string } = {}) {
  const cash = useGame((s) => s.cash);
  const [name, setName] = useState('');
  const [segment, setSegment] = useState<Segment>('alimentacao');
  const [loc, setLoc] = useState('centro');
  const [capital, setCapital] = useState(1500);
  const [color, setColor] = useState(COLORS[0]);
  const firstOf = (sg: Segment): PickedProduct => {
    const p0 = (PRODUCTS[sg] ?? [])[0];
    return p0 ? { custom: false, name: p0.name, unitCost: p0.unitCost, refPrice: p0.refPrice } : { custom: true, name: '', unitCost: 8, refPrice: 25 };
  };
  const [pick, setPick] = useState<PickedProduct>(() => firstOf('alimentacao'));
  const [production, setProduction] = useState<ProductionMode>('fornecedor');
  // produtos extras: nenhuma empresa vive de um produto só (cada um com o seu modo de produção)
  const [extras, setExtras] = useState<{ pick: PickedProduct; production: ProductionMode }[]>([]);
  const [pointMode, setPointMode] = useState<PointMode>(initialLot ? 'terreno' : 'aluguel');
  const ownedRaw = useGame((s) => s.ownedLots);
  const ownedLots = ownedRaw ?? [];
  const co0 = useGame((s) => s.company);
  const coRest = useGame((s) => s.otherCompanies);
  const allCos = [co0, ...(coRest ?? [])];
  const freeLots = ownedLots.filter((l) => !allCos.some((c) => c?.point?.lotId === l.id));
  const [lotId, setLotId] = useState<string>(initialLot ?? '');
  const seg = SEGMENT_MAP[segment];
  const location = LOCATIONS.find((l) => l.id === (pointMode === 'terreno' ? 'bairro' : loc))!;
  const unit = pick.unitCost * PRODUCTION[production].costMult;
  const pointCost = pointMode === 'aluguel' ? location.cost : pointMode === 'proprio' ? location.buyPrice : 2500;
  const extraSetup = extras.reduce((a, x) => a + PRODUCTION[x.production].setup, 0);
  const total = capital + pointCost + PRODUCTION[production].setup + extraSetup;
  return (
    <>
      <div className="notice info small">🏗️ Na prática (Empresas e sociedades): escolha um segmento, dê nome e identidade, escolha o ponto e invista o capital social inicial.</div>
      <div className="card-light col">
        <label className="field">
          Nome da empresa
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Sabor da Vila" maxLength={24} />
        </label>
        <div className="bold small">Segmento</div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {SEGMENTS.map((s) => (
            <button key={s.id} className={`opt ${segment === s.id ? 'sel' : ''}`} onClick={() => { setSegment(s.id); setPick(firstOf(s.id)); }} style={{ flexDirection: 'row', justifyContent: 'flex-start' }}>
              <span style={{ fontSize: 22 }}>{s.icon}</span> {s.label}
            </button>
          ))}
        </div>
        <div className="bold small">O que sua empresa vai vender (escolha ou invente)</div>
        <ProductPicker segment={segment} value={pick} onChange={setPick} />
        <div className="bold small">Como você vai obter {extras.length ? 'o 1º produto' : 'o produto'}</div>
        {(Object.keys(PRODUCTION) as ProductionMode[]).map((k) => (
          <button key={k} className={`opt ${production === k ? 'sel' : ''}`} onClick={() => setProduction(k)} aria-pressed={production === k} style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 8 }}>
            <span style={{ fontSize: 20 }}>{PRODUCTION[k].icon}</span>
            <span style={{ textAlign: 'left' }}>
              {PRODUCTION[k].label}
              {PRODUCTION[k].setup > 0 && ` · equipamentos ${money(PRODUCTION[k].setup, false)} + ${money(PRODUCTION[k].dailyFixed, false)}/dia`}
              <br />
              <span className="tiny" style={{ fontWeight: 600 }}>{PRODUCTION[k].desc}</span>
            </span>
          </button>
        ))}
        <div className="bold small">Mais produtos ou serviços ({1 + extras.length}/{FACTORY.maxProducts})</div>
        <div className="tiny muted">Quase nenhuma empresa vende uma coisa só: adicione outros produtos agora (dá para mudar depois no catálogo). Cada um tem o seu preço, estoque e modo de produção.</div>
        {extras.map((x, i) => (
          <section key={i} className="card-light col" aria-label={`Produto ${i + 2}`} style={{ gap: 6 }}>
            <div className="row">
              <b className="grow">Produto {i + 2}</b>
              <button className="btn xs ghost" onClick={() => setExtras(extras.filter((_, k) => k !== i))}>Remover</button>
            </div>
            <ProductPicker segment={segment} value={x.pick} onChange={(v) => setExtras(extras.map((e, k) => (k === i ? { ...e, pick: v } : e)))} />
            <div className="row wrap" role="radiogroup" aria-label="Como obter este produto">
              {(Object.keys(PRODUCTION) as ProductionMode[]).map((k) => (
                <button key={k} role="radio" aria-checked={x.production === k} className={`btn xs ${x.production === k ? 'yellow' : 'light'}`} onClick={() => setExtras(extras.map((e, j) => (j === i ? { ...e, production: k } : e)))}>
                  {PRODUCTION[k].icon} {PRODUCTION[k].label}
                </button>
              ))}
            </div>
            <div className="tiny muted">Custo por unidade: {money(x.pick.unitCost * PRODUCTION[x.production].costMult)}{x.production === 'propria' && ` · fábrica ${money(PRODUCTION.propria.setup, false)}`}</div>
          </section>
        ))}
        {1 + extras.length < FACTORY.maxProducts && (
          <button className="btn xs green" onClick={() => setExtras([...extras, { pick: { custom: true, name: '', unitCost: 8, refPrice: 25 }, production: 'fornecedor' }])}>
            ＋ Adicionar outro produto ou serviço
          </button>
        )}
        <div className="small">
          Custo por unidade: <b>{money(unit)}</b> · preço de referência {money(pick.refPrice)}
          <br />
          Público-alvo: <i>{seg.audience}</i>
        </div>
        <div className="bold small">Ponto comercial</div>
        {LOCATIONS.map((l) => (
          <button key={l.id} className={`opt ${loc === l.id ? 'sel' : ''}`} onClick={() => setLoc(l.id)} style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 8 }}>
            <span style={{ fontSize: 20 }}>{l.icon}</span>
            <span style={{ textAlign: 'left' }}>
              {l.name} · {money(l.cost, false)}
              <br />
              <span className="tiny" style={{ fontWeight: 600 }}>{l.desc} Aluguel/dia ≈ {money(seg.rent * l.rentMult)}</span>
            </span>
          </button>
        ))}
        <div className="bold small">Alugar ou comprar o ponto?</div>
        <div className="col" role="radiogroup" aria-label="Ponto comercial: alugar ou comprar" style={{ gap: 6 }}>
          {([
            ['aluguel', '🔑 Alugar o ponto', `Paga ${money(location.cost)} de luvas e aluguel todo dia (≈ ${money(seg.rent * location.rentMult)}/dia). Pouco dinheiro no começo, mas o custo nunca acaba.`],
            ['proprio', '🏠 Comprar o ponto', `Paga ${money(location.buyPrice)} agora e vira dono do imóvel: sem aluguel, só IPTU e manutenção (≈ ${money(seg.rent * location.rentMult * OWN_POINT_UPKEEP)}/dia). O imóvel entra no valor da empresa.`],
            ['terreno', '🏗️ Construir no meu terreno', freeLots.length ? `Constrói a sede num terreno seu (${money(2500)} de obra), sem aluguel. Fica na rua do terreno.` : 'Você ainda não tem terreno livre. Compre um lote vazio na Rua Nova ou nas Travessas.'],
          ] as [PointMode, string, string][]).map(([k, label, desc]) => (
            <button key={k} role="radio" aria-checked={pointMode === k} disabled={k === 'terreno' && !freeLots.length} className={`opt ${pointMode === k ? 'sel' : ''}`} onClick={() => { setPointMode(k); if (k === 'terreno' && !lotId) setLotId(freeLots[0]?.id ?? ''); }} style={{ flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
              <b>{label}</b>
              <span className="tiny" style={{ fontWeight: 600 }}>{desc}</span>
            </button>
          ))}
        </div>
        {pointMode === 'terreno' && freeLots.length > 0 && (
          <label className="field">
            Qual terreno?
            <select className="input" value={lotId} onChange={(e) => setLotId(e.target.value)}>
              {freeLots.map((l) => (
                <option key={l.id} value={l.id}>{LOT_MAP[l.id]?.street} · lote {l.id.toUpperCase()}</option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          Capital social (dinheiro que você coloca na empresa)
          <NumberInput money value={capital} onChange={setCapital} />
        </label>
        <div className="row wrap">
          {COLORS.map((c) => (
            <button key={c} className={`swatch ${color === c ? 'sel' : ''}`} style={{ background: c, width: 28, height: 28 }} onClick={() => setColor(c)} aria-label={`Cor ${c}`} />
          ))}
        </div>
        <div className="notice warn small">Total necessário: <b>{money(total)}</b> (capital + {pointMode === 'aluguel' ? 'luvas do ponto' : pointMode === 'proprio' ? 'compra do ponto' : 'obra'}{PRODUCTION[production].setup + extraSetup ? ' + equipamentos' : ''}). Seu saldo: {money(cash)}.</div>
        <button
          className="btn green big"
          onClick={() => {
            const r = useGame.getState().createCompany(name, segment, loc, capital, color, pick.name, production, pick.custom ? { name: pick.name, unitCost: pick.unitCost, refPrice: pick.refPrice } : undefined, { mode: pointMode, lotId }, extras.map((x) => ({ name: x.pick.name, production: x.production, custom: x.pick.custom ? { name: x.pick.name, unitCost: x.pick.unitCost, refPrice: x.pick.refPrice } : undefined })));
            toast({ icon: r.ok ? '🏗️' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
            if (r.ok) onDone?.();
          }}
        >
          Criar empresa
        </button>
        {onCancel && (
          <button className="btn ghost" onClick={onCancel}>
            Voltar
          </button>
        )}
      </div>
    </>
  );
}

export function EmpresaApp() {
  const c = useGame((s) => s.company);
  const cash = useGame((s) => s.cash);
  const [tab, setTab] = useState<'loja' | 'resultados' | 'cotas' | 'bolsa' | 'gestao' | 'historico'>('loja');
  const [transfer, setTransfer] = useState(500);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const others = useGame((s) => s.otherCompanies);
  const params = useUI((s) => s.phoneParams);
  const [creating, setCreating] = useState(params?.nova === '1');
  if (!c || creating) return <CreateCompany initialLot={params?.lot} onDone={() => setCreating(false)} onCancel={c ? () => setCreating(false) : undefined} />;
  const seg = SEGMENT_MAP[c.segment];
  const hasPartners = (c.cotasEnabled && c.shareholders.length > 0) || (!!c.ipo && c.ipo.ownerShares < c.ipo.totalShares);
  const last = c.history.slice(-14);
  const last7 = c.history.slice(-7);
  const sum = (k: 'revenue' | 'costs' | 'profit' | 'sales') => last7.reduce((a, d) => a + d[k], 0);

  return (
    <>
      <div className="card-light" style={{ background: `linear-gradient(135deg, ${c.color}, #0f172a)`, color: '#fff' }}>
        <div className="row">
          <span style={{ fontSize: 34 }}>{seg.icon}</span>
          <div className="grow">
            <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 20 }}>{c.name}</div>
            <div className="tiny" style={{ opacity: 0.85 }}>{seg.label} · {LOCATIONS.find((l) => l.id === c.location)?.name}</div>
          </div>
        </div>
        <div className="row mt">
          <div className="grow">
            <div className="tiny bold" style={{ opacity: 0.8 }}>CAIXA (capital de giro)</div>
            <div className="big-number" style={{ fontSize: 24 }}>{money(c.cash)}</div>
          </div>
          <div className="right">
            <div className="tiny bold" style={{ opacity: 0.8 }}>VALOR ESTIMADO</div>
            <div className="bold">{money(companyValuation(c))}</div>
          </div>
        </div>
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        <span className="tiny bold muted">Minhas empresas:</span>
        <span className="chip" style={{ background: c.color, color: '#fff' }}>⭐ {c.name}</span>
        {(others ?? []).map((o) => (
          <button key={o.id} className="btn xs light" onClick={() => useGame.getState().switchCompany(o.id)} title="Gerenciar esta empresa">
            {o.name}
          </button>
        ))}
        <button className="btn xs green" onClick={() => setCreating(true)}>
          ＋ Nova empresa
        </button>
      </div>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['loja', 'resultados', 'cotas', 'bolsa', 'gestao', 'historico'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {{ loja: '🏪 Loja', resultados: '📊 Resultados', cotas: '🪙 Cotas', bolsa: '📈 Ações na Bolsa', gestao: '💼 Vender e cotas', historico: '📜 Decisões' }[t]}
          </button>
        ))}
      </div>
      {tab === 'loja' && (
        <>
          <ProductCatalog />
          <div className="card-light col">
            <div className="bold">✨ Melhorias</div>
            {UPGRADES.map((u) => {
              const has = c.upgrades.includes(u.id);
              return (
                <div key={u.id} className="row small">
                  <span style={{ fontSize: 20 }}>{u.icon}</span>
                  <span className="grow">
                    <b>{u.name}</b> · {u.desc}
                  </span>
                  {has ? (
                    <span className="chip green">✓</span>
                  ) : (
                    <button
                      className="btn xs"
                      onClick={() => {
                        const r = useGame.getState().buyUpgrade(u.id);
                        toast({ icon: r.ok ? '✨' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
                      }}
                    >
                      {money(u.cost, false)}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="card-light col">
            <div className="bold">💸 Movimentar dinheiro</div>
            <NumberInput money value={transfer} onChange={setTransfer} />
            <div className="row">
              <button className="btn sm grow" onClick={() => toastR(useGame.getState().moveToCompany(transfer))}>
                Aportar na empresa
              </button>
              <button className="btn sm light grow" onClick={() => setConfirmWithdraw(true)}>
                Retirar para mim
              </button>
            </div>
            {confirmWithdraw && (
              <div className="notice warn small col" role="alertdialog" aria-label="Aviso sobre retirada">
                <div>
                  ⚠️ <b>Atenção:</b> retirar {money(transfer)} do caixa só para você
                  {hasPartners ? ' deixa os sócios sem a parte deles: o valor da empresa e das cotas/ações deles cai. O justo seria "Distribuir resultados", proporcional às cotas.' : ' reduz o capital de giro: pode faltar dinheiro para estoque e aluguel.'}
                </div>
                <div className="row">
                  <button className="btn xs yellow" onClick={() => { toastR(useGame.getState().withdrawFromCompany(transfer)); setConfirmWithdraw(false); }}>
                    Entendi, retirar mesmo assim
                  </button>
                  <button className="btn xs light" onClick={() => setConfirmWithdraw(false)}>Cancelar</button>
                </div>
              </div>
            )}
            <div className="tiny muted">Seu saldo pessoal: {money(cash)}. Separar o dinheiro da empresa do dinheiro pessoal é uma boa prática!</div>
          </div>
        </>
      )}
      {tab === 'resultados' && (
        <>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="card-light"><div className="tiny muted bold">VENDAS (7 DIAS)</div><div className="bold">{sum('sales')} un.</div></div>
            <div className="card-light"><div className="tiny muted bold">RECEITA (7 DIAS)</div><div className="bold">{money(sum('revenue'))}</div></div>
            <div className="card-light"><div className="tiny muted bold">CUSTOS + DESPESAS</div><div className="bold down">{money(sum('costs'))}</div></div>
            <div className="card-light"><div className="tiny muted bold">LUCRO (7 DIAS)</div><div className={`bold ${sum('profit') >= 0 ? 'up' : 'down'}`}>{money(sum('profit'))}</div></div>
          </div>
          <div className="card-light">
            <div className="bold small">Lucro/prejuízo por dia</div>
            {last.length ? <Bars data={last.map((d) => ({ label: `${d.day}`, value: Math.round(d.profit) }))} color="#16a34a" /> : <div className="small muted">Aguarde alguns dias de jogo.</div>}
          </div>
          <div className="card-light tbl-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Dia</th><th>Vendas</th><th>Receita</th><th>Custos</th><th>Lucro</th></tr>
              </thead>
              <tbody>
                {[...last].reverse().map((d) => (
                  <tr key={d.day}>
                    <td>{d.day}</td>
                    <td>{d.sales}</td>
                    <td>{d.revenue.toFixed(0)}</td>
                    <td>{d.costs.toFixed(0)}</td>
                    <td className={d.profit >= 0 ? 'up' : 'down'}>{d.profit.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="notice info small">Lucro = receita − custo das mercadorias − aluguel. Reinvista o lucro em melhorias para crescer!</div>
        </>
      )}
      {tab === 'cotas' && <CompanyCotas />}
      {tab === 'bolsa' && <CompanyIpo />}
      {tab === 'gestao' && <CompanyControls />}
      {tab === 'historico' && (
        <div className="col" style={{ gap: 6 }}>
          {[...c.decisions].reverse().map((d, i) => (
            <div key={i} className="list-item small" style={{ padding: 8 }}>
              <span className="chip blue">{dateLabel(d.day)}</span> {d.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** Mudar a distribuição das cotas, desfazer a divisão em cotas e vender a empresa inteira. */
/** Ponto comercial da empresa: alugado ou próprio. */
function PointCard() {
  const c = useGame((s) => s.company)!;
  const seg = SEGMENT_MAP[c.segment];
  const loc = LOCATIONS.find((l) => l.id === c.location) ?? LOCATIONS[1];
  const own = c.point?.mode === 'proprio';
  const rent = seg.rent * loc.rentMult;
  return (
    <section className="card-light col" aria-label="Ponto comercial">
      <div className="bold small">{own ? '🏠 Ponto próprio' : '🔑 Ponto alugado'} · {c.point?.lotId ? `${LOT_MAP[c.point.lotId]?.street} (terreno seu)` : loc.name}</div>
      {own ? (
        <div className="small">Sem aluguel: a empresa paga só IPTU e manutenção (≈ {money(rent * OWN_POINT_UPKEEP)}/dia). O imóvel ({money(c.point!.value)}) faz parte do valor da empresa.</div>
      ) : (
        <>
          <div className="small">Aluguel ≈ <b>{money(rent)}/dia</b> (≈ {money(rent * 30)} por mês). Comprando o ponto por <b>{money(loc.buyPrice)}</b>, o aluguel acaba e o custo cai para ≈ {money(rent * OWN_POINT_UPKEEP)}/dia — o dinheiro “se paga” em cerca de {Math.ceil(loc.buyPrice / (rent * (1 - OWN_POINT_UPKEEP)))} dias.</div>
          <button className="btn sm" onClick={() => toastR(useGame.getState().buyCompanyPoint())}>🏠 Comprar o ponto com o caixa da empresa ({money(loc.buyPrice, false)})</button>
        </>
      )}
    </section>
  );
}

/** Terrenos do jogador (comprados nos lotes vazios da cidade). */
function MyLots() {
  const lotsRaw = useGame((s) => s.ownedLots);
  const lots = lotsRaw ?? [];
  const day = useGame((s) => s.day);
  const co0 = useGame((s) => s.company);
  const coRest = useGame((s) => s.otherCompanies);
  const cos = [co0, ...(coRest ?? [])];
  if (!lots.length) return <div className="tiny muted">🏗️ Dica: compre um lote vazio na Rua Nova ou nas Travessas e construa a sede da sua próxima empresa sem pagar aluguel.</div>;
  return (
    <section className="card-light col" aria-label="Meus terrenos">
      <div className="bold small">🏗️ Meus terrenos</div>
      {lots.map((l) => {
        const used = cos.find((x) => x?.point?.lotId === l.id);
        const v = lotValue(l.price, l.boughtDay, day);
        return (
          <div key={l.id} className="row small">
            <span className="grow">{LOT_MAP[l.id]?.street} · {l.id.toUpperCase()} — vale ≈ <b>{money(v)}</b> (pagou {money(l.price)}){used ? ` · sede da ${used.name}` : ' · livre'}</span>
            {!used && <button className="btn xs light" onClick={() => toastR(useGame.getState().sellLot(l.id))}>Vender</button>}
          </div>
        );
      })}
    </section>
  );
}

function CompanyControls() {
  const c = useGame((s) => s.company)!;
  const [withdraw, setWithdraw] = useState(0);
  const [confirmSell, setConfirmSell] = useState(false);
  const sold = c.shareholders.reduce((a, h) => a + h.qty, 0);
  const ipoFxNow = useGame((s) => (c.ipo?.currency ? s.market.fx[c.ipo.currency] : 1));
  const mineValue = c.ipo ? c.ipo.ownerShares * c.ipo.price * ipoFxNow : c.cotasEnabled ? c.ownerCotas * c.cotaPrice + (c.ownerCotas / c.totalCotas) * c.cash : companyValuation(c);
  return (
    <div className="col">
      <PointCard />
      <MyLots />
      {c.cotasEnabled && (
        <div className="card-light col">
          <div className="bold small">🎚️ Distribuição das cotas</div>
          <div className="small">
            Você: <b>{c.ownerCotas}</b> · À venda: <b>{c.offered}</b> · Com outros sócios: <b>{sold}</b> (de {c.totalCotas})
          </div>
          <CotaGrid total={c.totalCotas} owner={c.ownerCotas} mine={0} others={sold} />
          {c.offered > 0 && (
            <>
              <label className="field">
                Recolher {withdraw} cotas que ainda estão à venda (voltam para você)
                <input type="range" min={0} max={c.offered} value={withdraw} onChange={(e) => setWithdraw(+e.target.value)} />
              </label>
              <button className="btn sm" disabled={!withdraw} onClick={() => { toastR(useGame.getState().withdrawOfferedCotas(withdraw)); setWithdraw(0); }}>
                ↩️ Recolher cotas
              </button>
            </>
          )}
          <div className="tiny muted">Para oferecer mais cotas, use “Disponibilizar mais cotas” acima. Para desfazer tudo, recompre as cotas dos sócios:</div>
          <button className="btn sm red" onClick={() => toastR(useGame.getState().untokenizeCompany())}>
            🧩 Desfazer a divisão em cotas (recomprar {sold} cotas por {money(sold * c.cotaPrice)})
          </button>
        </div>
      )}
      <div className="card-light col">
        <div className="bold small">💼 Vender a empresa inteira</div>
        <div className="small">
          Sua parte vale cerca de <b>{money(mineValue)}</b>. Na venda, uma assessoria cobra 3%: você recebe <b>{money(mineValue * 0.97)}</b>.
        </div>
        {!confirmSell ? (
          <button className="btn sm red" onClick={() => setConfirmSell(true)}>Vender {c.name}</button>
        ) : (
          <div className="notice err small">
            Tem certeza? A empresa deixa de ser sua.{' '}
            <button className="btn xs red" onClick={() => { toastR(useGame.getState().sellWholeCompany()); setConfirmSell(false); }}>Sim, vender</button>{' '}
            <button className="btn xs ghost" onClick={() => setConfirmSell(false)}>Cancelar</button>
          </div>
        )}
      </div>
    </div>
  );
}

const toastR = (r: { ok: boolean; msg: string }) => toast({ icon: r.ok ? '✅' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });

function CompanyCotas() {
  const c = useGame((s) => s.company)!;
  const netOnline = useNet((s) => s.status === 'online');
  const [total, setTotal] = useState(100);
  const [keep, setKeep] = useState(60);
  const [price, setPrice] = useState(() => Math.max(1, Math.round((companyValuation(c) / 100) * 100) / 100));
  const [dist, setDist] = useState(100);
  const sold = c.shareholders.reduce((a, h) => a + h.qty, 0);

  if (!c.cotasEnabled)
    return (
      <>
        <div className="notice info small">🪙 Na prática (Cotas e tokenização): divida sua empresa em cotas tokenizadas fictícias. Quem comprar passa a ter participação proporcional e o dinheiro da venda entra no caixa da empresa.</div>
        <div className="card-light col">
          <label className="field">
            Quantidade total de cotas: {total}
            <input type="range" min={10} max={1000} step={10} value={total} onChange={(e) => { const t = +e.target.value; setTotal(t); setKeep(Math.min(keep, t)); }} />
          </label>
          <label className="field">
            Cotas que ficam com você: {keep} ({((keep / total) * 100).toFixed(0)}%)
            <input type="range" min={Math.ceil(total * 0.01)} max={total} value={keep} onChange={(e) => setKeep(+e.target.value)} />
          </label>
          <label className="field">
            Valor inicial por cota ({localSymbol()})
            <NumberInput money value={price} onChange={setPrice} />
          </label>
          <CotaGrid total={total} owner={keep} mine={0} others={0} />
          <CotaLegend />
          <div className="small">
            Você vai disponibilizar <b>{total - keep}</b> cotas. Se todas forem vendidas, a empresa capta <b>{money((total - keep) * price)}</b>. Valor total implícito: {money(total * price)}.
          </div>
          <div className="notice warn small">Regra do jogo: estas cotas são representações educativas e fictícias. Não correspondem a ações reais, propriedade legal ou direitos societários reais.</div>
          <button className="btn yellow big" onClick={() => toastR(useGame.getState().configureCotas(total, keep, price))}>
            🪙 Tokenizar e disponibilizar
          </button>
        </div>
      </>
    );

  return (
    <>
      <div className="card-light col">
        <div className="row">
          <div className="grow">
            <div className="tiny muted bold">PREÇO SIMULADO DA COTA</div>
            <div className="big-number" style={{ fontSize: 26 }}>{money(c.cotaPrice)}</div>
          </div>
          <div className="right small">
            {c.cotaHistory.length > 1 && <div className={c.cotaPrice >= c.cotaHistory[0] ? 'up bold' : 'down bold'}>{pct(c.cotaPrice / c.cotaHistory[0] - 1)} desde o lançamento</div>}
          </div>
        </div>
        <LineChart data={c.cotaHistory} height={80} />
        <CotaGrid total={c.totalCotas} owner={c.ownerCotas} mine={0} others={sold} />
        <CotaLegend />
        <div className="small">
          Total: <b>{c.totalCotas}</b> · Com você: <b>{c.ownerCotas}</b> ({((c.ownerCotas / c.totalCotas) * 100).toFixed(1)}%) · Vendidas: <b>{sold}</b> · Disponíveis: <b>{c.offered}</b>
        </div>
        {!netOnline && <div className="notice info small">Entre em uma sala em "Chamar Amigos" para que outros jogadores vejam e comprem suas cotas (P2P).</div>}
      </div>
      <div className="card-light col">
        <div className="bold">👥 Participantes</div>
        <div className="row small"><span className="grow">Você (dono)</span><b>{c.ownerCotas} · {((c.ownerCotas / c.totalCotas) * 100).toFixed(1)}%</b></div>
        {c.shareholders.map((h) => (
          <div key={h.id} className="row small"><span className="grow">{h.name}</span><b>{h.qty} · {((h.qty / c.totalCotas) * 100).toFixed(1)}%</b></div>
        ))}
        {c.shareholders.length === 0 && <div className="tiny muted">Ninguém comprou ainda.</div>}
      </div>
      <div className="card-light col">
        <div className="bold">➕ Disponibilizar mais cotas</div>
        <div className="row">
          <NumberInput value={keep} onChange={(v) => setKeep(Math.round(v))} />
          <button className="btn sm" onClick={() => { toastR(useGame.getState().configureCotas(c.totalCotas, Math.min(keep, c.ownerCotas), c.cotaPrice)); useNet.getState().publishListing(); }}>
            Manter só essa quantidade
          </button>
        </div>
      </div>
      <div className="card-light col">
        <div className="bold">💸 Distribuir resultados</div>
        <div className="small">Divide um valor do caixa igualmente por cota. Cada sócio recebe proporcionalmente — inclusive você.</div>
        <div className="row">
          <NumberInput money value={dist} onChange={setDist} />
          <button
            className="btn sm green"
            onClick={() => {
              const r = useGame.getState().distributeResults(dist);
              toast({ icon: r.ok ? '💸' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
              if (r.ok) useNet.getState().notifyDividends(r.perCota);
            }}
          >
            Distribuir
          </button>
        </div>
      </div>
    </>
  );
}

// ------------------------------------------------------------------

export function CotasApp({ scope = 'local' }: { scope?: 'local' | 'global' } = {}) {
  const params = useUI((s) => s.phoneParams);
  const global = scope === 'global';
  const s = useGame();
  const net = useNet();
  const [sel, setSel] = useState<string | null>(params.company ?? null);
  const [tab, setTab] = useState<'mercado' | 'comparar' | 'tipos' | 'ensina'>('mercado');
  const remote = Object.values(net.listings);
  // todas as suas empresas divididas em cotas aparecem aqui (não só a que você está gerenciando)
  const own: CotaListing[] = [s.company, ...(s.otherCompanies ?? [])]
    .filter((c): c is NonNullable<typeof c> => !!c && c.cotasEnabled)
    .map((c) => ({ id: c.id, name: c.name, segment: SEGMENT_MAP[c.segment].label, ownerName: `${s.profile.name} (você)`, totalCotas: c.totalCotas, ownerCotas: c.ownerCotas, available: c.offered, price: c.cotaPrice, history: c.cotaHistory, shareholders: [{ id: 'owner', name: s.profile.name, qty: c.ownerCotas }, ...c.shareholders], description: 'Sua empresa tokenizada.', valuation: c.cotaPrice * c.totalCotas, lastProfit: c.history.at(-1)?.profit ?? 0, npc: false }));
  const all = global ? s.cotaMarket.filter((l) => l.currency) : [...remote, ...s.cotaMarket.filter((l) => !l.currency), ...own];
  const listing = all.find((l) => l.id === sel);

  if (listing) return <CotaDetail l={listing} isRemote={remote.includes(listing)} isOwn={own.includes(listing)} onBack={() => setSel(null)} />;

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['mercado', 'comparar', 'tipos', 'ensina'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {{ mercado: '🪙 Empresas', comparar: '⚖️ Comparar', tipos: '🔀 Ação × Cota × Token', ensina: '🎓 Como funciona' }[t]}
          </button>
        ))}
      </div>
      {tab === 'mercado' && (
        <>
          {global && (
            <div className="card-light col" style={{ gap: 6 }}>
              <div className="bold">🌐 Mercado de Cotas Mundial</div>
              <div className="small">Cotas de empresas de outros países, em moeda estrangeira. Compre a moeda no Câmbio antes de comprar.</div>
              <div className="row wrap" style={{ gap: 6 }}>
                {(Object.keys(s.fxBalance) as Currency[]).map((c) => (
                  <span key={c} className="chip">{CURRENCY_FLAG[c]} {fxMoney(s.fxBalance[c] ?? 0, c)}</span>
                ))}
                <button className="btn xs yellow" onClick={() => useUI.getState().openPhone('cambio')}>💱 Ir ao Câmbio</button>
              </div>
            </div>
          )}
          {global ? null : net.status === 'online' ? (
            <div className="notice ok small">🌐 Conectado à sala {net.room}: empresas de outros jogadores aparecem com o selo P2P.</div>
          ) : (
            <div className="notice info small">Jogue com amigos (Chamar Amigos) para negociar cotas das empresas deles!</div>
          )}
          {all.map((l) => {
            const ch = l.history.length > 1 ? l.price / l.history[l.history.length - 2] - 1 : 0;
            const isRemote = remote.includes(l);
            return (
              <button key={l.id} className="list-item" onClick={() => setSel(l.id)}>
                <div className="asset-logo" style={{ background: isRemote ? '#7c3aed' : own.includes(l) ? '#f97316' : '#0891b2' }}>🪙</div>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="bold small">
                    {l.name} {isRemote && <span className="chip purple">P2P</span>} {own.includes(l) && <span className="chip yellow">Sua</span>} {l.troubled && <span className="chip red">⚠ dificuldades</span>}
                  </div>
                  <div className="tiny muted">{l.segment} · {l.available}/{l.totalCotas} disponíveis · {l.ownerName}</div>
                </div>
                <div className="right">
                  <div className="small bold">{l.currency ? fxMoney(l.price, l.currency) : money(l.price)}</div>
                  <div className={`tiny bold ${ch >= 0 ? 'up' : 'down'}`}>{pct(ch)}</div>
                </div>
              </button>
            );
          })}
        </>
      )}
      {tab === 'comparar' && <CompareCotas all={all} />}
      {tab === 'tipos' && <TypesComparison />}
      {tab === 'ensina' && (
        <div className="col" style={{ gap: 10 }}>
          <MiniCard id="cotas" open />
          {global && <MiniCard id="cotasint" open />}
          {global && <MiniCard id="cambio" />}
        </div>
      )}
    </>
  );
}

function CotaDetail({ l, isRemote, isOwn, onBack }: { l: CotaListing; isRemote: boolean; isOwn: boolean; onBack: () => void }) {
  const s = useGame();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const holding = s.cotaHoldings.find((h) => h.companyId === l.id);
  const othersQty = l.shareholders.filter((h) => h.id !== 'owner' && h.id !== 'me' && h.id !== useNet.getState().myId).reduce((a, h) => a + h.qty, 0);
  const mine = holding?.qty ?? 0;
  const fm = (v: number) => (l.currency ? fxMoney(v, l.currency) : money(v));
  const balance = l.currency ? s.fxBalance[l.currency] ?? 0 : s.cash;

  const buy = async () => {
    setBusy(true);
    const r = isRemote ? await useNet.getState().requestBuy(l, qty) : s.buyNpcCota(l.id, qty);
    setBusy(false);
    toast({ icon: r.ok ? '🪙' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
  };
  const sell = async () => {
    setBusy(true);
    const r = isRemote ? await useNet.getState().requestSell(l.id, l.ownerPeerId!, qty) : s.sellNpcCota(l.id, qty);
    setBusy(false);
    toast({ icon: r.ok ? '💰' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
  };

  return (
    <>
      <button className="btn xs light" style={{ alignSelf: 'flex-start' }} onClick={onBack}>
        ← Voltar
      </button>
      <div className="card-light col">
        <div className="row">
          <div className="grow">
            <div className="bold" style={{ fontSize: 18 }}>{l.name} {isRemote && <span className="chip purple">P2P</span>}</div>
            <div className="tiny muted">{l.segment} · emissor: {l.ownerName}</div>
          </div>
          <div className="right">
            <div className="big-number" style={{ fontSize: 24 }}>{fm(l.price)}</div>
            <div className="tiny muted">por cota</div>
          </div>
        </div>
        <LineChart data={l.history} height={90} />
        <div className="small">{l.description}</div>
        {l.troubled && <div className="notice err small">⚠️ A empresa enfrenta dificuldades. O valor das cotas pode cair — risco da empresa emissora.</div>}
        <CotaGrid total={l.totalCotas} owner={l.ownerCotas} mine={mine} others={Math.max(0, othersQty)} />
        <CotaLegend />
        <div className="small">
          {l.totalCotas} cotas · dono {l.ownerCotas} ({((l.ownerCotas / l.totalCotas) * 100).toFixed(0)}%) · disponíveis <b>{l.available}</b> · 1 cota = {(100 / l.totalCotas).toFixed(2)}% de participação
        </div>
        {mine > 0 && (
          <div className="notice ok small">
            Você tem <b>{mine}</b> cotas = <b>{((mine / l.totalCotas) * 100).toFixed(1)}%</b> da participação. Valor simulado: {fm(mine * l.price)} ({pct(l.price / holding!.avgPrice - 1)})
          </div>
        )}
      </div>
      {!isOwn ? (
        <div className="card-light col">
          <div className="row">
            <button className="btn xs light" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <NumberInput value={qty} onChange={(v) => setQty(Math.max(1, Math.round(v)))} />
            <button className="btn xs light" onClick={() => setQty(qty + 1)}>+</button>
          </div>
          <div className="small">
            {qty} cota(s) = {((qty / l.totalCotas) * 100).toFixed(2)}% · total ≈ <b>{fm(qty * l.price)}</b> · seu saldo {fm(balance)}
          </div>
          {l.currency && balance < qty * l.price && (
            <button className="btn sm yellow" onClick={() => useUI.getState().openPhone('cambio')}>💱 Converter moeda no Câmbio</button>
          )}
          <div className="row">
            <button className="btn green grow" disabled={busy} onClick={buy}>
              {busy ? '…' : 'Comprar cotas'}
            </button>
            <button className="btn red grow" disabled={busy || mine < 1} onClick={sell}>
              Vender
            </button>
          </div>
          <div className="tiny muted">
            {isRemote
              ? 'O pedido vai até o navegador do dono, que confere disponibilidade e preço. Na venda, a empresa dele precisa ter caixa para recomprar (liquidez!).'
              : 'Vendas no mercado secundário fictício têm spread de 3%.'}{' '}
            Toda transferência é registrada no seu registro digital (Mundo Digital).
          </div>
        </div>
      ) : (
        <div className="card-light col">
          <div className="small">Esta é a sua empresa. Sócios atuais: {l.shareholders.map((h) => `${h.name} (${h.qty})`).join(', ')}.</div>
          <button className="btn yellow" onClick={() => { const g = useGame.getState(); if (g.company?.id !== l.id) g.switchCompany(l.id); useUI.getState().openPhone('empresa'); }}>
            🏢 Gerenciar esta empresa
          </button>
        </div>
      )}
    </>
  );
}

function CompareCotas({ all }: { all: CotaListing[] }) {
  const [a, setA] = useState(all[0]?.id);
  const [b, setB] = useState(all[1]?.id);
  const A = all.find((x) => x.id === a);
  const B = all.find((x) => x.id === b);
  if (!A || !B) return <div className="small muted">Precisa de pelo menos duas empresas.</div>;
  const n = (h: number[]) => h.map((v) => (v / h[0]) * 100);
  return (
    <div className="card-light col">
      <div className="row">
        <select className="input" value={a} onChange={(e) => setA(e.target.value)} aria-label="Empresa A">
          {all.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <select className="input" value={b} onChange={(e) => setB(e.target.value)} aria-label="Empresa B">
          {all.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>
      <MultiLine series={[{ data: n(A.history), color: '#2563eb' }, { data: n(B.history), color: '#f59e0b' }]} height={100} />
      <table className="tbl">
        <tbody>
          <tr><td></td><th style={{ color: '#2563eb' }}>{A.name}</th><th style={{ color: '#b45309' }}>{B.name}</th></tr>
          <tr><td>Segmento</td><td>{A.segment}</td><td>{B.segment}</td></tr>
          <tr><td>Preço/cota</td><td>{money(A.price)}</td><td>{money(B.price)}</td></tr>
          <tr><td>Total de cotas</td><td>{A.totalCotas}</td><td>{B.totalCotas}</td></tr>
          <tr><td>1 cota =</td><td>{(100 / A.totalCotas).toFixed(2)}%</td><td>{(100 / B.totalCotas).toFixed(2)}%</td></tr>
          <tr><td>Disponíveis</td><td>{A.available}</td><td>{B.available}</td></tr>
          <tr><td>Valor total implícito</td><td>{money(A.price * A.totalCotas, false)}</td><td>{money(B.price * B.totalCotas, false)}</td></tr>
          <tr><td>Variação no período</td><td>{pct(A.price / A.history[0] - 1)}</td><td>{pct(B.price / B.history[0] - 1)}</td></tr>
          <tr><td>Dono</td><td>{A.ownerName}</td><td>{B.ownerName}</td></tr>
        </tbody>
      </table>
      <div className="notice warn small">Preço por cota baixo não significa "barato": compare a participação que cada cota representa e o valor total da empresa.</div>
    </div>
  );
}

export function TypesComparison() {
  const rows: [string, string, string, string][] = [
    ['O que é', 'Parte do capital de uma sociedade anônima (S.A.)', 'Parte do capital de uma Ltda (ou de um fundo); tokenizada = registrada em blockchain', 'Unidade digital que pode representar diferentes coisas'],
    ['Quem define os direitos', 'Estatuto da empresa, classe da ação (ON/PN) e lei das S.A.', 'Contrato social (ou regulamento do fundo) e regras da oferta', 'Quem emitiu o token e as regras do sistema'],
    ['Regulação', 'CVM e bolsa de valores', 'Junta Comercial (Ltda); ofertas públicas e tokenizadas seguem regras da CVM', 'Varia muito; pode não haver'],
    ['Onde é registrado', 'Escrituração e custódia em instituições autorizadas', 'Contrato social; se tokenizada, também em blockchain', 'Geralmente uma blockchain'],
    ['Como vender', 'Na bolsa, por corretora, em segundos', 'Negociando com comprador e alterando o contrato (ou em plataforma autorizada, se tokenizada)', 'Depende da plataforma'],
    ['Liquidez', 'Em geral alta', 'Em geral baixa', 'Pode ser alta, baixa ou nenhuma'],
    ['Riscos', 'Mercado, empresa, liquidez', 'Empresa, liquidez, contrato; se tokenizada, também tecnológico', 'Mercado, tecnológico, operacional, emissor, golpes'],
  ];
  return (
    <div className="card-light tbl-wrap">
      <table className="tbl">
        <thead>
          <tr><th></th><th>📄 Ação</th><th>🤝 Cota</th><th>🪙 Token</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <td className="bold">{r[0]}</td>
              <td>{r[1]}</td>
              <td>{r[2]}</td>
              <td>{r[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="notice warn small mt">Registrar algo em uma rede não garante, por si só, propriedade, rentabilidade, liquidez ou recuperação de valores.</div>
    </div>
  );
}

/** Abrir capital: dividir a empresa em ações e vender parte delas na Bolsa, pagando as taxas. */
function CompanyIpo() {
  const c = useGame((s) => s.company)!;
  const valuation = companyValuation(c);
  const [ticker, setTicker] = useState(() => c.name.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() + '3');
  const [total, setTotal] = useState(1000);
  const [sellPct, setSellPct] = useState(30);
  const [price, setPrice] = useState(() => Math.max(1, Math.round((valuation / 1000) * 100) / 100));
  const track = useGame((s) => s.track ?? 'internacional');
  const fxAll = useGame((s) => s.market.fx);
  const [listCur, setListCur] = useState<Currency | 'local'>('local');
  const cur = listCur === 'local' ? undefined : listCur;
  const r = cur ? fxAll[cur] : 1;
  const fp = (v: number) => (cur ? fxMoney(v, cur) : money(v));
  if (c.ipo) {
    const ipo = c.ipo;
    const ir = ipo.currency ? fxAll[ipo.currency] : 1;
    const mv = ipo.price * ipo.totalShares;
    return (
      <div className="col">
        <div className="card-light col">
          <div className="row">
            <div className="grow">
              <div className="tiny muted">Código na Bolsa</div>
              <div className="bold" style={{ fontSize: 20 }}>{ipo.ticker}</div>
            </div>
            <div className="right">
              <div className="tiny muted">Cotação</div>
              <div className="bold" style={{ fontSize: 20 }}>{priceMoney(ipo, ipo.price)}</div>
            </div>
          </div>
          {ipo.currency && <div className="notice info small">🌐 Listada na <b>Bolsa Mundial</b> em {CURRENCY_NAME[ipo.currency]}: o preço é em moeda estrangeira, então o valor na sua moeda muda com o câmbio (≈ {money(ipo.price * ir)} por ação).</div>}
          <LineChart data={ipo.history} height={110} />
          <div className="small">
            {ipo.totalShares} ações · você tem <b>{ipo.ownerShares}</b> ({((ipo.ownerShares / ipo.totalShares) * 100).toFixed(0)}%) · valor de mercado {priceMoney(ipo, mv)}
          </div>
          <div className="small">Sua parte vale <b>{priceMoney(ipo, ipo.ownerShares * ipo.price)}</b>{ipo.currency && <> (≈ {money(ipo.ownerShares * ipo.price * ir)})</>}.</div>
        </div>
        <div className="card-light col">
          <div className="bold small">🧾 Taxas já pagas à Bolsa e ao coordenador</div>
          <div className="big-number" style={{ fontSize: 22 }}>{money(ipo.feesPaid)}</div>
          <div className="tiny muted">Inclui a abertura de capital e a anuidade de manutenção ({(EXCHANGE_FEES.annualRate * 100).toFixed(1)}% do valor de mercado ao ano, mínimo {money(EXCHANGE_FEES.annualMin, false)}), descontada do caixa da empresa aos poucos.</div>
        </div>
        <OwnerSharesControl />
        <button className="btn sm red" onClick={() => toastR(useGame.getState().delistCompany())}>
          🔕 Fechar o capital (tirar da Bolsa): recomprar as ações dos investidores com 10% de prêmio
        </button>
        <div className="notice info small">Empresa de capital aberto precisa prestar contas aos acionistas e pagar taxas todo ano. Em troca, consegue dinheiro para crescer sem pegar empréstimo.</div>
      </div>
    );
  }
  const sell = Math.round((total * sellPct) / 100);
  const offerLocal = sell * price * r; // na moeda interna (para taxas e saldo)
  const fees = ipoFees(offerLocal);
  const net = offerLocal - fees.total;
  return (
    <div className="col">
      <div className="notice info small">📈 Abrir capital (IPO) é dividir a empresa em <b>ações</b> e vender uma parte na Bolsa. A empresa recebe o dinheiro da venda, mas paga taxas à Bolsa e ao banco que organiza a oferta.</div>
      {c.cotasEnabled && <div className="notice warn small">Esta empresa já foi dividida em cotas tokenizadas. Para abrir capital na Bolsa, crie outra empresa (botão “＋ Nova empresa”).</div>}
      <div className="card-light col">
        <label className="field">
          Código na Bolsa (ticker)
          <input className="input" value={ticker} maxLength={6} onChange={(e) => setTicker(e.target.value.toUpperCase())} />
        </label>
        <label className="field">
          Dividir a empresa em quantas ações?
          <NumberInput value={total} onChange={(v) => setTotal(Math.max(100, Math.round(v)))} />
        </label>
        <label className="field">
          Vender na Bolsa: {sellPct}% ({sell} ações) · você fica com {total - sell}
          <input type="range" min={5} max={95} value={sellPct} onChange={(e) => setSellPct(+e.target.value)} />
        </label>
        {sellPct > 50 && <div className="notice warn small">Ficando com menos de 50% das ações, você pode perder o controle da empresa: outros acionistas, juntos, passam a ter mais votos.</div>}
        {track === 'internacional' && (
          <div className="col" style={{ gap: 4 }}>
            <div className="bold small">Em qual bolsa listar?</div>
            <div className="row wrap" role="radiogroup" aria-label="Bolsa da listagem" style={{ gap: 4 }}>
              <button role="radio" aria-checked={listCur === 'local'} className={`btn xs ${listCur === 'local' ? 'yellow' : 'light'}`} onClick={() => { setListCur('local'); setPrice(Math.max(1, Math.round((valuation / total) * 100) / 100)); }}>🏠 Bolsa local</button>
              {(['USD', 'EUR', 'GBP', 'JPY'] as Currency[]).map((k) => (
                <button key={k} role="radio" aria-checked={listCur === k} className={`btn xs ${listCur === k ? 'yellow' : 'light'}`} onClick={() => { setListCur(k); setPrice(Math.max(0.1, Math.round((valuation / total / fxAll[k]) * 100) / 100)); }}>
                  {CURRENCY_FLAG[k]} {fxMoney(0, k).split(' ')[0]}
                </button>
              ))}
            </div>
            {cur && <div className="tiny muted">Listar numa bolsa estrangeira atrai investidores de fora, mas o preço da ação passa a depender do câmbio.</div>}
          </div>
        )}
        <label className="field">
          Preço por ação {cur ? `(em ${CURRENCY_NAME[cur]})` : ''}
          <NumberInput money={!cur} value={price} onChange={(v) => setPrice(Math.max(0.1, v))} />
        </label>
        <div className="tiny muted">Valor estimado da empresa hoje: {money(valuation)} → cerca de {fp(valuation / total / r)} por ação.</div>
      </div>
      <div className="card-light col" style={{ gap: 4 }}>
        <div className="bold small">🧾 Taxas cobradas na abertura de capital</div>
        <div className="row small"><span className="grow">Valor da oferta ({sell} × {fp(price)})</span><b>{money(offerLocal)}</b></div>
        <div className="row small"><span className="grow">Taxa de listagem da Bolsa (fixa)</span><b className="down">− {money(fees.listing)}</b></div>
        <div className="row small"><span className="grow">Comissão do coordenador ({(EXCHANGE_FEES.underwriting * 100).toFixed(0)}%)</span><b className="down">− {money(fees.underwriting)}</b></div>
        <div className="row small"><span className="grow">Registro e análise ({(EXCHANGE_FEES.registration * 100).toFixed(1)}%)</span><b className="down">− {money(fees.registration)}</b></div>
        <div className="row"><span className="grow bold">A empresa recebe</span><b className={net > 0 ? 'up' : 'down'}>{money(net)}</b></div>
        <div className="tiny muted">
          Depois, todo ano: anuidade de {(EXCHANGE_FEES.annualRate * 100).toFixed(1)}% do valor de mercado (mínimo {money(EXCHANGE_FEES.annualMin, false)}). E cada compra ou venda de ações paga {(EXCHANGE_FEES.trade * 100).toFixed(2)}% de taxa de negociação.
        </div>
        {net <= 0 && <div className="notice err small">As taxas são maiores que a oferta: venda mais ações ou aumente o preço.</div>}
      </div>
      <button className="btn green big" disabled={c.cotasEnabled || net <= 0} onClick={() => toastR(useGame.getState().ipoCompany(ticker, total, sell, price, cur))}>
        🔔 Abrir capital na Bolsa
      </button>
    </div>
  );
}

/** Muda a porcentagem de ações que o dono mantém (vendendo na Bolsa ou recomprando), com a taxa da Bolsa. */
function OwnerSharesControl() {
  const c = useGame((s) => s.company)!;
  const cash = useGame((s) => s.cash);
  const ipo = c.ipo!;
  const ownerPct = Math.round((ipo.ownerShares / ipo.totalShares) * 100);
  const [target, setTarget] = useState(ownerPct);
  const delta = Math.round(((target - ownerPct) / 100) * ipo.totalShares);
  const ir = useGame((s) => (ipo.currency ? s.market.fx[ipo.currency] : 1));
  const value = Math.abs(delta) * ipo.price * ir;
  const fee = tradeFee(value);
  return (
    <div className="card-light col">
      <div className="bold small">🎚️ Quanto da empresa você quer manter?</div>
      <label className="field">
        Ficar com {target}% das ações (hoje: {ownerPct}%)
        <input type="range" min={1} max={100} value={target} onChange={(e) => setTarget(+e.target.value)} />
      </label>
      {delta !== 0 && (
        <div className="small">
          {delta < 0 ? (
            <>Vender <b>{-delta}</b> ações na Bolsa: você recebe <b>{money(value - fee)}</b> (taxa da Bolsa {money(fee)}).</>
          ) : (
            <>Recomprar <b>{delta}</b> ações: custa <b>{money(value + fee)}</b> (taxa da Bolsa {money(fee)}). Seu saldo: {money(cash)}.</>
          )}
        </div>
      )}
      {target < 50 && <div className="notice warn small">Com menos de 50%, você deixa de ter o controle sozinho(a): os outros acionistas juntos têm mais votos.</div>}
      <button className="btn yellow" disabled={delta === 0} onClick={() => toastR(useGame.getState().adjustOwnerShares(-delta))}>
        {delta < 0 ? '📤 Vender ações' : delta > 0 ? '📥 Recomprar ações' : 'Escolha uma nova porcentagem'}
      </button>
    </div>
  );
}

/** Trocar o produto e o modo de produção (fornecedor × fabricação própria). */
/** Catálogo: cada produto/serviço tem preço, estoque e modo de produção próprios. */
function ProductCatalog() {
  const c = useGame((s) => s.company)!;
  const list = productsOf(c);
  const [adding, setAdding] = useState(false);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row">
        <h3 className="bold grow" style={{ margin: 0, fontSize: 16 }}>📦 Produtos e serviços ({list.length}/{FACTORY.maxProducts})</h3>
        {list.length < FACTORY.maxProducts && (
          <button className="btn xs green" onClick={() => setAdding((v) => !v)} aria-expanded={adding}>
            {adding ? 'Fechar' : '＋ Novo produto'}
          </button>
        )}
      </div>
      {adding && <NewProduct onDone={() => setAdding(false)} />}
      {list.map((p) => (
        <ProductCard key={p.id} p={p} canRemove={list.length > 1} />
      ))}
      <div className="tiny muted">
        Cada produto disputa os mesmos clientes: mais produtos trazem mais vendas no total, mas cada um vende um pouco menos. O aluguel é pago uma vez; cada fábrica tem seu custo fixo diário.
      </div>
    </div>
  );
}

function ProductCard({ p, canRemove }: { p: Product; canRemove: boolean }) {
  const c = useGame((s) => s.company)!;
  const seg = SEGMENT_MAP[c.segment];
  const [qty, setQty] = useState(30);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [editing, setEditing] = useState(false);
  const [eName, setEName] = useState(p.name);
  const [eCost, setECost] = useState(() => Math.round((p.production === 'propria' ? p.unitCost / PRODUCTION.propria.costMult : p.unitCost) * 100) / 100);
  const [eRef, setERef] = useState(p.refPrice ?? 25);
  const g = useGame.getState;
  const own = p.production === 'propria';
  const ref = p.refPrice ?? PRODUCTS[c.segment]?.find((x) => x.name === p.name)?.refPrice ?? seg.refPrice;
  const cap = p.capacity ?? FACTORY.capacity;
  const queue = p.queue ?? 0;
  const supplierCost = own ? p.unitCost / PRODUCTION.propria.costMult : p.unitCost;
  return (
    <section className="card-light col" aria-label={`Produto ${p.name}`}>
      <div className="row">
        <div className="grow">
          <div className="bold">{p.name}{p.custom && <span className="chip" style={{ marginLeft: 6 }}>✨ criado por você</span>}</div>
          <div className="tiny muted">{PRODUCTION[own ? 'propria' : 'fornecedor'].icon} {own ? `Fabricação própria · fábrica produz ${cap}/dia` : 'Comprado de fornecedor · entrega na hora'}</div>
        </div>
        {p.stock === 0 && <span className="chip red">Sem estoque</span>}
      </div>
      <div className="row">
        <span className="small bold">Preço:</span>
        <button className="btn xs light" aria-label="Diminuir preço" onClick={() => g().setProductPrice(+(p.price - 1).toFixed(2), p.id)}>−1</button>
        <div className="big-number center" style={{ fontSize: 22, minWidth: 90 }}>{money(p.price)}</div>
        <button className="btn xs light" aria-label="Aumentar preço" onClick={() => g().setProductPrice(+(p.price + 1).toFixed(2), p.id)}>+1</button>
      </div>
      <div className="small">
        Custo/un.: <b>{money(p.unitCost)}</b> · Margem: <b className={p.price > p.unitCost ? 'up' : 'down'}>{money(p.price - p.unitCost)}</b> · Ref. do mercado: {money(ref)}
        <br />
        📦 Pronto para vender: <b>{p.stock}</b>
        {own && <> · 🏭 Em produção: <b>{queue}</b>{queue > 0 && <> (≈ {Math.ceil(queue / cap)} dia(s))</>}</>}
        {p.lastSales !== undefined && <> · Vendeu ontem: <b>{p.lastSales}</b></>}
      </div>
      {p.price < p.unitCost && <div className="notice err small">Preço abaixo do custo: cada venda dá prejuízo!</div>}
      {p.price > ref * 1.6 && <div className="notice warn small">Preço bem acima do mercado: os clientes podem sumir.</div>}
      <div className="row wrap">
        <NumberInput value={qty} onChange={(v) => setQty(Math.max(1, Math.round(v)))} />
        <button className="btn sm" onClick={() => toastR(g().restock(qty, p.id))}>
          {own ? `🏭 Comprar matéria-prima e fabricar (${money(qty * p.unitCost)})` : `🚚 Comprar do fornecedor (${money(qty * p.unitCost)})`}
        </button>
      </div>
      <div className="tiny muted">
        {own
          ? `Você paga só a matéria-prima (${money(p.unitCost)}/un. em vez de ${money(supplierCost)} do fornecedor), mas a fábrica entrega ${cap} por dia e custa ${money(PRODUCTION.propria.dailyFixed)}/dia mesmo parada.`
          : `O fornecedor entrega tudo na hora, sem custo fixo, mas cobra ${money(p.unitCost)} por unidade. Fabricando, sairia por ${money(p.unitCost * PRODUCTION.propria.costMult)}.`}
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        {own ? (
          <>
            <button className="btn xs light" onClick={() => toastR(g().expandFactory(p.id!))}>
              ⬆️ Ampliar fábrica +{FACTORY.expandBy}/dia ({money(FACTORY.expandCost, false)})
            </button>
            <button className="btn xs light" onClick={() => toastR(g().setProductSetup(p.name, 'fornecedor', p.id))}>
              🚚 Passar a comprar de fornecedor
            </button>
          </>
        ) : (
          <button className="btn xs light" onClick={() => toastR(g().setProductSetup(p.name, 'propria', p.id))}>
            🏭 Montar fábrica própria ({money(PRODUCTION.propria.setup, false)})
          </button>
        )}
        <button className="btn xs light" aria-expanded={editing} onClick={() => setEditing(!editing)}>✏️ Personalizar</button>
        {canRemove && !confirmRemove && (
          <button className="btn xs ghost" onClick={() => setConfirmRemove(true)}>🗑️ Tirar do catálogo</button>
        )}
        {confirmRemove && (
          <>
            <button className="btn xs red" onClick={() => toastR(g().removeProduct(p.id!))}>Confirmar: liquidar pela metade do custo</button>
            <button className="btn xs light" onClick={() => setConfirmRemove(false)}>Cancelar</button>
          </>
        )}
      </div>
      {editing && (
        <div className="card-light col" style={{ gap: 6 }}>
          <label className="field">
            Nome do produto ou serviço
            <input className="input" value={eName} maxLength={32} onChange={(e) => setEName(e.target.value)} />
          </label>
          <div className="row">
            <label className="field grow">
              Custo do fornecedor por unidade
              <NumberInput money value={eCost} onChange={setECost} />
            </label>
            <label className="field grow">
              Preço que o mercado paga
              <NumberInput money value={eRef} onChange={setERef} />
            </label>
          </div>
          <div className="tiny muted">O preço do mercado define a procura: quanto mais acima dele você vende, menos gente compra.</div>
          <button className="btn sm yellow" onClick={() => { const r = g().updateProduct(p.id!, { name: eName, baseCost: eCost, refPrice: eRef }); toastR(r); if (r.ok) setEditing(false); }}>
            Salvar alterações
          </button>
        </div>
      )}
    </section>
  );
}

/** Escolher um produto da lista do segmento ou inventar qualquer produto/serviço. */
function ProductPicker({ segment, value, onChange }: { segment: Segment; value: PickedProduct; onChange: (v: PickedProduct) => void }) {
  const prods = PRODUCTS[segment] ?? [];
  const isCustom = value.custom || prods.length === 0;
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {prods.map((p) => (
          <button key={p.name} className={`opt ${!isCustom && value.name === p.name ? 'sel' : ''}`} aria-pressed={!isCustom && value.name === p.name} onClick={() => onChange({ custom: false, name: p.name, unitCost: p.unitCost, refPrice: p.refPrice })} style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <b>{p.name}</b>
            <span className="tiny">custo {money(p.unitCost)} · ref. {money(p.refPrice)}</span>
          </button>
        ))}
        <button className={`opt ${isCustom ? 'sel' : ''}`} aria-pressed={isCustom} onClick={() => onChange({ custom: true, name: value.custom ? value.name : '', unitCost: value.unitCost || 8, refPrice: value.refPrice || 25 })} style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <b>✏️ Criar o meu</b>
          <span className="tiny">qualquer produto ou serviço</span>
        </button>
      </div>
      {isCustom && (
        <div className="col" style={{ gap: 6 }}>
          <label className="field">
            Nome do produto ou serviço
            <input className="input" value={value.name} maxLength={32} placeholder="Ex.: Aula de violão, brigadeiro gourmet, conserto de bike…" onChange={(e) => onChange({ ...value, custom: true, name: e.target.value })} />
          </label>
          <div className="row">
            <label className="field grow">
              Custo por unidade (fornecedor)
              <NumberInput money value={value.unitCost} onChange={(v) => onChange({ ...value, custom: true, unitCost: Math.max(0.1, v) })} />
            </label>
            <label className="field grow">
              Preço que o mercado paga
              <NumberInput money value={value.refPrice} onChange={(v) => onChange({ ...value, custom: true, refPrice: Math.max(0.2, v) })} />
            </label>
          </div>
          <div className="tiny muted">
            Seja realista: se o preço for muitas vezes o custo, menos gente compra. Margem atual: {(value.refPrice / Math.max(0.1, value.unitCost)).toFixed(1)}× o custo · procura estimada {Math.round(customProductDef({ name: 'x', unitCost: value.unitCost, refPrice: value.refPrice }).demand * 100)}%.
          </div>
        </div>
      )}
    </div>
  );
}

type PickedProduct = { custom: boolean; name: string; unitCost: number; refPrice: number };

function NewProduct({ onDone }: { onDone: () => void }) {
  const c = useGame((s) => s.company)!;
  const first = (PRODUCTS[c.segment] ?? []).find((p) => !productsOf(c).some((x) => x.name === p.name));
  const [pick, setPick] = useState<PickedProduct>(first ? { custom: false, name: first.name, unitCost: first.unitCost, refPrice: first.refPrice } : { custom: true, name: '', unitCost: 8, refPrice: 25 });
  const [production, setProduction] = useState<ProductionMode>('fornecedor');
  return (
    <section className="card-light col" aria-label="Novo produto">
      <div className="bold">＋ Novo produto ou serviço</div>
      <ProductPicker segment={c.segment} value={pick} onChange={setPick} />
      <div className="row wrap" role="radiogroup" aria-label="Como obter">
        {(Object.keys(PRODUCTION) as ProductionMode[]).map((k) => (
          <button key={k} role="radio" aria-checked={production === k} className={`btn sm ${production === k ? 'yellow' : 'light'}`} onClick={() => setProduction(k)}>
            {PRODUCTION[k].icon} {PRODUCTION[k].label}
          </button>
        ))}
      </div>
      <div className="small">
        Custo por unidade: <b>{money(pick.unitCost * PRODUCTION[production].costMult)}</b>
        {production === 'propria' && <> · fábrica {money(PRODUCTION.propria.setup)} (do caixa) + {money(PRODUCTION.propria.dailyFixed)}/dia · produz {FACTORY.capacity}/dia</>}
      </div>
      <button
        className="btn green"
        onClick={() => {
          const r = useGame.getState().addProduct(pick.name, production, pick.custom ? { name: pick.name, unitCost: pick.unitCost, refPrice: pick.refPrice } : undefined);
          toastR(r);
          if (r.ok) onDone();
        }}
      >
        Adicionar ao catálogo
      </button>
    </section>
  );
}
