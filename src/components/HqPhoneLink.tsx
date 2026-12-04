import type { AppId } from '../types';
import { stopSpeaking } from './Common';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';

/** qual app do celular um texto cita (o primeiro que aparecer nesta ordem) */
const APP_WORDS: [RegExp, AppId, string][] = [
  [/Bolsa Mundial/i, 'bolsaint', '🌐 Bolsa Mundial'],
  [/Cotas Mundiais|Cotas Mund/i, 'cotasint', '🌍 Cotas Mundiais'],
  [/Mercado de Cotas/i, 'cotas', '🪙 Mercado de Cotas'],
  [/Câmbio/i, 'cambio', '💱 Câmbio'],
  [/Tesouro/i, 'tesouro', '🏛️ Tesouro'],
  [/Carteira/i, 'carteira', '👛 Minha Carteira'],
  [/Banco/i, 'banco', '🏦 Banco'],
  [/Bolsa/i, 'bolsa', '📈 Bolsa'],
  [/Empresa/i, 'empresa', '🏢 Empresa'],
  [/Guia do Lume/i, 'jornada', '🧭 Guia do Lume'],
];
export function appInText(text: string): { app: AppId; appName: string } | null {
  if (!/celular/i.test(text)) return null;
  // o app citado primeiro na fala (ex.: "abra o Câmbio ... depois a Bolsa Mundial" → Câmbio)
  let best: { app: AppId; appName: string; at: number } | null = null;
  for (const [re, app, appName] of APP_WORDS) { const m = re.exec(text); if (m && (!best || m.index < best.at)) best = { app, appName, at: m.index }; }
  if (best) return { app: best.app, appName: best.appName };
  return { app: null as unknown as AppId, appName: '📱 Celular' };
}

/** abre o celular no app (dentro da cidade; da Biblioteca, volta para a cidade e abre lá) */
export function openPhoneApp(app: AppId | null) {
  stopSpeaking();
  const ui = useUI.getState();
  if (ui.screen === 'world') { ui.openPhone(app); return true; }
  if (useGame.getState().started || ui.history.includes('world')) { ui.go('world'); setTimeout(() => useUI.getState().openPhone(app), 600); return true; }
  return false;
}

/** quadrinho com o link: um celular desenhado com o botão que abre o app */
export default function HqPhoneLink({ app, appName }: { app: AppId | null; appName: string }) {
  const inCity = useUI((u) => u.screen === 'world' || u.history.includes('world'));
  const started = useGame((g) => g.started);
  const canOpen = inCity || started;
  return (
    <div className="hq-panel hq-phonelink" style={{ ['--hq-bg' as string]: '#e0f2fe' }} onClick={(e) => e.stopPropagation()}>
      <div className="hq-caption">📱 Toque para abrir</div>
      <div className="hq-phone-mock">
        <div className="hq-phone-screen">
          <span className="hq-phone-ico" aria-hidden="true">{appName.split(' ')[0]}</span>
          {canOpen
            ? <button className="btn sm yellow" onClick={() => openPhoneApp(app)}>Abrir {appName.replace(/^\S+\s/, '')} ▶</button>
            : <button className="btn sm light" onClick={() => useUI.getState().go('games')}>Comece uma jornada para usar o celular ▶</button>}
        </div>
      </div>
    </div>
  );
}
