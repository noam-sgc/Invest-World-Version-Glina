import { useEffect, useState } from 'react';
import { Modal, SpeechControls, VOICE_DEFAULTS, pickVoice, speak } from './Common';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { SaveControls } from './SavesModal';
import { LANGS as UI_LANGS, type Lang } from '../i18n';

const LANGS = [
  { id: 'pt-BR', label: '🇧🇷 Português (Brasil)', sample: 'Olá! Eu sou o Lume. Vamos aprender sobre finanças juntos?' },
  { id: 'pt-PT', label: '🇵🇹 Português (Portugal)', sample: 'Olá! Eu sou o Lume. Vamos aprender sobre finanças juntos?' },
  { id: 'en-US', label: '🇺🇸 English (US)', sample: "Hi! I'm Lume. Let's learn about money together?" },
  { id: 'es-ES', label: '🇪🇸 Español', sample: '¡Hola! Soy Lume. ¿Aprendemos sobre finanzas juntos?' },
];

function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : []));
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const h = () => setVoices(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener('voiceschanged', h);
    h();
    return () => window.speechSynthesis.removeEventListener('voiceschanged', h);
  }, []);
  return voices;
}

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

/** Configurações da voz do Lume: volume, idioma, voz, velocidade e tom. */
export function VoiceSettings() {
  const raw = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const st = { ...VOICE_DEFAULTS, lumeSpeaks: true, lumeReads: true, ...raw };
  const voices = useVoices();
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const langVoices = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(st.voiceLang.slice(0, 2).toLowerCase()));
  const auto = pickVoice(st.voiceLang);
  const sample = LANGS.find((l) => l.id === st.voiceLang)?.sample ?? LANGS[0].sample;

  if (!supported) return <div className="notice warn">Seu navegador não oferece voz sintetizada. Tente o Chrome, Edge ou Safari.</div>;

  return (
    <div className="col" style={{ gap: 12 }}>
      <label className="field">
        🔊 Volume da voz: {Math.round(st.voiceVolume * 100)}%
        <input type="range" min={0} max={1} step={0.05} value={st.voiceVolume} onChange={(e) => setSettings({ voiceVolume: +e.target.value })} />
      </label>
      <label className="field">
        🌐 Idioma da voz
        <select className="input" value={st.voiceLang} onChange={(e) => setSettings({ voiceLang: e.target.value, voiceName: '' })}>
          {LANGS.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        🗣️ Voz
        <select className="input" value={st.voiceName} onChange={(e) => setSettings({ voiceName: e.target.value })}>
          <option value="">Automática (melhor disponível{auto ? `: ${auto.name}` : ''})</option>
          {langVoices.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name} {v.localService ? '' : '· online'}
            </option>
          ))}
        </select>
        {langVoices.length === 0 && <span className="tiny muted">Nenhuma voz desse idioma instalada neste aparelho; será usada a voz padrão.</span>}
      </label>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <label className="field">
          Velocidade: {st.voiceRate.toFixed(2)}×
          <input type="range" min={0.6} max={1.5} step={0.05} value={st.voiceRate} onChange={(e) => setSettings({ voiceRate: +e.target.value })} />
        </label>
        <label className="field">
          Tom: {st.voicePitch.toFixed(2)}
          <input type="range" min={0.6} max={1.6} step={0.05} value={st.voicePitch} onChange={(e) => setSettings({ voicePitch: +e.target.value })} />
        </label>
      </div>
      <label className="row small">
        <input type="checkbox" checked={raw.narration} onChange={(e) => setSettings({ narration: e.target.checked })} /> Narração nas mini-aulas
      </label>
      <label className="row small">
        <input type="checkbox" checked={st.lumeSpeaks !== false} onChange={(e) => setSettings({ lumeSpeaks: e.target.checked })} /> Lume lê em voz alta as respostas do chat
      </label>
      <label className="row small">
        <input type="checkbox" checked={st.lumeReads !== false} onChange={(e) => setSettings({ lumeReads: e.target.checked })} /> Lume lê as leituras da Biblioteca por mim
      </label>
      <label className="row small">
        <input type="checkbox" checked={raw.radarOn === true} onChange={(e) => setSettings({ radarOn: e.target.checked })} /> 📡 Radar de Bolsa do Lume (sinais de bom momento e melhores cidades)
      </label>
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
      <div className="tiny muted">A qualidade depende das vozes instaladas no aparelho. Vozes "Natural", "Neural", "Online" ou "Google" costumam soar melhor.</div>
    </div>
  );
}

/** Painel completo de configurações (tela inicial e cidade). */
export default function SettingsPanel() {
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const started = useGame((s) => s.started);
  const track = useGame((s) => s.track ?? "internacional");
  const screen = useUI((s) => s.screen);
  const go = useUI((s) => s.go);
  const [tab, setTab] = useState<'idioma' | 'voz' | 'jogo' | 'salvar'>(started && screen !== 'title' ? 'salvar' : 'voz');
  const [confirmReset, setConfirmReset] = useState(false);
  const close = () => useUI.getState().setSettings(false);
  return (
    <Modal title="⚙️ Configurações" onClose={close}>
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
          {started && (
            <label className="field">
              🧭 Modalidade de investimento
              <select className="input" value={track} onChange={(e) => useGame.getState().setTrack(e.target.value as 'nacional' | 'internacional')}>
                <option value="nacional">🏠 Investimento Nacional (moeda local)</option>
                <option value="internacional">🌍 Investimento Internacional (várias moedas)</option>
              </select>
            </label>
          )}
          {started && <div className="tiny muted">Tudo fica liberado nas duas modalidades (inclusive investir no exterior). A escolha define por onde o Lume te guia primeiro.</div>}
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
