import { BUILD_COST, LOT_MAP, LOT_SALE_FEE, lotValue } from '../data/lots';
import { LOCATIONS } from '../data/company';
import { useGame } from '../store/game';
import { toast, useUI } from '../store/ui';
import { levelFromXp, money } from '../utils';
import { lotLevel } from '../data/progression';

/** Terreno vazio: comprar, vender ou construir a sede de uma empresa. */
export function LotCard({ id, onClose }: { id: string; onClose: () => void }) {
  const lot = LOT_MAP[id];
  const owned = useGame((s) => (s.ownedLots ?? []).find((l) => l.id === id));
  const day = useGame((s) => s.day);
  const cash = useGame((s) => s.cash);
  const xp = useGame((s) => s.xp);
  const mode = useGame((s) => s.mode);
  if (!lot) return null;
  const fee = Math.round(lot.price * 0.04 * 100) / 100;
  const value = owned ? lotValue(owned.price, owned.boughtDay, day) : lot.price;
  const rentBairro = LOCATIONS[0];
  const r = (x: { ok: boolean; msg: string }) => toast({ icon: x.ok ? '🏗️' : '⚠️', title: x.msg, kind: x.ok ? 'success' : 'warn' });
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="notice dark small">
        📍 <b>{lot.street}</b> · lote {lot.id.toUpperCase()}. {owned ? 'Este terreno é seu!' : 'Terreno vazio à venda.'}
      </div>
      <div className="card-light row wrap" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="tiny muted">{owned ? 'Valor estimado hoje' : 'Preço'}</div>
          <div className="bold">{money(value)}</div>
        </div>
        {owned ? (
          <div>
            <div className="tiny muted">Você pagou</div>
            <div className="bold">{money(owned.price)}</div>
          </div>
        ) : (
          <div>
            <div className="tiny muted">Escritura e registro (4%)</div>
            <div className="bold">{money(fee)}</div>
          </div>
        )}
        <div>
          <div className="tiny muted">Seu saldo</div>
          <div className="bold">{money(cash)}</div>
        </div>
      </div>
      <div className="small">
        💡 Comprar um terreno é investir em <b>imóvel</b>: ele pode valorizar com o tempo, mas tem <b>pouca liquidez</b> (demora e custa para vender — comissão de {Math.round(LOT_SALE_FEE * 100)}%) e não rende nada parado.
        Se você construir a sede de uma empresa aqui ({money(BUILD_COST)} de obra), ela não paga aluguel (na Rua do Bairro o aluguel seria ≈ {money(rentBairro.rentMult * 60)}–{money(rentBairro.rentMult * 90)} por dia).
      </div>
      {!owned && mode === 'completa' && levelFromXp(xp) < lotLevel(lot.street) && <div className="notice warn small">🔒 Os lotes da {lot.street} liberam no <b>nível {lotLevel(lot.street)}</b> (você está no nível {levelFromXp(xp)}).</div>}
      {!owned && (
        <button className="btn green" onClick={() => r(useGame.getState().buyLot(id))}>
          🏗️ Comprar terreno ({money(lot.price + fee)})
        </button>
      )}
      {owned && (
        <div className="row wrap">
          <button
            className="btn green"
            onClick={() => {
              onClose();
              useUI.getState().openPhone('empresa', { nova: '1', lot: id });
            }}
          >
            🏢 Construir uma empresa aqui
          </button>
          <button className="btn light" onClick={() => r(useGame.getState().sellLot(id))}>
            Vender ({money(value * (1 - LOT_SALE_FEE))} líquidos)
          </button>
        </div>
      )}
    </div>
  );
}
