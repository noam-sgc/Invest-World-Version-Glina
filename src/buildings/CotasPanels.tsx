import { useNet } from '../net/multiplayer';
import { cotaFx, cotaPriceFor, useGame } from '../store/game';
import { useUI } from '../store/ui';
import { CURRENCY_FLAG, fxMoney, money, pct } from '../utils';

const Disclaimer = () => (
  <div className="notice warn small">⚠️ As cotas tokenizadas do jogo são <b>fictícias e educativas</b>. Elas não são ações reais negociadas em bolsa: no mundo real, ações têm bolsa, regulação e regras próprias; tokens variam por emissor e país.</div>
);

/** Painel de preços e variações das cotas, com a sua participação em cada empresa. */
export function CotasBoard() {
  const market = useGame((s) => s.cotaMarket);
  const holdings = useGame((s) => s.cotaHoldings);
  const rows = market.map((l) => {
    const ch = l.history.length > 1 ? l.price / l.history[l.history.length - 2] - 1 : 0;
    const h = holdings.find((x) => x.companyId === l.id);
    return { l, ch, part: h ? (h.qty / l.totalCotas) * 100 : 0, qty: h?.qty ?? 0 };
  }).sort((a, b) => b.ch - a.ch);
  return (
    <div className="col">
      <Disclaimer />
      <div className="card-light tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Empresa (fictícia)</th><th>Cota</th><th>Variação</th><th>Minha participação</th><th></th></tr></thead>
          <tbody>
            {rows.map(({ l, ch, part, qty }) => (
              <tr key={l.id}>
                <td><b>{l.name}</b><div className="tiny muted">{l.segment} · {l.available}/{l.totalCotas} disponíveis</div></td>
                <td className="nowrap">{l.currency ? fxMoney(l.price, l.currency) : money(l.price)}</td>
                <td className={ch >= 0 ? 'up' : 'down'}>{pct(ch)}</td>
                <td>{qty ? `${qty} cotas · ${part.toFixed(2)}%` : '—'}</td>
                <td><button className="btn xs" onClick={() => useUI.getState().openPhone(l.currency ? 'cotasint' : 'cotas', { company: l.id })}>Negociar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Minhas cotas: quantidade, preço médio, valor atual e resultado. */
export function MyCotas() {
  const s = useGame();
  const net = useNet();
  const remote = Object.values(net.listings);
  let total = 0;
  const rows = s.cotaHoldings.map((h) => {
    const price = cotaPriceFor(s, h, remote);
    const fx = cotaFx(s, h);
    const value = h.qty * price * fx;
    const cost = h.qty * h.avgPrice * fx;
    total += value;
    return { h, price, value, res: cost ? value / cost - 1 : 0 };
  });
  return (
    <div className="col">
      <Disclaimer />
      {!rows.length && <div className="notice info small">Você ainda não tem cotas. Compre no Balcão de cotas e volte aqui para acompanhar.</div>}
      {rows.map(({ h, price, value, res }) => (
        <div key={h.companyId} className="list-item">
          <div className="asset-logo" style={{ background: '#0891b2' }}>🪙</div>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="bold small">{h.companyName} {h.currency && <span className="chip">{CURRENCY_FLAG[h.currency]}</span>}</div>
            <div className="tiny muted">{h.qty} cotas · preço médio {h.currency ? fxMoney(h.avgPrice, h.currency) : money(h.avgPrice)} · atual {h.currency ? fxMoney(price, h.currency) : money(price)}</div>
          </div>
          <div className="right">
            <div className="small bold">{money(value)}</div>
            <div className={`tiny bold ${res >= 0 ? 'up' : 'down'}`}>{pct(res)}</div>
          </div>
        </div>
      ))}
      {!!rows.length && <div className="card-light small">Valor total das minhas cotas: <b>{money(total)}</b></div>}
    </div>
  );
}
