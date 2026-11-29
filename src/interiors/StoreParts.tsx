import { productsOf, PRODUCTION, FACTORY } from '../data/company';
import { STOREFRONT_MAP } from '../data/storefronts';
import { useGame } from '../store/game';
import { toast } from '../store/ui';
import { money } from '../utils';
import { shopItems } from './store';

/** Balcão genérico: qualquer empresa da cidade vende algo para você como cliente. */
export function GenericShopPanel({ storeId }: { storeId: string }) {
  const cash = useGame((s) => s.cash);
  const sf = STOREFRONT_MAP[storeId];
  const items = shopItems(storeId);
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="small muted">Seu saldo: <b>{money(cash)}</b>. Ser cliente de uma empresa não faz de você sócio: para isso, compre ações ou cotas no quiosque “Sobre a empresa”.</div>
      {items.map((it) => (
        <div key={it.id} className="card-light row">
          <span style={{ fontSize: 26 }} aria-hidden="true">{it.icon}</span>
          <div className="grow">
            <div className="bold">{it.name}</div>
            <div className="tiny muted">{it.essential ? 'Necessidade' : 'Desejo'} · {money(it.price)}</div>
          </div>
          <button
            className="btn sm"
            onClick={() => {
              const r = useGame.getState().buyItem(it.name, sf?.name ?? storeId, it.price, it.essential, false);
              toast({ icon: r.ok ? '🛍️' : '⚠️', title: r.ok ? `Você comprou: ${it.name}` : r.msg, kind: r.ok ? 'success' : 'warn' });
            }}
          >
            {it.price ? 'Comprar' : 'Agendar'}
          </button>
        </div>
      ))}
    </div>
  );
}

/** Vitrine / estoque / fábrica da sua própria empresa. */
export function OwnShelfPanel({ companyId }: { companyId: string }) {
  const c = useGame((s) => (s.company?.id === companyId ? s.company : (s.otherCompanies ?? []).find((x) => x.id === companyId) ?? null));
  if (!c) return null;
  return (
    <div className="col" style={{ gap: 8 }}>
      {productsOf(c).map((p) => {
        const own = p.production === 'propria';
        return (
          <div key={p.id} className="card-light col" style={{ gap: 4 }}>
            <div className="row">
              <b className="grow">{p.name}</b>
              <span className="chip">{PRODUCTION[own ? 'propria' : 'fornecedor'].icon} {own ? 'Fábrica própria' : 'Fornecedor'}</span>
            </div>
            <div className="small">
              Preço {money(p.price)} · custo {money(p.unitCost)} · 📦 pronto: <b>{p.stock}</b>
              {own && <> · 🏭 em produção: <b>{p.queue ?? 0}</b> ({p.capacity ?? FACTORY.capacity}/dia)</>}
              {p.lastSales !== undefined && <> · vendeu ontem: {p.lastSales}</>}
            </div>
            {p.stock === 0 && <div className="notice warn small">Sem nada pronto para vender! Vá ao escritório e {own ? 'compre matéria-prima para a fábrica' : 'compre do fornecedor'}.</div>}
          </div>
        );
      })}
    </div>
  );
}
