import { useGame } from '../store/game';
import { LANGS, type Lang } from '../i18n';

/** Troca rápida de idioma (PT · EN · ES). */
export function LangSwitch() {
  const lang = useGame((s) => s.settings.lang ?? 'pt');
  const setSettings = useGame((s) => s.setSettings);
  const pick = (l: Lang) => setSettings({ lang: l, voiceLang: LANGS.find((x) => x.id === l)!.voice, voiceName: '' });
  return (
    <div className="lang-switch" role="radiogroup" aria-label="Idioma" data-notranslate>
      {LANGS.map((l) => (
        <button key={l.id} role="radio" aria-checked={lang === l.id} className={`lang-btn ${lang === l.id ? 'on' : ''}`} onClick={() => pick(l.id)} title={l.label}>
          {l.id.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
