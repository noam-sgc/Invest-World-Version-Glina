import { useEffect } from 'react';
import { useClockBadge, useUI } from '../store/ui';
import { useGame } from '../store/game';
import type { AppId } from '../types';
import { ENTRY_TIPS } from '../lume/brain';
import { dateLabel } from '../utils';
import LibraryHelp, { APP_TOPIC } from '../components/LibraryHelp';
import GuideCard from './GuideCard';
import { currentStep } from './guide';
import { CarteiraApp, BancoApp, MetasApp, NoticiasApp, JornadaApp } from './apps/PersonalApps';
import { BolsaApp, TesouroApp, CambioApp } from './apps/MarketApps';
import { EmpresaApp, CotasApp } from './apps/BusinessApps';
import { LEAN } from '../edition';
import { LugaresApp } from './apps/LugaresApp';
import { ContaApp } from './apps/ContaApp';
import { PassaporteApp } from './apps/PassaporteApp';

export const APPS: { id: AppId; name: string; icon: string; color: string }[] = [
  { id: 'carteira', name: 'Minha Carteira', icon: '👛', color: 'linear-gradient(135deg,#22c55e,#15803d)' },
  { id: 'banco', name: 'Banco', icon: '🏦', color: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' },
  { id: 'bolsa', name: 'IW Investimentos', icon: '💹', color: 'linear-gradient(135deg,#a855f7,#6d28d9)' },
  { id: 'tesouro', name: 'Tesouro', icon: '📜', color: 'linear-gradient(135deg,#14b8a6,#0f766e)' },
  { id: 'cambio', name: 'Câmbio', icon: '💱', color: 'linear-gradient(135deg,#facc15,#ca8a04)' },
  { id: 'empresa', name: 'Minha Empresa', icon: '🏢', color: 'linear-gradient(135deg,#fb923c,#c2410c)' },
  { id: 'cotas', name: 'Mercado de Cotas', icon: '🪙', color: 'linear-gradient(135deg,#22d3ee,#0e7490)' },
  { id: 'bolsaint', name: 'Bolsa Mundial', icon: '🌐', color: 'linear-gradient(135deg,#06b6d4,#4338ca)' },
  { id: 'cotasint', name: 'Cotas Mundiais', icon: '🌍', color: 'linear-gradient(135deg,#34d399,#0f766e)' },
  { id: 'lugares', name: 'Lugares', icon: '📍', color: 'linear-gradient(135deg,#f59e0b,#b45309)' },
  { id: 'passaporte', name: 'Passaporte', icon: '🛂', color: 'linear-gradient(135deg,#14b8a6,#1d4ed8)' },
  { id: 'noticias', name: 'Notícias', icon: '📰', color: 'linear-gradient(135deg,#f43f5e,#be123c)' },
  { id: 'metas', name: 'Metas', icon: '🎯', color: 'linear-gradient(135deg,#f472b6,#be185d)' },
  { id: 'jornada', name: 'Minha Jornada', icon: '🧭', color: 'linear-gradient(135deg,#818cf8,#4338ca)' },
  { id: 'conta', name: 'Abra sua conta', icon: '📲', color: 'linear-gradient(135deg,#f97316,#c2410c)' },
  { id: 'biblioteca', name: 'Biblioteca', icon: '📚', color: 'linear-gradient(135deg,#4ade80,#166534)' },
];

export default function Phone() {
  const app = useUI((s) => s.phoneApp);
  const close = useUI((s) => s.closePhone);
  const day = useGame((s) => s.day);
  const clockBadge = useClockBadge();
  const track = useGame((s) => s.track ?? 'internacional');
  const apps = APPS.filter((a) => LEAN || a.id !== 'conta');
  const unreadNews = useGame((s) => s.news.filter((n) => s.day - n.day < 10).length);

  useEffect(() => {
    if (!app) return;
    const first = !useGame.getState().appsOpened.includes(app);
    useGame.getState().markApp(app);
    if (app === 'biblioteca') {
      useUI.getState().openLibrary();
      return;
    }
    const tip = ENTRY_TIPS[app === 'cambio' ? 'cambio_app' : app];
    // o Lume sempre explica como o app funciona ao abrir; se o passo da trilha é deste app, ele guia o que tocar
    const cur = currentStep(useGame.getState());
    if (cur && cur.step.app === app) useUI.getState().setHint(`🧭 ${cur.step.title}. ${cur.step.lume} 👉 ${cur.step.todo}`);
    else if (tip) useUI.getState().setHint(first ? tip : `${tip}`);
  }, [app]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [close]);

  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const current = APPS.find((a) => a.id === app);

  return (
    <div className="phone-wrap" onClick={close}>
      <div className="phone" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Celular virtual">
        <div className="phone-screen">
          <div className="phone-notch" />
          <div className="phone-status">
            <span>{time}</span>
            <span>{dateLabel(day)}{clockBadge ? ` · ${clockBadge}` : ''} · 📶 🔋</span>
          </div>
          {!app || app === 'biblioteca' ? (
            <>
              <div className="row" style={{ padding: '4px 16px' }}>
                <div className="grow bold" style={{ fontFamily: 'var(--font-title)', fontSize: 20 }}>Invest Phone</div>
                <button className="btn xs ghost" onClick={close} aria-label="Fechar celular">
                  ✕
                </button>
              </div>
              <GuideCard app={null} />
              <div className="phone-home">
                {apps.map((a) => (
                  <button key={a.id} className="app-icon" onClick={() => useUI.getState().openPhone(a.id)}>
                    <div className="ai" style={{ background: a.color, position: 'relative' }}>
                      {a.icon}
                      {a.id === 'noticias' && unreadNews > 0 && <span className="badge" style={{ position: 'absolute', top: -4, right: -4 }}>{unreadNews}</span>}
                    </div>
                    {a.name}
                  </button>
                ))}
              </div>
              <div className="notice dark tiny" style={{ margin: 12 }}>
                Modalidade: <b>{track === 'internacional' ? '🌍 Investimento Internacional' : '🏠 Investimento Nacional'}</b>. Os dados são integrados: compras, cotas, ações e resultados da empresa aparecem na Minha Carteira. Tudo fictício.
              </div>
            </>
          ) : (
            <div className="phone-app">
              <div className="app-bar">
                <button className="btn xs ghost" onClick={() => useUI.getState().openPhone(null)} aria-label="Voltar para a tela inicial do celular">
                  ←
                </button>
                <span style={{ fontSize: 22 }}>{current?.icon}</span>
                <h3>{current?.name}</h3>
                <button className="btn xs ghost" onClick={close} aria-label="Fechar celular">
                  ✕
                </button>
              </div>
              <div className="app-body">
                <GuideCard app={app} />
                {app === 'carteira' && <CarteiraApp />}
                {app === 'banco' && <BancoApp />}
                {app === 'bolsa' && <BolsaApp scope="local" />}
                {app === 'bolsaint' && <BolsaApp scope="global" />}
                {app === 'tesouro' && <TesouroApp />}
                {app === 'cambio' && <CambioApp />}
                {app === 'empresa' && <EmpresaApp />}
                {app === 'cotas' && <CotasApp scope="local" />}
                {app === 'cotasint' && <CotasApp scope="global" />}
                {app === 'passaporte' && <PassaporteApp />}
                {app === 'lugares' && <LugaresApp />}
                {app === 'noticias' && <NoticiasApp />}
                {app === 'metas' && <MetasApp />}
                {app === 'jornada' && <JornadaApp />}
                {app === 'conta' && <ContaApp />}
                <LibraryHelp topic={APP_TOPIC[app]} />
              </div>
              <div className="app-nav">
                <button onClick={() => useUI.getState().openPhone(null)}>
                  <span className="i">🏠</span>Início
                </button>
                {([['carteira', '👛', 'Carteira'], ['bolsa', '💹', 'IW Invest'], ['cotas', '🪙', 'Cotas'], ['jornada', '🧭', 'Jornada']] as [AppId, string, string][]).map(([id, icon, label]) => (
                  <button key={id} className={app === id ? 'on' : ''} onClick={() => useUI.getState().openPhone(id)}>
                    <span className="i">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
