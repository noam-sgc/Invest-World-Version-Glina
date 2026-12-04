import { LEAN } from '../edition';
import { useEffect, useState } from 'react';
import { MS_VOICES, Modal, SpeechControls, VOICE_DEFAULTS, GOOGLE_VOICES, checkEleven, resolveGgVoice, resolveMsVoice, speak, useEleven, useMsVoices, useSpeech, type CharVoiceSettings } from './Common';
import { useDevice } from '../device';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { SaveControls } from './SavesModal';
import { LANGS as UI_LANGS, type Lang } from '../i18n';

const LANGS = [
  { id: 'pt-BR', label: '🇧🇷 Português (Brasil)', sample: 'Olá! Eu sou o Lume. Vamos aprender sobre finanças juntos?' },
  { id: 'en-US', label: '🇺🇸 English (US)', sample: "Hi! I'm Lume. Let's learn about money together?" },
  { id: 'es-ES', label: '🇪🇸 Español', sample: '¡Hola! Soy Lume. ¿Aprendemos sobre finanzas juntos?' },
];

/** Aba de tradução: português, inglês e espanhol. */
function LanguageTab() {
  const lang = useGame((s) => s.settings.lang ?? 'pt');
  const setSettings = useGame((s) => s.setSettings);
  const pick = (l: Lang) => {
    const v = UI_LANGS.find((x) => x.id === l)!.voice;
    // a voz do Lume acompanha o idioma escolhido
    setSettings({ lang: l, voiceLang: v, voiceName: '' });
  };
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="bold">🌐 Idioma · Language · Idioma</div>
      <div className="row wrap" role="radiogroup" aria-label="Idioma">
        {UI_LANGS.map((l) => (
          <button key={l.id} role="radio" aria-checked={lang === l.id} className={`btn ${lang === l.id ? 'yellow' : 'light'}`} onClick={() => pick(l.id)}>
            {l.label}
          </button>
        ))}
      </div>
      <div className="notice info small" data-notranslate>
        {lang === 'pt' && 'A interface (menus, botões, nomes dos lugares e painéis) muda na hora. As aulas, perguntas, notícias e as respostas do Lume ainda ficam em português.'}
        {lang === 'en' && 'The interface (menus, buttons, place names and panels) changes right away. Lessons, quiz questions, news and Lume\'s answers are still in Portuguese for now.'}
        {lang === 'es' && 'La interfaz (menús, botones, nombres de lugares y paneles) cambia al instante. Las clases, preguntas, noticias y las respuestas de Lume siguen en portugués por ahora.'}
      </div>
      <div className="tiny muted" data-notranslate>
        {lang === 'pt' && 'A voz do Lume também troca para o idioma escolhido (se o seu aparelho tiver essa voz).'}
        {lang === 'en' && "Lume's voice also switches to the chosen language (if your device has that voice)."}
        {lang === 'es' && 'La voz de Lume también cambia al idioma elegido (si tu dispositivo tiene esa voz).'}
      </div>
    </div>
  );
}


type CharVoice = CharVoiceSettings;
/** Voz de um personagem (Lina ou Lume): liga/desliga, voz feminina ou masculina, velocidade e volume. */
function CharacterVoice({ who, name, emoji, defGender, sample }: { who: 'lina' | 'lume'; name: string; emoji: string; defGender: 'F' | 'M'; sample: string }) {
  const raw = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const key = who === 'lina' ? 'linaVoice' : 'lumeVoice';
  const cv = ((raw as Record<string, unknown>)[key] ?? {}) as CharVoice;
  const upd = (patch: CharVoice) => setSettings({ [key]: { ...cv, ...patch } } as never);
  const gender = cv.gender ?? defGender;
  const engine = cv.engine ?? 'microsoft'; // padrão: vozes da Microsoft
  useMsVoices((s) => s.n); // atualiza quando as vozes do navegador ficam prontas
  const l3 = (['pt', 'en', 'es'].includes(raw.lang ?? 'pt') ? raw.lang ?? 'pt' : 'pt') as 'pt' | 'en' | 'es';
  const msKey = `${l3}${gender}`;
  const msOpts = MS_VOICES[l3][gender];
  const msPick = msOpts.find((o) => o.id === cv.ms?.[msKey]) ?? msOpts[0];
  const ggOpts = GOOGLE_VOICES[l3][gender];
  const ggPick = ggOpts.find((o) => o.id === cv.gg?.[msKey]) ?? ggOpts[0];
  const rate = cv.rate ?? raw.voiceRate ?? 1;
  const vol = cv.volume ?? raw.voiceVolume ?? 0.9;
  return (
    <div className="card-light col" role="group" aria-label={`Voz de ${name}`} style={{ gap: 8, border: '2px solid #cbd5e1', borderRadius: 14, padding: 10 }}>
      <div className="bold">{emoji} {name}</div>
      <label className="row small">
        <input type="checkbox" checked={cv.on !== false} onChange={(e) => upd({ on: e.target.checked })} /> {name} fala em voz alta
      </label>
      <div className="row" role="radiogroup" aria-label={`Voz de ${name}`} style={{ gap: 8 }}>
        <button role="radio" aria-checked={gender === 'F'} className={`btn xs grow ${gender === 'F' ? 'yellow' : 'light'}`} onClick={() => upd({ gender: 'F' })}>👩 Feminina</button>
        <button role="radio" aria-checked={gender === 'M'} className={`btn xs grow ${gender === 'M' ? 'yellow' : 'light'}`} onClick={() => upd({ gender: 'M' })}>👨 Masculina</button>
      </div>
      <div className="small bold">Quem faz a voz</div>
      <div className="row" role="radiogroup" aria-label={`Serviço de voz de ${name}`} style={{ gap: 8 }}>
        <button role="radio" aria-checked={engine === 'eleven'} className={`btn xs grow ${engine === 'eleven' ? 'yellow' : 'light'}`} onClick={() => upd({ engine: 'eleven' })}>🎙️ ElevenLabs</button>
        <button role="radio" aria-checked={engine === 'microsoft'} className={`btn xs grow ${engine === 'microsoft' ? 'yellow' : 'light'}`} onClick={() => upd({ engine: 'microsoft' })}>🪟 Microsoft (natural)</button>
        <button role="radio" aria-checked={engine === 'google'} className={`btn xs grow ${engine === 'google' ? 'yellow' : 'light'}`} onClick={() => upd({ engine: 'google' })}>🔎 Google (grátis)</button>
      </div>
      {engine === 'google' && (
        <div className="col" style={{ gap: 6 }}>
          <div className="row wrap" role="radiogroup" aria-label={`Voz do Google para ${name}`} style={{ gap: 8 }}>
            {ggOpts.map((o) => {
              const r = resolveGgVoice(o);
              return (
                <button key={o.id} role="radio" aria-checked={ggPick.id === o.id} className={`btn xs grow ${ggPick.id === o.id ? 'yellow' : 'light'}`} onClick={() => upd({ engine: 'google', gg: { ...(cv.gg ?? {}), [msKey]: o.id } })}>
                  {gender === 'F' ? '👩' : '👨'} <span data-notranslate>{o.label}</span> {r ? (r.exact ? '✅' : r.google ? <small className="ms-backup">→ tom ajustado</small> : <small className="ms-backup">→ voz do aparelho</small>) : '⚠️'}
                </button>
              );
            })}
          </div>
          <div className="notice info tiny">Vozes gratuitas do Google: aparecem no Chrome (computador) e no Android. Quando o aparelho não tem a voz desse gênero, {name} usa a voz do Google do idioma com o tom ajustado.</div>
        </div>
      )}
      {engine === 'microsoft' && (
        <div className="col" style={{ gap: 6 }}>
          <div className="row" role="radiogroup" aria-label={`Voz da Microsoft para ${name}`} style={{ gap: 8 }}>
            {msOpts.map((o) => {
              const r = resolveMsVoice(o);
              const backupName = r?.backup ? r.voice.name.replace(/^Microsoft\s+/i, '').split(/\s+-\s+|\s/)[0] : '';
              return (
                <button key={o.id} role="radio" aria-checked={msPick.id === o.id} className={`btn xs grow ${msPick.id === o.id ? 'yellow' : 'light'}`} onClick={() => { upd({ engine: 'microsoft', ms: { ...(cv.ms ?? {}), [msKey]: o.id } }); }}>
                  {gender === 'F' ? '👩' : '👨'} <span data-notranslate>{o.label}</span> {r ? (r.generic ? <small className="ms-backup">→ voz do aparelho</small> : r.backup ? <small className="ms-backup">→ reserva: <span data-notranslate>{backupName}</span></small> : '✅') : '⚠️'}
                </button>
              );
            })}
          </div>
          {msOpts.some((o) => resolveMsVoice(o)?.backup) && (
            <div className="notice info tiny">As vozes naturais aparecem só no Microsoft Edge. Neste aparelho, {name} usa a voz reserva mostrada no botão: no Windows (Chrome e Firefox) a Maria ou o Daniel, no Mac e no iPhone a Luciana ou o Felipe, e no Android a voz do aparelho.</div>
          )}
          {!msOpts.some((o) => resolveMsVoice(o)) && (
            <div className="notice warn tiny">Este navegador não tem vozes da Microsoft (nem as naturais do Edge, nem as reservas do Windows). Então {name} continua com a voz da ElevenLabs.</div>
          )}
        </div>
      )}
      <label className="field">Velocidade: {rate.toFixed(2)}×
        <input type="range" min={0.6} max={1.5} step={0.05} value={rate} onChange={(e) => upd({ rate: +e.target.value })} />
      </label>
      <label className="field">Volume: {Math.round(vol * 100)}%
        <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => upd({ volume: +e.target.value })} />
      </label>
      <button className="btn xs yellow" onClick={() => speak(sample, true, 'main', { character: who })}>▶ Ouvir {name}</button>
    </div>
  );
}

/** Estado da ElevenLabs neste site, com botão para testar. */
function ElevenStatus() {
  const e = useEleven();
  useEffect(() => { void checkEleven(); }, []);
  const icon = { unknown: '…', checking: '⏳', ok: '✅', nokey: '❌', error: '⚠️' }[e.status];
  return (
    <div className={`notice ${e.status === 'ok' ? 'ok' : e.status === 'checking' || e.status === 'unknown' ? 'info' : 'warn'} small`} role="status">
      <div className="row" style={{ gap: 8 }}>
        <span className="grow">{icon} <b>ElevenLabs</b>: {e.status === 'ok' ? 'ativa' : e.status === 'checking' ? 'verificando…' : e.status === 'unknown' ? 'verificando…' : 'indisponível'}{e.detail && e.status !== 'ok' ? ` — ${e.detail}` : ''}</span>
        <button className="btn xs" onClick={() => void checkEleven()}>↻ Testar</button>
      </div>
    </div>
  );
}

/** Configurações da voz do Lume: volume, idioma, voz feminina ou masculina e velocidade. */
export function VoiceSettings() {
  const raw = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const st = { ...VOICE_DEFAULTS, lumeSpeaks: true, lumeReads: true, ...raw };
  const lang2 = st.voiceLang.slice(0, 2);
  const sample = LANGS.find((l) => l.id.startsWith(lang2))?.sample ?? LANGS[0].sample;
  const gender = st.voiceGender === 'M' ? 'M' : 'F';
  const speechError = useSpeech((s) => s.error);

  return (
    <div className="col" style={{ gap: 12 }}>
      <ElevenStatus />
      <CharacterVoice who="lina" name="Lina" emoji="👧" defGender="F" sample="Eu sou a Lina: vamos aprender e entender como investir pelo mundo!" />
      <CharacterVoice who="lume" name="Lume" emoji="🌍" defGender="M" sample="Olá! Eu sou o Lume! Vamos aprender sobre finanças juntos?" />
      <label className="field">
        🔊 Volume da voz: {Math.round(st.voiceVolume * 100)}%
        <input type="range" min={0} max={1} step={0.05} value={st.voiceVolume} onChange={(e) => setSettings({ voiceVolume: +e.target.value })} />
      </label>
      <label className="field">
        🌐 Idioma da voz
        <select className="input" value={LANGS.find((l) => l.id.startsWith(lang2))?.id ?? 'pt-BR'} onChange={(e) => setSettings({ voiceLang: e.target.value, voiceName: '' })}>
          {LANGS.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </label>
      <div className="field" role="radiogroup" aria-label="Voz do Lume">
        🗣️ Voz do Lume
        <div className="row" style={{ gap: 8 }}>
          <button role="radio" aria-checked={gender === 'F'} className={`btn grow ${gender === 'F' ? 'yellow' : 'ghost'}`} onClick={() => setSettings({ voiceGender: 'F' })}>👩 Feminina</button>
          <button role="radio" aria-checked={gender === 'M'} className={`btn grow ${gender === 'M' ? 'yellow' : 'ghost'}`} onClick={() => setSettings({ voiceGender: 'M' })}>👨 Masculina</button>
        </div>
      </div>
      <label className="field">
        Velocidade: {st.voiceRate.toFixed(2)}×
        <input type="range" min={0.6} max={1.5} step={0.05} value={st.voiceRate} onChange={(e) => setSettings({ voiceRate: +e.target.value })} />
      </label>
      <label className="row small">
        <input type="checkbox" checked={raw.narration} onChange={(e) => setSettings({ narration: e.target.checked })} /> Narração nas mini-aulas
      </label>
      <label className="row small">
        <input type="checkbox" checked={st.lumeSpeaks !== false} onChange={(e) => setSettings({ lumeSpeaks: e.target.checked })} /> Lume lê em voz alta as respostas do chat
      </label>
      <label className="row small">
        <input type="checkbox" checked={st.lumeReads !== false} onChange={(e) => setSettings({ lumeReads: e.target.checked })} /> Lume lê as leituras da Biblioteca por mim
      </label>
      {!LEAN && (<label className="row small">
        <input type="checkbox" checked={raw.radarOn === true} onChange={(e) => setSettings({ radarOn: e.target.checked })} /> 📡 Radar de Bolsa do Lume (sinais de bom momento e melhores cidades)
      </label>)}
      <div className="row small">
        <SpeechControls />
        <span className="muted">Dá para pausar a fala a qualquer momento (aulas, leituras e chat).</span>
      </div>
      <div className="row">
        <button className="btn yellow grow" onClick={() => speak(sample, true)}>
          ▶ Testar voz
        </button>
        <button className="btn ghost" onClick={() => setSettings({ ...VOICE_DEFAULTS })}>
          Restaurar padrão
        </button>
      </div>
      {speechError && <div className="notice warn small" role="alert">🔇 {speechError}</div>}
      <div className="tiny muted">Todas as vozes do jogo vêm da ElevenLabs: o Lume, a narração, a abertura e os moradores. O Lume tem uma voz feminina e uma masculina em cada idioma; cada morador usa sempre a mesma voz.</div>
    </div>
  );
}

/** Painel completo de configurações (tela inicial e cidade). */
export default function SettingsPanel() {
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const started = useGame((s) => s.started);
  const screen = useUI((s) => s.screen);
  const go = useUI((s) => s.go);
  const [tab, setTab] = useState<'idioma' | 'voz' | 'jogo' | 'salvar'>(started && screen !== 'title' ? 'salvar' : 'voz');
  const [confirmReset, setConfirmReset] = useState(false);
  const dev = useDevice();
  const close = () => useUI.getState().setSettings(false);
  return (
    <Modal title="⚙️ Configurações" onClose={close}>
      <div className="tiny muted mb" data-testid="device-id">📱 Dispositivo: {{ phone: 'celular', tablet: 'tablet', desktop: 'computador' }[dev.kind]} · {dev.orientation === 'portrait' ? 'em pé' : 'deitado'} · tela: {screen} · {dev.width}×{dev.height}</div>
      <div className="tabs mb">
        <button role="tab" aria-selected={tab === 'idioma'} className={`tab ${tab === 'idioma' ? 'active' : ''}`} onClick={() => setTab('idioma')}>
          🌐 Idioma
        </button>
        <button role="tab" aria-selected={tab === 'voz'} className={`tab ${tab === 'voz' ? 'active' : ''}`} onClick={() => setTab('voz')}>
          🗣️ Voz do Lume
        </button>
        {started && (
          <button role="tab" aria-selected={tab === 'salvar'} className={`tab ${tab === 'salvar' ? 'active' : ''}`} onClick={() => setTab('salvar')}>
            💾 Salvar
          </button>
        )}
        <button role="tab" aria-selected={tab === 'jogo'} className={`tab ${tab === 'jogo' ? 'active' : ''}`} onClick={() => setTab('jogo')}>
          🎮 Jogo
        </button>
      </div>
      {tab === 'idioma' ? (
        <LanguageTab />
      ) : tab === 'salvar' ? (
        <SaveControls />
      ) : tab === 'voz' ? (
        <VoiceSettings />
      ) : (
        <div className="col">
          <label className="field">
            Duração de um dia de jogo: {Math.min(settings.dayLength, 5)} s (1 mês ≈ {Math.round(Math.min(settings.dayLength, 5) * 30)} s)
            <input type="range" min={0.5} max={5} step={0.5} value={Math.min(settings.dayLength, 5)} onChange={(e) => setSettings({ dayLength: +e.target.value })} />
          </label>
          <label className="row small">
            <input type="checkbox" checked={settings.introOn !== false} onChange={(e) => setSettings({ introOn: e.target.checked })} /> 🎬 Mostrar a abertura cinematográfica ao abrir o jogo
          </label>
          <label className="field">
            🔠 Tamanho do texto: {Math.round((settings.textScale ?? 1) * 100)}%
            <input type="range" min={1} max={1.5} step={0.05} value={settings.textScale ?? 1} onChange={(e) => setSettings({ textScale: +e.target.value })} aria-label="Tamanho do texto" />
          </label>
          <div className="notice dark small">As cotações mudam todo dia e chegam cerca de 3 notícias por mês. O jogo salva automaticamente no seu navegador.</div>
          <div className="row wrap">
            {screen !== 'title' && (
              <button className="btn" onClick={() => (started ? useUI.getState().setExit(true) : (close(), useUI.getState().home()))}>
                🚪 Sair para a tela inicial
              </button>
            )}
            {started && (
              <button className="btn" onClick={() => { close(); useGame.getState().setTutorialDone(false); useUI.getState().enterBuilding(null); go('world'); }}>
                🎓 Rever o tutorial
              </button>
            )}
            {started && (
              <button className="btn" onClick={() => { close(); go('worldmap'); }}>
                🌍 Trocar de país
              </button>
            )}
            <button className="btn" onClick={() => { close(); go('avatar'); }}>
              👕 Avatar
            </button>
            <button className="btn" onClick={() => { close(); go('friends'); }}>
              👥 Amigos
            </button>
            {started && (
              <button className="btn" onClick={() => { close(); go('report'); }}>
                📊 Relatório
              </button>
            )}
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
                  close();
                  useUI.getState().home();
                }}
              >
                Sim, apagar
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
