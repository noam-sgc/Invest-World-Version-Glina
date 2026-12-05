import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
import { CotasBoard, MyCotas } from '../buildings/CotasPanels';
import { TaxLab } from '../buildings/TaxLab';
import { BlockchainExplorer, BudgetActivity, InflationActivity, PortfolioCompare, ScenarioActivity, SecurityActivity, TokenDemo, TradingFloor, WorldMapActivity } from '../buildings/Activities';
import { BancoApp, CarteiraApp, MetasApp, NoticiasApp } from '../phone/apps/PersonalApps';
import { BolsaApp, CambioApp, TesouroApp } from '../phone/apps/MarketApps';
import { CotasApp, EmpresaApp, TypesComparison } from '../phone/apps/BusinessApps';
import { Joystick } from '../screens/WorldScreen';
import { QUEST, questStep } from '../journey/quest';
import NpcTalk from '../components/NpcTalk';
import { BUILDING_DIALOGUES, NPC_TALK } from '../journey/dialogues';
import { LEAN } from '../edition';
import GameStation from '../games/GameStation';
import EarnBar from '../games/EarnBar';
import QuestPanel from '../journey/QuestPanel';
import { CitizenCard, CompanyCard, MyCompanyCard } from '../components/CityInfo';
import { storeInterior, storeName } from './store';
import { currentCityId } from '../data/landmarks';
import { currentTarget } from '../journey/target';
import { envUnlocked } from '../data/progression';
import { levelFromXp } from '../utils';
import LibraryHelp, { PANEL_TOPIC } from '../components/LibraryHelp';
import { GenericShopPanel, OwnShelfPanel } from './StoreParts';
import { ownerOfPanel, STOREFRONT_MAP, zoneOfLocation } from '../data/storefronts';
import { ASSET_MAP } from '../data/assets';
import { priceBRL } from '../store/game';
import PhonePracticeCard from '../components/PhonePracticeCard';
import { ExitButton, PhoneButton, SettingsButton } from '../components/HudButtons';
import { ViewButtons } from '../components/ViewButtons';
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
            <div className="tiny bold" style={{ color: '#6366f1' }}>CURSO INTERNACIONAL · AULA {l.number}</div>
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
export function panelContent(panel: string, close: () => void): ReactNode | null {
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
    case 'brand':
      return <CompanyCard id={arg} onClose={close} />;
    case 'mycompany':
      return <App><EmpresaApp /></App>;
    case 'myshelf':
      return <OwnShelfPanel companyId={arg} />;
    case 'myresults':
      return <MyCompanyCard companyId={arg} onClose={close} />;
    case 'storeinfo':
      return <CompanyCard id={arg} onClose={close} />;
    case 'shopbuy':
      return <GenericShopPanel storeId={arg} />;
    case 'citizen':
      return <CitizenCard id={arg} />;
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
    case 'game':
      return <GameStation id={arg} />;
    case 'phone':
      return <PhonePracticeCard id={arg} onOpen={close} />;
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
    case 'cotasint':
      return <App><CotasApp scope="global" /></App>;
    case 'cotasboard':
      return <CotasBoard />;
    case 'mycotas':
      return <MyCotas />;
    case 'taxlab':
      return <TaxLab />;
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

const NO_DLG: string[] = [];
/** pontos já usados em cada prédio (a seta vermelha vai para o próximo, mesmo saindo e voltando) */
const USED_BY = new Map<string, string[]>();
export default function InteriorScreen({ place }: { place: PlaceId }) {
  const store = useUI((u) => u.store);
  const baseInterior = INTERIORS[place];
  const glEpoch = useUI((u) => u.glEpoch);
  const langKey = useGame((s) => s.settings.lang ?? 'pt');
  const myCompany = useGame((s) => s.company);
  const myOthers = useGame((s) => s.otherCompanies);
  // suas empresas no shopping ganham lojas (ocupando o lugar das marcas, se precisar)
  const allCos = [myCompany, ...(myOthers ?? [])].filter((c): c is NonNullable<typeof c> => !!c);
  const shopCos = place === 'shopping' && !store ? [myCompany, ...(myOthers ?? [])].filter((c): c is NonNullable<typeof c> => !!c && zoneOfLocation(c.location) === 'shopping') : [];
  const shopKey = shopCos.map((c) => `${c.id}|${c.name}|${c.color}`).join(',');
  const interior = useMemo(() => {
    if (store) return storeInterior(store, allCos);
    if (!shopCos.length) return baseInterior;
    const slots: [number, number][] = [[0, 0.2], [10, 0.2], [-10, 0.2], [5, 0.2], [-5, 0.2]];
    const used = shopCos.slice(0, slots.length).map((c, i) => ({ c, pos: slots[i] }));
    const taken = new Set(used.map((u) => u.pos.join()));
    const stations = baseInterior.stations.filter((st) => st.model !== 'boutique' || !taken.has(st.pos.join()));
    return {
      ...baseInterior,
      stations: [
        ...stations,
        ...used.map(({ c, pos }) => ({ id: `minhaloja-${c.id}`, label: c.name, icon: '⭐', verb: 'Entrar na minha loja', hint: 'Sua empresa tem uma loja aqui no shopping!', model: 'boutique' as const, pos, panel: `enter:my:${c.id}`, color: c.color })),
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseInterior, shopKey, store?.id]);
  const placeDef = PLACE_MAP[place];
  const sn = store ? storeName(store, allCos) : null;
  const def = sn ? { ...placeDef, name: sn.name, icon: sn.icon, color: sn.color, env: interior.env } : placeDef;
  const profile = useGame((s) => s.profile);
  const cash = useGame((s) => s.cash);
  const mode = useGame((s) => s.mode);
  const journey = useGame((s) => s.journey);
  const lumeOpen = useUI((s) => s.lumeOpen);
  const phoneOpen = useUI((s) => s.phoneOpen);
  const firstPerson = useUI((s) => s.firstPerson);
  const [near, setNear] = useState<string | null>(null);
  const [open, setOpen] = useState<Station | null>(null);
  // lista "O que fazer aqui": recolhida nos prédios com muitas estações (ex.: bolsa), para não tapar o salão
  const [todoOpen, setTodoOpen] = useState(true);
  useEffect(() => setTodoOpen(interior.stations.length <= 5), [place, interior.stations.length]);
  const [questOpen, setQuestOpen] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);
  const dlgSeenRaw = useGame((g) => g.dlgSeen);
  const dlgSeen = dlgSeenRaw ?? NO_DLG;
  const bdlg = LEAN && !store ? BUILDING_DIALOGUES[def.env] : undefined;
  const npcT = LEAN && !store ? NPC_TALK[def.env] : undefined;
  // sem caixa de conversa da Lina e do Lume dentro dos prédios: entrar já conta como visto (a missão segue)
  useEffect(() => {
    if (bdlg && !dlgSeen.includes(`b-${def.env}`)) useGame.getState().markDlg(`b-${def.env}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.env]);
  const usedKey = `${place}/${store?.id ?? ''}`;
  const [used, setUsedRaw] = useState<string[]>(() => USED_BY.get(usedKey) ?? []);
  const setUsed = (f: (u: string[]) => string[]) => setUsedRaw((u) => { const n = f(u); USED_BY.set(usedKey, n); return n; });
  const input = useRef<InteriorInput>({ joy: { x: 0, y: 0 }, walkTo: null });
  const [isTouch] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const cartCount = useCart((s) => s.items.filter((i) => i.place === place).reduce((a, i) => a + i.qty, 0));

  const questActive = mode === 'compacta' && !journey.done;
  const step = questStep(journey.step);
  const questHere = questActive && !store && step.place === place ? step.station : null;
  // onde fazer a próxima tarefa: aqui (seta no ponto certo) ou em outro lugar (seta na saída)
  const gs = useGame();
  const tgtLevel = levelFromXp(gs.xp);
  const tgt = store ? null : currentTarget(gs, (env) => gs.mode === 'compacta' || gs.journey.done || envUnlocked(env, tgtLevel, gs.visited));
  const tgtHere = !!tgt && tgt.place === place;
  const exitNext = !store && ((!!tgt && !tgtHere) || (!tgt && questActive));
  // seta vermelha: a tarefa pedida aqui; senão o próximo ponto ainda não visitado, na ordem da lista; no fim, a saída
  // ordem da lista "O que fazer aqui?": primeiro aprender (aulas e explicações), depois praticar, a saída por último
  const stations = useMemo(() => {
    const rank = (x: Station) => (x.panel === 'exit' ? 3 : x.panel.startsWith('lessons:') ? 0 : x.panel.startsWith('topic:') ? 1 : 2);
    return interior.stations.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map((e) => e.x);
  }, [interior.stations]);
  // a seta vermelha segue a lista de cima para baixo: o primeiro item ainda não feito; no fim, a saída
  const nextUnused = stations.find((s) => s.panel !== 'exit' && !used.includes(s.id))?.id ?? stations.find((s) => s.panel === 'exit')?.id ?? null;
  const highlight = nextUnused;
  const tgtKey = tgt ? `${tgt.place}/${tgt.station}` : questActive ? `q${journey.step}` : '';
  const nearStation = interior.stations.find((s) => s.id === near) ?? null;

  const exit = () => {
    if (useUI.getState().store) useUI.getState().leaveStore();
    else useUI.getState().enterBuilding(null);
  };

  const interact = (s: Station) => {
    if (s.panel === 'exit') return exit();
    setUsed((u) => (u.includes(s.id) ? u : [...u, s.id])); // a seta vermelha passa para o próximo ponto
    if (!useUI.getState().store) useGame.getState().pendCoin(`${currentCityId()}:${place}`); // missão feita: a moeda da porta vira dinheiro ao sair
    if (questHere === s.id) {
      setQuestOpen(true);
      return;
    }
    if (s.panel === 'friends') return useUI.getState().go('friends');
    // entrar numa loja (do shopping ou sua)
    if (s.panel.startsWith('enter:')) return useUI.getState().enterStore(s.panel.slice(6), place);
    if (s.panel.startsWith('brand:')) return useUI.getState().enterStore(s.panel.slice(6), place);
    if (s.panel.startsWith('store:') && !store) return useUI.getState().enterStore(`${s.panel.slice(6)}-co`, place);
    if (s.panel.startsWith('mycompany:') || s.panel.startsWith('myresults:') || s.panel.startsWith('myshelf:')) {
      const cid = s.panel.split(':')[1];
      if (useGame.getState().company?.id !== cid) useGame.getState().switchCompany(cid);
    }
    if (s.panel === 'avatar') return useUI.getState().go('avatar');
    if (s.panel === 'report') return useUI.getState().go('report');
    if (s.panel === 'rest') {
      useGame.getState().tick(7);
      useUI.getState().toast({ icon: '😴', title: 'Você dormiu bem! Passou 1 semana.', body: 'Confira na carteira como seus investimentos se moveram.', kind: 'info' });
      return;
    }
    if (s.panel.startsWith('lib:')) return useUI.getState().openLibrary(null, s.panel.slice(4));
    setOpen(s);
  };

  // o Lume pediu para andar até um ponto
  const walkReq = useUI((u) => u.walkRequest);
  useEffect(() => {
    if (walkReq?.station) input.current.walkTo = walkReq.station;
  }, [walkReq]);

  useEffect(() => {
    useGame.getState().markVisit(def.env);
    if (def.env === 'banco') useGame.getState().markVisit('cidade'); // o Banco abre a Cidade do Dinheiro: não é preciso passar pelo Mercado
    const opts = interior.stations.filter((x) => x.panel !== 'exit');
    const stLabel = (id: string | null | undefined) => interior.stations.find((x) => x.id === id)?.label;
    useUI.getState().setHint(
      tgt && tgtHere && tgt.station
        ? `${questHere ? step.title + '. ' : ''}O pedido é em 📍 ${stLabel(tgt.station)}. A seta vermelha segue a lista 📋 de cima para baixo: primeiro aprenda, depois pratique.`
        : exitNext
          ? `Siga a seta vermelha pela lista 📋 de cima para baixo; no fim ela leva à 🚪 Saída para o próximo pedido${tgt ? `: ${tgt.title} (${PLACE_MAP[tgt.place]?.name})` : ''}.`
          : `${interior.intro} Onde você quer ir? Toque em um lugar que eu te levo até lá.`,
    );
    const first = tgtHere && tgt?.station ? interior.stations.find((x) => x.id === tgt.station) : exitNext ? interior.stations.find((x) => x.panel === 'exit') : null;
    useUI.getState().setHintChips((first ? [first, ...interior.stations.filter((x) => x.id !== first.id && x.panel !== 'exit')] : opts).slice(0, 6).map((x) => `Quero ir: ${x.label}`));
    return () => useUI.getState().setHintChips([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, store?.id, tgtKey]);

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
      if (e.key === 'v' || e.key === 'V') useUI.getState().toggleFirstPerson();
      if (e.key === 'c' || e.key === 'C') useUI.getState().openPhone();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const paused = !!open || questOpen || lumeOpen || phoneOpen;
  const content = open ? panelContent(open.panel, () => setOpen(null)) : null;

  return (
    <div className="screen interior">
      {talkOpen && <NpcTalk place={def.env} onClose={() => setTalkOpen(false)} />}
      <Suspense fallback={<div className="screen center title-bg"><div className="loader" /></div>}>
        <Interior3D key={`${glEpoch}-${langKey}-${store?.id ?? place}`} interior={interior} avatar={profile.avatar} name={profile.name} input={input} onNear={setNear} paused={paused} highlight={highlight} firstPerson={firstPerson} />
      </Suspense>

      <div className="interior-top" role="banner" aria-label="Topo do prédio">
        <div className="interior-title" style={{ borderColor: def.color }}>
          <span style={{ fontSize: 26 }}>{def.icon}</span>
          <div>
            <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 18, lineHeight: 1 }}>{def.name}</div>
            <div className="tiny muted">{ENV_MAP[def.env].name}</div>
          </div>
        </div>
        <div className="spacer" />
        {npcT && <button className="btn sm light" onClick={() => setTalkOpen(true)} aria-label="Conversar com a pessoa do prédio">{npcT.icon} Conversar</button>}
        {cartCount > 0 && <div className="hud-day">🛒 {cartCount}</div>}
        {LEAN && <EarnBar />}
        <div className="hud-money">
          <span className="coin">$</span>
          <span>{money(cash, false).replace(/^\S+ /, '')}</span>
        </div>
        <PhoneButton />
        <SettingsButton />
        <ViewButtons />
        <ExitButton onExit={exit} title="Sair do prédio" />
      </div>

      {LEAN && questActive ? null : questActive ? (
        <QuestBanner here={!!questHere} onDoNow={() => setQuestOpen(true)} exitNext={exitNext && highlight === 'saida'} />
      ) : (
        tgt && (
          <div className="quest-banner" role="status">
            <LumeSVG size={46} talking />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="tiny bold" style={{ color: 'var(--yellow)' }}>🎯 PRÓXIMO PEDIDO</div>
              <div className="bold">{tgt.title}</div>
              <div className="small">{tgtHere ? `O pedido é em 📍 ${interior.stations.find((x) => x.id === tgt.station)?.label ?? 'um ponto daqui'}. A seta segue a lista 📋 na ordem.` : `Siga a seta pela lista 📋; no fim, a 🚪 Saída: o pedido está em ${PLACE_MAP[tgt.place]?.name}.`}</div>
            </div>
          </div>
        )
      )}

      <nav className={`todo-card ${todoOpen ? '' : 'closed'}`} aria-label="O que fazer aqui?">
        <button className="todo-head bold" onClick={() => setTodoOpen((o) => !o)} aria-expanded={todoOpen} title={todoOpen ? 'Recolher a lista' : 'Abrir a lista'}>
          📋 O que fazer aqui? <span aria-hidden="true">{todoOpen ? '▾' : '▸'}</span>
        </button>
        {todoOpen && stations.map((s) => (
          <button key={s.id} className={`todo-item ${used.includes(s.id) ? 'done' : ''} ${questHere === s.id ? 'quest' : ''} ${highlight === s.id ? 'todo-next' : ''}`} aria-current={highlight === s.id ? 'step' : undefined} onClick={(e) => { input.current.walkTo = s.id; e.currentTarget.blur(); }} title="Ir até lá">
            {highlight === s.id && <span className="todo-arrow" aria-hidden="true">➜</span>}
            <span>{used.includes(s.id) ? '✅' : questHere === s.id ? '⭐' : s.icon}</span>
            <span className="grow">{s.verb}</span>
          </button>
        ))}
        {todoOpen && <div className="tiny muted">A seta vermelha segue a lista de cima para baixo ➜: primeiro aprenda, depois pratique. Toque em um item para ir até ele.</div>}
      </nav>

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
          {ownerOfPanel(place, open.panel) && <OwnerBanner id={ownerOfPanel(place, open.panel)!} />}
          {content}
          {PANEL_TOPIC[open.panel.split(':')[0]] && <LibraryHelp topic={PANEL_TOPIC[open.panel.split(':')[0]]} />}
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

/** Faixa da missão (Jornada de Aprendizado Rápido): curta, com a seta indicando o próximo ponto. */
export function QuestBanner({ here, onDoNow, exitNext = false }: { here: boolean; onDoNow: () => void; exitNext?: boolean }) {
  const j = useGame((s) => s.journey);
  const step = questStep(j.step);
  const stationLabel = step.place && step.station ? INTERIORS[step.place]?.stations.find((x) => x.id === step.station)?.label : null;
  return (
    <div className="quest-banner" role="status">
      <LumeSVG size={46} talking />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="tiny bold" style={{ color: 'var(--yellow)' }}>
          JORNADA DE APRENDIZADO RÁPIDO · PASSO {Math.min(j.step + 1, QUEST.length)} DE {QUEST.length}
        </div>
        <div className="bold">{step.title}</div>
        <div className="small">
          {exitNext ? '✅ Feito aqui! Siga a seta vermelha até a 🚪 Saída para ir ao próximo pedido.' : here && stationLabel ? `Siga a seta vermelha até 📍 ${stationLabel} e aperte Espaço.` : step.instruction}
        </div>
        <div className="quest-progress">
          {QUEST.map((_, k) => (
            <div key={k} className={k < j.step ? 'done' : k === j.step ? 'on' : ''} />
          ))}
        </div>
      </div>
      {here && !exitNext && (
        <button className="btn green" onClick={onDoNow}>
          Fazer a missão
        </button>
      )}
    </div>
  );
}

/** Faixa que mostra a empresa dona do lugar e o preço da ação dela. */
function OwnerBanner({ id }: { id: string }) {
  const sf = STOREFRONT_MAP[id];
  const s = useGame();
  const [more, setMore] = useState(false);
  if (!sf?.assetId) return null;
  const a = ASSET_MAP[sf.assetId];
  const p = priceBRL(s, a.id);
  const ch = s.market.prices[a.id] / (s.market.open[a.id] ?? a.basePrice) - 1;
  return (
    <div className="card-light col mb" style={{ gap: 6, borderLeft: `5px solid ${sf.color}` }}>
      <div className="row" style={{ alignItems: 'center' }}>
        <span style={{ fontSize: 22 }}>{sf.icon}</span>
        <div className="grow small">
          Este lugar é da empresa <b>{sf.name}</b>, que tem ações na Bolsa: <b>{a.ticker}</b> a <b>{money(p)}</b>{' '}
          <span style={{ color: ch >= 0 ? '#16a34a' : '#dc2626' }}>{ch >= 0 ? '▲' : '▼'} {(Math.abs(ch) * 100).toFixed(2)}%</span>
        </div>
        <button className="btn xs yellow" onClick={() => setMore(!more)}>
          {more ? 'Fechar' : '📈 Ações'}
        </button>
      </div>
      {more && <CompanyCard id={id} />}
    </div>
  );
}
