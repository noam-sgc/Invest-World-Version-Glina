import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Portrait } from '../components/Characters';
import { Modal } from '../components/Common';
import LumeWidget from '../components/LumeWidget';
import { ENV_ART, ENV_MAP } from '../data/lessons';
import { ASSETS } from '../data/assets';
import { nextMission } from '../data/missions';
import { ENTRY_TIPS } from '../lume/brain';
import { useNet } from '../net/multiplayer';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import type { EnvId } from '../types';
import { levelFromXp, money, xpInLevel } from '../utils';
import { doorPosition, RING_ORDER } from '../world/layout';
import type { WorldInput } from '../world/World3D';
import BuildingScreen from './BuildingScreen';
import Phone from '../phone/Phone';
import { ChatBox } from './FriendsScreen';

const World3D = lazy(() => import('../world/World3D'));

function Joystick({ input }: { input: React.MutableRefObject<WorldInput> }) {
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
  return (
    <Modal title="🗺️ Mapa da cidade" onClose={onClose} wide>
      <svg viewBox="0 0 200 200" className="map-svg" role="img" aria-label="Mapa">
        <circle cx={C} cy={C} r={95} fill="#86efac" />
        <circle cx={C} cy={C} r={18 * S * 0.62} fill="none" stroke="#64748b" strokeWidth={4 * S * 0.62} />
        <circle cx={C} cy={C} r={10 * S * 0.62} fill="#e7d7b8" />
        <circle cx={C} cy={C} r={3 * S * 0.62} fill="#38bdf8" />
        {RING_ORDER.map((id) => {
          const [x, z] = doorPosition(id);
          const env = ENV_MAP[id];
          const px = C + x * S * 0.62 * 1.15;
          const pz = C + z * S * 0.62 * 1.15;
          const ok = unlocked(id);
          return (
            <g key={id} style={{ cursor: ok ? 'pointer' : 'not-allowed' }} onClick={() => ok && onGo(id)}>
              <circle cx={px} cy={pz} r={11} fill={ok ? env.color : '#94a3b8'} stroke="#fff" strokeWidth={2} />
              <text x={px} y={pz + 4} textAnchor="middle" fontSize={11}>{ok ? env.icon : '🔒'}</text>
              <text x={px} y={pz + 21} textAnchor="middle" fontSize={6.5} fontWeight={800} fill="#0f172a">{env.name}</text>
            </g>
          );
        })}
        {Object.values(players).map((p) => (
          <circle key={p.id} cx={C + p.x * S * 0.62 * 1.15} cy={C + p.z * S * 0.62 * 1.15} r={3} fill="#a855f7" stroke="#fff" />
        ))}
      </svg>
      <p className="small muted mt">Toque em um prédio para caminhar até ele. 🔒 = liberado em níveis mais altos (na jornada curta, tudo fica liberado).</p>
      <div className="env-cards">
        {RING_ORDER.map((id) => {
          const env = ENV_MAP[id];
          const ok = unlocked(id);
          return (
            <div key={id} className="env-card" style={{ ['--c' as string]: env.color }}>
              <div className="env-card-title">{env.name}</div>
              <div className="env-card-sub">{env.subtitle}</div>
              <div className="env-card-art" style={ENV_ART[id] ? { backgroundImage: `url(${ENV_ART[id]!.card})` } : undefined}>{!ENV_ART[id] && env.icon}</div>
              <button className="btn yellow sm" disabled={!ok} onClick={() => onGo(id)}>
                {ok ? 'Ir' : `🔒 Nv ${env.unlockLevel}`}
              </button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export default function WorldScreen() {
  const profile = useGame((s) => s.profile);
  const xp = useGame((s) => s.xp);
  const cash = useGame((s) => s.cash);
  const day = useGame((s) => s.day);
  const mode = useGame((s) => s.mode);
  const state = useGame();
  const level = levelFromXp(xp);
  const ui = useUI();
  const netStatus = useNet((s) => s.status);
  const unread = useNet((s) => s.unread);
  const onlineCount = useNet((s) => Object.keys(s.players).length);
  const [near, setNear] = useState<EnvId | null>(null);
  const input = useRef<WorldInput>({ joy: { x: 0, y: 0 }, walkTo: null });
  const [isTouch] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const [lowQ] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches);

  const unlocked = useCallback((env: EnvId) => mode === 'compacta' || level >= ENV_MAP[env].unlockLevel, [mode, level]);
  const mission = nextMission(state, unlocked);

  const enter = (id: EnvId) => {
    if (!unlocked(id)) {
      useUI.getState().toast({ icon: '🔒', title: `${ENV_MAP[id].name} libera no nível ${ENV_MAP[id].unlockLevel}`, body: 'Conclua aulas e missões para ganhar XP.', kind: 'warn' });
      return;
    }
    useGame.getState().markVisit(id);
    ui.enterBuilding(id);
    if (ENTRY_TIPS[id]) useUI.getState().setHint(ENTRY_TIPS[id]);
  };

  useEffect(() => {
    if (!state.visited.length && !ui.lumeHint) useUI.getState().setHint('Bem-vindo à cidade! Use o joystick, as setas ou toque no chão para andar. Toque em mim se precisar de ajuda!');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // atalho de teclado: E/Enter para entrar, C para celular, M para mapa
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const u = useUI.getState();
      if (u.building || u.phoneOpen || u.lumeOpen) return;
      if ((e.key === 'e' || e.key === 'Enter') && near) enter(near);
      if (e.key === 'c') u.openPhone();
      if (e.key === 'm') u.setMap(true);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const paused = !!ui.building || ui.phoneOpen || ui.mapOpen || ui.lumeOpen || ui.settingsOpen;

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
        <World3D avatar={profile.avatar} name={profile.name} level={level} unlocked={unlocked} input={input} onNear={setNear} paused={paused} lowQuality={lowQ} />
      </Suspense>

      <Ticker />

      {/* HUD superior */}
      <div className="hud-top">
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
        <div className="hud-day" title="Dia do jogo: as cotações mudam e chega uma notícia nova a cada dia">📅 <span className="lbl">Dia </span>{day}</div>
        <div className="hud-money">
          <span className="coin">$</span>
          <button className="hud-money-val" onClick={() => ui.openPhone('carteira')} aria-label="Minha carteira">{money(cash, false).replace('IW$ ', '')}</button>
          <button className="plus" onClick={() => ui.openPhone('banco')} aria-label="Banco">+</button>
        </div>
        <button className="icon-btn" onClick={() => ui.openPhone()} aria-label="Abrir celular" title="Celular (C)">
          📱
        </button>
        <button className="icon-btn" onClick={() => ui.setSettings(true)} aria-label="Configurações">
          ⚙️
        </button>
      </div>

      {/* missão atual */}
      {mission && !ui.building && (
        <div className="mission-card" role="status">
          <div className="bulb">💡</div>
          <div>
            <h4>Sua missão:</h4>
            <div className="bold">{mission.title}</div>
            <div className="small" style={{ opacity: 0.85 }}>{mission.hint}</div>
          </div>
        </div>
      )}

      {/* entrar no prédio */}
      {near && !ui.building && (
        <div className="enter-card" style={{ ['--c' as string]: ENV_MAP[near].color }}>
          <div className="enter-art" style={ENV_ART[near] ? { backgroundImage: `url(${ENV_ART[near]!.card})` } : undefined}>
            {!ENV_ART[near] && <span>{ENV_MAP[near].icon}</span>}
          </div>
          <div className="enter-info">
            <div className="enter-title">{ENV_MAP[near].name}</div>
            <div className="tiny">{unlocked(near) ? ENV_MAP[near].subtitle : `🔒 Libera no nível ${ENV_MAP[near].unlockLevel}`}</div>
          </div>
          <button className="btn yellow" onClick={() => enter(near)} disabled={!unlocked(near)}>
            Entrar
          </button>
        </div>
      )}

      {isTouch && !paused && <Joystick input={input} />}

      {!ui.building && (
        <div className="explore-tip">
          <div className="grow">
            Explore a cidade,
            <br />
            aprenda e evolua!
            <div className="tiny muted">WASD/setas · E entra · C celular · M mapa</div>
          </div>
          <span className="tip-chart">📊</span>
        </div>
      )}

      {/* botões inferiores */}
      <div className="hud-bottom">
        <button className="hud-btn" onClick={() => ui.openPhone('carteira')}>
          <span className="ico">👛</span>Minha Carteira
        </button>
        <button className="hud-btn" onClick={() => ui.openPhone('bolsa')} style={{ borderColor: '#c4b5fd' }}>
          <span className="ico">📈</span>Bolsa
        </button>
        <button className="hud-btn" onClick={() => ui.openPhone('metas')}>
          <span className="ico">🎯</span>Metas
        </button>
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
      </div>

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

      {ui.settingsOpen && <SettingsModal />}

      {ui.building && <BuildingScreen env={ui.building} />}
      {ui.phoneOpen && <Phone />}
      <LumeWidget />
    </div>
  );
}

/** Faixa de cotações ao vivo (a Bolsa é uma das mecânicas centrais). */
function Ticker() {
  const market = useGame((s) => s.market);
  const items = ASSETS.filter((a) => a.kind !== 'bdr').map((a) => {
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

function SettingsModal() {
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const go = useUI((s) => s.go);
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <Modal title="⚙️ Configurações" onClose={() => useUI.getState().setSettings(false)}>
      <div className="col">
        <label className="row">
          <input type="checkbox" checked={settings.narration} onChange={(e) => setSettings({ narration: e.target.checked })} /> Narração por voz nas mini-aulas
        </label>
        <label className="field">
          Duração de um dia de jogo: {settings.dayLength}s
          <input type="range" min={8} max={60} step={2} value={settings.dayLength} onChange={(e) => setSettings({ dayLength: +e.target.value })} />
        </label>
        <div className="notice dark small">A cada dia as cotações mudam e chega uma notícia nova. O jogo salva automaticamente no seu navegador.</div>
        <div className="row wrap">
          <button className="btn" onClick={() => go('title')}>
            🏠 Tela inicial
          </button>
          <button className="btn" onClick={() => go('avatar')}>
            👕 Avatar
          </button>
          <button className="btn" onClick={() => go('friends')}>
            👥 Amigos
          </button>
          <button className="btn" onClick={() => go('report')}>
            📊 Relatório
          </button>
        </div>
        {!confirmReset ? (
          <button className="btn red sm" onClick={() => setConfirmReset(true)}>
            Apagar progresso
          </button>
        ) : (
          <div className="notice err">
            Tem certeza? Isso apaga todo o progresso salvo.{' '}
            <button
              className="btn xs red"
              onClick={() => {
                useGame.getState().hardReset();
                useUI.getState().setSettings(false);
                go('title');
              }}
            >
              Sim, apagar
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

