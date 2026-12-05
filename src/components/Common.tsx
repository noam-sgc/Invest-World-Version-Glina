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
                  🔓 <b>Liberado agora:</b> {[...envs.map((e) => `${e.icon} ${translate(e.name)}${UNLOCKS[e.id].after ? ` (${translate('depois de visitar')} ${translate(ENV_MAP[UNLOCKS[e.id].after!].name)})` : ''}`), ...spaces.map((x) => `${x.icon} ${translate(x.name)} — ${translate(x.desc)}`)].join(' · ')}
                </div>
              ) : (
                <p className="muted small">Você subiu de nível! Continue: cada lugar que você visita libera o próximo.</p>
              )}
              {next && <div className="small muted">🔒 {translate('Próximo:')} <b>{translate(next.name)}</b> {translate('no nível')} {next.level}.</div>}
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
  // dinheiro: o jogo guarda em R$, mas a pessoa vê e digita na moeda local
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
export const VOICE_DEFAULTS = { voiceVolume: 0.9, voiceRate: 1, voicePitch: 1.05, voiceLang: 'pt-BR', voiceName: '', voiceGender: 'F' as 'F' | 'M' };

const QUALITY_HINTS = ['natural', 'neural', 'online', 'google', 'francisca', 'luciana', 'thalita', 'antonio', 'premium', 'enhanced'];

// nomes e códigos de vozes conhecidas por gênero (Microsoft, Apple, Google no Android), para nunca dar voz de homem à Lina
const MALE_VOICE = /\b(pablo|raul|jorge|juan|diego|carlos|alvaro|alonso|gonzalo|jose|antonio|daniel|felipe|duarte|ricardo|julio|david|mark|george|alex|aaron|fred|tom|evan|arthur|andrew|brian|guy|eric|christopher|roger|steffan|ryan|thomas|oliver|male|masculin[oa]?|hombre|homem)\b|x-(eed|eef|esd|esf|esh|ptd|pte|iom|iol|tpd|tpc|rjs)/i;
const FEMALE_VOICE = /\b(helena|laura|sabina|monica|paulina|marisol|angelica|elvira|dalia|lucia|elena|paloma|francisca|thalita|maria|luciana|joana|catarina|fernanda|zira|hazel|samantha|allison|susan|karen|serena|ava|emma|jenny|aria|michelle|female|femenin[oa]|feminin[oa]|mujer|mulher)\b|x-(eea|eec|eee|sfb|esc|afs|ptc|ptb|sfg|tpf|iob|iog)/i;
export const voiceGender = (v: SpeechSynthesisVoice): 'F' | 'M' | null => {
  const n = (v.name + ' ' + v.voiceURI).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return MALE_VOICE.test(n) ? 'M' : FEMALE_VOICE.test(n) ? 'F' : null;
};
export function pickVoice(lang: string, name?: string, gender?: 'F' | 'M'): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  if (name) {
    const v = voices.find((x) => x.name === name);
    if (v) return v;
  }
  const same = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const family = voices.filter((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  let pool = same.length ? same : family;
  if (gender) {
    // primeiro as vozes do gênero pedido; depois as de gênero desconhecido; a do outro gênero só em último caso
    const rank = (v: SpeechSynthesisVoice) => { const g = voiceGender(v); return g === gender ? 0 : g === null ? 1 : 2; };
    const all = [...same, ...family.filter((v) => !same.includes(v))];
    const best = Math.min(...all.map(rank));
    if (all.length) pool = all.filter((v) => rank(v) === best);
  }
  return pool.find((v) => QUALITY_HINTS.some((h) => v.name.toLowerCase().includes(h))) ?? pool[0];
}

let currentKind: 'main' | 'hint' = 'main';
let mainUntil = 0;
let pending: { text: string; kind: 'main' | 'hint' } | null = null;
/** Dicas do Lume (balão/guia): não interrompem aula, abertura ou resposta em andamento. */
export function speakHint(text: string) {
  if (useGame.getState().settings.lumeSpeaks === false) return;
  if (useSpeech.getState().speaking && currentKind === 'main' && Date.now() < mainUntil) return;
  if (useSpeech.getState().speaking && useSpeech.getState().who === 'lina') return;
  speak(text, true, 'hint');
}
if (typeof window !== 'undefined') {
  const unlock = () => {
    if (pending) { const p = pending; pending = null; speak(p.text, true, p.kind); }
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}
// ---------------------------------------------------------------- voz: vozes do navegador (Microsoft por padrão, Google se escolhido)
let speakToken = 0;
let audioEl: HTMLAudioElement | null = null;

const cleanText = (text: string) =>
  text
    .replace(/[*_#]/g, '')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/IW\$\s?([\d.,]+)/g, '$1 moedas IW').replace(/IW\$/g, 'moedas IW')
    .replace(/\s+/g, ' ')
    .trim();

/** Correções de pronúncia das vozes em português (só na fala; o texto na tela não muda). */
const PRONUNCIATION: [RegExp, string][] = [
  // "consequência" e "consequente": o "u" é falado (con-se-QUEN), não "con-se-KEN"
  [/\b([Cc])onsequ/g, '$1onseqü'],
  // "Invest World" em inglês (a voz em português lia "invéste uórlde" letra a letra quando em maiúsculas)
  [/\bINVEST WORLD\b/g, 'Invest World'],
];
const fixPronunciation = (t: string) => PRONUNCIATION.reduce((s, [re, to]) => s.replace(re, to), t);

/** Divide em pedaços de até ~600 caracteres, cortando nas frases. */
function chunkText(t: string, max = 600): string[] {
  const out: string[] = [];
  let cur = '';
  for (const sent of t.split(/(?<=[.!?…:;])\s+/)) {
    if ((cur + ' ' + sent).trim().length > max && cur) { out.push(cur.trim()); cur = sent; } else cur = `${cur} ${sent}`;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.flatMap((c) => (c.length > max + 200 ? c.match(new RegExp(`.{1,${max}}(\\s|$)`, 'g')) ?? [c] : [c]));
}


// ---------------------------------------------------------------- vozes naturais da Microsoft (Edge)
/** As duas vozes mais naturais da Microsoft para cada idioma e gênero (vozes "Online (Natural)" do Microsoft Edge). */
export type MsVoice = { id: string; label: string; lang: string; /** reservas, em ordem: vozes antigas da Microsoft (Chrome e Firefox no Windows), depois as do Mac/iPhone (Apple) */ backup: string[] };
// reservas por idioma e gênero: Windows (Maria, Daniel, Zira, David...), Apple no Mac e no iPhone (Luciana, Felipe, Samantha, Alex, Mónica, Jorge...)
const BK = {
  ptF: ['Maria', 'Luciana', 'Joana', 'Catarina', 'Fernanda'], ptM: ['Daniel', 'Felipe', 'Duarte'],
  enF: ['Zira', 'Hazel', 'Samantha', 'Allison', 'Susan', 'Karen', 'Serena'], enM: ['David', 'Mark', 'George', 'Alex', 'Aaron', 'Fred', 'Tom', 'Evan', 'Arthur'],
  esF: ['Helena', 'Laura', 'Sabina', 'Monica', 'Paulina', 'Marisol', 'Angelica'], esM: ['Pablo', 'Raul', 'Jorge', 'Juan', 'Diego', 'Carlos'],
};
const first = (pref: string, list: string[]) => [pref, ...list.filter((x) => x !== pref)];
export const MS_VOICES: Record<'pt' | 'en' | 'es', Record<'F' | 'M', MsVoice[]>> = {
  pt: {
    F: [{ id: 'Francisca', label: 'Francisca', lang: 'pt-BR', backup: BK.ptF }, { id: 'Thalita', label: 'Thalita', lang: 'pt-BR', backup: first('Luciana', BK.ptF) }],
    M: [{ id: 'Antonio', label: 'Antonio', lang: 'pt-BR', backup: BK.ptM }, { id: 'Duarte', label: 'Duarte (sotaque de Portugal)', lang: 'pt-PT', backup: first('Felipe', BK.ptM) }],
  },
  en: {
    F: [{ id: 'Ava', label: 'Ava', lang: 'en-US', backup: BK.enF }, { id: 'Emma', label: 'Emma', lang: 'en-US', backup: first('Samantha', first('Hazel', BK.enF)) }],
    M: [{ id: 'Andrew', label: 'Andrew', lang: 'en-US', backup: BK.enM }, { id: 'Brian', label: 'Brian', lang: 'en-US', backup: first('Aaron', first('Mark', BK.enM)) }],
  },
  es: {
    F: [{ id: 'Elvira', label: 'Elvira (Espanha)', lang: 'es-ES', backup: BK.esF }, { id: 'Dalia', label: 'Dalia (México)', lang: 'es-MX', backup: first('Paulina', first('Sabina', BK.esF)) }],
    M: [{ id: 'Alvaro', label: 'Álvaro (Espanha)', lang: 'es-ES', backup: BK.esM }, { id: 'Jorge', label: 'Jorge (México)', lang: 'es-MX', backup: first('Juan', first('Raul', BK.esM)) }],
  },
};
/** procura a voz da Microsoft no navegador (prefere a "Online (Natural)") */
export function findMsVoice(id: string, lang: string): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const all = window.speechSynthesis.getVoices().filter((v) => /microsoft/i.test(v.name) && new RegExp(`\\b${id}\\b`, 'i').test(v.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
  const sameLang = all.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const pool = sameLang.length ? sameLang : all;
  return pool.find((v) => /natural|online/i.test(v.name)) ?? pool[0];
}
/** a voz que vai falar: a natural (Edge) ou, se o navegador não tiver, a reserva antiga da Microsoft (Chrome e Firefox no Windows) */
const normName = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** reserva pelo nome (qualquer fabricante: Microsoft no Windows, Apple no Mac e no iPhone), no mesmo idioma */
function findNamedVoice(name: string, lang: string): SpeechSynthesisVoice | undefined {
  const l2 = lang.slice(0, 2).toLowerCase();
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(l2) && new RegExp(`\\b${name}\\b`, 'i').test(normName(v.name)));
  return all.find((v) => /premium|enhanced|natural|online/i.test(v.name)) ?? all[0];
}
/**
 * A voz que vai falar: a natural da Microsoft (Edge); se o navegador não tiver, a reserva pelo nome
 * (Windows no Chrome/Firefox, Apple no Mac e no iPhone); e, por último (Android), a melhor voz do aparelho no idioma.
 */
const msGender = (o: MsVoice): 'F' | 'M' => (Object.values(MS_VOICES).some((L) => L.F.some((x) => x.id === o.id)) ? 'F' : 'M');
export function resolveMsVoice(o: MsVoice): { voice: SpeechSynthesisVoice; backup: boolean; generic?: boolean } | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const nat = findMsVoice(o.id, o.lang);
  if (nat) return { voice: nat, backup: false };
  for (const b of o.backup) { const v = findNamedVoice(b, o.lang); if (v) return { voice: v, backup: true }; }
  const any = pickVoice(o.lang, undefined, msGender(o));
  return any ? { voice: any, backup: true, generic: true } : null;
}
/** avisa a tela quando a lista de vozes do navegador fica pronta (as vozes online do Edge chegam depois) */
export const useMsVoices = create<{ n: number }>(() => ({ n: 0 }));
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const upd = () => useMsVoices.setState({ n: window.speechSynthesis.getVoices().length });
  window.speechSynthesis.addEventListener?.('voiceschanged', upd);
  setTimeout(upd, 500);
}
// ---------------------------------------------------------------- vozes gratuitas do Google
/**
 * As melhores vozes gratuitas do Google: as do Chrome no computador ("Google português do Brasil", "Google UK English Male"...)
 * e as do Google no Android (códigos como pt-br-x-ptd). Quando o aparelho não tem a voz do gênero, usa a voz do Google
 * do idioma com o tom ajustado (pitch).
 */
export type GgVoice = { id: string; label: string; lang: string; match: RegExp[]; pitch: number; fallbackPitch: number };
export const GOOGLE_VOICES: Record<'pt' | 'en' | 'es', Record<'F' | 'M', GgVoice[]>> = {
  pt: {
    F: [
      { id: 'ptF1', label: 'Google Brasil', lang: 'pt-BR', match: [/^Google portugu[eê]s do Brasil/i, /pt-br-x-afs/i], pitch: 1, fallbackPitch: 1.05 },
      { id: 'ptF2', label: 'Google Brasil (voz 2)', lang: 'pt-BR', match: [/pt-br-x-(pta|ptc)/i, /^Google portugu[eê]s do Brasil/i], pitch: 1.12, fallbackPitch: 1.15 },
    ],
    M: [
      { id: 'ptM1', label: 'Google Brasil (masculina)', lang: 'pt-BR', match: [/pt-br-x-ptd/i, /pt-br-x-pte/i], pitch: 1, fallbackPitch: 0.78 },
      { id: 'ptM2', label: 'Google Brasil (masculina, voz 2)', lang: 'pt-BR', match: [/pt-br-x-pte/i, /pt-br-x-ptd/i], pitch: 0.92, fallbackPitch: 0.7 },
    ],
  },
  en: {
    F: [
      { id: 'enF1', label: 'Google US English', lang: 'en-US', match: [/^Google US English/i, /en-us-x-(sfg|tpc)/i], pitch: 1, fallbackPitch: 1.05 },
      { id: 'enF2', label: 'Google UK English Female', lang: 'en-GB', match: [/^Google UK English Female/i, /en-gb-x-(gba|gbc)/i], pitch: 1, fallbackPitch: 1.12 },
    ],
    M: [
      { id: 'enM1', label: 'Google UK English Male', lang: 'en-GB', match: [/^Google UK English Male/i, /en-gb-x-(gbb|gbd|rjs)/i], pitch: 1, fallbackPitch: 0.78 },
      { id: 'enM2', label: 'Google US (masculina)', lang: 'en-US', match: [/en-us-x-(iom|iol|tpd)/i, /^Google UK English Male/i], pitch: 1, fallbackPitch: 0.72 },
    ],
  },
  es: {
    F: [
      { id: 'esF1', label: 'Google español (EUA)', lang: 'es-US', match: [/^Google español de Estados Unidos/i, /es-us-x-sfb/i], pitch: 1, fallbackPitch: 1.05 },
      { id: 'esF2', label: 'Google español (Espanha)', lang: 'es-ES', match: [/^Google español$/i, /es-es-x-(eea|eec)/i], pitch: 1, fallbackPitch: 1.12 },
    ],
    M: [
      { id: 'esM1', label: 'Google español (masculina)', lang: 'es-US', match: [/es-us-x-(esd|esf)/i, /es-es-x-(eed|eef)/i], pitch: 1, fallbackPitch: 0.78 },
      { id: 'esM2', label: 'Google español (masculina, voz 2)', lang: 'es-ES', match: [/es-es-x-(eed|eef)/i, /es-us-x-(esd|esf)/i], pitch: 1, fallbackPitch: 0.7 },
    ],
  },
};
/** a voz do Google que vai falar e o tom; exact = o aparelho tem essa voz do Google */
export function resolveGgVoice(o: GgVoice): { voice: SpeechSynthesisVoice; pitch: number; exact: boolean; google: boolean } | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const vs = window.speechSynthesis.getVoices();
  for (const re of o.match) { const v = vs.find((x) => re.test(x.name) || re.test(x.voiceURI)); if (v) return { voice: v, pitch: o.pitch, exact: true, google: true }; }
  const l2 = o.lang.slice(0, 2).toLowerCase();
  const sameLang = vs.filter((x) => x.lang.replace('_', '-').toLowerCase().startsWith(l2));
  const gg: 'F' | 'M' = Object.values(GOOGLE_VOICES).some((L) => L.F.some((x) => x.id === o.id)) ? 'F' : 'M';
  const okG = (x: SpeechSynthesisVoice) => voiceGender(x) !== (gg === 'F' ? 'M' : 'F');
  const isG = (x: SpeechSynthesisVoice) => /google/i.test(x.name + x.voiceURI) && okG(x);
  const g = sameLang.find((x) => x.lang.toLowerCase() === o.lang.toLowerCase() && isG(x)) ?? sameLang.find(isG);
  if (g) return { voice: g, pitch: o.fallbackPitch, exact: false, google: true };
  const any = pickVoice(o.lang, undefined, gg);
  return any ? { voice: any, pitch: o.fallbackPitch, exact: false, google: false } : null;
}

/** fala com uma voz natural da Microsoft, frase por frase */
function msSpeak(text: string, voice: SpeechSynthesisVoice, rate: number, vol: number, token: number, pitch = 1) {
  const parts = chunkText(text, 300);
  useSpeech.setState({ speaking: true, paused: false });
  const next = (i: number) => {
    if (token !== speakToken) return;
    if (i >= parts.length) { useSpeech.setState({ speaking: false, paused: false }); return; }
    const u = new SpeechSynthesisUtterance(parts[i]);
    u.voice = voice; u.lang = voice.lang; u.rate = rate; u.volume = vol; u.pitch = pitch;
    u.onend = () => next(i + 1);
    u.onerror = () => { if (token === speakToken) useSpeech.setState({ speaking: false, paused: false }); };
    window.speechSynthesis.speak(u);
  };
  next(0);
}

/** Reserva final: qualquer voz do aparelho no idioma (Web Speech). */
function deviceSpeak(text: string, lang: string, gender: string, isLina: boolean, rate: number, vol: number, token: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) { useSpeech.setState({ speaking: false, paused: false }); return; }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const full = lang === 'en' ? 'en-US' : lang === 'es' ? 'es-ES' : 'pt-BR';
    u.lang = full;
    const v = pickVoice(full, undefined, isLina ? 'F' : gender === 'M' ? 'M' : 'F');
    if (v) u.voice = v;
    u.rate = rate;
    u.volume = vol;
    u.pitch = isLina ? 1.35 : gender === 'M' ? 0.8 : 1.1; // Lina mais aguda, Lume mais grave
    u.onend = () => { if (token === speakToken) useSpeech.setState({ speaking: false, paused: false }); };
    u.onerror = () => { if (token === speakToken) useSpeech.setState({ speaking: false, paused: false }); };
    useSpeech.setState({ speaking: true, paused: false });
    window.speechSynthesis.speak(u);
  } catch {
    useSpeech.setState({ speaking: false, paused: false });
  }
}

// a Lina nunca é interrompida: quem fala enquanto ela fala entra na fila e espera ela terminar
type SpeakArgs = [string, boolean, 'main' | 'hint', VoiceOpts | undefined];
const speechQueue: SpeakArgs[] = [];
let halting = false;
let flushT: ReturnType<typeof setTimeout> | null = null;
function flushQueue() {
  if (flushT || !speechQueue.length) return;
  flushT = setTimeout(() => {
    flushT = null;
    const st = useSpeech.getState();
    if (st.speaking || st.paused) return;
    const a = speechQueue.shift();
    if (a) speakNow(a[0], a[1], a[2], a[3], true);
  }, 150);
}

/** voz de um personagem nas configurações; engine 'microsoft' usa as vozes naturais da Microsoft (ms: voz escolhida por idioma+gênero, ex.: ptF) */
export type CharVoiceSettings = { on?: boolean; gender?: 'F' | 'M'; rate?: number; volume?: number; engine?: 'eleven' | 'microsoft' | 'google'; ms?: Record<string, string>; gg?: Record<string, string> };
export interface VoiceOpts { /** fala animada da página inicial (pode falar mesmo na tela inicial) */ cheer?: boolean; /** personagem da cidade: cada número usa uma voz diferente do grupo */ npc?: number; gender?: 'F' | 'M'; /** quem está falando: usa as configurações de voz da Lina ou do Lume (padrão: Lume) */ character?: 'lina' | 'lume' }
export function speak(text: string, enabled = true, kind: 'main' | 'hint' = 'main', who?: VoiceOpts) {
  speakNow(text, enabled, kind, who, false);
}
function speakNow(text: string, enabled: boolean, kind: 'main' | 'hint', who: VoiceOpts | undefined, fromQueue: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  { // a Lina está falando: espera a vez (dica do Lume é descartada)
    const sp = useSpeech.getState();
    if ((sp.speaking || sp.paused) && sp.who === 'lina') {
      if (kind === 'main') speechQueue.push([text, enabled, kind, who]);
      return;
    }
  }
  if (!fromQueue) speechQueue.length = 0;
  // na tela inicial (Continuar, Avatar, Novo Mundo) não há voz do Lume nem da Lina; só o teste de voz das Configurações e a abertura
  { const u = useUI.getState(); if (u.screen === 'title' && !u.settingsOpen && u.introDone && !who?.cheer) return; } // a abertura (antes da tela inicial) tem voz
  const st = { ...VOICE_DEFAULTS, ...useGame.getState().settings } as typeof VOICE_DEFAULTS & Record<string, unknown>;
  if (st.voiceVolume <= 0) return;
  haltAudio();
  const token = ++speakToken;
  currentKind = kind;
  mainUntil = Date.now() + Math.min(60000, 3000 + text.length * 90);
  const lang = (String(st.lang ?? '') || String(st.voiceLang).slice(0, 2)).slice(0, 2).toLowerCase();
  const apiLang = ['pt', 'en', 'es'].includes(lang) ? lang : 'pt';
  if (st.lang && st.lang !== 'pt') text = translate(text, st.lang as 'en' | 'es');
  const clean = apiLang === 'pt' ? fixPronunciation(cleanText(text)) : cleanText(text);
  if (!clean) return;
  const ch = who?.character ?? 'lume';
  const cv = ((ch === 'lina' ? st.linaVoice : st.lumeVoice) ?? {}) as CharVoiceSettings;
  if (cv.on === false) return;
  const gender = who?.gender ?? cv.gender ?? (ch === 'lina' ? 'F' : 'M'); // padrão: Lina feminina, Lume masculino (Antonio)
  const vol = Math.min(1, Number(cv.volume ?? st.voiceVolume));
  const rate = Number(cv.rate ?? st.voiceRate) || 1;
  useSpeech.setState({ who: who?.npc !== undefined ? 'npc' : ch });
  // a Lina é adolescente: em inglês e espanhol as vozes femininas são de adulta, então o tom fica mais agudo (como a voz fina do português)
  const l3pre = ['pt', 'en', 'es'].includes(apiLang) ? apiLang : 'pt';
  const teen = ch === 'lina' && who?.npc === undefined && gender === 'F' && l3pre !== 'pt' ? 1.22 : 1;
  // todas as vozes vêm do navegador: Microsoft (padrão) ou Google (se escolhido nas configurações); sem ElevenLabs
  const l3 = (['pt', 'en', 'es'].includes(apiLang) ? apiLang : 'pt') as 'pt' | 'en' | 'es';
  if (who?.npc === undefined && cv.engine === 'google') {
    const opts = GOOGLE_VOICES[l3][gender];
    const pick = opts.find((o) => o.id === cv.gg?.[`${l3}${gender}`]) ?? opts[0];
    const r = resolveGgVoice(pick);
    if (r) { msSpeak(clean, r.voice, rate, vol, token, r.pitch * teen); return; }
  }
  const opts = MS_VOICES[l3][gender];
  // moradores: cada número usa uma das duas vozes do gênero (sempre a mesma)
  const pick = who?.npc !== undefined ? opts[who.npc % opts.length] : opts.find((o) => o.id === cv.ms?.[`${l3}${gender}`]) ?? opts[0];
  const r = resolveMsVoice(pick);
  // voz genérica do aparelho (Android): ajusta o tom para soar masculino ou feminino
  if (r) { msSpeak(clean, r.voice, rate, vol, token, r.generic ? (gender === 'M' ? 0.8 : voiceGender(r.voice) === 'M' ? 1.45 : 1.1 * teen) : teen); return; }
  deviceSpeak(clean, lang, gender, ch === 'lina', rate, vol, token);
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
/** Para a fala atual e esquece as falas que esperavam a vez. */
export const stopSpeaking = () => {
  speechQueue.length = 0;
  haltAudio();
};
function haltAudio() {
  speakToken++;
  if (audioEl) { audioEl.onended = null; audioEl.onerror = null; audioEl.pause(); audioEl = null; }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  halting = true;
  useSpeech.setState({ speaking: false, paused: false });
  halting = false;
}

/** Estado da fala do Lume (para o botão de pausar/continuar em aulas, leituras e chat). */
export const useSpeech = create<{ speaking: boolean; paused: boolean; error: string | null; who: 'lina' | 'lume' | 'npc' | null }>(() => ({ speaking: false, paused: false, error: null, who: null }));
export function pauseSpeaking() {
  if (audioEl) audioEl.pause();
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.pause();
  useSpeech.setState({ paused: true });
}
export function resumeSpeaking() {
  if (audioEl) void audioEl.play().catch(() => undefined);
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume();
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
      <span className="small" style={{ display: 'block', fontWeight: 600 }}>Só informativo: veja onde as ações parecem melhores hoje</span>
      <span className="tiny" style={{ display: 'block', opacity: 0.85 }}>Toque para {on ? 'desativar' : 'ativar'}</span>
    </button>
  );
}

// quando uma fala termina, a próxima da fila começa
useSpeech.subscribe((st, prev) => { if (prev.speaking && !st.speaking && !st.paused && !halting) flushQueue(); });
