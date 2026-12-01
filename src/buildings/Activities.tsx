import { usePauseClock } from '../store/ui';
import { useMemo, useState } from 'react';
import { LineChart, MultiLine, Sparkline } from '../components/Charts';
import { NumberInput } from '../components/Common';
import { currentNation, econOf } from '../data/places';
import { ASSETS, ASSET_MAP, SHOP_ITEMS, MARKET_LABEL } from '../data/assets';
import { NEWS_POOL } from '../data/news';
import { useGame, type BudgetPlan } from '../store/game';
import { toast, useUI } from '../store/ui';
import { validateChain } from '../sim/ledger';
import { localSymbol, dateLabel, money, pct, randn, shuffle } from '../utils';
import type { Market } from '../types';

// ================= Cidade do Dinheiro =================

export function MarketActivity() {
  const [store, setStore] = useState<'mercado' | 'shopping' | 'restaurante'>('mercado');
  const cash = useGame((s) => s.cash);
  const purchases = useGame((s) => s.purchases);
  const k = useGame((s) => econOf(currentNation(s).name).cost);
  const items = SHOP_ITEMS.filter((i) => i.store === store).map((i) => ({ ...i, prices: i.prices.map((p) => ({ ...p, price: Math.round(p.price * k * 100) / 100 })) }));
  const spentEssential = purchases.filter((p) => p.essential).reduce((a, p) => a + p.price, 0);
  const spentSuper = purchases.filter((p) => !p.essential).reduce((a, p) => a + p.price, 0);
  return (
    <div className="col">
      <div className="notice info small">Compare o mesmo produto em lojas diferentes e decida: é <b>necessário</b> ou <b>supérfluo</b>? Saldo: {money(cash)}</div>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['mercado', 'shopping', 'restaurante'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={store === t} className={`tab ${store === t ? 'active' : ''}`} onClick={() => setStore(t)}>
            {{ mercado: '🛒 Mercado', shopping: '🛍️ Shopping', restaurante: '🍽️ Restaurante' }[t]}
          </button>
        ))}
      </div>
      {items.map((it) => {
        const min = Math.min(...it.prices.map((p) => p.price));
        const max = Math.max(...it.prices.map((p) => p.price));
        return (
          <div key={it.id} className="card-light col" style={{ gap: 6 }}>
            <div className="row">
              <span style={{ fontSize: 28 }}>{it.icon}</span>
              <div className="grow bold">{it.name}</div>
              <span className="chip yellow">economia de até {money(max - min)}</span>
            </div>
            {it.prices.map((p) => (
              <div key={p.store} className="row small">
                <span className="grow">{p.store}{p.price === min && <span className="chip green" style={{ marginLeft: 6 }}>menor preço</span>}</span>
                <b>{money(p.price)}</b>
                <button
                  className="btn xs"
                  onClick={() => {
                    const r = useGame.getState().buyItem(it.name, p.store, p.price, it.essential, p.price === min);
                    toast({
                      icon: r.ok ? it.icon : '⚠️',
                      title: r.ok ? `Comprou ${it.name} por ${money(p.price)}` : r.msg,
                      body: r.ok ? (p.price === min ? 'Boa! Você escolheu o menor preço.' : `Dava para economizar ${money(p.price - min)} em outra loja.`) : undefined,
                      kind: r.ok ? (p.price === min ? 'success' : 'warn') : 'warn',
                    });
                  }}
                >
                  Comprar
                </button>
              </div>
            ))}
          </div>
        );
      })}
      {purchases.length > 0 && (
        <EssentialQuiz />
      )}
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card-light"><div className="tiny muted bold">NECESSÁRIOS</div><div className="bold">{money(spentEssential)}</div></div>
        <div className="card-light"><div className="tiny muted bold">SUPÉRFLUOS</div><div className="bold">{money(spentSuper)}</div></div>
      </div>
    </div>
  );
}

function EssentialQuiz() {
  usePauseClock();
  const pick = useMemo(() => shuffle(SHOP_ITEMS).slice(0, 4), []);
  const [ans, setAns] = useState<Record<string, boolean>>({});
  return (
    <div className="card-light col">
      <div className="bold">🤔 Necessário ou supérfluo?</div>
      {pick.map((it) => (
        <div key={it.id} className="row small">
          <span className="grow">{it.icon} {it.name}</span>
          {ans[it.id] === undefined ? (
            <>
              <button className="btn xs green" onClick={() => setAns({ ...ans, [it.id]: it.essential })}>Necessário</button>
              <button className="btn xs red" onClick={() => setAns({ ...ans, [it.id]: !it.essential })}>Supérfluo</button>
            </>
          ) : (
            <span className={`chip ${ans[it.id] ? 'green' : 'red'}`}>{ans[it.id] ? '✓ certo' : `✗ é ${it.essential ? 'necessário' : 'supérfluo'}`}</span>
          )}
        </div>
      ))}
      <div className="tiny muted">Supérfluo não é proibido — só precisa caber no orçamento depois das necessidades e da poupança.</div>
    </div>
  );
}

export function BudgetActivity() {
  const saved = useGame((s) => s.budget);
  const [plan, setPlan] = useState<BudgetPlan>(
    saved ?? {
      income: 1500,
      items: [
        { name: 'Moradia', amount: 500, kind: 'necessario' },
        { name: 'Alimentação', amount: 350, kind: 'necessario' },
        { name: 'Transporte', amount: 120, kind: 'necessario' },
        { name: 'Lazer', amount: 200, kind: 'superfluo' },
        { name: 'Compras', amount: 150, kind: 'superfluo' },
        { name: 'Poupança / investimentos', amount: 180, kind: 'poupanca' },
      ],
    },
  );
  const total = plan.items.reduce((a, i) => a + i.amount, 0);
  const left = plan.income - total;
  const share = (k: string) => plan.items.filter((i) => i.kind === k).reduce((a, i) => a + i.amount, 0) / (plan.income || 1);
  const upd = (i: number, amount: number) => setPlan({ ...plan, items: plan.items.map((x, k) => (k === i ? { ...x, amount } : x)) });
  return (
    <div className="col">
      <div className="notice info small">Organize um orçamento fictício mensal. Referência popular: 50% necessidades, 30% desejos, 20% poupança (ajuste à sua realidade).</div>
      <div className="card-light col">
        <label className="field">
          Receita mensal (mesada, salário…)
          <NumberInput money value={plan.income} onChange={(v) => setPlan({ ...plan, income: v })} />
        </label>
        {plan.items.map((it, i) => (
          <div key={it.name} className="row small">
            <span className="grow">
              {it.kind === 'necessario' ? '🏠' : it.kind === 'superfluo' ? '🎉' : '🐷'} {it.name}
            </span>
            <div style={{ width: 110 }}>
              <NumberInput money value={it.amount} onChange={(v) => upd(i, v)} />
            </div>
          </div>
        ))}
        <div className={`notice ${left >= 0 ? 'ok' : 'err'}`}>
          {left >= 0 ? `Sobra: ${money(left)} ✅` : `Faltam ${money(-left)}! Despesas maiores que a receita geram dívidas.`}
        </div>
        <div className="row wrap small" style={{ gap: 6 }}>
          <span className="chip blue">Necessidades {(share('necessario') * 100).toFixed(0)}%</span>
          <span className="chip yellow">Desejos {(share('superfluo') * 100).toFixed(0)}%</span>
          <span className="chip green">Poupança {(share('poupanca') * 100).toFixed(0)}%</span>
        </div>
        <button
          className="btn green"
          onClick={() => {
            useGame.getState().saveBudget(plan);
            toast({ icon: '📒', title: left >= 0 ? 'Orçamento equilibrado salvo!' : 'Orçamento salvo — mas está no vermelho.', kind: left >= 0 ? 'success' : 'warn' });
          }}
        >
          Salvar orçamento
        </button>
      </div>
    </div>
  );
}

export function InflationActivity() {
  const [rate, setRate] = useState(6);
  const [years, setYears] = useState(5);
  const basket = 100;
  const data = Array.from({ length: years + 1 }, (_, y) => basket * Math.pow(1 + rate / 100, y));
  const power = Array.from({ length: years + 1 }, (_, y) => basket / Math.pow(1 + rate / 100, y));
  return (
    <div className="col">
      <div className="card-light col">
        <div className="bold">🛒 Poder de compra com inflação</div>
        <label className="field">
          Inflação anual: {rate}%
          <input type="range" min={0} max={20} step={0.5} value={rate} onChange={(e) => setRate(+e.target.value)} />
        </label>
        <label className="field">
          Anos: {years}
          <input type="range" min={1} max={20} value={years} onChange={(e) => setYears(+e.target.value)} />
        </label>
        <MultiLine series={[{ data, color: '#dc2626' }, { data: power, color: '#2563eb' }]} height={110} />
        <div className="row small"><span className="legend-dot" style={{ background: '#dc2626' }} /> Preço de uma cesta que hoje custa {localSymbol()} 100: <b>{money(data[years])}</b></div>
        <div className="row small"><span className="legend-dot" style={{ background: '#2563eb' }} /> O que {localSymbol()} 100 "parados" compram em valores de hoje: <b>{money(power[years])}</b></div>
        <div className="notice warn small">Dinheiro parado perde poder de compra. Para proteger, o rendimento precisa ser maior que a inflação — mas sempre considerando riscos.</div>
        <button className="btn xs light" onClick={() => useGame.getState().markSimulator('inflacao')}>✔ Entendi</button>
      </div>
    </div>
  );
}

// ================= Centro Financeiro: Pregão =================

export function TradingFloor() {
  const market = useGame((s) => s.market);
  const positions = useGame((s) => s.positions);
  const day = useGame((s) => s.day);
  const news = useGame((s) => s.news[0]);
  const [mk, setMk] = useState<Market>('BR');
  const list = ASSETS.filter((a) => a.market === mk);
  const idx = { BR: 'IWBR', EUA: 'IDSP', EUROPA: 'EU50', ASIA: 'IDJP' }[mk];
  return (
    <div className="col">
      <div className="card-light" style={{ background: '#0f172a', color: '#e2e8f0' }}>
        <div className="row">
          <div className="grow">
            <div className="tiny bold" style={{ color: '#4ade80' }}>● PREGÃO AO VIVO · {dateLabel(day).toUpperCase()}</div>
            <div className="bold" style={{ fontSize: 18 }}>{ASSET_MAP[idx].name}</div>
          </div>
          <div className="right">
            <div className="bold" style={{ fontSize: 20 }}>{market.prices[idx].toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</div>
            <div className={`small bold ${market.prices[idx] >= market.open[idx] ? 'up' : 'down'}`}>{pct(market.prices[idx] / market.open[idx] - 1)}</div>
          </div>
        </div>
        <LineChart data={market.history[idx]} height={70} />
        {news && <div className="small mt" style={{ color: '#fbbf24' }}>📰 {news.title}</div>}
      </div>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['BR', 'EUA', 'EUROPA', 'ASIA'] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mk === m} className={`tab ${mk === m ? 'active' : ''}`} onClick={() => setMk(m)}>
            {MARKET_LABEL[m]}
          </button>
        ))}
      </div>
      <div className="card-light tbl-wrap">
        <table className="tbl">
          <thead>
            <tr><th>Ativo</th><th>Tipo</th><th>Preço</th><th>Dia</th><th>Tendência</th><th></th></tr>
          </thead>
          <tbody>
            {list.map((a) => {
              const p = market.prices[a.id];
              const ch = p / market.open[a.id] - 1;
              return (
                <tr key={a.id}>
                  <td><b>{a.ticker}</b>{positions[a.id] && ' ✓'}<div className="tiny muted">{a.name}</div></td>
                  <td>{a.kind.toUpperCase()}</td>
                  <td className="nowrap">{a.kind === 'indice' ? p.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : p.toFixed(2)}</td>
                  <td className={ch >= 0 ? 'up' : 'down'}>{pct(ch)}</td>
                  <td><Sparkline data={market.history[a.id].slice(-15)} width={60} /></td>
                  <td>{a.kind !== 'indice' && <button className="btn xs" onClick={() => useUI.getState().openPhone('bolsa', { asset: a.id })}>Negociar</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="card-light col" style={{ gap: 6 }}>
        <div className="bold">🎯 Oportunidades do pregão</div>
        {(() => {
          const rows = list.filter((a) => a.kind !== 'indice').map((a) => ({ a, ch: market.prices[a.id] / market.open[a.id] - 1 })).sort((x, y) => x.ch - y.ch);
          const dip = rows[0];
          const up = rows[rows.length - 1];
          return (
            <>
              {dip && <div className="small">📉 Maior queda: <b>{dip.a.ticker}</b> ({pct(dip.ch)}). Queda pode ser oportunidade ou sinal de problema: pesquise antes de comprar.</div>}
              {up && <div className="small">📈 Maior alta: <b>{up.a.ticker}</b> ({pct(up.ch)}). Subir muito rápido também traz risco de correção.</div>}
            </>
          );
        })()}
      </div>
      <div className="card-light col" style={{ gap: 4 }}>
        <div className="bold">🏛️ O que normalmente é preciso para investir na bolsa</div>
        <div className="small">1. Conta em uma corretora (no jogo: IW Investimentos).</div>
        <div className="small">2. Saldo na moeda do mercado (no exterior, compre a moeda no Câmbio).</div>
        <div className="small">3. Escolher a empresa/ativo, a quantidade e enviar a ordem de compra ou venda.</div>
        <div className="small">4. Contar custos: corretagem, taxas da bolsa e impostos sobre o ganho.</div>
        <div className="small">5. Diversificar e acompanhar notícias: o preço muda todo dia.</div>
      </div>
      <div className="notice info small">Os preços mudam todo dia pela oferta e demanda simuladas e pelas notícias. Compre e venda pelo app IW Investimentos — tudo fictício.</div>
    </div>
  );
}

export function PortfolioCompare() {
  const [seed, setSeed] = useState(1);
  const sim = useMemo(() => {
    const days = 60;
    const concentrated: number[] = [1000];
    const diversified: number[] = [1000];
    const crashDay = 20 + Math.floor(Math.random() * 25);
    const assets = [
      { vol: 0.03, drift: 0.001 },
      { vol: 0.012, drift: 0.0004 },
      { vol: 0.004, drift: 0.0004 },
      { vol: 0.015, drift: 0.0005 },
      { vol: 0.02, drift: 0.0006 },
    ];
    const vals = assets.map(() => 200);
    let c = 1000;
    for (let d = 1; d <= days; d++) {
      const shock = d === crashDay ? -0.3 : 0;
      c *= 1 + assets[0].drift + assets[0].vol * randn() + shock;
      assets.forEach((a, i) => (vals[i] *= 1 + a.drift + a.vol * randn() + (i === 0 ? shock : 0)));
      concentrated.push(c);
      diversified.push(vals.reduce((x, y) => x + y, 0));
    }
    return { concentrated, diversified, crashDay };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);
  const fc = sim.concentrated.at(-1)!;
  const fd = sim.diversified.at(-1)!;
  return (
    <div className="card-light col">
      <div className="bold">🧺 Carteira concentrada × diversificada</div>
      <div className="small">{localSymbol()} 1.000 em uma única ação de tecnologia (vermelho) × divididos em 5 ativos: a mesma ação, um ETF, renda fixa, um FII e uma ação estrangeira (azul). No dia {sim.crashDay}, a empresa de tecnologia tem um problema grave.</div>
      <MultiLine series={[{ data: sim.concentrated, color: '#dc2626' }, { data: sim.diversified, color: '#2563eb' }]} height={120} />
      <div className="row small"><span className="legend-dot" style={{ background: '#dc2626' }} /> Concentrada: <b>{money(fc)}</b> ({pct(fc / 1000 - 1)})</div>
      <div className="row small"><span className="legend-dot" style={{ background: '#2563eb' }} /> Diversificada: <b>{money(fd)}</b> ({pct(fd / 1000 - 1)})</div>
      <div className="notice info small">Simule várias vezes: às vezes a concentrada até ganha mais, mas o tombo dela é maior. Diversificar reduz o risco de um único problema — não garante ganhos.</div>
      <button className="btn sm" onClick={() => { setSeed(seed + 1); useGame.getState().markSimulator('carteira'); }}>
        🔁 Simular de novo
      </button>
    </div>
  );
}

// ================= Mundo Digital =================

export function BlockchainExplorer() {
  const ledger = useGame((s) => s.ledger);
  const [editing, setEditing] = useState<number | null>(null);
  const [txt, setTxt] = useState('');
  const bad = validateChain(ledger);
  const shown = ledger.slice(-6);
  return (
    <div className="col">
      <div className="notice info small">
        Este é o <b>registro digital</b> das suas operações com cotas e empresas. Cada bloco guarda dados + o hash (impressão digital) do bloco anterior. Tente <b>alterar</b> um bloco antigo!
      </div>
      <div className={`notice ${bad === -1 ? 'ok' : 'err'}`}>{bad === -1 ? `✅ Cadeia íntegra: ${ledger.length} blocos verificados.` : `❌ Cadeia QUEBRADA a partir do bloco #${ledger[bad].index}! O hash não confere — a alteração ficou evidente.`}</div>
      <div className="chain">
        {shown.map((b, i) => {
          const realIdx = ledger.length - shown.length + i;
          const broken = bad !== -1 && realIdx >= bad;
          return (
            <div key={b.index} className="row" style={{ alignItems: 'stretch', gap: 6 }}>
              {i > 0 && <div className="block-link">🔗</div>}
              <div className={`block ${broken ? 'bad' : ''}`}>
                <div className="row"><b className="grow">Bloco #{b.index}</b><span className="tiny muted">{dateLabel(b.day)}</span></div>
                <div className="small" style={{ margin: '4px 0', minHeight: 34 }}>{b.data}</div>
                <div className="hash">anterior: {b.prevHash.slice(0, 16)}…</div>
                <div className="hash">hash: <b>{b.hash.slice(0, 16)}…</b></div>
                {b.index > 0 && (
                  <button className="btn xs light mt" onClick={() => { setEditing(b.index); setTxt(b.data); }}>
                    ✏️ Alterar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {editing !== null && (
        <div className="card-light col">
          <div className="bold">Alterar o bloco #{editing}</div>
          <input className="input" value={txt} onChange={(e) => setTxt(e.target.value)} />
          <button
            className="btn red"
            onClick={() => {
              useGame.getState().tamperBlock(editing, txt);
              useGame.getState().setJourney({ tamperTried: true });
              if (useGame.getState().award('detetive-blocos')) useUI.getState().showAchievement('detetive-blocos');
              setEditing(null);
            }}
          >
            Salvar alteração (fraudar)
          </button>
        </div>
      )}
      {bad !== -1 && (
        <div className="card-light col">
          <div className="small">
            Viu? Mudar os dados mudou o hash, e o bloco seguinte não "reconhece" mais o anterior. Em uma rede real, as outras cópias do registro também denunciariam a diferença.
            <b> Mas atenção:</b> o registro protege a integridade da informação — não garante que o ativo tenha valor, que você consiga vender, nem que recupere perdas.
          </div>
          <button className="btn sm" onClick={() => useGame.getState().repairChain()}>
            🔧 Recalcular cadeia (como se toda a rede aceitasse)
          </button>
        </div>
      )}
    </div>
  );
}

export function TokenDemo() {
  const tokens = useGame((s) => s.tokensMinted);
  const [step, setStep] = useState(0);
  const [label, setLabel] = useState('1 cota da Mundo Tech');
  const steps = [
    { icon: '🏢', title: 'Emissor', text: 'A empresa (emissora) decide representar digitalmente uma participação e define as regras: o que o token representa e quais direitos dá.' },
    { icon: '📜', title: 'Contrato inteligente', text: 'Um programa é escrito com as regras (ex.: quem pode transferir, quantos existem). Se tiver erro de programação, o erro também vale!' },
    { icon: '🪙', title: 'Criação (emissão)', text: 'O token é criado e registrado na rede com um identificador e um dono inicial.' },
    { icon: '⛓️', title: 'Registro na rede', text: 'A criação vira um bloco no registro. Muitas cópias do registro tornam alterações evidentes.' },
    { icon: '🔐', title: 'Custódia', text: 'Alguém guarda o token (ou as chaves de acesso). Perder as chaves pode significar perder o acesso.' },
  ];
  return (
    <div className="col">
      <div className="card-light col">
        <div className="bold">🪙 Criar um token demonstrativo</div>
        <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} aria-label="O que o token representa" />
        <div className="row" style={{ gap: 4 }}>
          {steps.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= step ? '#22c55e' : '#e2e8f0' }} />
          ))}
        </div>
        <div className="row">
          <span style={{ fontSize: 40 }}>{steps[step].icon}</span>
          <div>
            <div className="bold">{step + 1}. {steps[step].title}</div>
            <div className="small">{steps[step].text}</div>
          </div>
        </div>
        {step < steps.length - 1 ? (
          <button className="btn" onClick={() => setStep(step + 1)}>Próxima etapa →</button>
        ) : (
          <button
            className="btn green"
            onClick={() => {
              useGame.getState().mintDemoToken(label);
              toast({ icon: '🪙', title: 'Token demonstrativo criado e registrado!', body: 'Veja o novo bloco no explorador de registros.', kind: 'success' });
              setStep(0);
            }}
          >
            Emitir token demonstrativo
          </button>
        )}
        <div className="tiny muted">Tokens demonstrativos criados: {tokens}. Eles não valem nada — servem para entender o processo.</div>
      </div>
      <div className="notice warn small">O token só representa o que as regras e o emissor garantem. Registrar algo em uma rede não garante, por si só, propriedade, rentabilidade, liquidez ou recuperação de valores.</div>
    </div>
  );
}

const SECURITY = [
  { id: 'golpe-lucro', q: 'Um perfil oferece "cotas tokenizadas com 40% de lucro garantido por mês, só hoje!". O que você faz?', opts: ['Invisto rápido antes que acabe', 'Desconfio: lucro alto garantido e pressa são sinais de golpe', 'Indico para os amigos para ganhar bônus'], a: 1, exp: 'Promessa de lucro alto e garantido + pressa + bônus por indicação = sinais clássicos de golpe (pirâmide).' },
  { id: 'frase', q: 'O "suporte" pede sua frase secreta para "liberar um prêmio". E agora?', opts: ['Envio, é o suporte', 'Nunca compartilho: quem tem a frase controla os ativos', 'Envio só metade'], a: 1, exp: 'Ninguém legítimo pede senha, código ou frase secreta.' },
  { id: 'link', q: 'Chega um e-mail urgente: "sua conta será bloqueada, clique aqui". O link tem um endereço estranho.', opts: ['Clico e faço login', 'Não clico; acesso o site oficial digitando o endereço', 'Respondo com meus dados'], a: 1, exp: 'Mensagens urgentes com links estranhos costumam ser "phishing".' },
  { id: '2fa', q: 'Qual proteção extra vale ativar nas suas contas?', opts: ['Verificação em duas etapas', 'Mesma senha em todo lugar', 'Senha 123456 fácil de lembrar'], a: 0, exp: 'A verificação em duas etapas dificulta o acesso mesmo se a senha vazar.' },
  { id: 'endereco', q: 'Você vai transferir um token e digitou o endereço de destino errado. O que costuma acontecer em blockchains?', opts: ['O banco desfaz na hora', 'A transferência normalmente não pode ser desfeita', 'O token volta sozinho'], a: 1, exp: 'Transações em blockchain geralmente são irreversíveis: risco operacional!' },
];

export function SecurityActivity() {
  const answers = useGame((s) => s.securityAnswers);
  return (
    <div className="col">
      {SECURITY.map((q) => (
        <div key={q.id} className="card-light col">
          <div className="bold small">{q.q}</div>
          {q.opts.map((o, i) => {
            const done = answers[q.id] !== undefined;
            return (
              <button
                key={i}
                className={`quiz-opt ${done && i === q.a ? 'right' : ''}`}
                disabled={done}
                onClick={() => {
                  useGame.getState().answerSecurity(q.id, i === q.a);
                  toast({ icon: i === q.a ? '🛡️' : '⚠️', title: i === q.a ? 'Mandou bem!' : 'Cuidado!', body: q.exp, kind: i === q.a ? 'success' : 'warn' });
                }}
              >
                {o}
              </button>
            );
          })}
          {answers[q.id] !== undefined && <div className={`notice ${answers[q.id] ? 'ok' : 'warn'} small`}>{q.exp}</div>}
        </div>
      ))}
    </div>
  );
}

// ================= Centro Global =================

const WORLD_MARKETS: { id: Market; name: string; city: string; x: number; y: number; idx: string; desc: string }[] = [
  { id: 'EUA', name: 'Nova York & bolsa de tecnologia dos Estados Unidos', city: '💠', x: 25, y: 38, idx: 'IDSP', desc: 'Maior mercado de ações do mundo. bolsa de tecnologia dos Estados Unidos concentra tecnologia. Índices: IW-500, IW-30, IW-TEC.' },
  { id: 'EUROPA', name: 'Londres & França', city: '🏛️', x: 48, y: 30, idx: 'EU50', desc: 'Bolsas tradicionais, moedas euro valoriano e libra boreal. Empresas de luxo, energia e bancos.' },
  { id: 'ASIA', name: 'Tóquio & Japão', city: '🌬️', x: 82, y: 40, idx: 'IDJP', desc: 'Indústria, robótica e automóveis. Índice IW-225.' },
  { id: 'BR', name: 'São Paulo (B3 — Bolsa do Brasil)', city: '☀️', x: 33, y: 68, idx: 'IWBR', desc: 'B3 — Bolsa do Brasil. Agronegócio, mineração, bancos e energia. RSDRs dão acesso a empresas estrangeiras em reais solarios.' },
];

export function WorldMapActivity() {
  const market = useGame((s) => s.market);
  const [sel, setSel] = useState<Market>('EUA');
  const m = WORLD_MARKETS.find((w) => w.id === sel)!;
  return (
    <div className="col">
      <div className="card-light" style={{ padding: 6 }}>
        <svg viewBox="0 0 100 80" width="100%" style={{ background: 'linear-gradient(#bae6fd,#7dd3fc)', borderRadius: 12 }} role="img" aria-label="Mapa mundial">
          <path d="M8 22 Q20 12 34 18 Q38 30 30 40 Q22 46 14 40 Z" fill="#86efac" />
          <path d="M26 50 Q36 48 38 58 Q36 72 30 76 Q24 66 26 50 Z" fill="#86efac" />
          <path d="M44 20 Q56 14 62 22 Q58 30 50 32 Q44 28 44 20 Z" fill="#86efac" />
          <path d="M48 36 Q60 34 60 48 Q56 62 50 60 Q44 50 48 36 Z" fill="#86efac" />
          <path d="M62 18 Q82 10 94 24 Q92 40 80 44 Q66 40 62 18 Z" fill="#86efac" />
          <path d="M80 56 Q90 54 92 62 Q86 68 80 64 Z" fill="#86efac" />
          {WORLD_MARKETS.map((w) => {
            const ch = market.prices[w.idx] / market.open[w.idx] - 1;
            return (
              <g key={w.id} onClick={() => setSel(w.id)} style={{ cursor: 'pointer' }}>
                <circle cx={w.x} cy={w.y} r={sel === w.id ? 6 : 4.5} fill={ch >= 0 ? '#16a34a' : '#dc2626'} stroke="#fff" strokeWidth={1} />
                <text x={w.x} y={w.y + 1.8} textAnchor="middle" fontSize={4.5}>{w.city}</text>
                <text x={w.x} y={w.y - 7} textAnchor="middle" fontSize={3.2} fontWeight={800} fill="#0f172a">{pct(ch)}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="card-light col">
        <div className="bold">{m.city} {m.name}</div>
        <div className="small">{m.desc}</div>
        <LineChart data={market.history[m.idx]} height={70} />
        <div className="row wrap" style={{ gap: 6 }}>
          {ASSETS.filter((a) => a.market === m.id && a.kind !== 'indice').slice(0, 6).map((a) => (
            <button key={a.id} className="btn xs light" onClick={() => useUI.getState().openPhone('bolsa', { asset: a.id })}>
              {a.ticker}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ================= Economia Global Conectada =================

const CHOICES = [
  { id: 'manter', label: 'Manter tudo como está', icon: '🧘' },
  { id: 'proteger', label: 'Aumentar a parte em renda fixa (proteção)', icon: '🛡️' },
  { id: 'diversificar', label: 'Diversificar em outros setores/países', icon: '🧺' },
  { id: 'apostar', label: 'Concentrar tudo no setor da notícia', icon: '🎲' },
];

export function ScenarioActivity() {
  const [scenario] = useState(() => NEWS_POOL.filter((n) => n.tone !== 'neutro')[Math.floor(Math.random() * NEWS_POOL.filter((n) => n.tone !== 'neutro').length)]);
  const [choice, setChoice] = useState<string | null>(null);
  const company = useGame((s) => s.company);
  const outcomes = useMemo(() => {
    const good = scenario.tone === 'positivo';
    const base = good ? 0.04 : -0.06;
    return {
      manter: base,
      proteger: base * 0.4 + 0.004,
      diversificar: base * 0.5 + (Math.random() - 0.5) * 0.02,
      apostar: good ? base * 2.5 + (Math.random() - 0.4) * 0.1 : base * 2.8 + (Math.random() - 0.6) * 0.1,
    } as Record<string, number>;
  }, [scenario]);
  return (
    <div className="col">
      <div className="card-light col" style={{ borderLeft: `6px solid ${scenario.tone === 'positivo' ? '#16a34a' : '#dc2626'}` }}>
        <div className="tiny muted bold">📡 CENÁRIO SIMULADO</div>
        <div className="bold">{scenario.title}</div>
        <div className="small">{scenario.body}</div>
        <div className="row wrap" style={{ gap: 4 }}>
          {scenario.sectors.map((s) => <span key={s} className="chip yellow">{s}</span>)}
        </div>
        {company && <div className="notice info small">Sua empresa ({company.name}) {scenario.effect.demand ? (scenario.effect.demand > 0 ? 'tende a vender mais' : 'tende a vender menos') : 'não é afetada diretamente'} neste cenário.</div>}
      </div>
      <div className="bold">O que você faria com uma carteira de {localSymbol()} 10.000?</div>
      {CHOICES.map((c) => (
        <button key={c.id} className={`quiz-opt ${choice === c.id ? 'sel' : ''}`} disabled={!!choice} onClick={() => { setChoice(c.id); useGame.getState().addScenarioDecision(scenario.key, c.id); }}>
          {c.icon} {c.label}
        </button>
      ))}
      {choice && (
        <div className="card-light col">
          <div className="bold">Consequências simuladas (uma das muitas possíveis):</div>
          {CHOICES.map((c) => (
            <div key={c.id} className="row small" style={{ fontWeight: c.id === choice ? 800 : 500 }}>
              <span className="grow">{c.icon} {c.label}</span>
              <span className={outcomes[c.id] >= 0 ? 'up' : 'down'}>{money(10000 * (1 + outcomes[c.id]))} ({pct(outcomes[c.id])})</span>
            </div>
          ))}
          <div className="notice info small">
            Não existe decisão sempre certa. Concentrar pode ganhar mais <i>ou</i> perder muito mais; proteger reduz oscilações; diversificar equilibra. O resultado real depende de muitos fatores — e ninguém prevê o futuro.
          </div>
          <button className="btn sm" onClick={() => useUI.getState().enterBuilding('conectada')}>🔁 Outro cenário (reabra a atividade)</button>
        </div>
      )}
    </div>
  );
}
