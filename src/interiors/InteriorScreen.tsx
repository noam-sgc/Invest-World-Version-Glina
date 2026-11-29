import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal } from '../components/Common';
import { LessonPlayer, TopicCard } from '../components/Lesson';
import { LumeSVG } from '../components/Characters';
import LumeWidget from '../components/LumeWidget';
import { ENV_MAP, LESSONS, PLACE_MAP } from '../data/lessons';
import { TOPIC_MAP } from '../data/library';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { money } from '../utils';
import type { PlaceId } from '../types';
import { INTERIORS, type Station } from './data';
import type { InteriorInput } from './Interior3D';
import { BuffetPanel, CheckoutPanel, EatPanel, ImportsPanel, MenuPanel, ShelfPanel, StorePanel, useCart } from './ShopPanels';
import { BlockchainExplorer, BudgetActivity, InflationActivity, PortfolioCompare, ScenarioActivity, SecurityActivity, TokenDemo, TradingFloor, WorldMapActivity } from '../buildings/Activities';
import { BancoApp, CarteiraApp, MetasApp, NoticiasApp } from '../phone/apps/PersonalApps';
import { BolsaApp, CambioApp, TesouroApp } from '../phone/apps/MarketApps';
import { CotasApp, EmpresaApp, TypesComparison } from '../phone/apps/BusinessApps';
import { Joystick } from '../screens/WorldScreen';
import { QUEST, questStep } from '../journey/quest';
import QuestPanel from '../journey/QuestPanel';
import { StepInternational } from '../screens/JourneyScreen';

const Interior3D = lazy(() => import('./Interior3D'));

function LessonPicker({ env }: { env: string }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const done = useGame((s) => s.completedLessons);
  const lessons = LESSONS.filter((l) => l.env === env);
  if (playing) return <LessonPlayer lessonId={playing} onClose={() => setPlaying(null)} />;
  return (
    <div className="col">
      {lessons.map((l) => (
        <button key={l.id} className={`activity-card ${done.includes(l.id) ? 'done' : ''}`} onClick={() => setPlaying(l.id)}>
          <div className="ico" style={{ background: '#e0e7ff' }}>{done.includes(l.id) ? '✅' : '▶️'}</div>
          <div className="grow">
            <div className="tiny bold" style={{ color: '#6366f1' }}>AULA {l.number}</div>
            <div className="bold">{l.title}</div>
            <div className="tiny muted">{l.topics.length} conteúdos · quiz</div>
          </div>
        </button>
      ))}
    </div>
  );
}

const App = ({ children }: { children: ReactNode }) => <div className="panel-app">{children}</div>;

/** Conteúdo do painel de cada ponto de interação. */
function panelContent(panel: string, close: () => void): ReactNode | null {
  const [kind, arg] = panel.split(':');
  switch (kind) {
    case 'shelf':
      return <ShelfPanel shelf={arg} place={arg === 'bebidas' ? 'restaurante' : 'mercado'} />;
    case 'buffet':
      return <BuffetPanel />;
    case 'menu':
      return <MenuPanel />;
    case 'eat':
      return <EatPanel />;
    case 'checkout':
      return <CheckoutPanel place={arg as 'mercado' | 'restaurante'} onDone={close} />;
    case 'store':
      return <StorePanel store={arg} />;
    case 'imports':
      return <ImportsPanel />;
    case 'budget':
      return <BudgetActivity />;
    case 'inflation':
      return <InflationActivity />;
    case 'lessons':
      return <LessonPicker env={arg} />;
    case 'topic':
      return <TopicCard topic={TOPIC_MAP[arg]} />;
    case 'goals':
      return <App><MetasApp /></App>;
    case 'wallet':
      return <App><CarteiraApp /></App>;
    case 'bank':
      return <App><BancoApp /></App>;
    case 'interest':
      return <App><BancoApp /></App>;
    case 'treasury':
      return <App><TesouroApp /></App>;
    case 'trading':
      return <TradingFloor />;
    case 'stocks':
      return <App><BolsaApp /></App>;
    case 'portfolio':
      return <PortfolioCompare />;
    case 'news':
      return <App><NoticiasApp /></App>;
    case 'company':
      return <App><EmpresaApp /></App>;
    case 'cotas':
      return <App><CotasApp /></App>;
    case 'ledger':
      return <BlockchainExplorer />;
    case 'token':
      return <TokenDemo />;
    case 'security':
      return <SecurityActivity />;
    case 'compare':
      return <TypesComparison />;
    case 'fx':
      return <App><CambioApp /></App>;
    case 'worldmap':
      return <WorldMapActivity />;
    case 'scenario':
      return <ScenarioActivity />;
    case 'mission':
      return <StepInternational onNext={close} />;
  }
  return null;
}

export default function InteriorScreen({ place }: { place: PlaceId }) {
  const interior = INTERIORS[place];
  const def = PLACE_MAP[place];
  const profile = useGame((s) => s.profile);
  const cash = useGame((s) => s.cash);
  const mode = useGame((s) => s.mode);
  const journey = useGame((s) => s.journey);
  const lumeOpen = useUI((s) => s.lumeOpen);
  const phoneOpen = useUI((s) => s.phoneOpen);
  const [near, setNear] = useState<string | null>(null);
  const [open, setOpen] = useState<Station | null>(null);
  const [questOpen, setQuestOpen] = useState(false);
  const [used, setUsed] = useState<string[]>([]);
  const input = useRef<InteriorInput>({ joy: { x: 0, y: 0 }, walkTo: null });
  const [isTouch] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const cartCount = useCart((s) => s.items.filter((i) => i.place === place).reduce((a, i) => a + i.qty, 0));

  const questActive = mode === 'compacta' && !journey.done;
  const step = questStep(journey.step);
  const questHere = questActive && step.place === place ? step.station : null;
  const nearStation = interior.stations.find((s) => s.id === near) ?? null;

  const exit = () => {
    useUI.getState().enterBuilding(null);
  };

  const interact = (s: Station) => {
    if (s.panel === 'exit') return exit();
    if (questHere === s.id) {
      setQuestOpen(true);
      return;
    }
    if (s.panel === 'friends') return useUI.getState().go('friends');
    if (s.panel.startsWith('lib:')) return useUI.getState().openLibrary(null, s.panel.slice(4));
    setOpen(s);
    setUsed((u) => (u.includes(s.id) ? u : [...u, s.id]));
  };

  useEffect(() => {
    useGame.getState().markVisit(def.env);
    useUI.getState().setHint(questHere ? step.lume : interior.intro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place]);

  // Espaço / E / Enter interagem
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (tag === 'BUTTON' && e.key !== ' ' && !(e.target as HTMLElement).closest('.todo-card')) return;
      if (open || questOpen || useUI.getState().lumeOpen || useUI.getState().phoneOpen) {
        if (e.key === 'Escape') {
          setOpen(null);
          setQuestOpen(false);
        }
        return;
      }
      if ((e.key === ' ' || e.key === 'e' || e.key === 'Enter') && nearStation) {
        e.preventDefault();
        interact(nearStation);
      }
      if (e.key === 'Escape') exit();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const paused = !!open || questOpen || lumeOpen || phoneOpen;
  const content = open ? panelContent(open.panel, () => setOpen(null)) : null;

  return (
    <div className="screen interior">
      <Suspense fallback={<div className="screen center title-bg"><div className="loader" /></div>}>
        <Interior3D interior={interior} avatar={profile.avatar} name={profile.name} input={input} onNear={setNear} paused={paused} highlight={questHere} />
      </Suspense>

      <div className="interior-top">
        <button className="btn yellow" onClick={exit} aria-label="Sair">
          🚪 Sair
        </button>
        <div className="interior-title" style={{ borderColor: def.color }}>
          <span style={{ fontSize: 26 }}>{def.icon}</span>
          <div>
            <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 18, lineHeight: 1 }}>{def.name}</div>
            <div className="tiny muted">{ENV_MAP[def.env].name}</div>
          </div>
        </div>
        <div className="spacer" />
        {cartCount > 0 && <div className="hud-day">🛒 {cartCount}</div>}
        <div className="hud-money">
          <span className="coin">$</span>
          <span>{money(cash, false).replace('IW$ ', '')}</span>
        </div>
        <button className="icon-btn" onClick={() => useUI.getState().openPhone()} aria-label="Celular">
          📱
        </button>
        <button className="icon-btn" onClick={() => useUI.getState().setSettings(true)} aria-label="Configurações">
          ⚙️
        </button>
      </div>

      {questActive && <QuestBanner here={!!questHere} onDoNow={() => setQuestOpen(true)} />}

      <div className="todo-card">
        <div className="bold" style={{ color: 'var(--yellow)' }}>📋 O que fazer aqui</div>
        {interior.stations.map((s) => (
          <button key={s.id} className={`todo-item ${used.includes(s.id) ? 'done' : ''} ${questHere === s.id ? 'quest' : ''}`} onClick={(e) => { input.current.walkTo = s.id; e.currentTarget.blur(); }} title="Ir até lá">
            <span>{used.includes(s.id) ? '✅' : questHere === s.id ? '⭐' : s.icon}</span>
            <span className="grow">{s.verb}</span>
          </button>
        ))}
        <div className="tiny muted">Toque em um item para ir até ele.</div>
      </div>

      {nearStation && !paused && (
        <div className="interact-prompt">
          <div className="grow">
            <div className="bold">{nearStation.icon} {nearStation.label}</div>
            <div className="tiny">{questHere === nearStation.id ? `⭐ Missão: ${step.title}` : nearStation.hint}</div>
          </div>
          <button className="btn yellow" onClick={() => interact(nearStation)}>
            <kbd>Espaço</kbd> {questHere === nearStation.id ? 'Fazer a missão' : nearStation.verb}
          </button>
        </div>
      )}

      {isTouch && !paused && <Joystick input={input} />}

      {open && content && (
        <Modal title={<span>{open.icon} {open.label}</span>} onClose={() => setOpen(null)} wide>
          <div className="row mb" style={{ alignItems: 'flex-start' }}>
            <LumeSVG size={44} talking />
            <div className="speech left small" style={{ flex: 1 }}>{open.hint}</div>
          </div>
          {content}
        </Modal>
      )}
      {questOpen && (
        <Modal title={<span>⭐ {step.title}</span>} onClose={() => setQuestOpen(false)} wide>
          <QuestPanel onClose={() => setQuestOpen(false)} />
        </Modal>
      )}
      <LumeWidget />
    </div>
  );
}

/** Faixa fixa da missão: passo atual, instrução e botão de ação. */
export function QuestBanner({ here, onDoNow, onGuide }: { here: boolean; onDoNow: () => void; onGuide?: () => void }) {
  const j = useGame((s) => s.journey);
  const step = questStep(j.step);
  return (
    <div className="quest-banner" role="status">
      <LumeSVG size={46} talking />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="tiny bold" style={{ color: 'var(--yellow)' }}>
          MISSÃO · PASSO {Math.min(j.step + 1, QUEST.length)} DE {QUEST.length}
        </div>
        <div className="bold">{step.title}</div>
        <div className="small">{step.instruction}</div>
        <div className="quest-progress">
          {QUEST.map((_, k) => (
            <div key={k} className={k < j.step ? 'done' : k === j.step ? 'on' : ''} />
          ))}
        </div>
      </div>
      {!step.place || here ? (
        <button className="btn green" onClick={onDoNow}>
          {step.place ? 'Fazer aqui' : 'Fazer agora'}
        </button>
      ) : (
        onGuide && (
          <button className="btn yellow" onClick={onGuide}>
            🧭 Me leve até lá
          </button>
        )
      )}
    </div>
  );
}
