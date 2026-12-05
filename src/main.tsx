import { speak, useSpeech } from './components/Common';
import { think } from './lume/brain';
import { radarCities } from './lume/radar';
import { setQuestTrack } from './journey/quest';
import { startRouter } from './router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { useGame } from './store/game';
import { useUI } from './store/ui';
import { useNet } from './net/multiplayer';
import { startAutosave, useSaves } from './store/saves';
import { startDeviceWatcher } from './device';
import { startFloatDismiss } from './floatDismiss';
import './styles.css';
import { compactOldSaves } from './store/safeStorage';

// Gancho para testes automatizados e depuração no console.
(window as unknown as { __iw: unknown }).__iw = { useGame, useUI, useNet, useSaves, radarCities, think, speak, useSpeech };
// saves antigos sem compactação enchiam o armazenamento do navegador e travavam a tela
compactOldSaves();
startAutosave();
startDeviceWatcher();
startFloatDismiss();

// O jogo foi atualizado enquanto esta aba estava aberta: os arquivos antigos somem e partes do jogo (como o multiplayer) deixam de carregar.
// Nesse caso recarrega a página uma vez, para pegar a versão nova.
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault();
  try {
    const k = 'iw-reload-at';
    const last = Number(sessionStorage.getItem(k) ?? 0);
    if (Date.now() - last > 20000) {
      sessionStorage.setItem(k, String(Date.now()));
      location.reload();
    }
  } catch {
    location.reload();
  }
});

startRouter();
setQuestTrack(useGame.getState().track);
useGame.subscribe((s) => setQuestTrack(s.track));
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
