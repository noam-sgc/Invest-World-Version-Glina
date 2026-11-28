import { useState, type ReactNode } from 'react';
import { GuideBubble } from '../components/Characters';
import { LessonPlayer } from '../components/Lesson';
import { ENV_ART, ENV_MAP, LESSONS } from '../data/lessons';
import { MISSIONS } from '../data/missions';
import { TOPIC_MAP } from '../data/library';
import { companyValuation, priceBRL, useGame } from '../store/game';
import { ASSET_MAP } from '../data/assets';
import { money, pct } from '../utils';
import { useUI } from '../store/ui';
import type { AppId, Currency, EnvId } from '../types';
import {
  BlockchainExplorer,
  BudgetActivity,
  InflationActivity,
  MarketActivity,
  PortfolioCompare,
  ScenarioActivity,
  SecurityActivity,
  TokenDemo,
  TradingFloor,
  WorldMapActivity,
} from '../buildings/Activities';
import { TypesComparison } from '../phone/apps/BusinessApps';

interface Activity {
  id: string;
  icon: string;
  title: string;
  desc: string;
  color: string;
  render?: () => ReactNode;
  app?: AppId;
  action?: () => void;
  done?: (s: ReturnType<typeof useGame.getState>) => boolean;
}

function activitiesFor(env: EnvId): Activity[] {
  switch (env) {
    case 'cidade':
      return [
        { id: 'mercado', icon: '🛒', title: 'Mercado, shopping e restaurante', desc: 'Compare preços e separe necessários de supérfluos', color: '#fee2e2', render: () => <MarketActivity />, done: (s) => s.purchases.some((p) => p.cheapest) },
        { id: 'orcamento', icon: '📒', title: 'Orçamento fictício', desc: 'Organize receitas e despesas do mês', color: '#fef3c7', render: () => <BudgetActivity />, done: (s) => !!s.budget },
        { id: 'meta', icon: '🎯', title: 'Criar uma meta de economia', desc: 'Abra o app Metas', color: '#fce7f3', app: 'metas', done: (s) => s.goals.length > 0 },
        { id: 'inflacao', icon: '📈', title: 'Inflação e poder de compra', desc: 'Veja quanto o dinheiro parado perde', color: '#e0e7ff', render: () => <InflationActivity />, done: (s) => s.simulatorsUsed.includes('inflacao') },
        { id: 'juros', icon: '❄️', title: 'Juros simples × compostos', desc: 'Simulador no app Banco', color: '#dbeafe', app: 'banco', done: (s) => s.simulatorsUsed.includes('juros') },
        { id: 'carteira', icon: '👛', title: 'Minha Carteira', desc: 'Receitas, despesas e compras', color: '#dcfce7', app: 'carteira' },
      ];
    case 'banco':
      return [
        { id: 'tesouro', icon: '📜', title: 'Comparar e aplicar em renda fixa', desc: 'Tesouro Selic, Prefixado, IPCA+, CDB, LCI, LCA', color: '#ccfbf1', app: 'tesouro', done: (s) => s.fixedIncome.some((h) => h.defId !== 'poup') },
        { id: 'banco', icon: '🏦', title: 'Conta virtual e poupança', desc: 'Deposite e compare juros', color: '#dbeafe', app: 'banco', done: (s) => s.fixedIncome.some((h) => h.defId === 'poup') },
        { id: 'carteira', icon: '👛', title: 'Acompanhar evolução', desc: 'Valores aplicados e resultados simulados', color: '#dcfce7', app: 'carteira' },
      ];
    case 'financeiro':
      return [
        { id: 'pregao', icon: '📊', title: 'Pregão ao vivo', desc: 'Cotações de todos os mercados, todos os dias', color: '#ede9fe', render: () => <TradingFloor /> },
        { id: 'bolsa', icon: '📈', title: 'Bolsa de Valores', desc: 'Pesquise empresas, gráficos, compre e venda', color: '#f3e8ff', app: 'bolsa', done: (s) => Object.keys(s.positions).length > 0 },
        { id: 'diversificacao', icon: '🧺', title: 'Concentrada × diversificada', desc: 'Compare carteiras em uma crise simulada', color: '#fef3c7', render: () => <PortfolioCompare />, done: (s) => s.simulatorsUsed.includes('carteira') },
        { id: 'carteira', icon: '👛', title: 'Minha Carteira', desc: 'Ganhos e perdas simulados', color: '#dcfce7', app: 'carteira' },
      ];
    case 'empresarial':
      return [
        { id: 'empresa', icon: '🏗️', title: 'Minha Empresa', desc: 'Crie, defina preços, estoque e melhorias', color: '#ffedd5', app: 'empresa', done: (s) => !!s.company },
        { id: 'cotas', icon: '🪙', title: 'Tokenizar minha empresa', desc: 'Divida em cotas e disponibilize', color: '#cffafe', app: 'empresa', done: (s) => !!s.company?.cotasEnabled },
        { id: 'mercado', icon: '🏪', title: 'Mercado de Cotas', desc: 'Compare empresas e compre cotas (inclusive de amigos)', color: '#e0e7ff', app: 'cotas', done: (s) => s.cotaHoldings.length > 0 },
        { id: 'amigos', icon: '👥', title: 'Chamar amigos', desc: 'Multiplayer P2P para negociar cotas', color: '#f3e8ff', action: () => useUI.getState().go('friends') },
      ];
    case 'digital':
      return [
        { id: 'blockchain', icon: '⛓️', title: 'Registro em blockchain', desc: 'Veja os blocos e tente fraudar um', color: '#cffafe', render: () => <BlockchainExplorer />, done: (s) => !!s.journey.tamperTried },
        { id: 'token', icon: '🪙', title: 'Criar token demonstrativo', desc: 'Emissor, contrato, rede e custódia', color: '#e0f2fe', render: () => <TokenDemo />, done: (s) => s.tokensMinted > 0 },
        { id: 'comparar', icon: '🔀', title: 'Ação × cota tokenizada × token', desc: 'Direitos, riscos e limitações', color: '#ede9fe', render: () => <TypesComparison /> },
        { id: 'seguranca', icon: '🛡️', title: 'Segurança digital', desc: 'Resolva situações e evite golpes', color: '#fee2e2', render: () => <SecurityActivity />, done: (s) => Object.keys(s.securityAnswers).length >= 5 },
      ];
    case 'cambio':
      return [
        { id: 'cambio', icon: '💱', title: 'Converter moedas', desc: 'Cotações, spread e saldos', color: '#fef9c3', app: 'cambio', done: (s) => s.transactions.some((t) => t.category === 'cambio') },
        { id: 'carteira', icon: '👛', title: 'Saldos em moedas', desc: 'Veja na Minha Carteira', color: '#dcfce7', app: 'carteira' },
      ];
    case 'global':
      return [
        { id: 'missao', icon: '🏆', title: 'Missão: Meu Primeiro Investimento Internacional', desc: 'A jornada guiada com teste final', color: '#fef3c7', action: () => useUI.getState().go('journey'), done: (s) => s.journey.done },
        { id: 'mapa', icon: '🗺️', title: 'Mapa das bolsas do mundo', desc: 'Nova York, Londres, Tóquio e São Paulo', color: '#ccfbf1', render: () => <WorldMapActivity /> },
        { id: 'bolsa', icon: '🌎', title: 'Ativos internacionais', desc: 'Ações, ETFs e BDRs no app Bolsa', color: '#dbeafe', app: 'bolsa' },
        { id: 'noticias', icon: '📰', title: 'Notícias do mundo', desc: 'Acontecimentos e setores afetados', color: '#ffe4e6', app: 'noticias' },
      ];
    case 'conectada':
      return [
        { id: 'cenario', icon: '♟️', title: 'Cenário econômico', desc: 'Receba uma notícia e decida', color: '#fce7f3', render: () => <ScenarioActivity />, done: (s) => s.scenarioDecisions.length > 0 },
        { id: 'noticias', icon: '📰', title: 'Notícias', desc: 'Acompanhe os acontecimentos diários', color: '#ffe4e6', app: 'noticias' },
        { id: 'empresa', icon: '🏢', title: 'Efeitos na sua empresa', desc: 'Resultados e histórico de decisões', color: '#ffedd5', app: 'empresa' },
      ];
    case 'biblioteca':
      return [
        { id: 'lib', icon: '📚', title: 'Abrir a Biblioteca Financeira', desc: 'Módulos, glossário, simuladores e quizzes', color: '#dcfce7', action: () => useUI.getState().openLibrary() },
      ];
  }
}

const TIPS: Record<EnvId, string> = {
  cidade: 'Compare preços antes de comprar!',
  banco: 'Olhe liquidez e prazo, não só a taxa!',
  financeiro: 'Diversifique seus investimentos!',
  empresarial: 'Diversifique seus investimentos!',
  digital: 'Nunca compartilhe sua frase secreta!',
  cambio: 'Cada troca de moeda tem custo (spread)!',
  global: 'Câmbio também é risco!',
  conectada: 'Leia a notícia antes de decidir!',
  biblioteca: 'Revise o que achou difícil!',
};

function EnvSummary({ env }: { env: EnvId }) {
  const s = useGame();
  const tip = (
    <div className="tip-card">
      <span className="ico">💡</span>
      <div>
        <div className="small">Dica:</div>
        {TIPS[env]}
      </div>
    </div>
  );
  if (env === 'empresarial') {
    const c = s.company;
    const h = c?.history ?? [];
    const growth = c?.cotasEnabled && c.cotaHistory.length > 7 ? c.cotaPrice / c.cotaHistory[c.cotaHistory.length - 8] - 1 : null;
    const available = s.cotaMarket.reduce((a, l) => a + l.available, 0) + (c?.offered ?? 0);
    return (
      <div className="summary-row">
        <div className="sum-card">
          <div className="bold">📊 Meu Negócio</div>
          {c ? (
            <>
              <div className="small">{c.name} · Valor da empresa:</div>
              <div className="big-number" style={{ fontSize: 26, color: 'var(--yellow)' }}>{money(companyValuation(c), false)}</div>
              <div className="small">Lucro (7 dias): <b className={h.slice(-7).reduce((a, d) => a + d.profit, 0) >= 0 ? 'up' : 'down'}>{money(h.slice(-7).reduce((a, d) => a + d.profit, 0))}</b>{growth !== null && <> · Cota: <b className={growth >= 0 ? 'up' : 'down'}>{pct(growth)}</b> (7 dias)</>}</div>
            </>
          ) : (
            <button className="btn yellow sm" onClick={() => useUI.getState().openPhone('empresa')}>Criar minha empresa</button>
          )}
        </div>
        <div className="sum-card light">
          <div className="bold">🪙 Mercado de Cotas</div>
          <div className="big-number" style={{ fontSize: 30 }}>{available} Cotas</div>
          <div className="small muted">disponíveis</div>
          <button className="btn green" onClick={() => useUI.getState().openPhone('cotas')}>Comprar Cotas</button>
        </div>
        {tip}
      </div>
    );
  }
  if (env === 'global' || env === 'cambio') {
    const intl = Object.entries(s.positions).filter(([id]) => ASSET_MAP[id]?.market !== 'BR' || ASSET_MAP[id]?.kind === 'bdr').reduce((a, [id, p]) => a + p.qty * priceBRL(s, id), 0);
    const fx = (Object.keys(s.fxBalance) as Currency[]).reduce((a, c) => a + s.fxBalance[c] * s.market.fx[c], 0);
    return (
      <div className="summary-row">
        <div className="sum-card light">
          <div className="bold">🇺🇸 Câmbio (fictício)</div>
          <div className="big-number" style={{ fontSize: 26 }}>1 USD = IW$ {s.market.fx.USD.toFixed(2)}</div>
          <div className="small muted">1 EUR = {s.market.fx.EUR.toFixed(2)} · 1 GBP = {s.market.fx.GBP.toFixed(2)}</div>
        </div>
        <div className="sum-card">
          <div className="bold">🌍 Minha Carteira Global</div>
          <div className="big-number" style={{ fontSize: 26, color: 'var(--yellow)' }}>{money(intl + fx)}</div>
          <div className="small">em ativos internacionais e moedas</div>
        </div>
        {tip}
      </div>
    );
  }
  return <div className="summary-row">{tip}</div>;
}

export default function BuildingScreen({ env }: { env: EnvId }) {
  const def = ENV_MAP[env];
  const state = useGame();
  const [active, setActive] = useState<string | null>(null);
  const [lesson, setLesson] = useState<string | null>(null);
  const lessons = LESSONS.filter((l) => l.env === env);
  const acts = activitiesFor(env);
  const current = acts.find((a) => a.id === active);
  const missions = MISSIONS.filter((m) => m.env === env);
  const close = () => useUI.getState().enterBuilding(null);

  return (
    <div className="building">
      <div
        className="building-hero"
        style={{
          background: ENV_ART[env]
            ? `linear-gradient(180deg, rgba(11,26,74,0.05) 30%, rgba(11,26,74,0.85)), url(${ENV_ART[env]!.scene}) center/cover`
            : `linear-gradient(135deg, ${def.color}, #0b1a4a)`,
        }}
      >
        {!ENV_ART[env] && <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 140, opacity: 0.18 }}>{def.icon}</div>}
        <div className="title-box">
          <span className="ico">{def.icon}</span>
          <div>
            <h2 style={{ fontSize: 22 }}>{def.name}</h2>
            <div className="small muted">{def.subtitle}</div>
          </div>
        </div>
        <div className="spacer" />
        <button className="btn yellow" onClick={close} style={{ position: 'relative', zIndex: 2 }}>
          🚪 Sair
        </button>
      </div>
      <div className="building-body">
        <div className="container col" style={{ gap: 14 }}>
          {lesson ? (
            <div className="panel">
              <LessonPlayer lessonId={lesson} onClose={() => setLesson(null)} />
            </div>
          ) : current?.render ? (
            <div className="col">
              <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setActive(null)}>
                ← Voltar ao {def.name}
              </button>
              <h3>{current.icon} {current.title}</h3>
              {current.render()}
            </div>
          ) : (
            <>
              <GuideBubble text={def.welcome} />
              <EnvSummary env={env} />
              {lessons.length > 0 && (
                <>
                  <h3>🎬 Mini-aulas</h3>
                  <div className="grid c2">
                    {lessons.map((l) => {
                      const done = state.completedLessons.includes(l.id);
                      return (
                        <button key={l.id} className={`activity-card ${done ? 'done' : ''}`} onClick={() => setLesson(l.id)}>
                          <div className="ico" style={{ background: done ? '#dcfce7' : '#e0e7ff' }}>{done ? '✅' : '▶️'}</div>
                          <div className="grow">
                            <div className="tiny bold" style={{ color: '#6366f1' }}>AULA {l.number}{state.mode === 'compacta' && l.compact ? ' · essencial' : ''}</div>
                            <div className="bold">{l.title}</div>
                            <div className="tiny muted">{l.topics.length} conteúdos · quiz{state.quizResults[l.id] ? ` · ${state.quizResults[l.id].correct}/${state.quizResults[l.id].total}` : ''}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              <h3>🧩 Atividades</h3>
              <div className="grid c2">
                {acts.map((a) => {
                  const done = a.done?.(state);
                  return (
                    <button
                      key={a.id}
                      className={`activity-card ${done ? 'done' : ''}`}
                      onClick={() => {
                        if (a.render) setActive(a.id);
                        else if (a.app) useUI.getState().openPhone(a.app);
                        else a.action?.();
                      }}
                    >
                      <div className="ico" style={{ background: a.color }}>{a.icon}</div>
                      <div className="grow">
                        <div className="bold">{a.title}{done && ' ✅'}</div>
                        <div className="tiny muted">{a.desc}{a.app && ' · 📱 app'}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {missions.length > 0 && (
                <>
                  <h3>🎯 Missões deste ambiente</h3>
                  <div className="col" style={{ gap: 6 }}>
                    {missions.map((m) => (
                      <div key={m.id} className="row" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: '8px 10px' }}>
                        <span>{state.missionsDone.includes(m.id) ? '✅' : '⬜'}</span>
                        <span className="grow small">{m.title}</span>
                        <span className="chip">+{m.xp} XP</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {lessons.length > 0 && (
                <div className="notice dark small">
                  📚 Quer revisar? Conteúdos na Biblioteca:{' '}
                  {lessons.flatMap((l) => l.topics).slice(0, 6).map((t) => (
                    <button key={t} className="btn xs ghost" style={{ margin: 2 }} onClick={() => useUI.getState().openLibrary(t)}>
                      {TOPIC_MAP[t].title}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
