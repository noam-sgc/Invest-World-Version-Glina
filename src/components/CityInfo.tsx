import { LEAN } from '../edition';
import { useEffect, useState } from 'react';
import { speak, stopSpeaking } from './Common';
import { ASSET_MAP } from '../data/assets';
import { CITIZENS, CITIZEN_MAP, PROFILE_LABEL, citizenAvatar, type Citizen } from '../data/citizens';
import { STOREFRONT_MAP } from '../data/storefronts';
import { priceBRL, useGame, type GameState } from '../store/game';
import { useUI } from '../store/ui';
import { money, pct, priceMoney } from '../utils';
import { Portrait } from './Characters';

/** Patrimônio de um morador, calculado com as cotações do dia. */
export function citizenWorth(s: GameState, c: Citizen) {
  const stocks = c.holdings.reduce((a, h) => a + h.qty * (ASSET_MAP[h.assetId] ? priceBRL(s, h.assetId) : 0), 0);
  const cotas = c.cotas.reduce((a, h) => a + h.qty * (s.cotaMarket.find((l) => l.id === h.companyId)?.price ?? 0), 0);
  return { cash: c.cash, fixed: c.fixedIncome, stocks, cotas, total: c.cash + c.fixedIncome + stocks + cotas };
}

const cotaName = (s: GameState, id: string) => s.cotaMarket.find((l) => l.id === id)?.name ?? id;

/** Ficha de uma empresa da Cidade do Dinheiro (fachadas da avenida, lojas do shopping e da Rua do Bairro). */
export function CompanyCard({ id, onClose }: { id: string; onClose?: () => void }) {
  const s = useGame();
  const sf = STOREFRONT_MAP[id];
  if (!sf) return null;
  const asset = sf.assetId ? ASSET_MAP[sf.assetId] : null;
  const listing = sf.cotaId ? s.cotaMarket.find((l) => l.id === sf.cotaId) : null;
  const price = asset ? priceBRL(s, asset.id) : null;
  const open = asset ? (s.market.open[asset.id] ?? asset.basePrice) : null;
  const local = asset ? s.market.prices[asset.id] : null;
  const change = open && local ? local / open - 1 : 0;
  const owners = (sf.ownerIds ?? []).map((o) => CITIZEN_MAP[o]).filter(Boolean);
  const holders = CITIZENS.filter((c) => (sf.assetId && c.holdings.some((h) => h.assetId === sf.assetId)) || (sf.cotaId && c.cotas.some((h) => h.companyId === sf.cotaId)));
  const mine = (sf.assetId ? s.positions[sf.assetId]?.qty ?? 0 : 0) + (sf.cotaId ? s.cotaHoldings.find((h) => h.companyId === sf.cotaId)?.qty ?? 0 : 0);
  const go = (fn: () => void) => {
    onClose?.();
    fn();
  };
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row" style={{ alignItems: 'center' }}>
        <div style={{ fontSize: 40, width: 60, height: 60, borderRadius: 16, display: 'grid', placeItems: 'center', background: sf.color + '22', border: `3px solid ${sf.color}` }}>{sf.icon}</div>
        <div className="grow">
          <div className="bold" style={{ fontSize: 18 }}>{sf.name}</div>
          <div className="tiny muted">
            {sf.sector} · {sf.country}
          </div>
        </div>
      </div>
      <div className="notice dark small">{sf.desc}</div>
      {asset && price !== null && (
        <div className="card-light row wrap" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="tiny muted">Na Bolsa ({asset.kind === 'bdr' ? 'RSDR' : asset.kind.toUpperCase()})</div>
            <div className="bold">{asset.ticker}</div>
          </div>
          <div>
            <div className="tiny muted">Cotação hoje</div>
            <div className="bold">
              {money(price)} <span style={{ color: change >= 0 ? '#16a34a' : '#dc2626' }}>{pct(change)}</span>
            </div>
          </div>
        </div>
      )}
      {listing && (
        <div className="card-light row wrap" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="tiny muted">Cota tokenizada</div>
            <div className="bold">{money(listing.price)}</div>
          </div>
          <div>
            <div className="tiny muted">Disponíveis</div>
            <div className="bold">
              {listing.available} de {listing.totalCotas}
            </div>
          </div>
          <div>
            <div className="tiny muted">Dona(o)</div>
            <div className="bold">{listing.ownerName.replace(' (NPC)', '')}</div>
          </div>
        </div>
      )}
      {(owners.length > 0 || holders.length > 0) && (
        <div className="card-light col" style={{ gap: 6 }}>
          <div className="bold small">👥 Moradores ligados a esta empresa</div>
          {owners.map((o) => (
            <div key={o.id} className="row small" style={{ alignItems: 'center' }}>
              <Portrait a={citizenAvatar(o)} size={30} /> <b>{o.name}</b> · dona(o)
            </div>
          ))}
          {holders
            .filter((h) => !owners.includes(h))
            .map((h) => (
              <div key={h.id} className="row small" style={{ alignItems: 'center' }}>
                <Portrait a={citizenAvatar(h)} size={30} /> <b>{h.name}</b> · acionista
              </div>
            ))}
        </div>
      )}
      {mine > 0 && <div className="notice ok small">Você também é acionista: tem {mine} {sf.cotaId ? 'cotas' : 'ações'} desta empresa.</div>}
      <div className="notice info small">Ser cliente de uma empresa é diferente de ser sócio: como acionista, você participa dos resultados e dos riscos.</div>
      <div className="row wrap">
        {asset && (
          <button className="btn yellow" onClick={() => go(() => useUI.getState().openPhone('bolsa', { asset: asset.id }))}>
            📈 Ver na Bolsa
          </button>
        )}
        {listing && (
          <button className="btn yellow" onClick={() => go(() => useUI.getState().openPhone('cotas', { company: listing.id }))}>
            🪙 Ver cotas
          </button>
        )}
      </div>
    </div>
  );
}

/** Ficha da empresa do jogador quando ele se aproxima dela na cidade. */
export function MyCompanyCard({ companyId, onClose }: { companyId?: string; onClose?: () => void }) {
  const active = useGame((s) => s.company);
  const others = useGame((s) => s.otherCompanies);
  const c = !companyId || active?.id === companyId ? active : (others ?? []).find((o) => o.id === companyId) ?? null;
  if (!c) return null;
  const last = c.history[c.history.length - 1];
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="notice ok">⭐ <b>{c.name}</b> é a sua empresa! Todo mundo que passa por aqui vê a sua fachada.</div>
      <div className="card-light row wrap" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="tiny muted">Caixa da empresa</div>
          <div className="bold">{money(c.cash)}</div>
        </div>
        <div>
          <div className="tiny muted">Estoque</div>
          <div className="bold">{c.product.stock} un.</div>
        </div>
        <div>
          <div className="tiny muted">Último resultado</div>
          <div className="bold" style={{ color: (last?.profit ?? 0) >= 0 ? '#16a34a' : '#dc2626' }}>{last ? money(last.profit) : '—'}</div>
        </div>
        {c.cotasEnabled && (
          <div>
            <div className="tiny muted">Cota</div>
            <div className="bold">{money(c.cotaPrice)}</div>
          </div>
        )}
        {c.ipo && (
          <div>
            <div className="tiny muted">Ação {c.ipo.ticker}</div>
            <div className="bold">{priceMoney(c.ipo, c.ipo.price)}</div>
          </div>
        )}
      </div>
      <button
        className="btn yellow"
        onClick={() => {
          onClose?.();
          if (active?.id !== c.id) useGame.getState().switchCompany(c.id);
          useUI.getState().openPhone('empresa');
        }}
      >
        🏢 Gerenciar minha empresa
      </button>
    </div>
  );
}

/** Conversa com um morador: patrimônio, estratégia e empresas. */
export function CitizenCard({ id }: { id: string }) {
  const s = useGame();
  const c = CITIZEN_MAP[id];
  const [line, setLine] = useState(0);
  // o morador fala a própria fala com a voz dele (ElevenLabs): cada morador tem sempre a mesma voz
  useEffect(() => {
    if (!c || useGame.getState().settings.lumeSpeaks === false) return;
    let h = 0;
    for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const t = setTimeout(() => speak(c.lines[line % c.lines.length], true, 'main', { npc: h % 6, gender: h % 2 ? 'F' : 'M' }), 250);
    return () => { clearTimeout(t); stopSpeaking(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, line]);
  if (!c) return null;
  const w = citizenWorth(s, c);
  const parts = [
    { k: 'Dinheiro', v: w.cash, col: '#94a3b8' },
    { k: 'Renda fixa', v: w.fixed, col: '#22c55e' },
    { k: 'Bolsa', v: w.stocks, col: '#3b82f6' },
    { k: 'Cotas', v: w.cotas, col: '#a855f7' },
  ];
  const shareholder = [
    ...c.holdings.map((h) => `${ASSET_MAP[h.assetId]?.name ?? h.assetId} (${h.qty} ${ASSET_MAP[h.assetId]?.kind === 'fii' || ASSET_MAP[h.assetId]?.kind === 'etf' ? 'cotas' : 'ações'})`),
    ...c.cotas.filter((h) => !c.owns.some((o) => cotaName(s, h.companyId) === o)).map((h) => `${cotaName(s, h.companyId)} (${h.qty} cotas)`),
  ];
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row" style={{ alignItems: 'center' }}>
        <Portrait a={citizenAvatar(c)} size={64} />
        <div className="grow">
          {!LEAN && <div className="bold" style={{ fontSize: 18 }}>{c.name}</div>}
          {!LEAN && <div className="tiny muted">{c.job}</div>}
          {!LEAN && <span className="chip blue">{PROFILE_LABEL[c.profile]}</span>}
        </div>
      </div>
      <div className="speech left">💬 “{c.lines[line % c.lines.length]}”</div>
      <div className="card-light col" style={{ gap: 6 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="bold small">💰 Patrimônio (fictício)</span>
          <span className="bold">{money(w.total)}</span>
        </div>
        <div style={{ display: 'flex', height: 12, borderRadius: 8, overflow: 'hidden' }}>
          {parts.map((p) => (
            <div key={p.k} title={p.k} style={{ width: `${(p.v / w.total) * 100}%`, background: p.col }} />
          ))}
        </div>
        <div className="row wrap tiny">
          {parts.map((p) => (
            <span key={p.k}>
              <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 3, background: p.col }} /> {p.k}: {money(p.v, false)}
            </span>
          ))}
        </div>
      </div>
      <div className="card-light col" style={{ gap: 4 }}>
        <div className="bold small">🧭 Minha estratégia</div>
        <div className="small">{c.strategy}</div>
      </div>
      <div className="card-light col" style={{ gap: 4 }}>
        {c.owns.length > 0 && (
          <div className="small">
            🏢 <b>Sou dono(a) de:</b> {c.owns.join(', ')}
          </div>
        )}
        <div className="small">
          📊 <b>Sou acionista de:</b> {shareholder.length ? shareholder.join(', ') : 'ainda nenhuma empresa'}
        </div>
      </div>
      <div className="notice warn tiny">Cada pessoa tem objetivos e perfil diferentes. Isto não é recomendação de investimento.</div>
      <button className="btn yellow" onClick={() => setLine((l) => l + 1)}>
        💡 Me dá outra dica
      </button>
    </div>
  );
}
