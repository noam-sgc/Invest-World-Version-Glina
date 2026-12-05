import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Portrait } from '../components/Characters';
import { Modal } from '../components/Common';
import LumeWidget from '../components/LumeWidget';
import CityGreeting from '../components/CityGreeting';
import { ENV_ART, ENV_MAP, PLACE_MAP, placeArt } from '../data/lessons';
import InteriorScreen from '../interiors/InteriorScreen';
import LinaDock from '../components/LinaDock';
import PartsModal from '../journey/PartsModal';
import { SCENES } from '../journey/dialogues';
import { part1Progress } from '../journey/parts';
import { setEscapeLocked } from '../world/escapeStreet';
import QuestPanel from '../journey/QuestPanel';
import LumeQuiz from '../journey/LumeQuiz';
import CityTutorial from '../components/CityTutorial';
import { currentTarget } from '../journey/target';
import { activitiesHere } from '../data/countryActivities';
import MissionLume from '../journey/MissionLume';
import ArrivalTalk from '../components/ArrivalTalk';
import { ARRIVALS } from '../data/arrivals';
import { LotCard } from '../components/LotCard';
import { envUnlocked, lockText } from '../data/progression';
import ErrorBoundary from '../components/ErrorBoundary';
import { CitizenCard, CompanyCard, MyCompanyCard } from '../components/CityInfo';
import { STOREFRONT_MAP, zoneOfLocation } from '../data/storefronts';
import QuestComplete from '../journey/QuestComplete';
import { QUEST, questStep } from '../journey/quest';
import { DEFAULT_COUNTRY } from '../data/countries';
import { ExitButton, PhoneButton, SettingsButton } from '../components/HudButtons';
import { ViewButtons } from '../components/ViewButtons';
import { cityTheme, currentCity, currentNation, homeNationOf } from '../data/places';
import { ASSETS, ASSET_MAP } from '../data/assets';
import { radarCities, radarLocal } from '../lume/radar';
import { nextMission } from '../data/missions';
import { useNet } from '../net/multiplayer';
import { monthlyIncome, useGame } from '../store/game';
import { useClockBadge, useUI } from '../store/ui';
import type { EnvId, PlaceId } from '../types';
import { dayOfMonth, levelFromXp, localRate, monthLabel, money, xpInLevel } from '../utils';
import { currentStreet, doorPosition, RING_ORDER, setStreetLayout } from '../world/layout';
import { ROAD_HALF, WALK_EDGE } from '../world/streetPlan';
import { LEAN } from '../edition';
import EarnBar from '../games/EarnBar';
import { applyLandmarks, CITY_LANDMARKS } from '../data/landmarks';
import type { WorldInput } from '../world/World3D';
import Phone from '../phone/Phone';
import { ChatBox } from './FriendsScreen';

const EscapeRoom = lazy(() => import('../escape/EscapeRoom'));
const World3D = lazy(() => import('../world/World3D'));

export function Joystick({ input }: { input: { current: { joy: { x: number; y: number } } } }) {
  const ref = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const update = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    setKnob({ x, y });
    input.current.joy = { x, y };
  };
  const end = () => {
    active.current = null;
    setKnob({ x: 0, y: 0 });
    input.current.joy = { x: 0, y: 0 };
  };
  return (
    <div
      ref={ref}
      className="joystick"
      onPointerDown={(e) => {
        active.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => active.current === e.pointerId && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="Joystick"
    >
      <div className="knob" style={{ transform: `translate(${knob.x * 34}px, ${knob.y * 34}px)` }} />
    </div>
  );
}

function MapModal({ onClose, onGo, unlocked }: { onClose: () => void; onGo: (id: EnvId) => void; unlocked: (id: EnvId) => boolean }) {
  const players = useNet((s) => s.players);
  const S = 2.6;
  const C = 100;
  // projeção do mundo no mapa: praça redonda (centro) ou rua (enquadra a rua inteira)
  const st = currentStreet();
  const [bx0, bx1, bz0, bz1] = st?.bounds ?? [0, 0, 0, 0];
  const k = st ? 176 / Math.max(bx1 - bx0, bz1 - bz0) : S * 0.62 * 1.15;
  const P = (x: number, z: number): [number, number] => (st ? [C + (x - (bx0 + bx1) / 2) * k, C + (z - (bz0 + bz1) / 2) * k] : [C + x * k, C + z * k]);
  return (
    <Modal title="🗺️ Mapa da cidade" onClose={onClose} wide>
      <svg viewBox="0 0 200 200" className="map-svg map-click" role="group" aria-label="Mapa clicável da cidade">
        <defs>
          <radialGradient id="mapg" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#bbf7d0" /><stop offset="100%" stopColor="#4ade80" /></radialGradient>
        </defs>
        <circle cx={C} cy={C} r={97} fill="url(#mapg)" />
        {st ? (
          <g>
            {st.lines.map((L, i) => <polyline key={'w' + i} points={L.map(([x, z]) => `${P(x, z).join(',')}`).join(' ')} fill="none" stroke="#efe4cc" strokeWidth={WALK_EDGE * 2 * k} strokeLinecap="square" strokeLinejoin="round" />)}
            {st.lines.map((L, i) => <polyline key={'r' + i} points={L.map(([x, z]) => `${P(x, z).join(',')}`).join(' ')} fill="none" stroke="#64748b" strokeWidth={ROAD_HALF * 2 * k} strokeLinejoin="round" />)}
            {st.crossing && <rect x={P(-8, -8)[0]} y={P(-8, -8)[1]} width={16 * k} height={16 * k} fill="#64748b" />}
            {st.kind === 'bund' && <rect x={P(-120, -82)[0]} y={P(-120, -82)[1]} width={240 * k} height={60 * k} fill="#60a5fa" opacity={0.85} />}
            {st.kind === 'ell' && (
              <g>
                <line x1={P(-160, -79)[0]} y1={P(-160, -79)[1]} x2={P(160, -79)[0]} y2={P(160, -79)[1]} stroke="#60a5fa" strokeWidth={18 * k} />
                <line x1={P(0, -58)[0]} y1={P(0, -58)[1]} x2={P(0, -100)[0]} y2={P(0, -100)[1]} stroke="#e2e8f0" strokeWidth={8 * k} strokeLinecap="round" />
                <text x={P(0, -79)[0]} y={P(0, -79)[1] + 4} textAnchor="middle" fontSize={11}>🌉</text>
              </g>
            )}
          </g>
        ) : (
          <>
            <circle cx={C} cy={C} r={16 * S * 0.62} fill="none" stroke="#94a3b8" strokeWidth={4 * S * 0.62} />
            <circle cx={C} cy={C} r={10 * S * 0.62} fill="#efe4cc" />
            <circle cx={C} cy={C} r={3 * S * 0.62} fill="#38bdf8" />
            {RING_ORDER.map((id) => {
              const [x, z] = doorPosition(id);
              const [px, pz] = P(x, z);
              return <line key={id} x1={C + (px - C) * 0.42} y1={C + (pz - C) * 0.42} x2={px} y2={pz} stroke="#e7d7b8" strokeWidth={5} strokeLinecap="round" />;
            })}
          </>
        )}
        {RING_ORDER.map((id) => {
          const [x, z] = doorPosition(id);
          const env = ENV_MAP[id];
          const [px, pz] = P(x, z);
          const ok = unlocked(id);
          const name = env.name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+—.*$/, '').trim();
          const dy = st ? (pz > C ? 24 : -19) : pz > C + 40 ? 24 : -19;
          const w = Math.min(96, name.length * 3.3 + 8);
          return (
            <g key={id} className="map-spot" style={{ cursor: 'pointer' }} onClick={() => onGo(id)} role="button" tabIndex={0} aria-label={`Ir até ${name}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onGo(id); }}>
              <circle cx={px} cy={pz} r={13} fill={env.color} stroke="#fff" strokeWidth={2.5} />
              <text x={px} y={pz + 4.5} textAnchor="middle" fontSize={13}>{env.icon}</text>
              {!ok && <text x={px + 10} y={pz - 7} textAnchor="middle" fontSize={8}>🔒</text>}
              <rect x={px - w / 2} y={pz + dy - 7} width={w} height={10} rx={5} fill="#ffffff" stroke={env.color} strokeWidth={1} />
              <text x={px} y={pz + dy} textAnchor="middle" fontSize={5.6} fontWeight={800} fill="#0f172a">{name}</text>
            </g>
          );
        })}
        {Object.values(players).map((p) => (
          <circle key={p.id} cx={P(p.x, p.z)[0]} cy={P(p.x, p.z)[1]} r={3} fill="#a855f7" stroke="#fff" />
        ))}
      </svg>
      <p className="small muted mt">👆 Toque em um lugar do mapa para caminhar até ele. 🔒 = para entrar, complete os passos anteriores.</p>
      <div className="env-cards">
        {RING_ORDER.map((id) => {
          const env = ENV_MAP[id];
          const ok = unlocked(id);
          return (
            <div key={id} className="env-card" style={{ ['--c' as string]: env.color }}>
              <div className="env-card-title">{env.name}</div>
              <div className="env-card-sub">{env.subtitle}</div>
              <div className="env-card-art" style={ENV_ART[id] ? { backgroundImage: `url(${ENV_ART[id]!.card})` } : undefined}>{!ENV_ART[id] && env.icon}</div>
              <button className="btn yellow sm" onClick={() => onGo(id)}>
                {ok ? 'Ir' : '🔒 Ir até lá'}
              </button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

const NO_DLG: string[] = [];
/** portas onde a Lina e o Lume já conversaram nesta sessão (não repete ao sair do prédio) */
const ARRIVED = new Set<string>();
export default function WorldScreen() {
  const profile = useGame((s) => s.profile);
  const xp = useGame((s) => s.xp);
  const cash = useGame((s) => s.cash);
  const day = useGame((s) => s.day);
  const mode = useGame((s) => s.mode);
  const country = useGame((s) => s.country) ?? DEFAULT_COUNTRY;
  const cityId = useGame((s) => s.city);
  const lang = useGame((s) => s.settings.lang ?? 'pt');
  const place = currentCity({ country, city: cityId });
  setStreetLayout(cityTheme(place).street); // cidades em rua: portas e mapa seguem o desenho da rua
  // Versão Glina: os lugares passam a ter o nome dos pontos turísticos da cidade atual (lido durante a renderização)
  if (LEAN) applyLandmarks(place.id);
  const state = useGame();
  const level = levelFromXp(xp);
  const ui = useUI();
  const clockBadge = useClockBadge();
  const netStatus = useNet((s) => s.status);
  const unread = useNet((s) => s.unread);
  const onlineCount = useNet((s) => Object.keys(s.players).length);
  const [near, setNear] = useState<PlaceId | null>(null);
  const [questOpen, setQuestOpen] = useState(false);
  const [partsOpen, setPartsOpen] = useState(false);
  const [scene, setScene] = useState<string | null>(null);
  const dlgSeenRaw = useGame((g) => g.dlgSeen);
  const dlgSeen = dlgSeenRaw ?? NO_DLG;
  const blockedShown = useRef(false);
  const part2 = useGame((g) => !!g.part2Unlocked);
  setEscapeLocked(!part2);
  const [quizOpen, setQuizOpen] = useState(false);
  // Versão Glina: sem o tutorial da cidade (a Lina e o Lume explicam em conversas curtas)
  const tutorialSaved = useGame((s) => s.tutorialDone ?? false);
  const tutorialDone = LEAN || tutorialSaved;
  const [spot, setSpot] = useState<{ kind: 'shop' | 'npc'; id: string; name: string } | null>(null);
  const [spotOpen, setSpotOpen] = useState<{ kind: 'shop' | 'npc'; id: string; name: string } | null>(null);
  const myCompany = useGame((s) => s.company);
  const myOthers = useGame((s) => s.otherCompanies);
  const companies = useMemo(
    () => [myCompany, ...(myOthers ?? [])].filter((c): c is NonNullable<typeof c> => !!c).map((c) => ({ id: c.id, name: c.name, color: c.color, zone: zoneOfLocation(c.location), lotId: c.point?.lotId })),
    // reconstrói a cidade só quando muda a lista (nome, cor, ponto)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [[myCompany, ...(myOthers ?? [])].map((c) => (c ? `${c.id}${c.name}${c.color}${c.location}${c.point?.lotId ?? ''}` : '')).join('|')],
  );
  const lotsRaw = useGame((s) => s.ownedLots);
  const lotsKey = (lotsRaw ?? []).map((l) => l.id).join(',');
  const ownedLots = useMemo(() => (lotsKey ? lotsKey.split(',') : []), [lotsKey]);
  const companiesKey = companies.map((c) => c.id + c.name + c.color + c.zone + (c.lotId ?? '')).join('|') + '#' + lotsKey;
  const input = useRef<WorldInput>({ joy: { x: 0, y: 0 }, walkTo: null });
  const [isTouch] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const [lowQ] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches);

  const journeyDone = state.journey.done;
  const visited = useGame((s) => s.visited);
  const unlocked = useCallback((env: EnvId) => mode === 'compacta' || journeyDone || envUnlocked(env, level, visited), [mode, level, journeyDone, visited]);
  const lockOf = useCallback((env: EnvId) => lockText(env, level, visited), [level, visited]);
  const mission = nextMission(state, unlocked);

  const questActive = mode === 'compacta' && !state.journey.done;
  const qStep = questStep(state.journey.step);
  // destino do farol: passo da missão (jornada curta) ou próxima missão (jornada completa)
  const guideGoal = useUI((u) => u.guideGoal);
  const target = currentTarget(state, unlocked);
  const beacon: PlaceId | 'cidade' | null = guideGoal ? (guideGoal.place as PlaceId) : target ? target.place : null;
  const goMission = () => {
    if (qStep.id === 'pretest' || qStep.id === 'final') setQuizOpen(true);
    else if (qStep.place) {
      input.current.walkTo = qStep.place;
      useUI.getState().toast({ icon: '🧭', title: 'Vamos lá!', body: `Estou te levando até ${PLACE_MAP[qStep.place]?.name}. Siga o farol amarelo.`, kind: 'info' });
    } else setQuestOpen(true);
  };
  // Glina: sem caixinha do Lume — o jogo já traça a rota e leva o personagem até a porta certa
  const leanDest = (): PlaceId | null => { const st = questStep(useGame.getState().journey.step); return (st.id === 'portal' ? 'portal2' : st.id === 'wall' ? null : (st.place as PlaceId | null)) ?? null; };
  const autoRoute = () => { const d = leanDest(); if (d) { input.current.walkTo = d; input.current.enter = false; } };
  const guide = () => {
    if (beacon) {
      input.current.walkTo = beacon;
      useUI.getState().toast({ icon: '🧭', title: 'Siga o farol amarelo!', body: 'Seu personagem está indo até lá.', kind: 'info' });
    }
  };

  // o Lume pediu para andar até um lugar
  const walkReq = useUI((u) => u.walkRequest);
  useEffect(() => {
    if (walkReq?.place) input.current.walkTo = walkReq.place as PlaceId;
  }, [walkReq]);

  const enter = (id: PlaceId) => {
    if (id === 'portal1') { input.current.teleport = 'plaza'; useUI.getState().toast({ icon: '🌀', title: 'De volta à praça', body: 'Você pode revisitar os prédios e o celular quando quiser.', kind: 'info' }); return; }
    if (id === 'portal2' || id.startsWith('escape')) {
      if (!useGame.getState().part2Unlocked) { setPartsOpen(true); return; }
      if (id === 'portal2') { useGame.getState().setJourney({ part2Entered: true }); input.current.teleport = 'street'; if (LEAN && !(useGame.getState().dlgSeen ?? []).includes('wallstreet')) setTimeout(() => setScene('wallstreet'), 900); useUI.getState().toast({ icon: '🌀', title: 'Wall Street Scape · Parte 2', body: LEAN ? 'Três desafios: Monstro do Câmbio, Torre da Grande Crise e Pac-Man dos Impostos.' : 'Quatro desafios: Monstro do Câmbio, Labirinto dos Impostos, Torre da Grande Crise e Pac-Man dos Impostos.', kind: 'success' }); return; }
    }
    const env = PLACE_MAP[id].env;
    if (!unlocked(env)) {
      useUI.getState().toast({ icon: '🔒', title: `${PLACE_MAP[id].name} ainda está fechado`, body: `Para liberar: ${lockText(env, level, visited)}. Uma coisa desbloqueia a outra: conclua aulas e missões para ganhar XP e visite os lugares na ordem das setas azuis.`, kind: 'warn' });
      return;
    }
    ui.enterBuilding(id);
  };

  // ao sair de um prédio, o personagem já vai até o próximo destino da missão (e, no fim, até o portal)
  const wasIn = useRef(!!ui.building);
  useEffect(() => {
    if (LEAN && wasIn.current && !ui.building && !useGame.getState().journey.done) {
      const g = useGame.getState();
      const st = questStep(g.journey.step);
      const dest = st.id === 'portal' ? 'portal2' : st.id === 'wall' ? null : st.place;
      // o personagem não anda sozinho: o farol amarelo e as setas mostram o próximo prédio (em silêncio)
      if (g.mode === 'compacta' && dest && dest !== 'portal2') {
        const nm = PLACE_MAP[dest]?.name;
        if (nm) useUI.getState().toast({ icon: '🧭', title: `Próximo: ${nm}`, body: 'Ande pelas ruas e siga o farol amarelo até a porta.', kind: 'info' });
      }
    }
    wasIn.current = !!ui.building;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.building]);
  // Parte 1 concluída → libera o portal da Parte 2
  const gAll = useGame();
  const p1 = part1Progress(gAll);
  useEffect(() => {
    if (!LEAN && p1.complete && !part2 && !ui.building && !ui.phoneOpen) {
      useGame.getState().unlockPart2();
      useUI.getState().toast({ icon: '🌀', title: 'Parte 1 concluída!', body: 'O portal roxo da praça levou você à Parte 2: Wall Street Scape. Você pode voltar quando quiser.', kind: 'achievement' });
    }
  }, [p1.complete, part2, ui.building, ui.phoneOpen]);

  // conversas da Lina e do Lume: depois do teste, ao chegar na rua bloqueada e ao concluir a missão
  const doneRef = useRef(state.journey.done);
  useEffect(() => {
    if (state.journey.done && !doneRef.current) setScene('complete');
    doneRef.current = state.journey.done;
  }, [state.journey.done]);
  // ao entrar na cidade: Lina e Lume dizem onde estão e citam os pontos turísticos
  const cityKey = 'city-' + place.id;
  const cityLm = LEAN ? CITY_LANDMARKS[place.id] : undefined;
  const routedFor = useRef('');
  // sem caixa de conversa da Lina e do Lume na cidade: a cena é marcada como vista na hora
  // (o portal bloqueado vira um aviso rápido com o botão de ver o que falta)
  useEffect(() => {
    if (!scene) return;
    if (scene === 'blocked') {
      const l = SCENES.blocked?.lines?.[0];
      useUI.getState().toast({ icon: '🔒', title: SCENES.blocked?.title ?? 'Ainda bloqueado', body: l?.text ?? 'Complete as etapas que faltam para abrir este portal.', kind: 'info' });
      setPartsOpen(true);
    } else useGame.getState().markDlg(scene);
    setScene(null);
  }, [scene]);
  const streetIdle = LEAN && questActive && tutorialDone && (!cityLm || dlgSeen.includes(cityKey)) && !scene && !quizOpen && !questOpen && !spotOpen && !ui.phoneOpen && !ui.mapOpen && !ui.building;
  useEffect(() => {
    if (!streetIdle) return;
    if (state.journey.step === 0) { useGame.getState().setJourney({ step: 1, started: true, startedAtMs: Date.now() }); return; } // Glina: o teste inicial fica nos Games
    // o personagem anda livre pelas ruas; o farol amarelo indica o prédio da vez (do 1 ao 6)
    routedFor.current = 'p' + state.journey.step;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streetIdle, state.journey.step]);
  useEffect(() => {
    if (!cityLm || dlgSeen.includes(cityKey) || !tutorialDone || quizOpen || ui.building || ui.phoneOpen || scene) return;
    const names = cityLm.map((l) => l.name);
    const list = names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1];
    SCENES[cityKey] = {
      title: place.name,
      done: 'Vamos explorar!',
      lines: [
        { who: 'lume', text: `Bem-vindo a ${place.name}!` },
        { who: 'lina', text: `Vamos visitar os pontos turísticos e aprender sobre investimentos!` },
        { who: 'lume', text: `Cada prédio é um ponto turístico famoso e ensina um tema: ${list}. Depois, a bolsa de valores da cidade.` },
        { who: 'lina', text: `Que legal! Vamos começar pela moeda com cifrão!` },
      ],
    };
    useGame.getState().markDlg(cityKey); // sem a caixa de conversa de boas-vindas: só marca como vista
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityLm, cityKey, tutorialDone, quizOpen, ui.building, ui.phoneOpen, scene, dlgSeenRaw]);
  useEffect(() => {
    if (questActive && state.journey.step === 1 && !dlgSeen.includes('aftertest') && (!cityLm || dlgSeen.includes(cityKey)) && tutorialDone && !quizOpen && !ui.building && !ui.phoneOpen && !scene) setScene('aftertest');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questActive, state.journey.step, tutorialDone, quizOpen, ui.building, ui.phoneOpen, dlgSeenRaw]);
  // Em todas as cidades: na porta de cada edifício, a Lina e o Lume conversam com o avatar (uma vez por prédio)
  const [arrival, setArrival] = useState<string | null>(null);
  useEffect(() => {
    if (!near || arrival || ui.building) return;
    const talk = ARRIVALS[place.id]?.[near];
    if (!talk || ARRIVED.has(place.id + near)) return;
    ARRIVED.add(place.id + near);
    setArrival(near);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, place.id]);
  useEffect(() => {
    if (near === 'portal2' && !part2) { if (!blockedShown.current && !scene) { blockedShown.current = true; setScene('blocked'); } }
    else if (near !== 'portal2') blockedShown.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, part2]);
  // passos da jornada que se concluem sozinhos (bolsa, biblioteca, portal, Wall Street)
  useEffect(() => {
    if (!questActive) return;
    const st = questStep(state.journey.step);
    if (st.auto && st.auto(useGame.getState())) {
      const n = state.journey.step + 1;
      useGame.getState().setJourney({ step: n });
      if (n < QUEST.length) {
        const ns = QUEST[n];
        useUI.getState().toast({ icon: '⭐', title: `Passo concluído! Próximo: ${ns.title}`, body: ns.instruction, kind: 'success' });
        useUI.getState().setHint(ns.lume);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questActive, state.journey.step, state.visited, state.escape, state.journey.part2Entered, dlgSeenRaw]);

  // jornada curta: abre o teste inicial assim que a pessoa chega na cidade
  useEffect(() => {
    if (!state.preTest && !questActive) setQuizOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // na rua, o Lume mostra a próxima missão (dentro dos prédios e telas ele explica o que fazer)
  useEffect(() => {
    if (ui.building || ui.phoneOpen) return;
    // setas azuis: lugares liberados que ainda não foram visitados (na ordem da trilha)
    const order: EnvId[] = ['cidade', 'banco', 'financeiro', 'empresarial', 'digital', 'cambio', 'global', 'conectada', 'biblioteca'];
    const nextOpen = order.find((e) => unlocked(e) && !visited.includes(e));
    const nextLocked = order.find((e) => !unlocked(e));
    const arrows = nextOpen
      ? ` 🔵 Siga a seta azul: ${visited.length ? 'agora você pode ir a' : 'comece pela'} ${ENV_MAP[nextOpen].name}.`
      : '';
    const lock = nextLocked ? ` 🔒 Próximo a liberar: ${ENV_MAP[nextLocked].name} (${lockOf(nextLocked)}).` : '';
    if (questActive) useUI.getState().setHint(`🎯 Próximo passo: ${qStep.title}. ${qStep.lume}`);
    else if (mission) useUI.getState().setHint(`🎯 Próxima missão: ${mission.title}. ${mission.hint}${arrows}${lock}`);
    else if (arrows || lock) useUI.getState().setHint(`Você pode explorar livremente!${arrows}${lock}`);
    // atividades do país onde você está (as nacionais ficam em casa; as internacionais, no exterior)
    const here = activitiesHere(useGame.getState()).filter((a) => useGame.getState().countryDone?.[a.id] === undefined);
    if (here.length && !questActive && !mission) {
      const gs = useGame.getState();
      const ex = currentNation(gs).name !== homeNationOf(gs).name;
      useUI.getState().setHint(`🛂 ${ex ? 'Você está no exterior' : 'Você está em casa'}: tem ${here.length} atividade(s) do Passaporte em ${place.name}. Abra o celular e toque em Passaporte!`);
    }
    else {
      const gs2 = useGame.getState();
      let radarTip = '';
      if (!LEAN && gs2.day > 1 && gs2.settings.radarOn === true) {
        const world = radarCities(gs2.market)[0];
        const loc = radarLocal(gs2.market, 1)[0];
        if (gs2.track === 'internacional') {
          if (world) radarTip = ` 📡 Radar: hoje a melhor oportunidade está em ${world.city.name} (${ASSET_MAP[world.best.id].name}). Pergunte "radar de bolsa" para ver o ranking.`;
        } else {
          if (loc) radarTip = ` 📡 Radar: no seu mercado, hoje o melhor sinal é ${ASSET_MAP[loc.id].name}.${world ? ` E no mundo, a melhor oportunidade está em ${world.city.name}.` : ''}`;
        }
      }
      useUI.getState().setHint(`Bem-vindo a ${place.name}! Explore a cidade: entre nos prédios, converse com os moradores ou me diga o que quer fazer.${radarTip}`);
    }
    useUI.getState().setHintChips([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.building, ui.phoneOpen, questActive && qStep.id, mission?.id, visited.length, level, country, cityId]);

  // atalho de teclado: E/Enter para entrar, C para celular, M para mapa
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const u = useUI.getState();
      if (u.building || u.phoneOpen || u.lumeOpen || u.mapOpen || u.settingsOpen || u.exitOpen || questOpen) return;
      if (spotOpen) {
        if (e.key === 'Escape') setSpotOpen(null);
        return;
      }
      if ((e.key === 'e' || e.key === 'Enter' || e.key === ' ') && near) {
        e.preventDefault();
        enter(near);
      } else if ((e.key === 'e' || e.key === 'Enter' || e.key === ' ') && spot) {
        e.preventDefault();
        if (spot.kind === 'shop' && !spot.id.startsWith('lot:')) u.enterStore(spot.id);
        else setSpotOpen(spot);
      }
      if (e.key === 'Escape' && !document.querySelector('[role=dialog]')) u.setExit(true);
      if (e.key === 'c' || e.key === 'C') u.openPhone();
      if (e.key === 'v') u.toggleFirstPerson();
      if (e.key === 'm') u.setMap(true);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const paused = !!scene || !!ui.building || ui.phoneOpen || ui.mapOpen || ui.lumeOpen || ui.settingsOpen || questOpen || !!spotOpen;
  const showComplete = state.mode === 'compacta' && state.journey.done && !state.journey.endSeen;

  if (ui.building)
    return (
      <>
        <ErrorBoundary resetKey={ui.building}>
          {ui.building.startsWith('escape') ? <Suspense fallback={null}><EscapeRoom place={ui.building} /></Suspense> : <InteriorScreen place={ui.building} />}
        </ErrorBoundary>
        {ui.phoneOpen && <Phone />}
        {showComplete && <QuestComplete />}
      </>
    );

  return (
    <div className="screen">
      <Suspense
        fallback={
          <div className="screen center title-bg" style={{ flexDirection: 'column', gap: 12 }}>
            <div className="loader" />
            <div className="bold">Construindo a cidade…</div>
          </div>
        }
      >
        <World3D avatar={profile.avatar} name={profile.name} level={level} unlocked={unlocked} lockOf={lockOf} visited={visited} input={input} onNear={setNear} onEnterPlace={(id) => { if (unlocked(PLACE_MAP[id].env)) enter(id); }} paused={paused} lowQuality={lowQ} beacon={beacon} theme={cityTheme(place)} key={country + (cityId ?? '') + (lang) + (part2 ? 'P2' : 'P1') + companiesKey + ui.glEpoch} companies={companies} ownedLots={ownedLots} onNearSpot={setSpot} talkingTo={spotOpen?.kind === 'npc' ? spotOpen.id : null} firstPerson={ui.firstPerson} />
      </Suspense>

      <Ticker />

      {/* HUD superior */}
      <div className="hud-top" role="banner" aria-label="Painel do jogador">
        <h1 className="sr-only">Cidade de {place.name}</h1>
        <button className="hud-player" onClick={() => ui.openPhone('jornada')} style={{ border: '2px solid #5b84ee', color: '#fff' }} aria-label="Minha jornada">
          <div className="hud-portrait">
            <Portrait a={profile.avatar} size={46} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div className="hud-level">Nível {level}</div>
            <div className="xpbar">
              <div style={{ width: `${xpInLevel(xp)}%` }} />
            </div>
            <div className="tiny hud-name" style={{ opacity: 0.85 }}>{xpInLevel(xp)}/100 XP · {profile.name}</div>
          </div>
        </button>
        <div className="spacer" />
        {!LEAN && <button className="hud-day city-pill" onClick={() => setPartsOpen(true)} title="Progresso da Parte 1">{part2 ? '🌀 Parte 2 liberada' : `🧭 Parte 1 · ${p1.done}/${p1.total}`}</button>}
        <button className="hud-day city-pill" onClick={() => ui.go('worldmap')} title="Trocar de país">📍 {place.name}</button>
        <div className="hud-day" title="Calendário do jogo: cada dia dura cerca de 1 segundo na cidade (3× mais lento dentro dos prédios e no celular, e parado durante os testes); as cotações mudam todo dia e chegam cerca de 3 notícias por mês">
          📅 {monthLabel(day)} <span className="lbl tiny" style={{ opacity: 0.75 }}>· dia {dayOfMonth(day)}</span>
          {clockBadge && <span className="lbl tiny" style={{ opacity: 0.85 }}> · {clockBadge}</span>}
        </div>
        {LEAN && <EarnBar />}
        <div className="hud-money">
          <span className="coin">$</span>
          <button className="hud-money-val" onClick={() => ui.openPhone('carteira')} aria-label="Minha carteira">{money(cash, false).replace(/^\S+ /, '')}</button>
          <button className="plus" onClick={() => ui.openPhone('banco')} aria-label="Banco">+</button>
        </div>
        <IncomePill />
        <PhoneButton />
        {!LEAN && (<button className="icon-btn" onClick={() => useGame.getState().setTutorialDone(false)} aria-label="Rever o tutorial" title="Rever o tutorial">
          🎓
        </button>)}
        <SettingsButton />
        {LEAN && questActive && leanDest() && <button className="icon-btn" onClick={autoRoute} aria-label="Traçar rota até o próximo lugar" title="Traçar rota até o próximo lugar">🧭</button>}
        <ViewButtons />
        <ExitButton onExit={() => ui.setExit(true)} title="Sair para a tela inicial" />
      </div>

      {/* guia escolhido conversando com o Lume */}
      {!LEAN && guideGoal && !quizOpen && (
        <div className="mission-card" role="status" style={{ borderColor: '#22c55e' }}>
          <div className="bulb">🧭</div>
          <div className="grow">
            <h4>Guia do Lume:</h4>
            <div className="bold">Indo para {PLACE_MAP[guideGoal.place]?.name ?? guideGoal.label}</div>
            <div className="small" style={{ opacity: 0.85 }}>Você pediu ao Lume. Siga o farol amarelo e entre quando chegar.</div>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn xs yellow mt" onClick={guide}>🧭 Me leve até lá</button>
              <button className="btn xs ghost mt" onClick={() => ui.setGuideGoal(null)}>Voltar para a missão</button>
            </div>
          </div>
        </div>
      )}
      {/* próximo passo, sempre visível */}
      {LEAN ? null : guideGoal ? null : questActive ? (
        tutorialDone && (!cityLm || dlgSeen.includes(cityKey)) && !scene && !quizOpen && !questOpen && !spotOpen && !ui.phoneOpen && !ui.mapOpen && <MissionLume resetKey="rua" onGo={goMission} />
      ) : (
        mission && (
          <div className="mission-card" role="status">
            <div className="bulb">💡</div>
            <div className="grow">
              <h4>Próximo passo:</h4>
              <div className="bold">{mission.title}</div>
              <div className="small" style={{ opacity: 0.85 }}>{mission.hint}</div>
              <button className="btn xs yellow mt" onClick={guide}>
                🧭 Me leve até lá
              </button>
              {!state.preTest && !quizOpen && (
                <button className="btn xs green mt" style={{ marginLeft: 6 }} onClick={() => setQuizOpen(true)}>
                  ⚡ Desafio do Lume
                </button>
              )}
            </div>
          </div>
        )
      )}

      {/* entrar no prédio */}
      {near && (
        <div className="enter-card" style={{ ['--c' as string]: PLACE_MAP[near].color }}>
          <div className="enter-art" style={placeArt(near) ? { backgroundImage: `url(${placeArt(near)!.card})` } : undefined}>
            {!placeArt(near) && <span>{PLACE_MAP[near].icon}</span>}
          </div>
          <div className="enter-info">
            <div className="enter-title">{PLACE_MAP[near].name}</div>
            <div className="tiny">
              {questActive && qStep.place === near ? `⭐ Missão: ${qStep.title}` : near === 'portal2' && part2 ? 'Parte 2 liberada! Entre no portal para o Wall Street Scape.' : unlocked(PLACE_MAP[near].env) ? PLACE_MAP[near].subtitle : `🔒 Para liberar: ${lockOf(PLACE_MAP[near].env)}`}
            </div>
          </div>
          <button className="btn yellow" onClick={() => enter(near)} disabled={!unlocked(PLACE_MAP[near].env)}>
            <kbd>Espaço</kbd> Entrar
          </button>
        </div>
      )}

      {!near && spot && spot.kind !== 'npc' && !spotOpen && (
        <div className="enter-card" style={{ ['--c' as string]: '#f59e0b' }}>
          <div className="enter-art">
            <span>{spot.id.startsWith('my:') ? '⭐' : (STOREFRONT_MAP[spot.id]?.icon ?? '🏢')}</span>
          </div>
          <div className="enter-info">
            <div className="enter-title">{spot.name}</div>
            <div className="tiny">{spot.id.startsWith('my:') ? 'Sua empresa!' : `${STOREFRONT_MAP[spot.id]?.sector ?? 'Empresa'} · veja quem são os donos e acionistas`}</div>
          </div>
          {spot.kind === 'shop' && !spot.id.startsWith('lot:') && (
            <button className="btn light sm" onClick={() => setSpotOpen(spot)}>
              ℹ️ Detalhes
            </button>
          )}
          <button className="btn yellow" onClick={() => (spot.kind === 'shop' && !spot.id.startsWith('lot:') ? ui.enterStore(spot.id) : setSpotOpen(spot))}>
            <kbd>Espaço</kbd> {spot.id.startsWith('lot:') ? '🏗️ Ver terreno' : '🚪 Entrar'}
          </button>
        </div>
      )}
      {spotOpen && (
        <Modal title={<span>{spotOpen.kind === 'npc' ? '💬' : '🏢'} {spotOpen.name}</span>} onClose={() => setSpotOpen(null)}>
          {spotOpen.kind === 'npc' ? (
            <CitizenCard id={spotOpen.id} />
          ) : spotOpen.id.startsWith('lot:') ? (
            <LotCard id={spotOpen.id.slice(4)} onClose={() => setSpotOpen(null)} />
          ) : spotOpen.id.startsWith('my:') ? (
            <MyCompanyCard companyId={spotOpen.id.slice(3)} onClose={() => setSpotOpen(null)} />
          ) : (
            <CompanyCard id={spotOpen.id} onClose={() => setSpotOpen(null)} />
          )}
        </Modal>
      )}

      {isTouch && !paused && !quizOpen && <Joystick input={input} />}

      {!LEAN && !ui.building && (
        <div className="explore-tip">
          <div className="grow">
            Explore a cidade,
            <br />
            aprenda e evolua!
            <div className="tiny muted">WASD/setas · Espaço entra · C celular · M mapa</div>
          </div>
          <span className="tip-chart">📊</span>
        </div>
      )}

      {/* botões inferiores */}
      <nav className="hud-bottom" aria-label="Atalhos do jogo">
        {/* Carteira, IW Invest e Metas ficam dentro do celular: canto mais limpo */}
        <button className="hud-btn" onClick={() => ui.setMap(true)}>
          <span className="ico">🗺️</span>Mapa
        </button>
        <button className="hud-btn" onClick={() => ui.openPhone()}>
          <span className="ico">📱</span>Celular
        </button>
        {netStatus === 'online' && (
          <button className="hud-btn" onClick={() => ui.setChat(!ui.chatOpen)} style={{ borderColor: '#c4b5fd' }}>
            <span className="ico">💬</span>Chat ({onlineCount + 1})
            {unread > 0 && !ui.chatOpen && <span className="badge">{unread}</span>}
          </button>
        )}
      </nav>

      {ui.chatOpen && netStatus === 'online' && (
        <div className="mp-chat">
          <div className="row" style={{ padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
            <b className="grow">💬 Sala {useNet.getState().room}</b>
            <button className="btn xs ghost" onClick={() => ui.setChat(false)} aria-label="Fechar chat">
              ✕
            </button>
          </div>
          <div className="grow" style={{ minHeight: 0 }}>
            <ChatBox compact />
          </div>
        </div>
      )}

      {ui.mapOpen && (
        <MapModal
          onClose={() => ui.setMap(false)}
          unlocked={unlocked}
          onGo={(id) => {
            input.current.walkTo = id;
            ui.setMap(false);
          }}
        />
      )}


      {!tutorialDone && !ui.phoneOpen && (
        <CityTutorial onClose={() => useGame.getState().setTutorialDone(true)} />
      )}
      {tutorialDone && quizOpen && !questActive && !state.preTest && (
        <LumeQuiz
          kind="pre"
          onLater={() => setQuizOpen(false)}
          onDone={(r) => {
            setQuizOpen(false);
            useGame.getState().savePreTest(r);
          }}
        />
      )}
      {tutorialDone && quizOpen && questActive && (qStep.id === 'pretest' || qStep.id === 'final') && (
        <LumeQuiz
          key={qStep.id}
          kind={qStep.id === 'pretest' ? 'pre' : 'post'}
          onLater={() => setQuizOpen(false)}
          onDone={(r) => {
            setQuizOpen(false);
            const g = useGame.getState();
            if (qStep.id === 'pretest') {
              g.savePreTest(r);
              g.setJourney({ step: 1, started: true, startedAtMs: Date.now() });
              const ns = QUEST[1];
              useUI.getState().toast({ icon: '⭐', title: `Próximo: ${ns.title}`, body: ns.instruction, kind: 'success' });
              useUI.getState().setHint(ns.lume);
              // já leva até o primeiro lugar da missão
              if (ns.place) input.current.walkTo = ns.place;
            } else {
              g.savePostTest(r);
              g.setJourney({ done: true, step: QUEST.length, endedAtMs: Date.now() });
              g.award('investidor-global');
            }
          }}
        />
      )}
      {!LEAN && questActive && !ui.building && !ui.phoneOpen && <LinaDock step={state.journey.step} />}
      {arrival && ARRIVALS[place.id]?.[arrival] && !ui.building && <ArrivalTalk key={arrival} lines={ARRIVALS[place.id][arrival]} onDone={() => setArrival(null)} />}
      <CityGreeting cityName={place.name} active={tutorialDone && !ui.building && !ui.phoneOpen && !quizOpen} />
      {partsOpen && <PartsModal onClose={() => setPartsOpen(false)} />}
      {questOpen && (
        <Modal title={<span>⭐ {qStep.title}</span>} onClose={() => setQuestOpen(false)} wide>
          <QuestPanel onClose={() => setQuestOpen(false)} />
        </Modal>
      )}
      {showComplete && <QuestComplete />}
      {ui.phoneOpen && <Phone />}
      <LumeWidget />
    </div>
  );
}

/** Faixa de cotações ao vivo (a Bolsa é uma das mecânicas centrais). */
function Ticker() {
  const market = useGame((s) => s.market);
  const items = ASSETS.filter((a) => a.kind !== 'bdr').slice(0, 40).map((a) => {
    const p = market.prices[a.id];
    const ch = p / market.open[a.id] - 1;
    return { id: a.id, t: a.ticker, p: a.kind === 'indice' ? p.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : p.toFixed(2), ch };
  });
  const row = items.map((i) => (
    <span key={i.id} className="tick" onClick={() => useUI.getState().openPhone('bolsa', { asset: i.id })}>
      <b>{i.t}</b> {i.p} <span className={i.ch >= 0 ? 'up' : 'down'}>{i.ch >= 0 ? '▲' : '▼'}{Math.abs(i.ch * 100).toFixed(2)}%</span>
    </span>
  ));
  return (
    <div className="ticker" aria-label="Cotações do dia">
      <div className="ticker-track">
        {row}
        {row.map((r) => ({ ...r, key: `${r.key}-2` }))}
      </div>
    </div>
  );
}

/** renda do mês sempre à vista: quanto entra e em quantos dias */
function IncomePill() {
  const day = useGame((s) => s.day);
  const inv = useGame((s) => s.investor);
  const country = useGame((s) => s.country);
  const lng = useGame((s) => s.settings.lang) ?? 'pt';
  const T = (pt: string, en: string, es: string) => (lng === 'en' ? en : lng === 'es' ? es : pt);
  const inc = monthlyIncome(useGame.getState());
  void country;
  const left = 30 - (day % 30);
  const v = money(inc.local * localRate(), false);
  return (
    <button className="hud-day income-pill" onClick={() => useUI.getState().openPhone('carteira')}
      title={T(`${inc.label}: entra ${v} na sua carteira todo mês${inv ? ` · perfil ${inv.profile}` : ''}. Faltam ${left} dias.`, `Monthly income: ${v} goes into your wallet every month. ${left} days to go.`, `Ingreso mensual: entra ${v} en tu cartera cada mes. Faltan ${left} días.`)}>
      {`💰 +${v}`}<span className="lbl tiny" style={{ opacity: 0.8 }}>{`${T('/mês', '/month', '/mes')} · ${left}d`}</span>
    </button>
  );
}
