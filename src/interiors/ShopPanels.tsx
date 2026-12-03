import { useMemo, useState } from 'react';
import { create } from 'zustand';
import { useGame, fxAsk } from '../store/game';
import { toast } from '../store/ui';
import { CURRENCY_FLAG, CURRENCY_NAME, fxMoney, localTie, money, uid } from '../utils';
import type { Currency } from '../types';
import { BUFFET_ITEMS, BUFFET_PRICE_KG, INSTALLMENTS, PRATO_FEITO, SHELVES, STORES, installmentPlan, type Variant } from './data';

// ------------------------------------------------------------------
// Carrinho (por lugar)
// ------------------------------------------------------------------

export interface CartItem {
  key: string;
  name: string;
  detail: string;
  price: number;
  qty: number;
  essential: boolean;
  cheapest: boolean;
  place: string;
}

interface CartState {
  items: CartItem[];
  ate: boolean;
  add: (i: Omit<CartItem, 'key' | 'qty'>) => void;
  dec: (key: string) => void;
  clear: (place: string) => void;
  setAte: (v: boolean) => void;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  ate: false,
  add: (i) => {
    const ex = get().items.find((x) => x.name === i.name && x.detail === i.detail && x.place === i.place);
    if (ex) set({ items: get().items.map((x) => (x === ex ? { ...x, qty: x.qty + 1 } : x)) });
    else set({ items: [...get().items, { ...i, key: uid(), qty: 1 }] });
  },
  dec: (key) => set({ items: get().items.map((x) => (x.key === key ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0) }),
  clear: (place) => set({ items: get().items.filter((x) => x.place !== place), ate: place === 'restaurante' ? false : get().ate }),
  setAte: (ate) => set({ ate }),
}));

const unitPrice = (v: Variant) => v.price / v.amount;

function CartSummary({ place }: { place: string }) {
  const allItems = useCart((s) => s.items);
  const items = allItems.filter((x) => x.place === place);
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  if (!items.length) return <div className="notice info small">🛒 Seu carrinho está vazio.</div>;
  return (
    <div className="card-light col" style={{ gap: 4 }}>
      <div className="bold small">🛒 Carrinho</div>
      {items.map((i) => (
        <div key={i.key} className="row small">
          <span className="grow">
            {i.qty}× {i.name} <span className="muted">({i.detail})</span>
          </span>
          <b>{money(i.price * i.qty)}</b>
          <button className="btn xs light" onClick={() => useCart.getState().dec(i.key)} aria-label="Remover um">
            −
          </button>
        </div>
      ))}
      <div className="row bold">
        <span className="grow">Total</span>
        {money(total)}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Prateleiras (Mercado e bebidas do Restaurante)
// ------------------------------------------------------------------

export function ShelfPanel({ shelf, place }: { shelf: string; place: string }) {
  const def = SHELVES[shelf];
  const add = useCart((s) => s.add);
  return (
    <div className="col">
      <div className="notice info small">
        Compare o <b>preço por unidade</b> (por kg, litro ou unidade): a embalagem maior nem sempre é a mais barata. O selo verde mostra o melhor preço por unidade.
      </div>
      {def.products.map((p) => {
        const best = Math.min(...p.variants.map(unitPrice));
        return (
          <div key={p.id} className="card-light col" style={{ gap: 6 }}>
            <div className="row">
              <span style={{ fontSize: 26 }}>{p.icon}</span>
              <b className="grow">{p.name}</b>
              <span className={`chip ${p.essential ? 'green' : 'yellow'}`}>{p.essential ? 'necessário' : 'supérfluo'}</span>
            </div>
            {p.variants.map((v) => {
              const cheapest = unitPrice(v) === best;
              return (
                <div key={v.brand} className="row small">
                  <span className="grow">
                    {v.brand} {cheapest && <span className="chip green">melhor preço/{v.unit}</span>}
                    <br />
                    <span className="tiny muted">
                      {money(unitPrice(v))} por {v.unit}
                    </span>
                  </span>
                  <b>{money(v.price)}</b>
                  <button
                    className="btn xs green"
                    onClick={() => {
                      add({ name: p.name, detail: v.brand, price: v.price, essential: p.essential, cheapest, place });
                      toast({ icon: p.icon, title: `${p.name} no carrinho`, body: cheapest ? 'Boa escolha de preço!' : `Há opção mais barata por ${v.unit}.`, kind: cheapest ? 'success' : 'info' });
                    }}
                  >
                    + Carrinho
                  </button>
                </div>
              );
            })}
          </div>
        );
      })}
      <CartSummary place={place} />
      <div className="tiny muted">Quando terminar, vá até o caixa para pagar.</div>
    </div>
  );
}

// ------------------------------------------------------------------
// Buffet por quilo
// ------------------------------------------------------------------

export function BuffetPanel() {
  const [grams, setGrams] = useState<Record<string, number>>({});
  const add = useCart((s) => s.add);
  const total = Object.values(grams).reduce((a, b) => a + b, 0);
  const price = (total / 1000) * BUFFET_PRICE_KG;
  const groups = new Set(BUFFET_ITEMS.filter((i) => grams[i.id]).map((i) => i.group));
  const balanced = groups.has('vegetais') && groups.has('proteína') && groups.has('carboidrato');
  const step = (id: string, d: number) => setGrams((g) => ({ ...g, [id]: Math.max(0, Math.min(400, (g[id] ?? 0) + d)) }));
  return (
    <div className="col">
      <div className="notice info small">
        Buffet por quilo: <b>{money(BUFFET_PRICE_KG)}/kg</b> (cada 100 g = {money(BUFFET_PRICE_KG / 10)}). Sirva-se com consciência: o prato é pesado no final!
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
        {BUFFET_ITEMS.map((i) => (
          <div key={i.id} className="card-light col" style={{ gap: 4, alignItems: 'center', textAlign: 'center' }}>
            <span style={{ fontSize: 30 }}>{i.icon}</span>
            <b className="small">{i.name}</b>
            <div className="row">
              <button className="btn xs light" onClick={() => step(i.id, -50)} aria-label={`Menos ${i.name}`}>
                −
              </button>
              <b style={{ minWidth: 52 }}>{grams[i.id] ?? 0} g</b>
              <button className="btn xs" onClick={() => step(i.id, 50)} aria-label={`Mais ${i.name}`}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="card-light row">
        <div className="plate">{BUFFET_ITEMS.filter((i) => grams[i.id]).map((i) => <span key={i.id}>{i.icon}</span>)}</div>
        <div className="grow">
          <div className="bold">⚖️ Balança: {total} g</div>
          <div className="big-number" style={{ fontSize: 24 }}>{money(price)}</div>
          {total > 0 && <div className={`tiny ${balanced ? 'up' : 'muted'}`}>{balanced ? '✅ Prato equilibrado (vegetais, proteína e carboidrato)!' : 'Dica: um prato equilibrado tem vegetais, proteína e carboidrato.'}</div>}
          {total > 700 && <div className="tiny down">Prato bem pesado: cuidado com desperdício e com a conta!</div>}
        </div>
      </div>
      <button
        className="btn green"
        disabled={total === 0}
        onClick={() => {
          add({ name: 'Prato do buffet', detail: `${total} g`, price: Math.round(price * 100) / 100, essential: true, cheapest: false, place: 'restaurante' });
          setGrams({});
          toast({ icon: '🍽️', title: `Prato pesado: ${total} g = ${money(price)}`, body: 'Agora sente-se à mesa para comer e depois pague no caixa.', kind: 'success' });
        }}
      >
        Pesar e levar o prato
      </button>
    </div>
  );
}

export function MenuPanel() {
  const add = useCart((s) => s.add);
  const avgPlate = 0.45 * BUFFET_PRICE_KG;
  return (
    <div className="col">
      <div className="card-light col">
        <div className="bold">📋 Cardápio do dia</div>
        <div className="row small">
          <span className="grow">{PRATO_FEITO.name}</span>
          <b>{money(PRATO_FEITO.price)}</b>
        </div>
        <div className="row small">
          <span className="grow">Buffet por quilo (prato médio de 450 g)</span>
          <b>≈ {money(avgPlate)}</b>
        </div>
        <div className="notice info small">
          O prato feito tem preço fixo; no buffet você escolhe, mas paga pelo peso. Se você come pouco, o buffet pode sair mais barato; se come muito, o prato feito pode compensar. Compare!
        </div>
        <button
          className="btn green"
          onClick={() => {
            add({ name: 'Prato feito', detail: 'preço fixo', price: PRATO_FEITO.price, essential: true, cheapest: true, place: 'restaurante' });
            toast({ icon: '🍛', title: 'Prato feito pedido!', body: 'Sente-se à mesa e depois pague no caixa.', kind: 'success' });
          }}
        >
          Pedir prato feito
        </button>
      </div>
    </div>
  );
}

export function EatPanel() {
  const allItems = useCart((s) => s.items);
  const items = allItems.filter((x) => x.place === 'restaurante');
  const ate = useCart((s) => s.ate);
  const hasFood = items.some((i) => i.name.startsWith('Prato'));
  if (!hasFood) return <div className="notice warn">Sua mesa está vazia! Sirva-se no buffet ou peça um prato feito antes de sentar.</div>;
  return (
    <div className="col" style={{ alignItems: 'center', textAlign: 'center' }}>
      <div style={{ fontSize: 60 }}>{ate ? '😋' : '🍽️'}</div>
      {ate ? <div className="bold">Refeição concluída! Agora vá até o caixa pagar a conta.</div> : <div className="bold">Bom apetite!</div>}
      {!ate && (
        <button className="btn green" onClick={() => useCart.getState().setAte(true)}>
          Comer
        </button>
      )}
      <CartSummary place="restaurante" />
    </div>
  );
}

// ------------------------------------------------------------------
// Caixa (pagamento)
// ------------------------------------------------------------------

const METHODS = [
  { id: 'pix', label: 'Pix', icon: '⚡', note: 'Sai na hora da sua conta.' },
  { id: 'debito', label: 'Débito', icon: '💳', note: 'Sai na hora da sua conta.' },
  { id: 'credito', label: 'Crédito', icon: '💳', note: 'Vai para a fatura: pague a fatura inteira para não pagar juros!' },
];

export function CheckoutPanel({ place, onDone }: { place: 'mercado' | 'restaurante'; onDone?: () => void }) {
  const allItems = useCart((s) => s.items);
  const items = allItems.filter((x) => x.place === place);
  const cash = useGame((s) => s.cash);
  const budget = useGame((s) => s.budget);
  const [method, setMethod] = useState('pix');
  const [service, setService] = useState(true);
  const [receipt, setReceipt] = useState<{ total: number; saved: number } | null>(null);
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const serviceFee = place === 'restaurante' && service ? subtotal * 0.1 : 0;
  const total = subtotal + serviceFee;
  const superfluo = items.filter((i) => !i.essential).reduce((a, i) => a + i.price * i.qty, 0);

  if (receipt)
    return (
      <div className="col" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: 56 }}>🧾</div>
        <h3>Pagamento aprovado!</h3>
        <div className="big-number">{money(receipt.total)}</div>
        <div className="small muted">Pago com {METHODS.find((m) => m.id === method)?.label}. A compra já aparece no histórico da Minha Carteira.</div>
        {receipt.saved > 0 && <div className="notice ok small">Você economizou {money(receipt.saved)} escolhendo os melhores preços por unidade!</div>}
        <button className="btn yellow" onClick={onDone}>
          Fechar
        </button>
      </div>
    );

  if (!items.length)
    return <div className="notice warn">Nada para pagar ainda. {place === 'mercado' ? 'Pegue produtos nas prateleiras primeiro.' : 'Sirva-se no buffet ou peça um prato.'}</div>;

  return (
    <div className="col">
      <CartSummary place={place} />
      {place === 'restaurante' && (
        <label className="row small">
          <input type="checkbox" checked={service} onChange={(e) => setService(e.target.checked)} /> Taxa de serviço de 10% (opcional): {money(subtotal * 0.1)}
        </label>
      )}
      <div className="bold small">Forma de pagamento</div>
      <div className="row wrap">
        {METHODS.map((m) => (
          <button key={m.id} className={`btn sm ${method === m.id ? 'yellow' : 'light'}`} onClick={() => setMethod(m.id)}>
            {m.icon} {m.label}
          </button>
        ))}
      </div>
      <div className="tiny muted">{METHODS.find((m) => m.id === method)?.note}</div>
      <div className="card-light row">
        <span className="grow bold">Total a pagar</span>
        <span className="big-number" style={{ fontSize: 24 }}>{money(total)}</span>
      </div>
      {superfluo > 0 && <div className="notice warn small">{money(superfluo)} desta compra são supérfluos. Ainda cabem no seu orçamento?</div>}
      {budget && <div className="tiny muted">Seu orçamento prevê {money(budget.items.filter((i) => i.kind !== 'poupanca').reduce((a, i) => a + i.amount, 0))} de gastos no mês.</div>}
      {total > cash && <div className="notice err small">Saldo insuficiente ({money(cash)}). Tire itens do carrinho.</div>}
      <button
        className="btn green big"
        disabled={total > cash}
        onClick={() => {
          const g = useGame.getState();
          let saved = 0;
          for (const i of items) {
            const shelf = Object.values(SHELVES).find((s) => s.products.some((p) => p.name === i.name));
            const prod = shelf?.products.find((p) => p.name === i.name);
            if (prod && i.cheapest) {
              const worst = Math.max(...prod.variants.map((v) => v.price / v.amount));
              const v = prod.variants.find((x) => x.brand === i.detail);
              if (v) saved += (worst * v.amount - v.price) * i.qty;
            }
            g.buyItem(`${i.name} (${i.detail})`, place === 'mercado' ? 'Mercado' : 'Restaurante', i.price * i.qty, i.essential, i.cheapest);
          }
          if (serviceFee > 0) g.buyItem('Taxa de serviço', 'Restaurante', serviceFee, false, false);
          useCart.getState().clear(place);
          setReceipt({ total, saved });
          toast({ icon: '🧾', title: `Pago: ${money(total)}`, kind: 'success' });
        }}
      >
        Pagar {money(total)}
      </button>
    </div>
  );
}

// ------------------------------------------------------------------
// Lojas do Shopping (à vista × parcelado)
// ------------------------------------------------------------------

export function StorePanel({ store }: { store: string }) {
  const def = STORES[store];
  const cash = useGame((s) => s.cash);
  const [sel, setSel] = useState<string | null>(null);
  const [opt, setOpt] = useState(INSTALLMENTS[0].id);
  const item = def.items.find((i) => i.id === sel);
  const plans = useMemo(() => (item ? INSTALLMENTS.map((o) => ({ o, ...installmentPlan(item.price, o) })) : []), [item]);
  const chosen = plans.find((p) => p.o.id === opt);

  return (
    <div className="col">
      <div className="notice info small">💡 {def.tip}</div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
        {def.items.map((i) => (
          <button key={i.id} className={`card-light col store-item ${sel === i.id ? 'sel' : ''}`} onClick={() => setSel(i.id)} style={{ alignItems: 'center', textAlign: 'center', gap: 4 }}>
            <span style={{ fontSize: 34 }}>{i.icon}</span>
            <b className="small">{i.name}</b>
            <span className="bold">{money(i.price)}</span>
            <span className={`chip ${i.essential ? 'green' : 'yellow'}`}>{i.essential ? 'necessário' : 'desejo'}</span>
          </button>
        ))}
      </div>
      {item && chosen && (
        <div className="card-light col">
          <div className="bold">
            {item.icon} {item.name}
          </div>
          {item.note && <div className="tiny muted">{item.note}</div>}
          <div className="bold small">Como pagar?</div>
          {plans.map((p) => (
            <button key={p.o.id} className={`quiz-opt ${opt === p.o.id ? 'sel' : ''}`} onClick={() => setOpt(p.o.id)}>
              {p.o.label}
              <br />
              <span className="small">
                {p.o.n > 1 ? `${p.o.n} parcelas de ${money(p.parcela)} · ` : ''}custo total <b>{money(p.total)}</b>
                {p.total > item.price + 0.01 && <span className="down"> (+{money(p.total - item.price)} de juros)</span>}
                {p.total < item.price - 0.01 && <span className="up"> (economia de {money(item.price - p.total)})</span>}
              </span>
            </button>
          ))}
          <div className="tiny muted">Na simulação, o valor total sai do seu saldo agora para você comparar o custo final de cada forma de pagamento.</div>
          {chosen.total > cash && <div className="notice err small">Saldo insuficiente ({money(cash)}). Que tal criar uma meta no Totem de Metas e juntar aos poucos?</div>}
          <button
            className="btn green"
            disabled={chosen.total > cash}
            onClick={() => {
              const r = useGame.getState().buyItem(`${item.name} (${chosen.o.label})`, def.title, chosen.total, item.essential, chosen.o.id === 'avista');
              toast({ icon: r.ok ? item.icon : '⚠️', title: r.ok ? `Você comprou: ${item.name}` : r.msg, body: r.ok ? `Custo total: ${money(chosen.total)}` : undefined, kind: r.ok ? 'success' : 'warn' });
              if (r.ok) setSel(null);
            }}
          >
            Comprar por {money(chosen.total)}
          </button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Vitrine de importados (Câmbio)
// ------------------------------------------------------------------

export function ImportsPanel() {
  const s = useGame();
  const tie = localTie() as Currency | null;
  const items: { name: string; icon: string; cur: Currency; price: number }[] = [
    { name: 'Fone dos Estados Unidos', icon: '🎧', cur: 'USD', price: 50 },
    { name: 'Console de videogame', icon: '🎮', cur: 'USD', price: 400 },
    { name: 'Bolsa de grife da França', icon: '👜', cur: 'EUR', price: 180 },
    { name: 'Tênis da França', icon: '👟', cur: 'EUR', price: 110 },
    { name: 'Casaco do Reino Unido', icon: '🧥', cur: 'GBP', price: 90 },
    { name: 'Robô de brinquedo do Japão', icon: '🤖', cur: 'JPY', price: 6500 },
    { name: 'Livro do Japão', icon: '📘', cur: 'JPY', price: 2200 },
    { name: 'Xarope de bordo do Canadá', icon: '🍁', cur: 'CAD', price: 18 },
    { name: 'Chapéu do México', icon: '👒', cur: 'MXN', price: 450 },
    { name: 'Doce de leite da Argentina', icon: '🍯', cur: 'ARS', price: 4500 },
    { name: 'Chá da China', icon: '🍵', cur: 'CNY', price: 85 },
    { name: 'Tecido da Índia', icon: '🧣', cur: 'INR', price: 1500 },
    { name: 'Bumerangue da Austrália', icon: '🪃', cur: 'AUD', price: 35 },
    { name: 'Escultura da África do Sul', icon: '🗿', cur: 'ZAR', price: 380 },
  ];
  const buy = (i: (typeof items)[number], payWith: 'local' | 'fx') => {
    const r = useGame.getState().buyImported(i.name, i.cur, i.price, payWith);
    toast({ icon: r.ok ? '🛍️' : '⚠️', title: r.msg, kind: r.ok ? 'success' : 'warn' });
  };
  return (
    <div className="col">
      <div className="notice info small">
        Cada importado tem preço na moeda do país de origem. Você pode pagar com a <b>moeda local</b> (a loja faz o câmbio e cobra o spread) ou com o seu <b>saldo naquela moeda</b> (comprado antes no Câmbio).
      </div>
      {items.map((i) => {
        const ask = fxAsk(s, i.cur);
        const local = i.cur === tie;
        const bal = s.fxBalance[i.cur] ?? 0;
        return (
          <div key={i.name} className="card-light col" style={{ gap: 6 }}>
            <div className="row">
              <span style={{ fontSize: 30 }} aria-hidden="true">{i.icon}</span>
              <div className="grow">
                <b>{i.name}</b>
                <div className="small muted">{CURRENCY_FLAG[i.cur]} {fxMoney(i.price, i.cur)} · {CURRENCY_NAME[i.cur]}</div>
              </div>
              <div className="right small">
                Hoje: <b>{money(i.price * ask)}</b>
                <br />
                <span className="down">Se a moeda subir 10%: {money(i.price * ask * 1.1)}</span>
              </div>
            </div>
            <div className="row wrap">
              <button className="btn xs" onClick={() => buy(i, 'local')}>
                {local ? `Pagar ${money(i.price * s.market.fx[i.cur])} (moeda daqui, sem câmbio)` : `Pagar ${money(i.price * ask)} (com câmbio)`}
              </button>
              {!local && (
                <button className="btn xs light" disabled={bal < i.price} onClick={() => buy(i, 'fx')} title={bal < i.price ? 'Saldo insuficiente nessa moeda' : ''}>
                  Pagar {fxMoney(i.price, i.cur)} do meu saldo ({fxMoney(bal, i.cur)})
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
