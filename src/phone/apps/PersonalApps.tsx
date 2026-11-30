import { useMemo, useState } from 'react';
import { Donut, MultiLine } from '../../components/Charts';
import { NumberInput } from '../../components/Common';
import { ASSET_MAP, FI_MAP } from '../../data/assets';
import { ACHIEVEMENTS, MISSIONS } from '../../data/missions';
import { LESSONS, ENV_MAP } from '../../data/lessons';
import { TOPIC_MAP } from '../../data/library';
import { useNet } from '../../net/multiplayer';
import { cotaFx, cotaPriceFor, fxBid, portfolioBreakdown, priceBRL, useGame } from '../../store/game';
import { toast, useUI } from '../../store/ui';
import type { Currency } from '../../types';
import { CURRENCY_FLAG, CURRENCY_NAME, dateLabel, fxMoney, levelFromXp, localRate, localSymbol, localTie, money, num, pct, xpInLevel } from '../../utils';
import { currentNation } from '../../data/places';

const PART_COLORS: Record<string, string> = {
  caixa: '#3b82f6',
  rendaFixa: '#14b8a6',
  acoes: '#a855f7',
  fundos: '#f59e0b',
  cotas: '#06b6d4',
  moedas: '#eab308',
  empresa: '#f97316',
  imoveis: '#84cc16',
  metas: '#ec4899',
};
const PART_LABEL: Record<string, string> = {
  caixa: 'Saldo disponível',
  rendaFixa: 'Renda fixa',
  acoes: 'Ações e RSDRs',
  fundos: 'ETFs e FIIs',
  cotas: 'Cotas tokenizadas',
  moedas: 'Moedas estrangeiras',
  empresa: 'Minha empresa',
  imoveis: 'Terrenos e imóveis',
  metas: 'Metas',
};

export function CarteiraApp() {
  const s = useGame();
  const listingMap = useNet((n) => n.listings);
  const listings = Object.values(listingMap);
  const [tab, setTab] = useState<'resumo' | 'ativos' | 'cotas' | 'historico'>('resumo');
  const b = portfolioBreakdown(s, listings);
  const parts = Object.keys(PART_COLORS).map((k) => ({ label: PART_LABEL[k], value: b[k as keyof typeof b] as number, color: PART_COLORS[k] }));
  const invested = b.total - b.caixa;
  const startValue = 5000;
  const totalReturn = b.total / startValue - 1;
  const receitas = s.transactions.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const despesas = s.transactions.filter((t) => t.amount < 0).reduce((a, t) => a - t.amount, 0);

  return (
    <>
      <div className="card-light" style={{ background: 'linear-gradient(135deg,#1e40af,#1d4ed8)', color: '#fff' }}>
        <div className="tiny bold" style={{ opacity: 0.8 }}>PATRIMÔNIO FICTÍCIO TOTAL</div>
        <div className="big-number">{money(b.total)}</div>
        <div className={`small bold ${totalReturn >= 0 ? 'up' : 'down'}`} style={{ color: totalReturn >= 0 ? '#86efac' : '#fca5a5' }}>
          {totalReturn >= 0 ? '▲' : '▼'} {pct(totalReturn)} desde o início
        </div>
        <div className="row small mt" style={{ opacity: 0.9 }}>
          <span className="grow">Disponível: <b>{money(s.cash)}</b></span>
          <span>Investido: <b>{money(invested)}</b></span>
        </div>
      </div>
      {s.track === 'internacional' && <MultiCurrencyWealth total={b.total} />}
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['resumo', 'ativos', 'cotas', 'historico'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {{ resumo: 'Resumo', ativos: 'Ativos', cotas: 'Cotas', historico: 'Histórico' }[t]}
          </button>
        ))}
      </div>
      {tab === 'resumo' && (
        <>
          <div className="card-light row" style={{ alignItems: 'center' }}>
            <Donut parts={parts} size={120} center={<span className="tiny bold">Distribuição</span>} />
            <div className="col grow" style={{ gap: 3 }}>
              {parts
                .filter((p) => p.value > 0.005)
                .map((p) => (
                  <div key={p.label} className="row tiny" style={{ gap: 5 }}>
                    <span className="legend-dot" style={{ background: p.color }} />
                    <span className="grow">{p.label}</span>
                    <b>{((p.value / (b.total || 1)) * 100).toFixed(0)}%</b>
                  </div>
                ))}
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="card-light">
              <div className="tiny muted bold">RECEITAS</div>
              <div className="bold up">{money(receitas)}</div>
            </div>
            <div className="card-light">
              <div className="tiny muted bold">DESPESAS</div>
              <div className="bold down">{money(despesas)}</div>
            </div>
          </div>
          <DiversificationNote parts={parts} total={b.total} />
        </>
      )}
      {tab === 'ativos' && <AssetsList />}
      {tab === 'cotas' && <CotasList />}
      {tab === 'historico' && (
        <div className="col" style={{ gap: 6 }}>
          {s.transactions.slice(0, 80).map((t) => (
            <div key={t.id} className="list-item" style={{ padding: 8 }}>
              <div className="grow">
                <div className="small bold">{t.description}</div>
                <div className="tiny muted">{dateLabel(t.day)} · {t.category}</div>
              </div>
              {t.amount !== 0 && <div className={`small bold ${t.amount > 0 ? 'up' : 'down'}`}>{t.amount > 0 ? '+' : ''}{money(t.amount)}</div>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function DiversificationNote({ parts, total }: { parts: { label: string; value: number }[]; total: number }) {
  const invested = parts.filter((p) => p.label !== 'Saldo disponível' && p.value > 0);
  const biggest = invested.sort((a, b) => b.value - a.value)[0];
  if (!biggest || total <= 0) return <div className="notice info">Você ainda não investiu. Visite o Banco, a Bolsa ou o Mercado de Cotas para começar a simular!</div>;
  const share = biggest.value / total;
  if (share > 0.6) return <div className="notice warn">⚠️ {Math.round(share * 100)}% do seu patrimônio está em <b>{biggest.label}</b>. Carteiras concentradas sofrem mais quando algo dá errado nesse tipo de ativo.</div>;
  return <div className="notice ok">✅ Seu patrimônio está distribuído em {invested.length} tipos de ativos. Diversificar reduz riscos concentrados, mas não garante ganhos.</div>;
}

function AssetsList() {
  const s = useGame();
  const rows = Object.entries(s.positions).map(([id, p]) => {
    const a = ASSET_MAP[id];
    const price = priceBRL(s, id);
    return { id, a, p, price, value: p.qty * price, ret: price / p.avgPrice - 1 };
  });
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="bold small">Ações, ETFs, FIIs e RSDRs</div>
      {rows.length === 0 && <div className="small muted">Nenhum ativo ainda. Abra o app IW Investimentos (sua corretora).</div>}
      {rows.map((r) => (
        <button key={r.id} className="list-item" onClick={() => useUI.getState().openPhone('bolsa', { asset: r.id })}>
          <div className="grow">
            <div className="bold small">{r.a.ticker} · {r.p.qty} un.</div>
            <div className="tiny muted">Preço médio {money(r.p.avgPrice)}</div>
          </div>
          <div className="right">
            <div className="small bold">{money(r.value)}</div>
            <div className={`tiny bold ${r.ret >= 0 ? 'up' : 'down'}`}>{pct(r.ret)}</div>
          </div>
        </button>
      ))}
      <div className="bold small mt">Renda fixa</div>
      {s.fixedIncome.length === 0 && <div className="small muted">Nenhuma aplicação. Abra o app Tesouro.</div>}
      {s.fixedIncome.map((h) => {
        const d = FI_MAP[h.defId];
        return (
          <div key={h.id} className="list-item">
            <div className="grow">
              <div className="bold small">{d.name}</div>
              <div className="tiny muted">Desde {dateLabel(h.startDay)} · {d.rateLabel}</div>
            </div>
            <div className="right">
              <div className="small bold">{d.currency ? fxMoney(h.value, d.currency) : money(h.value)}</div>
              <div className="tiny up bold">+{(h.value - h.principal).toFixed(2)}</div>
            </div>
          </div>
        );
      })}
      <div className="bold small mt">Moedas estrangeiras (fictícias)</div>
      {(Object.keys(s.fxBalance) as Currency[]).filter((c) => s.fxBalance[c] > 0.001).length === 0 && <div className="small muted">Nenhuma. Converta no app Câmbio.</div>}
      {(Object.keys(s.fxBalance) as Currency[])
        .filter((c) => s.fxBalance[c] > 0.001)
        .map((c) => (
          <div key={c} className="list-item">
            <span style={{ fontSize: 24 }}>{CURRENCY_FLAG[c]}</span>
            <div className="grow bold small">{fxMoney(s.fxBalance[c], c)}</div>
            <div className="small">≈ {money(s.fxBalance[c] * fxBid(s, c))}</div>
          </div>
        ))}
    </div>
  );
}

function CotasList() {
  const s = useGame();
  const listingMap = useNet((n) => n.listings);
  const listings = Object.values(listingMap);
  return (
    <div className="col" style={{ gap: 8 }}>
      {s.cotaHoldings.length === 0 && <div className="small muted">Você ainda não tem cotas tokenizadas. Abra o Mercado de Cotas.</div>}
      {s.cotaHoldings.map((h) => {
        const price = cotaPriceFor(s, h, listings);
        const cur = h.currency ?? s.cotaMarket.find((l) => l.id === h.companyId)?.currency;
        const fmt = (v: number) => (cur ? fxMoney(v, cur) : money(v));
        const total = h.remote ? listings.find((l) => l.id === h.companyId)?.totalCotas : s.cotaMarket.find((l) => l.id === h.companyId)?.totalCotas;
        return (
          <button key={h.companyId} className="list-item" onClick={() => useUI.getState().openPhone('cotas', { company: h.companyId })}>
            <div className="asset-logo" style={{ background: h.remote ? '#7c3aed' : '#0891b2' }}>🪙</div>
            <div className="grow">
              <div className="bold small">{h.companyName} {h.remote && <span className="chip purple">P2P</span>}</div>
              <div className="tiny muted">{h.qty} cotas{total ? ` · ${((h.qty / total) * 100).toFixed(1)}% de participação` : ''} · médio {fmt(h.avgPrice)}</div>
            </div>
            <div className="right">
              <div className="small bold">{money(h.qty * price * cotaFx(s, h))}</div>
              {cur && <div className="tiny muted">{fxMoney(h.qty * price, cur)}</div>}
              <div className={`tiny bold ${price >= h.avgPrice ? 'up' : 'down'}`}>{pct(price / h.avgPrice - 1)}</div>
            </div>
          </button>
        );
      })}
      {s.company?.cotasEnabled && (
        <div className="list-item">
          <div className="asset-logo" style={{ background: s.company.color }}>🏢</div>
          <div className="grow">
            <div className="bold small">{s.company.name} (sua empresa)</div>
            <div className="tiny muted">Você mantém {s.company.ownerCotas} de {s.company.totalCotas} cotas ({((s.company.ownerCotas / s.company.totalCotas) * 100).toFixed(0)}%)</div>
          </div>
          <div className="small bold">{money(s.company.ownerCotas * s.company.cotaPrice)}</div>
        </div>
      )}
      <div className="notice info small">Lembrete: cotas do Invest World são representações fictícias e educativas. Não são ações reais nem dão direitos legais.</div>
    </div>
  );
}

// ------------------------------------------------------------------

export function BancoApp() {
  const s = useGame();
  const poup = s.fixedIncome.filter((h) => h.defId === 'poup');
  const poupTotal = poup.reduce((a, h) => a + h.value, 0);
  const [amount, setAmount] = useState(200);
  const [P, setP] = useState(1000);
  const [rate, setRate] = useState(1);
  const [months, setMonths] = useState(24);
  const sim = useMemo(() => {
    const simple: number[] = [];
    const comp: number[] = [];
    for (let m = 0; m <= months; m++) {
      simple.push(P * (1 + (rate / 100) * m));
      comp.push(P * Math.pow(1 + rate / 100, m));
    }
    return { simple, comp };
  }, [P, rate, months]);

  return (
    <>
      <div className="card-light" style={{ background: 'linear-gradient(135deg,#1d4ed8,#1e3a8a)', color: '#fff' }}>
        <div className="tiny bold" style={{ opacity: 0.8 }}>BRADESCOL · CONTA VIRTUAL</div>
        <div className="small">Saldo da conta</div>
        <div className="big-number">{money(s.cash)}</div>
        <div className="small mt">Poupança: <b>{money(poupTotal)}</b> · rende 70% da Selic ({(s.market.selic * 0.7).toFixed(2)}% a.a.)</div>
      </div>
      <div className="card-light col">
        <div className="bold">🐷 Poupança</div>
        <div className="row">
          <NumberInput money value={amount} onChange={setAmount} />
          <button
            className="btn green sm"
            onClick={() => {
              const r = useGame.getState().investFixed('poup', amount);
              toast({ icon: r.ok ? '🐷' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
            }}
          >
            Depositar
          </button>
        </div>
        {poup.map((h) => (
          <div key={h.id} className="row small">
            <span className="grow">Depósito de {dateLabel(h.startDay)}: {money(h.value)}</span>
            <button
              className="btn xs light"
              onClick={() => {
                const r = useGame.getState().redeemFixed(h.id);
                toast({ icon: '💵', title: r.msg, kind: r.ok ? 'success' : 'warn' });
              }}
            >
              Sacar
            </button>
          </div>
        ))}
      </div>
      <div className="card-light col">
        <div className="bold">🧮 Simulador: juros simples × compostos</div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          <label className="field">
            Valor
            <NumberInput value={P} onChange={setP} />
          </label>
          <label className="field">
            % ao mês
            <NumberInput value={rate} onChange={setRate} step={0.1} />
          </label>
          <label className="field">
            Meses
            <NumberInput value={months} onChange={(v) => setMonths(Math.min(360, Math.round(v)))} />
          </label>
        </div>
        <MultiLine series={[{ data: sim.simple, color: '#3b82f6' }, { data: sim.comp, color: '#16a34a' }]} height={110} />
        <div className="row small">
          <span className="legend-dot" style={{ background: '#3b82f6' }} /> Simples: <b>{money(sim.simple[months])}</b>
        </div>
        <div className="row small">
          <span className="legend-dot" style={{ background: '#16a34a' }} /> Compostos: <b>{money(sim.comp[months])}</b>
        </div>
        <div className="notice info small">
          Diferença: <b>{money(sim.comp[months] - sim.simple[months])}</b> — é o efeito dos "juros sobre juros". Nas dívidas (como o rotativo do cartão), o mesmo efeito
          trabalha contra você!
        </div>
        <button className="btn xs light" onClick={() => useGame.getState().markSimulator('juros')}>
          ✔ Entendi o efeito dos juros
        </button>
      </div>
    </>
  );
}

// ------------------------------------------------------------------

const GOAL_ICONS = ['🎧', '🚲', '🎮', '✈️', '📚', '🛡️', '💻', '🎁'];

export function MetasApp() {
  const goals = useGame((s) => s.goals);
  const cash = useGame((s) => s.cash);
  const [name, setName] = useState('');
  const [target, setTarget] = useState(500);
  const [icon, setIcon] = useState(GOAL_ICONS[0]);
  const [contrib, setContrib] = useState<Record<string, number>>({});

  return (
    <>
      <div className="card-light col">
        <div className="bold">➕ Nova meta</div>
        <input className="input" placeholder="Ex.: Fone novo, viagem, reserva de emergência" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
        <div className="row">
          <label className="field grow">
            Valor alvo ({localSymbol()})
            <NumberInput money value={target} onChange={setTarget} />
          </label>
        </div>
        <div className="row wrap">
          {GOAL_ICONS.map((i) => (
            <button key={i} className={`btn xs ${icon === i ? 'yellow' : 'light'}`} onClick={() => setIcon(i)}>
              {i}
            </button>
          ))}
        </div>
        <button
          className="btn green"
          disabled={!name.trim() || target <= 0}
          onClick={() => {
            useGame.getState().addGoal(name.trim(), target, icon);
            setName('');
            toast({ icon: '🎯', title: 'Meta criada!', body: 'Guarde um pouco todo mês para alcançá-la.', kind: 'success' });
          }}
        >
          Criar meta
        </button>
      </div>
      {goals.length === 0 && <div className="notice info">Uma meta tem nome, valor e prazo. Comece com algo pequeno — e celebre quando alcançar!</div>}
      {goals.map((g) => {
        const p = Math.min(1, g.saved / g.target);
        return (
          <div key={g.id} className="card-light col">
            <div className="row">
              <span style={{ fontSize: 28 }}>{g.icon}</span>
              <div className="grow">
                <div className="bold">{g.name}</div>
                <div className="tiny muted">{money(g.saved)} de {money(g.target)}</div>
              </div>
              <b>{Math.round(p * 100)}%</b>
            </div>
            <div className="progress">
              <div style={{ width: `${p * 100}%` }} />
            </div>
            {p >= 1 ? (
              <div className="notice ok small">🎉 Meta alcançada! Você pode resgatar o valor guardado.</div>
            ) : (
              <div className="row">
                <NumberInput money value={contrib[g.id] ?? 50} onChange={(v) => setContrib({ ...contrib, [g.id]: v })} />
                <button
                  className="btn sm"
                  disabled={cash <= 0}
                  onClick={() => {
                    const r = useGame.getState().contributeGoal(g.id, contrib[g.id] ?? 50);
                    toast({ icon: r.ok ? '🐷' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
                  }}
                >
                  Guardar
                </button>
              </div>
            )}
            <button className="btn xs light" onClick={() => useGame.getState().withdrawGoal(g.id)}>
              {p >= 1 ? 'Resgatar e concluir' : 'Desistir e resgatar'}
            </button>
          </div>
        );
      })}
    </>
  );
}

// ------------------------------------------------------------------

export function NoticiasApp() {
  const news = useGame((s) => s.news);
  const selic = useGame((s) => s.market.selic);
  const inflation = useGame((s) => s.market.inflation);
  const usd = useGame((s) => s.market.fx.USD);
  return (
    <>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <div className="card-light" style={{ padding: 8 }}>
          <div className="tiny muted bold">SELIC</div>
          <div className="bold">{selic.toFixed(2)}%</div>
        </div>
        <div className="card-light" style={{ padding: 8 }}>
          <div className="tiny muted bold">INFLAÇÃO</div>
          <div className="bold">{inflation.toFixed(2)}%</div>
        </div>
        <div className="card-light" style={{ padding: 8 }}>
          <div className="tiny muted bold">DÓLAR SILICIANO*</div>
          <div className="bold">{usd.toFixed(2)}</div>
        </div>
      </div>
      <div className="notice info small">As cotações mudam todo dia (cada dia dura ~1 segundo) e chegam cerca de 3 notícias fictícias por mês que mexem com os preços. Identifique os setores afetados antes de decidir!</div>
      {news.map((n) => (
        <div key={n.id} className="card-light col" style={{ gap: 6, borderLeft: `5px solid ${n.tone === 'positivo' ? '#16a34a' : n.tone === 'negativo' ? '#dc2626' : '#64748b'}` }}>
          <div className="row">
            <span className="tiny muted bold grow">{dateLabel(n.day).toUpperCase()}</span>
            <span className={`chip ${n.tone === 'positivo' ? 'green' : n.tone === 'negativo' ? 'red' : 'blue'}`}>{n.tone}</span>
          </div>
          <div className="bold">{n.title}</div>
          <div className="small" style={{ color: '#334155' }}>{n.body}</div>
          {n.sectors.length > 0 && (
            <div className="row wrap" style={{ gap: 4 }}>
              {n.sectors.map((sx) => (
                <span key={sx} className="chip yellow">{sx}</span>
              ))}
            </div>
          )}
          {n.lesson && TOPIC_MAP[n.lesson] && (
            <button className="btn xs light" style={{ alignSelf: 'flex-start' }} onClick={() => useUI.getState().openLibrary(n.lesson!)}>
              📚 Entenda: {TOPIC_MAP[n.lesson].title}
            </button>
          )}
        </div>
      ))}
    </>
  );
}

// ------------------------------------------------------------------

export function JornadaApp() {
  const s = useGame();
  const level = levelFromXp(s.xp);
  const [tab, setTab] = useState<'aulas' | 'missoes' | 'conquistas'>('aulas');
  const lessons = s.mode === 'compacta' ? LESSONS.filter((l) => l.compact) : LESSONS;
  return (
    <>
      <div className="card-light" style={{ background: 'linear-gradient(135deg,#4338ca,#6d28d9)', color: '#fff' }}>
        <div className="row">
          <div className="grow">
            <div className="big-number">Nível {level}</div>
            <div className="small">{xpInLevel(s.xp)}/100 XP para o próximo nível · total {s.xp} XP</div>
          </div>
          <div style={{ fontSize: 40 }}>🧭</div>
        </div>
        <div className="progress mt">
          <div style={{ width: `${xpInLevel(s.xp)}%` }} />
        </div>
        <div className="small mt">
          Jornada {s.mode === 'compacta' ? 'curta' : 'completa'} · {s.completedLessons.length}/{LESSONS.length} aulas · {s.missionsDone.length}/{MISSIONS.length} missões
        </div>
      </div>
      <div className="row wrap">
        <button className="btn sm" onClick={() => useUI.getState().go('report')}>
          📊 Relatório de aprendizagem
        </button>
        <button className="btn sm yellow" onClick={() => { useUI.getState().closePhone(); useUI.getState().setHint('A missão internacional fica no Centro Global: entre lá e vá ao Portal da missão.'); }}>
          🌍 Missão internacional
        </button>
      </div>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['aulas', 'missoes', 'conquistas'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {{ aulas: 'Aulas', missoes: 'Missões', conquistas: 'Conquistas' }[t]}
          </button>
        ))}
      </div>
      {tab === 'aulas' &&
        lessons.map((l) => {
          const done = s.completedLessons.includes(l.id);
          const r = s.quizResults[l.id];
          return (
            <div key={l.id} className="list-item">
              <div className="asset-logo" style={{ background: done ? '#16a34a' : ENV_MAP[l.env].color }}>{done ? '✓' : l.number}</div>
              <div className="grow">
                <div className="bold small">{l.course} · Aula {l.number} — {l.title}</div>
                <div className="tiny muted">{ENV_MAP[l.env].icon} {ENV_MAP[l.env].name}{r ? ` · quiz ${r.correct}/${r.total}` : ''}</div>
              </div>
            </div>
          );
        })}
      {tab === 'missoes' &&
        MISSIONS.map((m) => {
          const done = s.missionsDone.includes(m.id);
          return (
            <div key={m.id} className="list-item" style={{ opacity: done ? 0.7 : 1 }}>
              <span style={{ fontSize: 22 }}>{done ? '✅' : '🎯'}</span>
              <div className="grow">
                <div className="bold small">{m.title}</div>
                <div className="tiny muted">{m.hint}</div>
              </div>
              <span className="chip blue">+{m.xp}</span>
            </div>
          );
        })}
      {tab === 'conquistas' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {ACHIEVEMENTS.map((a) => {
            const got = s.achievements.includes(a.id);
            return (
              <div key={a.id} className="card-light center" style={{ flexDirection: 'column', textAlign: 'center', opacity: got ? 1 : 0.45, padding: 8 }}>
                <div style={{ fontSize: 30, filter: got ? 'none' : 'grayscale(1)' }}>{a.icon}</div>
                <div className="bold small">{a.title}</div>
                <div className="tiny muted">{a.desc}</div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

/** Patrimônio em várias moedas: o valor na moeda da casa é fixo; o das outras oscila com o câmbio. */
function MultiCurrencyWealth({ total }: { total: number }) {
  const fx = useGame((s) => s.market.fx);
  const country = useGame((s) => s.country);
  const cityId = useGame((s) => s.city);
  const nation = currentNation({ country, city: cityId });
  const sym = localSymbol();
  const rate = localRate();
  const tie = localTie();
  const [view, setView] = useState<string>('local');
  const rows: { key: string; label: string; flag: string; value: number; fmt: (v: number) => string }[] = [
    { key: 'local', label: `${nation.curName} (moeda da casa)`, flag: '🏠', value: total / rate, fmt: (v) => `${sym} ${num(v, 2)}` },
    ...(nation.sym !== 'SR$' ? [{ key: 'BRL', label: 'Real Solario (SR$)', flag: CURRENCY_FLAG.BRL, value: total, fmt: (v: number) => fxMoney(v, 'BRL') }] : []),
    ...(Object.keys(fx) as Currency[]).filter((c) => c !== tie).map((c) => ({ key: c, label: CURRENCY_NAME[c], flag: CURRENCY_FLAG[c], value: total / fx[c], fmt: (v: number) => fxMoney(v, c) })),
  ];
  const shown = rows.find((r) => r.key === view) ?? rows[0];
  return (
    <section className="card-light col" aria-label="Patrimônio em várias moedas" style={{ gap: 6 }}>
      <div className="bold small">🌍 Seu patrimônio em várias moedas</div>
      <div className="row wrap" role="radiogroup" aria-label="Ver patrimônio em" style={{ gap: 4 }}>
        {rows.map((r) => (
          <button key={r.key} role="radio" aria-checked={view === r.key} className={`btn xs ${shown.key === r.key ? 'yellow' : 'light'}`} onClick={() => setView(r.key)}>
            {r.flag} {r.key === 'local' ? sym : r.key === 'BRL' ? 'SR$' : fxMoney(0, r.key as Currency).split(' ')[0]}
          </button>
        ))}
      </div>
      <div className="big-number" style={{ fontSize: 22 }}>{shown.fmt(shown.value)}</div>
      <div className="tiny muted">{shown.label}</div>
      <div className="tiny muted">Na moeda da casa o seu patrimônio fica fixo; nas outras moedas ele muda quando o câmbio muda.</div>
    </section>
  );
}
