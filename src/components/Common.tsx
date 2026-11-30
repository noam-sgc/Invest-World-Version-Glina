import { create } from 'zustand';
import { fromLocal, toLocal } from '../utils';
import { ENVS, ENV_MAP } from '../data/lessons';
import { LEVEL_SPACES, UNLOCKS } from '../data/progression';
import { useEffect, useState, type ReactNode } from 'react';
import { useUI } from '../store/ui';
import { ACH_MAP } from '../data/missions';
import { useGame } from '../store/game';
import { translate } from '../i18n';

export function Modal({ children, onClose, wide = false, title, light = false }: { children: ReactNode; onClose?: () => void; wide?: boolean; title?: ReactNode; light?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className={`modal ${wide ? 'wide' : ''} ${light ? 'card-light' : 'panel'}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        {(title || onClose) && (
          <div className="row mb">
            <h3 className="grow" style={{ fontSize: 20 }}>{title}</h3>
            {onClose && (
              <button className="btn sm ghost" onClick={onClose} aria-label="Fechar" style={light ? { color: '#1e3a8a', borderColor: '#c7d2fe' } : undefined}>
                ✕
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Toasts() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`} onClick={() => dismiss(t.id)}>
          <div className="ti">{t.icon}</div>
          <div className="grow">
            <div className="bold">{t.title}</div>
            {t.body && <div className="small" style={{ color: '#475569' }}>{t.body}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AchievementPopup() {
  const id = useUI((s) => s.achievementPopup);
  const close = () => useUI.getState().showAchievement(null);
  if (!id) return null;
  const a = ACH_MAP[id];
  if (!a) return null;
  return (
    <div className="overlay" onClick={close} style={{ zIndex: 70 }}>
      <div className="panel modal achievement-pop" onClick={(e) => e.stopPropagation()} style={{ width: 'min(380px, 100%)', padding: 24 }}>
        <h2 style={{ fontSize: 26, color: '#fff', textShadow: '0 2px 0 #92400e' }}>Conquista Desbloqueada!</h2>
        <div className="trophy">{a.icon}</div>
        <div className="panel" style={{ padding: 12, marginTop: 6 }}>
          <h3 style={{ fontSize: 24 }}>{a.title}</h3>
          <p className="muted" style={{ marginTop: 4 }}>{a.desc}</p>
          <div className="chip" style={{ background: '#16a34a' }}>+50 XP</div>
        </div>
        <button className="btn green big block mt" onClick={close}>
          Continuar
        </button>
      </div>
    </div>
  );
}

export function LevelUpPopup() {
  const lvl = useUI((s) => s.levelUp);
  if (!lvl) return null;
  return (
    <div className="overlay" onClick={() => useUI.getState().showLevelUp(null)} style={{ zIndex: 69 }}>
      <div className="panel modal" style={{ width: 'min(360px, 100%)', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ fontSize: 70 }} className="bob">⭐</div>
        <h2 style={{ fontSize: 30, color: 'var(--yellow)' }}>Nível {lvl}!</h2>
        {(() => {
          const envs = ENVS.filter((e) => UNLOCKS[e.id]?.level === lvl);
          const spaces = LEVEL_SPACES.filter((x) => x.level === lvl && !envs.some((e) => e.name === x.name));
          const next = [...ENVS.filter((e) => (UNLOCKS[e.id]?.level ?? 0) > lvl).map((e) => ({ level: UNLOCKS[e.id].level, name: e.name })), ...LEVEL_SPACES.filter((x) => x.level > lvl)].sort((a, b) => a.level - b.level)[0];
          return (
            <div className="col" style={{ gap: 6, textAlign: 'left' }}>
              {envs.length + spaces.length > 0 ? (
                <div className="notice ok small">
                  🔓 <b>Liberado agora:</b> {[...envs.map((e) => `${e.icon} ${e.name}${UNLOCKS[e.id].after ? ` (depois de visitar ${ENV_MAP[UNLOCKS[e.id].after!].name})` : ''}`), ...spaces.map((x) => `${x.icon} ${x.name} — ${x.desc}`)].join(' · ')}
                </div>
              ) : (
                <p className="muted small">Você subiu de nível! Continue: cada lugar que você visita libera o próximo.</p>
              )}
              {next && <div className="small muted">🔒 Próximo: <b>{next.name}</b> no nível {next.level}.</div>}
            </div>
          );
        })()}
        <button className="btn yellow block" onClick={() => useUI.getState().showLevelUp(null)}>
          Oba!
        </button>
      </div>
    </div>
  );
}

export function NumberInput({ value: raw, onChange: rawChange, min = 0, step = 1, className = 'input', placeholder, money: isMoney = false }: { value: number; onChange: (v: number) => void; min?: number; step?: number; className?: string; placeholder?: string; /** valor em dinheiro: mostra e recebe na moeda local da cidade */ money?: boolean }) {
  // dinheiro: o jogo guarda em SR$, mas a pessoa vê e digita na moeda local
  const value = isMoney ? Math.round(toLocal(raw) * 100) / 100 : raw;
  const onChange = (v: number) => rawChange(isMoney ? fromLocal(v) : v);
  const [txt, setTxt] = useState(String(value));
  useEffect(() => {
    if (Math.abs(parseFloat(txt.replace(',', '.')) - value) > 0.005) setTxt(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      className={className}
      inputMode="decimal"
      value={txt}
      placeholder={placeholder}
      onChange={(e) => {
        setTxt(e.target.value);
        const v = parseFloat(e.target.value.replace(',', '.'));
        if (!isNaN(v) && v >= min) onChange(v);
      }}
      step={step}
    />
  );
}

export function Stat({ label, value, sub, color }: { label: string; value: ReactNode; sub?: ReactNode; color?: string }) {
  return (
    <div className="card-light" style={{ padding: 10 }}>
      <div className="tiny muted bold" style={{ textTransform: 'uppercase' }}>{label}</div>
      <div className="bold" style={{ fontSize: 18, color }}>{value}</div>
      {sub && <div className="tiny muted">{sub}</div>}
    </div>
  );
}

/** Narração por voz (Web Speech API), com volume, idioma, voz, velocidade e tom configuráveis. */
export const VOICE_DEFAULTS = { voiceVolume: 0.9, voiceRate: 1, voicePitch: 1.05, voiceLang: 'pt-BR', voiceName: '' };

const QUALITY_HINTS = ['natural', 'neural', 'online', 'google', 'francisca', 'luciana', 'thalita', 'antonio', 'premium', 'enhanced'];

export function pickVoice(lang: string, name?: string): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  if (name) {
    const v = voices.find((x) => x.name === name);
    if (v) return v;
  }
  const same = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const family = voices.filter((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  const pool = same.length ? same : family;
  return pool.find((v) => QUALITY_HINTS.some((h) => v.name.toLowerCase().includes(h))) ?? pool[0];
}

let currentKind: 'main' | 'hint' = 'main';
let mainUntil = 0;
let pending: { text: string; kind: 'main' | 'hint' } | null = null;
/** Dicas do Lume (balão/guia): não interrompem aula, abertura ou resposta em andamento. */
export function speakHint(text: string) {
  if (useGame.getState().settings.lumeSpeaks === false) return;
  if (useSpeech.getState().speaking && currentKind === 'main' && Date.now() < mainUntil) return;
  speak(text, true, 'hint');
}
if (typeof window !== 'undefined') {
  const unlock = () => {
    if (pending) { const p = pending; pending = null; speak(p.text, true, p.kind); }
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}
export function speak(text: string, enabled = true, kind: 'main' | 'hint' = 'main') {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const st = { ...VOICE_DEFAULTS, ...useGame.getState().settings };
  if (st.voiceVolume <= 0) return;
  window.speechSynthesis.cancel();
  currentKind = kind;
  mainUntil = Date.now() + Math.min(60000, 3000 + text.length * 90);
  if (st.lang && st.lang !== 'pt') text = translate(text, st.lang);
  const clean = text
    .replace(/[*_#]/g, '')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/IW\$\s?([\d.,]+)/g, '$1 moedas IW').replace(/IW\$/g, 'moedas IW')
    .replace(/\s+/g, ' ')
    .trim();
  const u = new SpeechSynthesisUtterance(clean);
  u.onstart = () => useSpeech.setState({ speaking: true, paused: false });
  u.onend = () => useSpeech.setState({ speaking: false, paused: false });
  u.onerror = (e) => {
    useSpeech.setState({ speaking: false, paused: false });
    if ((e as SpeechSynthesisErrorEvent).error === 'not-allowed') pending = { text, kind };
  };
  u.lang = st.voiceLang;
  u.volume = st.voiceVolume;
  u.rate = st.voiceRate;
  u.pitch = st.voicePitch;
  const voice = pickVoice(st.voiceLang, st.voiceName);
  if (voice) u.voice = voice;
  // alguns navegadores descartam a fala se ela vier no mesmo instante do cancel()
  setTimeout(() => window.speechSynthesis.speak(u), 60);
}
/** Chama cb quando o Lume terminar de falar (ou após maxMs). Retorna função para cancelar. */
export function whenSpeechDone(cb: () => void, maxMs = 30000): () => void {
  let done = false;
  const fire = () => { if (!done) { done = true; unsub(); clearTimeout(cap); clearTimeout(grace); cb(); } };
  const unsub = useSpeech.subscribe((st) => { if (!st.speaking && !st.paused) grace = setTimeout(fire, 350); else clearTimeout(grace); });
  let grace: ReturnType<typeof setTimeout> = setTimeout(() => {}, 0);
  const cap = setTimeout(fire, maxMs);
  if (!useSpeech.getState().speaking && !useSpeech.getState().paused) grace = setTimeout(fire, 350);
  return () => { done = true; unsub(); clearTimeout(cap); clearTimeout(grace); };
}
export const stopSpeaking = () => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  useSpeech.setState({ speaking: false, paused: false });
};

/** Estado da fala do Lume (para o botão de pausar/continuar em aulas, leituras e chat). */
export const useSpeech = create<{ speaking: boolean; paused: boolean }>(() => ({ speaking: false, paused: false }));
export function pauseSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.pause();
  useSpeech.setState({ paused: true });
}
export function resumeSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.resume();
  useSpeech.setState({ paused: false });
}

/** Controles de voz: pausar, continuar e parar o que o Lume está falando. */
export function SpeechControls({ compact = false }: { compact?: boolean }) {
  const { speaking, paused } = useSpeech();
  if (!speaking && !paused) return null;
  return (
    <span className="row" role="group" aria-label="Controles da voz do Lume" style={{ gap: 4 }}>
      {paused ? (
        <button className="btn xs yellow" onClick={resumeSpeaking} aria-label="Continuar a fala do Lume">
          ▶ {compact ? '' : 'Continuar'}
        </button>
      ) : (
        <button className="btn xs yellow" onClick={pauseSpeaking} aria-label="Pausar a fala do Lume">
          ⏸ {compact ? '' : 'Pausar'}
        </button>
      )}
      <button className="btn xs light" onClick={stopSpeaking} aria-label="Parar a fala do Lume">
        ⏹
      </button>
    </span>
  );
}

/** Renderiza **negrito** e _itálico_ simples. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('_') && p.endsWith('_') && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

/** Botão grande para ligar/desligar o Radar do Lume (padrão: desligado). */
export function RadarToggle() {
  const on = useGame((s) => s.settings.radarOn === true);
  return (
    <button
      className={`btn big block radar-toggle ${on ? 'green' : 'yellow'}`}
      role="switch"
      aria-checked={on}
      onClick={() => useGame.getState().setSettings({ radarOn: !on })}
    >
      <span className="bold">📡 Radar do Lume: {on ? 'ligado ✓' : 'desligado'}</span>
      <span className="small" style={{ display: 'block', fontWeight: 600 }}>Veja as melhores oportunidades de investimento a nível mundial</span>
      <span className="tiny" style={{ display: 'block', opacity: 0.85 }}>Toque para {on ? 'desativar' : 'ativar'}</span>
    </button>
  );
}
